export const CPU='cpu', GPU='webgpu';
// An isolated worker per backend. Switching destroys the old inference session,
// including any poisoned GPU device. The caller keeps the audio window for the one retry.
export function prepareAsrSession({makeWorker,signal,mayTryGPU,onState}){
 let worker=null,backend=null,gpuReason=null,closed=false;
 const set=(mode,phase,reason=null)=>onState?.({mode,phase,reason});
 const stop=(error)=>{worker?.close(error);worker=null;};
 const bail=()=>{if(closed)throw signal?.reason??new DOMException('Cancelado','AbortError');signal?.throwIfAborted();};
 const abort=()=>{closed=true;stop(signal.reason);};signal?.addEventListener('abort',abort,{once:true});
 async function load(mode,reason=null){
  bail();backend=mode;set(mode,'loading',reason);worker=makeWorker(mode);
  try{await worker.run('load');bail();set(mode,'ready',reason);}
  catch(error){stop(error);throw error;}
 }
 async function start(){
  bail();if(backend!==null)throw Error('A análise já foi iniciada.');
  if(mayTryGPU){
   try{await load(GPU);return GPU;}
   catch(error){bail();gpuReason=error.code==='no-webgpu'?'unavailable':'gpu-error';}
  }else gpuReason='unavailable';
  await load(CPU,gpuReason);return CPU;
 }
 async function transcribe(samples,language){
  bail();
  if(!worker)throw Error('Abra o modelo de voz primeiro.');
  try{return await worker.run('transcribe',samples,language);}
  catch(error){
   bail();if(backend!==GPU)throw error;
   stop(error);gpuReason='gpu-error';await load(CPU,gpuReason);return worker.run('transcribe',samples,language);
  }
 }
 return {start,transcribe,close(){closed=true;stop();signal?.removeEventListener('abort',abort);}};
}
