import {env, pipeline} from '@huggingface/transformers';
import manifest from '../weights.json';
env.allowLocalModels=true;
env.allowRemoteModels=false;
env.useBrowserCache=false;
let pipe,deviceLost=false;
function lack(){const e=Error('WebGPU com FP16 não está disponível neste navegador.');e.code='no-webgpu';return e;}
function localAssetFetch(base){
 const models=new URL(`model/${manifest.model}/`,base).href, files=new Map(Object.entries(manifest.files).filter(([,x])=>x.parts).map(([name,spec])=>[models+name,spec]));
 const assetFetch=globalThis.fetch.bind(globalThis);
 globalThis.fetch=(resource,options)=>{
  const key=typeof resource==='string'?resource:resource?.url??resource?.href;
  const spec=files.get(key);if(!spec)return assetFetch(resource,options);
  return (async()=>{
   const bytes=new Uint8Array(spec.bytes);
   for(let i=0;i<spec.parts;i++){
    const part=await assetFetch(key+`.part${i}`,{method:'GET',credentials:'same-origin',redirect:'error'});
    if(!part.ok)throw Error(`Modelo local incompleto (parte ${i+1} de ${spec.parts}).`);
    const offset=i*manifest.partBytes,data=new Uint8Array(await part.arrayBuffer());
    if(data.length!==Math.min(manifest.partBytes,spec.bytes-offset))throw Error('O arquivo de voz local está incompleto.');
    bytes.set(data,offset);
   }
   return new Response(bytes,{status:200,headers:{'content-length':String(spec.bytes),'content-type':'application/octet-stream'}});
  })();
 };
}
self.onmessage=async ({data})=>{
 const {id,cmd,samples,language,base,mode}=data;
 try {
  if(!pipe){
   const gpu=mode==='webgpu';
   const local=file=>new URL(file,base).href;
   if(gpu){
    if(!navigator.gpu)throw lack();
    const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
    if(!adapter?.features.has('shader-f16'))throw lack();
    env.backends.onnx.webgpu.adapter=adapter;
   }
   localAssetFetch(base);env.localModelPath=local('model/');
   const runtime=`runtime/ort-wasm-simd-threaded${gpu?'.jsep':''}`;
   Object.assign(env.backends.onnx.wasm,{numThreads:1,wasmPaths:{mjs:local(runtime+'.mjs'),wasm:local(runtime+'.wasm')}});
   pipe=await pipeline('automatic-speech-recognition',manifest.model,{device:gpu?'webgpu':'wasm',dtype:gpu?'fp16':'q8',local_files_only:true,progress_callback:p=>{if(p.status==='progress')self.postMessage({id,progress:Math.round(p.progress||0)});}});
   if(gpu){const device=env.backends.onnx.webgpu.device;device?.lost.then(()=>{deviceLost=true;});}
  }
  if(deviceLost)throw Error('A GPU foi desconectada.');
  if(cmd==='load')return self.postMessage({id,result:true});
  const opt={return_timestamps:'word',task:'transcribe',num_beams:1};if(language)opt.language=language;
  const out=await pipe(samples,opt);
  if(deviceLost)throw Error('A GPU foi desconectada.');
  self.postMessage({id,result:(out.chunks||[]).map(x=>({text:x.text,start:x.timestamp?.[0],end:x.timestamp?.[1]}))});
 }catch(error){self.postMessage({id,error:String(error?.message||error),code:error?.code});}
};
