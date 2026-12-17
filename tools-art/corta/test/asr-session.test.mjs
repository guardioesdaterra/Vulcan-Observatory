import test from 'node:test';import assert from 'node:assert/strict';
import {prepareAsrSession} from '../src/asr-session.mjs';
function mock(run,mayTryGPU=true){
 const commands=[],states=[],signal=new AbortController();
 return {commands,states,signal,session:prepareAsrSession({signal:signal.signal,mayTryGPU,onState:s=>states.push(s),makeWorker:mode=>({close(){commands.push([mode,'close']);},async run(cmd,samples){commands.push([mode,cmd,samples&&Array.from(samples)]);return run(mode,cmd,samples);}})})};
}
test('supported GPU is used, with GPU active status and no CPU initialization',async()=>{
 const x=mock((_mode,cmd)=>cmd==='load'?true:['local']);
 assert.equal(await x.session.start(),'webgpu');assert.deepEqual(await x.session.transcribe(new Float32Array([1,2]),'portuguese'),['local']);
 assert.equal(x.states.at(-1).mode,'webgpu');assert.ok(x.commands.every(x=>x[0]==='webgpu'));x.session.close();
});
test('no compatible GPU adapter falls back to CPU without retrying GPU',async()=>{
 const x=mock((mode)=>{if(mode==='webgpu')throw Object.assign(new Error('unavailable'),{code:'no-webgpu'});return true;});assert.equal(await x.session.start(),'cpu');
 assert.deepEqual(x.states.at(-1),{mode:'cpu',phase:'ready',reason:'unavailable'});x.session.close();
});
test('GPU initialization error opens independent CPU worker',async()=>{
 const x=mock(mode=>{if(mode==='webgpu')throw Error('GPU model read error');return true;});await x.session.start();
 assert.deepEqual(x.states.at(-1),{mode:'cpu',phase:'ready',reason:'gpu-error'});x.session.close();
});
test('lost GPU during a clip retries exactly the original samples once, then stays on CPU',async()=>{
 const x=mock((mode,cmd)=>{if(mode==='webgpu'&&cmd==='transcribe')throw Error('lost device');return true;});await x.session.start();
 const samples=new Float32Array([.5,.25]);await x.session.transcribe(samples,'portuguese');
 assert.deepEqual(x.commands,[['webgpu','load',undefined],['webgpu','transcribe',[.5,.25]],['webgpu','close'],['cpu','load',undefined],['cpu','transcribe',[.5,.25]]]);
 assert.deepEqual(x.states.at(-1),{mode:'cpu',phase:'ready',reason:'gpu-error'});x.session.close();
});
test('cancellation during failed GPU initialization never starts CPU',async()=>{
 const x=mock(async()=>{x.signal.abort();throw Error('GPU interrupted');});await assert.rejects(x.session.start(),{name:'AbortError'});
 assert.ok(x.commands.every(x=>x[0]==='webgpu'));x.session.close();
});
