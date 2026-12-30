// All timestamps are in source-media seconds. Estimated words are never persisted
// as if they came from an audio track. Cache only immutable timing inputs.
const cache=new WeakMap();
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'word'}):null;
export const animationMode=value=>value==='word'||value==='off'?value:'auto';
export function captionWords(text){
 const s=String(text??'');
 if(segmenter)return [...segmenter.segment(s)].filter(x=>x.isWordLike).map(x=>({text:x.segment,index:x.index}));
 return [...s.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu)].map(x=>({text:x[0],index:x.index}));
}
const key=text=>text.normalize('NFC').toLowerCase().replaceAll('’',"'");
export function readWordAnchors(value){
 if(!Array.isArray(value)||value.length>1024)return undefined;
 const out=[];
 for(const item of value){
  if(!item||typeof item.text!=='string'||item.text.length>256||!Number.isFinite(item.start)||!Number.isFinite(item.end)||item.start<0||item.end<=item.start||item.end>14400.01)continue;
  // An incomplete model timestamp is a usable estimate, not an ASR anchor.
  if(item.timing==='estimated')continue;
  out.push({text:item.text,start:item.start,end:item.end});
 }
 return out.length?out:undefined;
}
function groups(list){const m=new Map();list.forEach((x,i)=>{const k=key(x.text);m.set(k,[...(m.get(k)||[]),i]);});return m;}
export function resolveWordTiming(cue,clean){
 if(!cue||!Number.isFinite(cue.start)||!Number.isFinite(cue.end)||cue.end<=cue.start)return [];
 const old=cache.get(cue);if(old&&old.start===cue.start&&old.end===cue.end&&old.text===clean&&old.words===cue.words)return old.result;
 const target=captionWords(clean).slice(0,2048),asr=[];
 for(const w of readWordAnchors(cue.words)||[]){
  const words=captionWords(w.text); // A chunk containing several words has no per-word timestamps.
  if(words.length!==1||w.start<cue.start-.002||w.end>cue.end+.002)continue;
  asr.push({text:words[0].text,start:Math.max(cue.start,w.start),end:Math.min(cue.end,w.end)});
 }
 let pairs=[];
 if(target.length===asr.length&&target.every((x,i)=>key(x.text)===key(asr[i].text)))pairs=asr.map((w,i)=>[i,w]);
 else if(asr.length){
  const known=groups(asr),desired=groups(target);
  const candidates=target.flatMap((x,i)=>{const k=key(x.text),hits=known.get(k);return hits?.length===1&&desired.get(k)?.length===1?[[i,hits[0]]]:[]});
  // Reject moved words rather than attaching a plausible but incorrect timestamp.
  let max=-1;const before=candidates.map(([,n])=>{const v=max;max=Math.max(max,n);return v});
  let min=Infinity;for(let i=candidates.length-1;i>=0;i--){const [j,n]=candidates[i];if(before[i]<n&&n<min)pairs.push([j,asr[n]]);min=Math.min(min,n)}
  pairs.reverse();
 }
 const result=target.map(w=>({...w,start:cue.start,end:cue.start,timing:'estimated'}));
 let after=cue.start,first=0;
 function estimates(a,b,from,to){
  const weights=result.slice(a,b).map(w=>Math.max(1,Math.sqrt([...w.text].length)));
  const total=weights.reduce((a,b)=>a+b,0);let elapsed=0;
  weights.forEach((weight,i)=>{const w=result[a+i];w.start=from+(to-from)*elapsed/total;elapsed+=weight;w.end=from+(to-from)*elapsed/total;});
 }
 for(const [i,w] of pairs){
  if(w.end<=after||w.start<after-.04)continue;
  const start=Math.max(after,w.start);estimates(first,i,after,start);
  Object.assign(result[i],{start,end:w.end,timing:'asr'});first=i+1;after=w.end;
 }
 estimates(first,result.length,after,cue.end);
 cache.set(cue,{start:cue.start,end:cue.end,text:clean,words:cue.words,result});return result;
}
export function activeWordAt(words,time){return words.find(w=>w.start<=time&&time<w.end)??null;}
