// Local-only regression. Tests the real Corta WebCodecs writer and encoded pixels,
// not a mock renderer. Requires Chromium, ffmpeg and ffprobe.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
const root=fileURLToPath(new URL('../',import.meta.url)),dir=process.env.QA_EVIDENCE||await mkdtemp(join(tmpdir(),'word-captions-'));
await mkdir(dir,{recursive:true});
const clipPath=join(dir,'synthetic-word-source.mp4');
execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-f','lavfi','-i','color=c=0x526657:s=360x640:r=30:d=4','-an','-c:v','libx264','-threads','2','-pix_fmt','yuv420p',clipPath]);
const server=await createServer({root,server:{host:'127.0.0.1',port:0,watch:null,hmr:false},logLevel:'error'});
await server.listen();const origin=`http://127.0.0.1:${server.httpServer.address().port}`;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const size=[360,640],requests=[];
function pix(path,at){return execFileSync('ffmpeg',['-nostdin','-loglevel','error','-threads','1','-ss',String(at),'-i',path,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-threads','1','pipe:1']);}
function diff(a,b){let n=0,sum=0,top=640,bottom=0;const centers=[0,0];for(let i=0;i<a.length;i+=3){const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);if(d>90){const x=(i/3)%360,y=Math.floor(i/1080);n++;sum+=x;top=Math.min(top,y);bottom=Math.max(bottom,y);centers[x<180?0:1]++;}}return {n,center:sum/Math.max(n,1),top,bottom,centers};}
try {
 const page=await browser.newPage();
 await page.route('**/*',r=>{const q=r.request(),u=new URL(q.url());if(u.origin!==origin||q.method()!=='GET'){requests.push(q.url());return r.abort();}if(u.pathname==='/__verify')return r.fulfill({contentType:'text/html',body:'<!doctype html><title>Local caption QA</title><input type="file">'});return r.continue();});
 await page.goto(`${origin}/__verify`);await page.locator('input').setInputFiles(clipPath);
 const runs=await page.evaluate(async ([width,height])=>{
  await import('/src/main.js'); // local bundled font faces; no standalone Corta element mounted on this harness
  const {loadCaptionFonts,captionPresets}=await import('/src/caption-presets.mjs');
  const {openLocal,outputSpec,renderToFile,previewCanvas}=await import('/src/media.js');
  const media=await openLocal(document.querySelector('input').files[0]),spec=await outputSpec(width,height,false);
  if(spec.extension!=='mp4')throw Error('Expected H.264 MP4 in Chromium');
  const native={start:1,end:3.7,text:'Café vulcão',words:[{start:1,end:1.54,text:'Café'},{start:2.5,end:3.7,text:'vulcão'}]};
  const estimated={start:1,end:3.7,text:'Café vulcão'},keep=[{start:1,end:1.6},{start:2.4,end:3.6}];
  const all=[...Object.keys(captionPresets).map((style,i)=>({id:style,style,template:i>3&&i%2===0?'v10':'forest',cue:i%2?estimated:native})),{id:'v10-original',style:'template',template:'v10',cue:native},{id:'gold-template',style:'template',template:'gold',cue:native}];
  await Promise.all([document.fonts.load('800 40px Montserrat'),document.fonts.load('800 56px "Archivo Variable"')]);
  const asData=blob=>new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.readAsDataURL(blob)});
  const results=[];
  for(const record of all){
   const {style,template,cue,id}=record;await loadCaptionFonts(document.fonts,style==='template'&&template==='gold'?'reels':style);
   const defaults={start:1,end:3.6,fit:'cover',title:'',renderDuration:1.8,subtitleStyle:style,template};
   for(const mode of ['word','off']){
    const parts=[],handle={createWritable:async()=>new WritableStream({write:async c=>{const bytes=new Uint8Array(await new Blob([c.data]).arrayBuffer());parts.push({position:c.position,bytes})}})};
    const options={...defaults,subtitleAnimation:mode};
    const out=await renderToFile(media,options,keep,[cue],handle,spec,{width,height});
    if(mode==='word'){
     const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
     for(const [n,t] of [[1,1.25],[2,2.95]]){await previewCanvas(media,options,t,canvas,[cue],keep);results.push({id,suffix:`preview-${n}.png`,base64:canvas.toDataURL().split(',')[1]});}
    }
    const bytes=new Uint8Array(Math.max(...parts.map(c=>c.position+c.bytes.length)));for(const c of parts)bytes.set(c.bytes,c.position);
    results.push({id,suffix:`${mode}.mp4`,base64:await asData(new Blob([bytes])),duration:out.duration,cues:out.cues.map(({start,end,text})=>({start,end,text}))});
   }
  }
  media.input.dispose();return results;
 },size);
 for(const r of runs){await writeFile(join(dir,`${r.id}-${r.suffix}`),Buffer.from(r.base64,'base64'));if(r.duration){assert.ok(Math.abs(r.duration-1.8)<.04);assert.ok(r.cues[0].start===0&&r.cues[0].end>=1.79);}}
 for(const id of [...new Set(runs.map(r=>r.id))]){
  const on=join(dir,id+'-word.mp4'),off=join(dir,id+'-off.mp4');
  for(const name of [on,off])execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-threads','1','-i',name,'-f','null','-']);
  const moments=[.25,1.15];const offsets=moments.map((time,i)=>{
   const samples=[pix(on,time),pix(off,time)];const shown=diff(...samples);assert.ok(shown.n>=14,`${id} frame ${i+1}: ${JSON.stringify(shown)}`);
   const previewPath=join(dir,`${id}-preview-${i+1}.png`),review=diff(pix(previewPath,0),samples[0]);assert.ok(review.n<790,`${id} preview/export mismatch ${JSON.stringify(review)}`);
   execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-ss',String(time),'-i',on,'-frames:v','1','-threads','1',join(dir,`${id}-encoded-${i+1}.png`)]);
   return shown.center;
  });
  assert.ok(offsets[1]>offsets[0]+24,`${id} highlight did not advance ${offsets}`);console.log(`PASS ${id}: decoded H.264, stable preview and word moved ${offsets.map(x=>x.toFixed(1)).join(' → ')}`);
 }
 assert.deepEqual(requests,[]);console.log(`Evidence: ${dir}`);
}finally{await browser.close();await server.close();}
