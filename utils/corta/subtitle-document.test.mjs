import test from 'node:test';
import assert from 'node:assert/strict';
import {activeCue, cueStatistics, parseSubtitles, parseTime, plainSubtitle, readSubtitleBytes, serializeSubtitles, subtitleIssues, timestamp, timing, transformTimings, visualLines} from './subtitle-document.mjs';
const shown='The right side, you can see.';
const fixture=`\uFEFF1\r\n00:00:00,320 --> 00:00:01,760\r\n${shown}\r\n\r\n2\r\n00:00:02,279 --> 00:00:03,098\r\n<i>What is what?</i>\r\nÀgua. 👩🏾‍🌾 é\r\n`;
const withId=(rows)=>rows.map((x,i)=>({...x,id:i+1}));
test('capture fixture, milliseconds, visible glyphs, half-open playback bounds',()=>{
 const c=parseSubtitles(fixture,'fixture.srt').cues;
 assert.equal(c.length,2);assert.equal(c[0].start,.320);assert.equal(c[0].end,1.760);
 assert.deepEqual(cueStatistics(c[0].text,1.44),{chars:28,lengths:[28],cps:28/1.44});
 assert.deepEqual(activeCue(withId(c),2.319).map(x=>x.id),[2]);assert.equal(activeCue(withId(c),3.098).length,0);
 assert.equal(cueStatistics('e\u0301👩🏾‍🌾\n<i>ß</i>',1).chars,3);
 assert.equal(timestamp(3599.9998),'01:00:00,000');assert.equal(timestamp(3601.238,'.'),'01:00:01.238');assert.equal(parseTime('1:00:01,238'),3601.238);assert.equal(parseTime('00:62:00,320').toString(),'NaN');
});
test('SRT keeps hard line breaks, harmless markup strings and Unicode through export/reopen',()=>{
 const rows=parseSubtitles(fixture,'x.srt').cues;
 const x=serializeSubtitles(rows,'srt');assert.deepEqual(parseSubtitles(x,'x.srt').cues,rows);
 assert.equal(plainSubtitle('<i>café</i> <svg onload=alert(1)>'), 'café <svg onload=alert(1)>');
 assert.throws(()=>parseSubtitles('bogus','x.srt'),/empty/);
 assert.equal(parseSubtitles(fixture+'\n\n3\n00:00:09,000 --> 00:00:08,000\nBroken','x.srt').invalid,1);
});
test('VTT retains cue identifier, supported positioning metadata and header blocks',()=>{
 const v='WEBVTT\n\nNOTE example\n\nunique\n01:13:21.210 --> 01:13:23.219 line:80% align:center\n<c.class>Text</c>\n';
 const p=parseSubtitles(v,'x.vtt');assert.equal(p.format,'vtt');assert.equal(p.cues[0].marker,'unique');assert.equal(p.cues[0].settings,'line:80% align:center');
 assert.equal(serializeSubtitles(p.cues,'vtt',{source:'vtt',metadata:p.metadata}),v);
});
test('ASS and SSA keep dialogue style columns and custom header on same-format export',()=>{
 const rows=[{start:.32,end:2.34,text:'abc, def\nsecond'}];
 for(const format of ['ass','ssa']){
  const file=serializeSubtitles(rows,format).replace(',Default,,',',Notice,,').replace('abc','{\\i1}abc');
  const p=parseSubtitles(file,'x.'+format);assert.equal(p.format,format);assert.equal(p.cues[0].text,'{\\i1}abc, def\nsecond');
  const saved=serializeSubtitles(p.cues,format,{source:format,metadata:p.metadata});assert.match(saved,/,Notice,,/);assert.match(saved,/\\Nsecond/);
  assert.match(serializeSubtitles(p.cues,'srt',{source:format}),/\nabc, def\nsecond\n/);
 }
});
test('SBV and frame-quantized MicroDVD round-trip; TTML serializes escaped multiline text',()=>{
 const rows=[{start:.32,end:2.40,text:'A & B <tag>\nsecond'}];
 for(const format of ['sbv','sub'])assert.deepEqual(parseSubtitles(serializeSubtitles(rows,format),'x.'+format).cues,rows);
 assert.throws(()=>serializeSubtitles(rows,'sub',{fps:0}),/fps/);
 assert.match(serializeSubtitles(rows,'ttml'),/begin="00:00:00\.320" end="00:00:02\.400">A &amp; B &lt;tag&gt;<br\/>second/);
});
test('BOM handling and explicit legacy encoding avoid silent corruption',()=>{
 assert.equal(readSubtitleBytes(Uint8Array.from([255,254,97,0,231,0])),'aç');
 assert.equal(readSubtitleBytes(Uint8Array.from([254,255,0,97,0,231])),'aç');
 assert.throws(()=>readSubtitleBytes(Uint8Array.from([0x80])));
 assert.equal(readSubtitleBytes(Uint8Array.from([0x80]),'Windows-1252'),'€');
});
test('atomic sync, invalid boundaries, overlap, reading warnings and reflow',()=>{
 const rows=withId([{start:.32,end:1.76,text:shown},{start:2.279,end:3.098,text:'short'},{start:3.6,end:4.879,text:'next'}]);
 const shifted=transformTimings(rows,c=>c.id>=2?[c.start+.2,c.end+.2]:[c.start,c.end],10);
 assert.deepEqual(shifted.map(c=>[c.start,c.end]),[[.32,1.76],[2.479,3.298],[3.8,5.079]]);
 assert.equal(transformTimings(rows,c=>[c.start-1,c.end-1],10),null);assert.equal(timing(0,.0001),null);assert.equal(timing(10,11,10),null);
 const overlap=subtitleIssues([rows[0],{...rows[1],start:1.5,end:2.1,text:'Unreasonably long long long long long long long long sentence'}]);
 assert.ok(overlap.get(1).includes('overlap'));assert.ok(overlap.get(2).includes('cps'));assert.ok(overlap.get(2).includes('line'));
 assert.equal(visualLines('quatro cinco seis sete',12),'quatro cinco\nseis sete');
});
