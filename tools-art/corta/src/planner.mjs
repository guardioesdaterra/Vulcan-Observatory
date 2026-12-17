const stop=new Set('a o as os aos ao às à aqui ali aí eu me meu minha seu sua você vocês tu nós nos nosso nossos eles elas ele ela tem ser são foi eram está estão isto isso essa esse essas esses esse este estes aquela aquele que quem com como se um uma uns umas para pra pro por pela pelo porque do da de dos das e em é no na nas nos já mais menos lá não sim muito também sobre entre até só toda todo todos todas ou ter vamos vai pode quero então gente depois antes agora coisa coisas onde quando tudo fala falar fala'.split(' '));
for(const word of 'the an and are was were been for with also because then before after under this that these those from over onto into can could would should shall our these there their they them we you your his hers her him its it on of in is to but or have has had will all out just really first second third fourth fifth topic point example today next previous following starts speech which what whose who discussing quien quienes el la los las un una uno unos unas es son eran fue está estamos así aquí allí para pero porque entonces este estos estas ese esos esa eso nosotros ellos ellas entre donde desde cuando también quien sobre van va todo todos no sí muy más menos nada'.split(' '))stop.add(word);
const tokens=s=>(s.toLocaleLowerCase('pt-BR').match(/[\p{L}][\p{L}\p{M}]+/gu)||[]).filter(t=>t.length>=3&&!stop.has(t));
const sum=(xs)=>xs.reduce((a,b)=>a+b,0);
const dur=(x)=>x.end-x.start;
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const intervalDuration=(xs)=>sum(xs.map(dur));
function cosine(a,b){const mag=x=>Math.sqrt(sum([...x.values()].map(v=>v*v)));const m=mag(a)*mag(b);return m?sum([...a].map(([k,v])=>v*(b.get(k)||0)))/m:0;}
const tidy=s=>s.replace(/\s+([,.;:!?])/gu,'$1').replace(/\s+/gu,' ').trim();
export function phrases(words){
 const out=[]; let b=[];
 const push=()=>{if(b.length){out.push({start:b[0].start,end:b.at(-1).end,text:tidy(b.map(w=>w.text).join(' ')),words:b});b=[];}};
 for(const word of words){
  if(b.length&&(word.start-b.at(-1).end>.52||word.end-b[0].start>3.6||b.length===8))push();
  b.push(word);if(/[!?;.]\s*$/u.test(word.text))push();
 }
 push();return out;
}
export function sentences(words){
 const out=[];let b=[];
 const push=(terminal=false)=>{if(b.length){out.push({start:b[0].start,end:b.at(-1).end,text:tidy(b.map(w=>w.text).join(' ')),terminal});b=[];}};
 for(const word of words){
  if(b.length&&word.start-b.at(-1).end>1.22)push(true);
  b.push(word);if(/[!?…]\s*$/u.test(word.text)||/[^.][\.]\s*$/u.test(word.text)&&!/(?:\bSr|\bSra|\bDr|\bDra|\bProf|\bex|\bAv)\.$/iu.test(word.text))push(true);
 }
 push();return out;
}
function frequency(lines,idf){
 const m=new Map();for(const line of lines)for(const t of tokens(line.text))m.set(t,(m.get(t)||0)+(idf.get(t)||1));return m;
}
const upper=s=>s.charAt(0).toLocaleUpperCase('pt-BR')+s.slice(1);
export function suggestTopics(words,{duration,min=28,target=62,max=95}={}){
 if(!words.length)return [];
 const ss=sentences(words), totals=new Map(), titleSeen=new Set();
 for(const s of ss) for(const t of new Set(tokens(s.text)))totals.set(t,(totals.get(t)||0)+1);
 const idf=new Map([...totals].map(([k,v])=>[k,1+Math.log((ss.length+1)/(v+1))]));
 const proposals=[];
 for(let a=0;a<ss.length;){
  let stopAt=ss.length-1;
  let distinct=-1;
  for(let j=a;j<ss.length-1;j++){
   const leftLength=ss[j].end-ss[a].start,rightLength=ss.at(-1).end-ss[j+1].start;
   if(leftLength>max)break;
   const gap=ss[j+1].start-ss[j].end;
   const short=leftLength<min||rightLength<min;
   const minSide=gap>=2?3.5:6;
   if(leftLength<minSide||rightLength<minSide||gap<(short?1.24:.5))continue;
   if(/\?$/u.test(ss[j].text)||/^(?:porque|então|mas|por isso|sendo que|além disso|ou seja|e\b|because|therefore|but\b|so that|and\b|pero|por eso)/iu.test(ss[j+1].text))continue;
   const l=frequency(ss.slice(Math.max(a,j-2),j+1),idf),r=frequency(ss.slice(j+1,j+4),idf);
   if(l.size>4&&r.size>4&&cosine(l,r)<(short?.09:.19)){distinct=j;break;}
  }
  if(distinct>=a)stopAt=distinct;
  else if(ss.at(-1).end-ss[a].start>max){
   let best=-Infinity; stopAt=a;
   for(let j=a;j<ss.length-1;j++){
    const d=ss[j].end-ss[a].start;
    if(d>max&&j>a)break;
    if(d<min&&j+1<ss.length)continue;
    const left=frequency(ss.slice(Math.max(a,j-3),j+1),idf),right=frequency(ss.slice(j+1,j+5),idf);
    const context=/^(?:porque|então|mas|por isso|sendo que|além disso|ou seja|e\b|because|therefore|but\b|so that|and\b|pero|por eso)/iu.test(ss[j+1].text);
    const question=/\?$/u.test(ss[j].text);
    const gap=ss[j+1].start-ss[j].end;
    const score=(1-cosine(left,right))*.55+Math.min(Math.max(gap,0),1.1)*.24-Math.abs(target-d)/target*.79-(context?.45:0)-(question?.7:0)-(ss[j].terminal?0:.5);
    if(score>best){best=score;stopAt=j;}
   }
   if(best===-Infinity){
    // Prefer the next complete sentence to a hard time cut. Oversize items are flagged for review.
    stopAt=ss.findIndex((s,i)=>i>=a&&s.end-ss[a].start>=min);
    if(stopAt<a)stopAt=ss.length-1;
   }
  }
  const group=ss.slice(a,stopAt+1);
  const ranked=[...frequency(group,idf)].sort((x,y)=>y[1]-x[1]).map(([k])=>k);
  const titleParts=ranked.slice(0,3).filter((x,i,all)=>!all.slice(0,i).some(y=>x.length>4&&y.length>4&&x.slice(0,4)===y.slice(0,4)));
  const base=titleParts.length?upper(titleParts.join(' · ')):`Trecho ${proposals.length+1}`;
  const title=titleSeen.has(base)?`${base} (${proposals.length+1})`:base;titleSeen.add(base);
  const start=Math.max(0,group[0].start-.14),end=Math.min(duration??Infinity,group.at(-1).end+.24);
  if(end-start>=.5)proposals.push({id:`reel-${proposals.length+1}`,start,end,title,call:'',enabled:true,oversize:end-start>max+3});
  a=stopAt+1;
 }
 return proposals;
}
// True digital quiet is independent evidence. Align Whisper's stretched intervals before
// sentence detection; a usual low-energy pause never rewrites a transcript timestamp.
export function alignWordsToQuiet(words,quiet){
 const result=[];
 for(const [i,word] of words.entries()){
  let {start,end}=word;
  for(const gap of quiet){
   if(gap.end<=start)continue;if(gap.start>=end)break;
   const a=gap.start+.055,b=gap.end-.055;
   if(Math.min(end,b)-Math.max(start,a)<.045)continue;
   const left=Math.max(0,a-start),right=Math.max(0,end-b);
   if(left<.025&&right<.025){end=start;break;}
   if(!left){start=b;continue;}
   if(!right){end=a;break;}
   const prev=words[i-1],next=words[i+1];
   const startsSentence=prev&&/[.?!…]$/.test(prev.text)&&/^\p{Lu}/u.test(word.text);
   const rightContinuity=next?Math.max(0,1.1-Math.max(0,next.start-end)):0;
   const leftContinuity=prev?Math.max(0,1.1-Math.max(0,start-prev.end)):0;
   if(right+rightContinuity*.2+(startsSentence?.14:0)>left+leftContinuity*.2)start=b;
   else {end=a;break;}
  }
  if(end-start>=.015)result.push({...word,start,end});
 }
 return result.sort((a,b)=>a.start-b.start);
}
export function makeTimeline(clip,silences,words,remove=true,verifiedQuiet=[]){
 const protectedAreas=[];
 for(const w of words){
  const x={start:w.start-.055,end:w.end+.07};
  const prior=protectedAreas.at(-1);
  if(prior&&x.start<=prior.end)prior.end=Math.max(prior.end,x.end);else protectedAreas.push(x);
 }
 const cuts=[];
 if(remove)for(const silence of silences){
  const a=Math.max(clip.start+.18,silence.start+.13),b=Math.min(clip.end-.18,silence.end-.15);
  if(b-a<.24)continue;
  let l=a;
  for(const x of protectedAreas){
   if(x.end<=l)continue;if(x.start>=b)break;
   if(x.start-l>=.24)cuts.push({start:l,end:x.start});l=Math.max(l,x.end);if(l>=b)break;
  }
  if(b-l>=.24)cuts.push({start:l,end:b});
 }
 if(remove)for(const gap of verifiedQuiet){
  const start=Math.max(clip.start+.18,gap.start+.065),end=Math.min(clip.end-.18,gap.end-.065);
  if(end-start>=.44)cuts.push({start,end});
 }
 const merged=[];
 for(const cut of cuts.sort((a,b)=>a.start-b.start)){
  const last=merged.at(-1);
  if(last&&cut.start<=last.end+.004)last.end=Math.max(last.end,cut.end);else merged.push({...cut});
 }
 const keep=[];let a=clip.start;
 for(const cut of merged){if(cut.start-a>=.045){keep.push({start:a,end:cut.start});a=cut.end;}}
 if(clip.end>a)keep.push({start:a,end:clip.end});
 return keep.length?keep:[{start:clip.start,end:clip.end}];
}
export function remapCaptions(cues,keep){
 let offset=0;const rendered=[];
 for(const k of keep){
  for(const c of cues){
   if(c.end<=k.start)continue;if(c.start>=k.end)break;
   const start=Math.max(c.start,k.start),end=Math.min(c.end,k.end);
   const words=c.words?.filter(w=>w.end>start&&w.start<end).map(w=>({...w,start:Math.max(w.start,k.start)-k.start+offset,end:Math.min(w.end,k.end)-k.start+offset}));
   if(end-start>=.02&&c.text.trim()){
    const x={start:start-k.start+offset,end:end-k.start+offset,text:c.text,words:words?.length?words:undefined,source:c};
    const previous=rendered.at(-1);
    if(previous?.source===c&&x.start-previous.end<.035){previous.end=x.end;if(x.words)previous.words=[...(previous.words||[]),...x.words];}
    else rendered.push(x);
   }
  }
  offset+=dur(k);
 }
 return rendered.map(({source,...c})=>c);
}
const srtTime=t=>{ const ms=Math.max(0,Math.round(t*1000));return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0');};
export function srt(cues){return cues.map((c,i)=>`${i+1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join('\n');}
export function parseSrt(text,duration){
 const parse=t=>{const [h,m,s,ms]=t.replace(',',':').replace('.',':').split(':').map(Number);return h*3600+m*60+s+ms/1000;};
 const out=[];
 for(const block of text.trim().replace(/\r/g,'').split(/\n\s*\n/u)){
  const lines=block.split('\n'),i=lines.findIndex(x=>x.includes('-->'));if(i<0)continue;
  const [a,b]=lines[i].split('-->').map(x=>x.trim().split(/\s+/)[0]);
  if(![a,b].every(t=>/^\d{1,3}:\d\d:\d\d[,.]\d{3}$/u.test(t)))continue;
  const start=clamp(parse(a),0,duration),end=clamp(parse(b),0,duration),value=tidy(lines.slice(i+1).join(' ')).slice(0,240);
  if(end>start&&value)out.push({start,end,text:value});
 }
 return out.sort((a,b)=>a.start-b.start);
}
