// Run against the generated Nuxt site. All uploaded inputs below are synthetic buffers/local files.
import assert from 'node:assert/strict';
import { readFile, mkdir, mkdtemp } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright-core';
const site = process.env.QA_URL || 'http://127.0.0.1:9472';
const evidence = process.env.QA_EVIDENCE || await mkdtemp(join(tmpdir(), 'corta-subtitle-proof-'));
const qaMedia = process.env.QA_SUBTITLE_MEDIA || join(evidence, 'synthetic-av.mp4');
await mkdir(evidence, {recursive:true});
if(!process.env.QA_SUBTITLE_MEDIA)execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-f','lavfi','-i','testsrc2=size=640x360:rate=24:duration=11','-f','lavfi','-i','aevalsrc=if(lt(mod(t\\,4)\\,2)\\,0.68*sin(2*PI*440*t)\\,0):s=44100:d=11','-c:v','libx264','-pix_fmt','yuv420p','-threads','2','-c:a','aac','-movflags','+faststart','-shortest',qaMedia]);
const sample='1\n00:00:00,320 --> 00:00:01,760\nThe right side, you can see.\n\n2\n00:00:02,279 --> 00:00:03,098\nWhat is what?\n\n3\n00:00:03,600 --> 00:00:04,879\nThe Colossus of Rhodes.\n\n4\n00:00:06,400 --> 00:00:08,400\nNo, the Colossus of Rhodes,\n\n5\n00:00:08,720 --> 00:00:10,640\nand it is here just for you.\n';
const buffer=(name,content)=>({name,mimeType:'text/plain',buffer:Buffer.from(content)});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:process.env.QA_HEADED!=='1',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-dawn-features=allow_unsafe_apis']});
const jsErrors=[],nonlocal=[],nonReads=[];
async function context(opts={}){
 const ctx=await browser.newContext({locale:'en-US',reducedMotion:'reduce',serviceWorkers:process.env.QA_SW==='allow'?'allow':'block',acceptDownloads:true,...opts});
 await ctx.addInitScript(()=>{localStorage.setItem('vo-locale','en')});
 await ctx.route('**/*',r=>{const req=r.request(),u=new URL(req.url());if(!['http:','https:'].includes(u.protocol))return r.continue();if(u.origin!==new URL(site).origin){nonlocal.push({method:req.method(),type:req.resourceType(),host:u.host});return r.abort()};if(!['GET','HEAD'].includes(req.method())||req.postData()){nonReads.push(req.url());return r.abort()};return r.continue()});
 ctx.on('page',p=>p.on('pageerror',e=>jsErrors.push(e.message)));
 return ctx;
}
const exact=(root,name)=>root.getByRole('button',{name,exact:true});
const editor=p=>p.locator('.sub-workspace');
const subInput=root=>root.locator('input[type=file][accept^=".srt"]');
const medInput=root=>root.locator('input[type=file][accept^="video"]');
const row=(root,i)=>root.locator('.sub-table tbody tr').nth(i);
const edit=root=>root.getByRole('textbox',{name:'Text',exact:true});
const status=root=>root.locator('.sub-status');
const clock=root=>root.getByTestId('playhead-time');
async function waitText(loc,re,timeout=8000){
 const deadline=Date.now()+timeout;
 let current='';while(Date.now()<deadline){current=await loc.textContent({timeout:1500}).catch(()=> '');if(re.test(current||''))return current;await new Promise(r=>setTimeout(r,55))}
 assert.fail(`Expected ${re}, got ${current}`);
}
async function english(p){await p.waitForFunction(()=>document.querySelector('.sub-workspace')?.getAttribute('lang')==='en',{timeout:15000})}
async function setSlider(locator,n){await locator.evaluate((o,v)=>{o.value=String(v);o.dispatchEvent(new Event('input',{bubbles:true}))},n)}
async function openEditorMenu(root,group,command){await exact(root.locator('.sub-menu-bar'),group).click();await exact(root.locator('.sub-menu-pop'),command).click()}
async function selectRow(root,i){await row(root,i).locator('button').click()}
async function save(page,root){const [download]=await Promise.all([page.waitForEvent('download'),exact(root.locator('.sub-toolbar'),'Download subtitles').click()]);return {name:download.suggestedFilename(),text:await readFile(await download.path(),'utf8')}}
async function viewportCheck(page){const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(overflow<=1,`Horizontal overflow ${overflow}`)}
try{
const ctx=await context({viewport:{width:1280,height:900}}),p=await ctx.newPage();
await p.goto(site+'/ferramentas/legendas/',{waitUntil:'domcontentloaded'});await english(p);
const root=editor(p);await root.getByRole('heading',{name:'Subtitle studio.'}).waitFor();
await viewportCheck(p);await root.locator('.sub-empty-list').waitFor();
for(const name of ['File','Edit','Tools','Spell check','Video','Synchronization','Translate','Options','Help']){
 const button=exact(root.locator('.sub-menu-bar'),name);await button.focus();await p.keyboard.press('ArrowDown');await root.locator('.sub-menu-pop').waitFor();await p.keyboard.press('Escape');assert.equal(await root.locator('.sub-menu-pop').count(),0);
}
await subInput(root).setInputFiles(buffer('capture.srt',sample));await waitText(status(root),/5 cues opened/);
assert.equal(await edit(root).inputValue(),'The right side, you can see.');await waitText(root.locator('.sub-text-fields'),/Chars\/sec: 19\.4/);
// Malformed input never replaces the loaded cues.
await subInput(root).setInputFiles(buffer('broken.srt','not a subtitle'));await waitText(status(root),/No valid subtitle/);assert.equal(await root.locator('.sub-table tbody tr').count(),5);
await exact(root.locator('.sub-toolbar'),'Find').click();await root.getByRole('searchbox',{name:'Find text'}).fill('Colossus');await exact(root,'Next match').click();assert.match(await edit(root).inputValue(),/Colossus/);await p.keyboard.press('Escape');
await exact(root.locator('.sub-toolbar'),'Replace').click();await root.getByRole('searchbox',{name:'Find text'}).fill('Colossus');await root.getByRole('textbox',{name:'Replace with'}).fill('Monument');await exact(root,'Replace all').click();await waitText(root.locator('.sub-dialog-message'),/2 matches/);await p.keyboard.press('Escape');
await openEditorMenu(root,'Edit','Undo');assert.match(await edit(root).inputValue(),/Colossus/);await openEditorMenu(root,'Edit','Redo');assert.match(await edit(root).inputValue(),/Monument/);
await selectRow(root,0);await exact(root,'Increase start').click();assert.equal(await root.getByRole('textbox',{name:'Cue start'}).inputValue(),'00:00:00.420');assert.equal(await root.getByRole('textbox',{name:'Cue end'}).inputValue(),'00:00:01.860');
await exact(root,'Increase duration').click();assert.equal(await root.getByRole('textbox',{name:'Cue end'}).inputValue(),'00:00:01.960');
await root.getByRole('textbox',{name:'Cue end'}).fill('0.100');await root.getByRole('textbox',{name:'Cue end'}).press('Enter');await waitText(status(root),/Invalid timing/);assert.equal(await root.getByRole('textbox',{name:'Cue end'}).inputValue(),'00:00:01.960');
await edit(root).fill('Two lines\nwith custom text.');await exact(root,'Join text lines').click();assert.equal(await edit(root).inputValue(),'Two lines with custom text.');await exact(root,'Italic').click();assert.match(await edit(root).inputValue(),/<i>Two lines/);
await edit(root).fill('Unnecessarily long line so that the text editor makes a pair of more readable lines.');await exact(root,'Balance lines').click();assert.match(await edit(root).inputValue(),/\n/);
await exact(root.locator('.sub-toolbar'),'New document').click();await exact(root,'Cancel').click();assert.match(await edit(root).inputValue(),/Unnecessarily/);
await root.getByRole('combobox',{name:'Output format'}).selectOption('vtt');const vtt=await save(p,root);assert.equal(vtt.name,'capture.vtt');assert.match(vtt.text,/WEBVTT[\s\S]*00:00:00\.420 --> 00:00:01\.960/);
await subInput(root).setInputFiles(buffer(vtt.name,vtt.text));await waitText(status(root),/5 cues opened/);
// Basic TTML import on the browser DOMParser path, then restore the pictured fixture.
await subInput(root).setInputFiles(buffer('basic.ttml','<tt xmlns="http://www.w3.org/ns/ttml"><body><div><p begin="0.5s" end="1.6s">A &amp; B<br/>two lines</p></div></body></tt>'));await waitText(status(root),/1 cues opened/);assert.equal(await edit(root).inputValue(),'A & B\ntwo lines');
await subInput(root).setInputFiles(buffer('sample.srt',sample));await waitText(status(root),/5 cues opened/);
await exact(root.locator('.sub-toolbar'),'Spell check').click();await root.locator('input[type=file][accept=".txt,.dic"]').setInputFiles(buffer('words.txt','the\nright\nside\nyou\ncan\nsee\nwhat\nis\n'));await waitText(root.locator('.sub-dialog-message'),/8 words/);await exact(root,'Next unknown word').click();await waitText(root.locator('.sub-dialog-message'),/Not in dictionary/);await p.keyboard.press('Escape');
await openEditorMenu(root,'Translate','Compare with local original');const selection=p.waitForEvent('filechooser');await exact(root,'Open original').click();await (await selection).setFiles(buffer('original.srt',sample.replace('The right side, you can see.','Original stays intact.')));await waitText(status(root),/5 original cues/);assert.match(await row(root,0).textContent(),/Original stays intact\./);
await openEditorMenu(root,'Translate','Compare with local original');await exact(root,'Remove original').click();
await exact(root.locator('.sub-toolbar'),'Layout').click();await root.getByRole('combobox',{name:'Workspace layout'}).selectOption('video');assert.ok(await root.evaluate(n=>n.classList.contains('sub-layout-video')));await root.getByRole('combobox',{name:'Workspace layout'}).selectOption('split');await p.keyboard.press('Escape');
await exact(root.locator('.sub-toolbar'),'Help').click();await root.getByRole('heading',{name:'Help and shortcuts'}).waitFor();await p.keyboard.press('Escape');
await medInput(root).setInputFiles(qaMedia);await waitText(root.getByTestId('wave-status'),/Real peaks/,25000);
const peakData=await root.locator('.sub-wave-view canvas').evaluate(c=>{
 const ctx=c.getContext('2d'), cols=[.10,.30,.50].map(f=>{const a=ctx.getImageData(Math.floor(c.width*f),0,3,c.height).data;return a.filter((n,i)=>i%4===3&&n>0).length});return cols;
});assert.ok(peakData[0]>10&&peakData[1]<peakData[0]/4&&peakData[2]>10,`Expected tone/silence/tone ${peakData}`);
await selectRow(root,0);await setSlider(root.getByRole('slider',{name:'Video position',exact:true}),2.319);await waitText(clock(root),/00:00:02\.319/);await waitText(root.locator('.sub-overlay'),/What is what/);assert.equal(await edit(root).inputValue(),'The right side, you can see.');
await p.screenshot({path:join(evidence,'subtitle-standalone-1280-en.png')});
await setSlider(root.getByRole('slider',{name:'Timeline position'}),2.6);await waitText(clock(root),/00:00:02\.600/);
await root.getByRole('combobox',{name:'Playback speed'}).selectOption('1.5');assert.equal(await root.locator('video').evaluate(v=>v.playbackRate),1.5);
await setSlider(root.getByRole('slider',{name:'Volume',exact:true}),.4);await exact(root,'Mute').click();assert.equal(await root.locator('video').evaluate(v=>v.muted),true);await exact(root,'Unmute').click();assert.deepEqual(await root.locator('video').evaluate(v=>[v.muted,v.volume]),[false,.4]);
await exact(root,'Play video').click();await exact(root,'Pause video').waitFor();await exact(root,'Stop and return to zero').click();await waitText(clock(root),/00:00:00\.000/);
await exact(root,'Preview fullscreen').click();await p.waitForFunction(()=>document.fullscreenElement?.classList.contains('sub-stage'));await p.evaluate(()=>document.exitFullscreen());
await exact(root,'Editor fullscreen').click();await p.waitForFunction(()=>document.fullscreenElement?.classList.contains('sub-workspace'));await p.evaluate(()=>document.exitFullscreen());
await setSlider(root.getByRole('slider',{name:'Horizontal zoom'}),2);await setSlider(root.getByRole('slider',{name:'Vertical amplitude'}),2);assert.deepEqual(await root.locator('.sub-slider output').allTextContents(),['200%','200%']);
await exact(root,'Waveform options').click();await exact(root,'Reset zoom and speed').click();assert.deepEqual(await root.locator('.sub-slider output').allTextContents(),['100%','100%']);await p.keyboard.press('Escape');
await selectRow(root,1);await setSlider(root.getByRole('slider',{name:'Video position',exact:true}),2.479);await exact(root,'Set start and shift following').click();await waitText(row(root,1),/00:00:02\.479/);await waitText(row(root,2),/00:00:03\.800/);await waitText(row(root,0),/00:00:00\.320/);
await openEditorMenu(root,'Edit','Undo');await waitText(row(root,1),/00:00:02\.279/);
const grip=root.locator('.sub-wave-cue').nth(1).locator('.sub-grip-end');const g=await grip.boundingBox();assert.ok(g);await p.mouse.move(g.x+g.width/2,g.y+g.height/2);await p.mouse.down();await p.mouse.move(g.x+g.width/2+24,g.y+g.height/2,{steps:6});await p.mouse.up();assert.notEqual(await root.getByRole('textbox',{name:'Cue end'}).inputValue(),'00:00:03.098');
await openEditorMenu(root,'Edit','Undo');await waitText(row(root,1),/00:00:03\.098/);
await setSlider(root.getByRole('slider',{name:'Video position',exact:true}),2.400);await exact(root,'Set start from playhead').click();await waitText(row(root,1),/00:00:02\.400/);
await setSlider(root.getByRole('slider',{name:'Video position',exact:true}),3.2);await exact(root,'Set end from playhead').click();await waitText(row(root,1),/00:00:03\.200/);
await exact(root,'Repeat cue').click();await waitText(clock(root),/00:00:02\./);await p.waitForTimeout(1100);const repeatTime=await root.locator('video').evaluate(v=>v.currentTime);assert.ok(repeatTime>=2.399&&repeatTime<3.3,`Repeat at ${repeatTime}`);await exact(root,'Stop and return to zero').click();
await exact(root,'Select playing cue').click();await setSlider(root.getByRole('slider',{name:'Video position',exact:true}),3.8);await waitText(row(root,2),/Monument|Colossus/);assert.equal(await row(root,2).getAttribute('class'),'selected playing');await exact(root,'Select playing cue').click();
await openEditorMenu(root,'Synchronization','Shift and two-point sync');await root.getByRole('spinbutton',{name:'Shift in seconds (+/−)'}).fill('.05');await exact(root,'Apply shift').click();await waitText(root.locator('.sub-dialog-message'),/Synchronization applied/);await p.keyboard.press('Escape');
await exact(root.locator('.sub-toolbar'),'Settings').click();await root.getByRole('checkbox',{name:/Restore draft/}).check();await p.keyboard.press('Escape');await selectRow(root,2);await edit(root).fill('Draft survives reload.');await p.waitForTimeout(330);await p.reload({waitUntil:'domcontentloaded'});await english(p);await waitText(status(root),/Draft restored/);assert.equal(await edit(root).inputValue(),'Draft survives reload.');assert.equal(await root.locator('video').getAttribute('src'),null);
await ctx.close();console.log('PASS standalone editor, formats, preview/playback/waveform/drag, keyboard, draft, blocked outbound');
// Responsive actual pixels, isolated fresh projects and reduced motion. The desktop shot above uses local synthetic media.
for(const width of [320,390,768]){
 const c=await context({viewport:{width,height:width===768?1024:900},isMobile:width<500,hasTouch:width<500});const q=await c.newPage();
 await q.goto(site+'/ferramentas/legendas/',{waitUntil:'domcontentloaded'});await english(q);const r=editor(q);await subInput(r).setInputFiles(buffer('mobile.srt',sample));await waitText(status(r),/5 cues opened/);await viewportCheck(q);
 if(width===390){await medInput(r).setInputFiles(qaMedia);await waitText(r.getByTestId('wave-status'),/Real peaks/,20000);await setSlider(r.getByRole('slider',{name:'Video position',exact:true}),2.319);await q.screenshot({path:join(evidence,'subtitle-standalone-390-en.png'),fullPage:true});}
 await c.close();
}
console.log('PASS 320/390/768 responsive layouts');
// Integrated Corta case: explicit Apply, clip offset, pause/resume editor, and real recording outputs.
const corte=await context({viewport:{width:1280,height:900}}),q=await corte.newPage();
await q.goto(site+'/ferramentas/reels/',{waitUntil:'domcontentloaded'});await q.locator('#corta-app-root[aria-busy=false]').waitFor({timeout:20000});
await q.locator('#corta-app-root #file').setInputFiles(qaMedia);await q.locator('#new-clip').waitFor();await q.locator('#new-clip').click();await q.locator('#start').fill('2');await q.locator('#start').dispatchEvent('change');await q.locator('#end').fill('6');await q.locator('#end').dispatchEvent('change');
await q.locator('#srt').setInputFiles(buffer('source.srt',sample));await exact(q,'Advanced subtitle editor').click();await english(q);const r=editor(q);await r.waitFor();await waitText(r.locator('.sub-cut-note'),/00:00:02\.000.*00:00:06\.000/);
await selectRow(r,1);await edit(r).fill('EDITED CUE FROM SOURCE');await exact(r,'Return to reel').click();assert.equal(await q.locator('#start').inputValue(),'2');assert.match(await q.locator('#caption-list').textContent(),/What is what/);
await exact(q,'Advanced subtitle editor').click();assert.equal(await edit(r).inputValue(),'EDITED CUE FROM SOURCE');await exact(r,'Apply to reels').click();await waitText(status(r),/Subtitles applied/);
await waitText(r.getByTestId('wave-status'),/Real peaks/,20000);await setSlider(r.getByRole('slider',{name:'Video position',exact:true}),2.45);await waitText(r.locator('.sub-overlay'),/EDITED CUE/);
await q.screenshot({path:join(evidence,'subtitle-corta-1280-en.png')});await q.keyboard.press('Escape');assert.equal(await q.locator('.corta-subtitle-dialog').evaluate(x=>x.open),false);
assert.match(await q.locator('#caption-list').textContent(),/EDITED CUE FROM SOURCE/);
await q.evaluate(()=>{
 window.__qaFiles={};window.showDirectoryPicker=async()=>({name:'isolated-fixture',queryPermission:async()=> 'granted',removeEntry:async n=>{delete window.__qaFiles[n]},getFileHandle:async(n,o)=>{
  if(!o?.create)throw new DOMException('missing','NotFoundError');return {createWritable:async()=>new WritableStream({write(item){const data=item?.data??item;(window.__qaFiles[n]??=[]).push(data)}})}
 }});
});
await q.locator('#size').selectOption({index:0});await q.locator('#save-srt').check();await q.locator('#save').click();await q.locator('#export-result:not([hidden])').waitFor({timeout:45000});
const output=await q.evaluate(async()=>await Promise.all(Object.entries(window.__qaFiles).map(async([n,items])=>{if(n.endsWith('.srt'))return {n,text:await new Blob(items).text()};const size=items.reduce((s,b)=>s+(b?.byteLength??b?.size??0),0);return {n,size};})));
const s=output.find(x=>x.n.endsWith('.srt'));assert.match(s?.text||'',/00:00:00,279 --> 00:00:01,098[\s\S]*EDITED CUE FROM SOURCE/);assert.ok(output.some(x=>/\.(mp4|webm)$/.test(x.n)&&x.size>1000),JSON.stringify(output));
await corte.close();
assert.deepEqual(nonReads,[]);assert.deepEqual(jsErrors,[]);console.log(`PASS Corta source-to-cut mapping, warm reopen, explicit Apply, real encoder output and offset SRT. Non-site requests blocked: ${nonlocal.length}; no body/non-GET site request. Evidence ${evidence}`);
}finally{await browser.close()}
