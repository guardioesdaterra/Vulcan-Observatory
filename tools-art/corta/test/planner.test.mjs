import test from 'node:test';import assert from 'node:assert/strict';
import {makeTimeline,alignWordsToQuiet,remapCaptions,suggestTopics,intervalDuration,parseSrt,srt} from '../src/planner.mjs';
import {planNames} from '../src/destination.mjs';
test('a long silence is removed but protected words and pauses around them survive',()=>{
 const words=[{start:1.45,end:1.72,text:'início'},{start:5.36,end:5.58,text:'bem'},{start:8.2,end:9.7,text:'fim'}];
 const keep=makeTimeline({start:1,end:10},[{start:2.1,end:7.9}],words,true);
 assert.ok(keep.some(k=>k.start<=5.31&&k.end>=5.64));assert.ok(intervalDuration(keep)<5);
 assert.equal(makeTimeline({start:1,end:10},[],words,false).length,1);
 const cues=remapCaptions([{start:2,end:8,text:'texto em torno do corte'}],keep);
 assert.equal(cues.length,1);assert.ok(cues[0].end<4);
 assert.ok(srt(cues).includes('texto em torno do corte'));
});
test('a hard language change plus long pause splits into complete passages',()=>{
 const sentence=(t,s)=>s.split(' ').map((text,i)=>({start:t+i*.42,end:t+i*.42+.4,text}));
 const words=[...sentence(.1,'Água planalto nascente florestas protege rio.'),...sentence(4,'Matas protegem rios fonte verde águas profundas.'),...sentence(9.5,'Coral dança feira cultura bairro musica regional.'),...sentence(13.5,'Artistas ensaiam instrumentos cinema teatro cultura popular.')];
 const result=suggestTopics(words,{duration:18});assert.equal(result.length,2);assert.ok(result[0].end<result[1].start);assert.match(result[0].title,/Protegem|Água|águas|Rios|rio|flor|Matas/i);assert.match(result[1].title,/Coral|dança|cultura|feira|bairro|arte|artistas/i);
});
test('do not split off the question that gives the answer context',()=>{
 const segment=(start,text)=>text.split(' ').map((text,i)=>({start:start+i*.6,end:start+i*.6+.55,text}));
 const words=[...segment(0,'Como nosso território recebeu festas bonitas históricas populares regionais anteriormente?'),...segment(9,'A cultura mudou quando pessoas novas chegaram e trouxeram danças e histórias.')];
 assert.equal(suggestTopics(words,{duration:18}).length,1);
});
test('SRT input clamps time, rejects malformed ranges, and is always rendered as text',()=>{
 const r=parseSrt('1\n00:00:00,500 --> 00:00:12,000\n<script>Literally text</script>\n\n2\n00:00:10,000 --> 00:00:15,000\nOut',8);
 assert.deepEqual(r,[{start:.5,end:8,text:'<script>Literally text</script>'}]);
});
test('preflight never reuses a video, SRT, or directory name; rejects denied permission',async()=>{
 const n=new Map([['01-agua-id.mp4','file'],['01-agua-id-2.srt','file'],['01-agua-id-3.mp4','dir']]);
 const handle={async getFileHandle(s){const k=n.get(s);if(k==='file')return {};throw new DOMException('file',k==='dir'?'TypeMismatchError':'NotFoundError');}};
 const results=await planNames(handle,[{title:'Água'},{title:'Água'}],'id','mp4',true);
 assert.deepEqual(results,[{video:'01-agua-id-4.mp4',srt:'01-agua-id-4.srt'},{video:'02-agua-id.mp4',srt:'02-agua-id.srt'}]);
 await assert.rejects(planNames({getFileHandle(){throw new DOMException('access','NotAllowedError');}},[{title:'a'}],'id','mp4',true),{name:'NotAllowedError'});
});
test('a word stretched over a verified digital gap cannot block trim or join two topics',()=>{
 const words=[{start:7.6,end:8.64,text:'service.'},{start:8.65,end:12.86,text:'The'},{start:12.9,end:13.2,text:'water'}];
 const silence=[{start:8.7,end:12.75}],hard=[{start:8.75,end:12.72}],clip={start:0,end:20.5};
 const aligned=alignWordsToQuiet(words,hard);
 assert.ok(aligned[1].start>12.64&&aligned[1].end===12.86);
 const soft=makeTimeline(clip,silence,words,true);
 assert.equal(intervalDuration(soft),20.5);
 const k=makeTimeline(clip,silence,words,true,hard);
 assert.ok(intervalDuration(k)<16.8&&intervalDuration(k)>16.5);
 assert.ok(k[0].end>=8.7&&k[1].start<=12.76);
});
test('a faint utterance is preserved when an interval is not verified digital quiet',()=>{
 const words=[{start:4.9,end:5.42,text:'faint'}];
 const gaps=[{start:3.5,end:6.7}];
 const k=makeTimeline({start:0,end:10},gaps,words,true,[]);
 assert.ok(k.some(x=>x.start<4.9&&x.end>5.42));
 assert.deepEqual(alignWordsToQuiet(words,[]),words);
});
