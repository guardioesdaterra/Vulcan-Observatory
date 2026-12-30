import {prepareAsrSession} from './asr-session.mjs';
import {Input,BlobSource,ALL_FORMATS,AudioBufferSink,CanvasSink,Output,StreamTarget,Mp4OutputFormat,WebMOutputFormat,CanvasSource,AudioBufferSource,canEncodeVideo,canEncodeAudio} from 'mediabunny';
import {clamp,intervalDuration,remapCaptions,alignWordsToQuiet} from './planner.mjs';
import {drawReel} from './style-reel.js';
export const WIDTH=1080,HEIGHT=1920,FPS=30;
export const MAX_SOURCE=4*3600,MAX_REEL=180;
const cancelled=signal=>signal?.throwIfAborted();
export async function openLocal(file){
 const input=new Input({source:new BlobSource(file),formats:ALL_FORMATS});
 try{
  const video=await input.getPrimaryVideoTrack();if(!video||!(await video.canDecode()))throw Error('Não consegui ler a imagem deste arquivo. Tente um MP4 H.264.');
  const audio=await input.getPrimaryAudioTrack();
  if(audio&&!(await audio.canDecode()))throw Error('O navegador não lê o áudio deste arquivo. Tente um MP4 H.264 com áudio AAC.');
  const videoStart=await video.getFirstTimestamp(),end=(await video.getDurationFromMetadata())||await video.computeDuration();
  const duration=end-videoStart;
  if(!Number.isFinite(duration)||duration<.5||duration>MAX_SOURCE)throw Error('Escolha um vídeo de pelo menos 0,5 segundo e até 4 horas.');
  return {input,video,audio,videoStart,duration,file};
 }catch(error){input.dispose();throw error;}
}
function workerForAsr(mode,base){
 const worker=new Worker(new URL('./asr.worker.js',import.meta.url),{type:'module'});
 let pending=null,n=0;
 const reject=(err)=>{if(pending){clearTimeout(pending.timer);const req=pending;pending=null;req.reject(err);}};
 const close=(error)=>{worker.terminate();reject(error??new DOMException('Cancelado','AbortError'));};
 worker.onmessage=({data})=>{
  if(!pending||pending.id!==data.id||typeof data.progress==='number')return;
  if(data.error){const e=Error(data.error);e.code=data.code;reject(e);return;}
  clearTimeout(pending.timer);const req=pending;pending=null;req.resolve(data.result);
 };
 worker.onerror=({message})=>reject(Error(message||'Não consegui iniciar o modelo de voz neste navegador.'));
 return {close,run:(cmd,samples,language)=>new Promise((resolve,rejectPromise)=>{
  const id=++n,timer=mode==='webgpu'?setTimeout(()=>close(Error('Processamento WebGPU demorou demais para responder.')),cmd==='load'?90000:45000):undefined;
  pending={id,timer,resolve,reject:rejectPromise};
  const payload=samples?.slice();
  worker.postMessage({id,cmd,mode,samples:payload,language,base:base??new URL('./',location.href).href},payload?[payload.buffer]:[]);
 })};
}
const ASR_RATE=16000, CORE=24, OVER=3, HOP=.025;
// Seek in decoded audio without copying the input video into memory. Cap scratch audio at 30 s.
async function extractMono(sink,media,a,b,signal){
 const pcm=new Float32Array(Math.ceil((b-a)*ASR_RATE)),absolute=new Float32Array(pcm.length);const start=a+media.videoStart,end=b+media.videoStart;
 for await(const {buffer,timestamp,duration} of sink.buffers(Math.max(0,start-.15),end)){
  cancelled(signal);if(timestamp+duration<=start)continue;
  const offset=Math.max(0,Math.ceil((timestamp-start)*ASR_RATE-1e-6));const to=Math.min(pcm.length,Math.ceil((timestamp+duration-start)*ASR_RATE-1e-6));
  const rate=buffer.sampleRate,channels=Array.from({length:Math.min(2,buffer.numberOfChannels)},(_,i)=>buffer.getChannelData(i));
  for(let i=offset;i<to;i++){
   const j=Math.max(0,Math.floor((i/ASR_RATE+start-timestamp)*rate)),k=Math.max(j+1,Math.ceil((i/ASR_RATE+start-timestamp)*rate+rate/ASR_RATE));let x=0,n=0;
   let peak=0;for(let s=j;s<Math.min(k,buffer.length);s++){let y=0;for(const c of channels){y+=c[s];peak=Math.max(peak,Math.abs(c[s]));}x+=y/channels.length;n++;}
   pcm[i]=n?x/n:0;absolute[i]=peak;
  }
 }
 return {pcm,absolute};
}
function energy(pcm,absolute,a,b){
 const out=[];const hop=Math.round(HOP*ASR_RATE);let last=0,lp=0,hp=0;
 for(let i=0,e=0,n=0,peak=0;i<pcm.length;i++){
  const x=pcm[i];hp=.955*(hp+x-last);last=x;lp+=.6*(hp-lp);
  if(i<a||i>=b)continue;e+=lp*lp;peak=Math.max(peak,absolute[i]);n++;if(n===hop){out.push({speech:Math.sqrt(e/n),peak});e=0;n=0;peak=0;}
 }
 return out;
}
function silentWindows(volume,duration,criterion,minSeconds){
 const out=[];let start=null;
 for(let i=0;i<=volume.length;i++){
  if(i<volume.length&&criterion(volume[i])){if(start===null)start=i;continue;}
  if(start!==null&&i-start>=Math.ceil(minSeconds/HOP))out.push({start:start*HOP,end:Math.min(duration,i*HOP)});start=null;
 }
 return out;
}
export async function analyze(media,{language='portuguese',level=-38,transcribe=true,signal,onProgress,onBackend,modelBase}={}){
 if(!media.audio)return {words:[],silences:[],verifiedQuiet:[]};
 const sink=new AudioBufferSink(media.audio),words=[],volume=[];
 const session=transcribe?prepareAsrSession({makeWorker:mode=>workerForAsr(mode,modelBase),signal,mayTryGPU:!!navigator.gpu,onState:onBackend}):null;
 try {
  if(session){onProgress?.(0,'Preparando o modelo de voz…'); await session.start();}
  for(let t=0;t<media.duration;t+=CORE){
   cancelled(signal);
   const coreEnd=Math.min(media.duration,t+CORE),a=Math.max(0,t-OVER),b=Math.min(media.duration,coreEnd+OVER);
   onProgress?.(t/media.duration,transcribe?'Analisando áudio e fala…':'Medindo as pausas…');
   const {pcm,absolute}=await extractMono(sink,media,a,b,signal);const core=energy(pcm,absolute,Math.round((t-a)*ASR_RATE),Math.round((coreEnd-a)*ASR_RATE));
   for(const x of core)volume.push(x);
   if(session&&core.some(v=>v.speech>.00085)){
     const recognized=await session.transcribe(pcm,language);
     for(const w of recognized){
      if(!w.text?.trim()||!Number.isFinite(w.start))continue;
      const start=clamp(a+w.start,0,media.duration),end=clamp(a+(w.end??w.start+.35),start,media.duration),mid=(start+end)*.5;
      if(start===end||mid<t||(coreEnd<media.duration&&mid>=coreEnd))continue;
      const prev=words.at(-1),text=w.text.trim();
      if(prev&&start<prev.end-.02&&text.toLowerCase()===prev.text.toLowerCase())continue;
      words.push({start,end,text});
     }
   }
  }
  const verifiedQuiet=silentWindows(volume,media.duration,x=>x.peak<=.00035,.62);
  const floor=10**(level/20);
  return {words:alignWordsToQuiet(words.sort((a,b)=>a.start-b.start),verifiedQuiet),silences:silentWindows(volume,media.duration,x=>x.speech<floor,.54),verifiedQuiet};
 }finally{session?.close();}
}
const formatSpecs=[{extension:'mp4',video:'avc',audio:'aac',format:()=>new Mp4OutputFormat({fastStart:false})},{extension:'webm',video:'vp9',audio:'opus',format:()=>new WebMOutputFormat()},{extension:'webm',video:'vp8',audio:'opus',format:()=>new WebMOutputFormat()}];
let customAudio=false;
export async function outputSpec(width,height,hasAudio){
 const audioConfig={sampleRate:48000,numberOfChannels:2,bitrate:128000};
 if(hasAudio&&!customAudio&&await canEncodeVideo('avc',{width,height,frameRate:FPS,bitrate:5e6})&&!(await canEncodeAudio('aac',audioConfig))){
  try{const {registerAacEncoder}=await import('@mediabunny/aac-encoder');registerAacEncoder();customAudio=true;}catch{}
 }
 for(const spec of formatSpecs){
  if(await canEncodeVideo(spec.video,{width,height,frameRate:FPS,bitrate:5e6})&&(!hasAudio||await canEncodeAudio(spec.audio,{sampleRate:48000,numberOfChannels:2,bitrate:128000})))return spec;
 }
 throw Error('Este navegador não tem um codificador de vídeo compatível. Tente Chrome ou Edge atualizados no computador.');
}
const smooth=(x)=>{x=clamp(x,0,1);return x*x*(3-2*x);};
async function* audioBuffers(media,keep,signal){
 const sink=new AudioBufferSink(media.audio),rate=48000;
 for(const cut of keep){
  const a=cut.start+media.videoStart,b=cut.end+media.videoStart;
  // At most one second of decoded export audio buffered at a time.
  for(let pos=a;pos<b-1/rate;pos+=1){
   cancelled(signal);
   const length=Math.max(1,Math.round((Math.min(b,pos+1)-pos)*rate)),buf=new AudioBuffer({length,sampleRate:rate,numberOfChannels:2});
   const dest=[buf.getChannelData(0),buf.getChannelData(1)];
   for await(const item of sink.buffers(Math.max(0,pos-.13),pos+length/rate)){
    cancelled(signal);
    const {buffer,timestamp,duration}=item,src=[buffer.getChannelData(0),buffer.getChannelData(Math.min(1,buffer.numberOfChannels-1))];
    const from=Math.max(0,Math.ceil((timestamp-pos)*rate-1e-7)),to=Math.min(length,Math.ceil((timestamp+duration-pos)*rate-1e-7));
    for(let i=from;i<to;i++){
     const wall=pos+i/rate,at=clamp((wall-timestamp)*buffer.sampleRate,0,buffer.length-1),j=Math.floor(at),k=Math.min(buffer.length-1,j+1),frac=at-j;
     const gain=smooth(Math.min(wall-a,b-wall)/.007);
     for(let ch=0;ch<2;ch++)dest[ch][i]=(src[ch][j]+(src[ch][k]-src[ch][j])*frac)*gain;
    }
   }
   yield buf;
  }
 }
}
export async function renderToFile(media,clip,keep,cues,handle,spec,{width=WIDTH,height=HEIGHT,signal,onProgress}={}){
 const stream=await handle.createWritable();const writer=stream.getWriter();let succeeded=false,output;
 const ds=new WritableStream({write:chunk=>writer.write({type:'write',position:chunk.position,data:chunk.data})});
 try{
  const target=new StreamTarget(ds), canvas=new OffscreenCanvas(width,height), ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw Error('O navegador não conseguiu abrir a área de render.');
  output=new Output({format:spec.format(),target});
  const v=new CanvasSource(canvas,{codec:spec.video,bitrate:width===1080?7_500_000:4_500_000,keyFrameInterval:2});
  output.addVideoTrack(v,{frameRate:FPS});
  const a=media.audio?new AudioBufferSource({codec:spec.audio,bitrate:128000}):null;if(a)output.addAudioTrack(a);
  output.setMetadataTags({title:clip.title});await output.start();
  const duration=intervalDuration(keep),frames=Math.max(1,Math.round(duration*FPS)),subs=remapCaptions(cues,keep);
  function* timestamps(){let k=0,offset=0;for(let i=0;i<frames;i++){const t=i/FPS;while(k<keep.length-1&&t>=offset+keep[k].end-keep[k].start){offset+=keep[k].end-keep[k].start;k++;}yield Math.max(0,media.videoStart+Math.min(keep[k].end-.0001,keep[k].start+t-offset));}}
  const sink=new CanvasSink(media.video,{width,height,fit:clip.fit==='contain'?'contain':'cover',poolSize:1});
  const videoTask=async()=>{
   let i=0,c=0;
   for await(const wrapped of sink.canvasesAtTimestamps(timestamps())){
    cancelled(signal);if(!wrapped)throw Error('O trecho inicia antes do primeiro quadro de vídeo disponível. Ajuste o início.');
    const at=i/FPS;while(c<subs.length&&subs[c].end<=at)c++;
    drawReel(ctx,wrapped.canvas,at,clip,subs[c]?.start<=at?subs[c]:null);
    await v.add(at,1/FPS);if(++i%10===0)onProgress?.(i/frames);
   }
   v.close();
  };
  const soundTask=async()=>{if(!a)return;for await(const buf of audioBuffers(media,keep,signal))await a.add(buf);a.close();};
  const tasks=[videoTask(),soundTask()];
  try{await Promise.all(tasks);}catch(error){await output.cancel().catch(()=>{});await Promise.allSettled(tasks);throw error;}
  cancelled(signal);await output.finalize();await writer.close();succeeded=true;
  return {duration:frames/FPS,cues:subs};
 }finally{
  if(!succeeded){await output?.cancel().catch(()=>{});await writer.abort().catch(()=>{});}
  writer.releaseLock();
 }
}
export async function previewCanvas(media,clip,at,canvas,cues){
 const {width,height}=canvas,ctx=canvas.getContext('2d',{alpha:false});
 const sink=new CanvasSink(media.video,{width,height,fit:clip.fit==='contain'?'contain':'cover',poolSize:1});
 const wrapped=await sink.getCanvas(at+media.videoStart);
 if(!wrapped)throw Error('Não foi possível mostrar o quadro.');
 drawReel(ctx,wrapped.canvas,Math.max(0,at-clip.start),clip,cues.find(c=>c.start<=at&&c.end>at)||null);
}
