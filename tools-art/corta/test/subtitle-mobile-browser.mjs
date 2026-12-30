import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir, mkdtemp} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
const origin=process.env.QA_URL||'http://127.0.0.1:9473';
const proof=process.env.QA_EVIDENCE||await mkdtemp(join(tmpdir(),'sub-mobile-'));await mkdir(proof,{recursive:true});
const media=join(proof,'editor-mobile-fixture.mp4');execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-f','lavfi','-i','testsrc2=size=640x360:rate=24:duration=8','-f','lavfi','-i','sine=frequency=300:duration=8','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',media]);
const sample=Array.from({length:51},(_,i)=>`${i+1}\n00:00:0${Math.floor(i/8)},${String(i%8*100).padStart(3,'0')} --> 00:00:0${Math.floor(i/8)+1},000\nCue ${i+1}: texto para o editor.\n`).join('\n');
const file={name:'mobile.srt',mimeType:'text/plain',buffer:Buffer.from(sample)};
const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[],uploads=[];
function button(parent,name){return parent.getByRole('button',{name,exact:true})}
async function viewport(p,root,{stage=true}={}){
 const bounds=await root.evaluate(el=>{const r=el.getBoundingClientRect(),v=visualViewport;return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,w:v.width,h:v.height,y:v.offsetTop,doc:document.documentElement.scrollWidth,iw:innerWidth}});
 assert.ok(bounds.left>=-1&&bounds.right<=bounds.w+1,JSON.stringify(bounds));assert.ok(bounds.doc<=bounds.iw+1,JSON.stringify(bounds));assert.ok(bounds.top>=bounds.y-1&&bounds.bottom<=bounds.y+bounds.h+1,JSON.stringify(bounds));
 const edit=await root.getByRole('textbox',{name:'Text',exact:true}).boundingBox();assert.ok(edit&&edit.y>=bounds.top&&edit.y+edit.height<=bounds.bottom+2,JSON.stringify({edit,bounds}));
 if(stage){const preview=await root.locator('.sub-stage').boundingBox();assert.ok(preview&&preview.height>=10,JSON.stringify({preview,bounds}))}
}
async function gesture(cdp,handle,dy,dx=0){
 const r=await handle.boundingBox();const x=r.x+r.width/2,y=r.y+r.height/2;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 for(const frac of [.3,.6,1])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*frac,y:y+dy*frac}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
async function run(width,height,embedded){
 const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'en-US',reducedMotion:'reduce',serviceWorkers:'block'});
 await c.addInitScript(()=>{try{localStorage.setItem('vo-locale','en')}catch{}});
 await c.route('**/*',r=>{const req=r.request(),u=new URL(req.url());if(u.origin!==new URL(origin).origin)return r.abort();if(!['GET','HEAD'].includes(req.method())||req.postData()){uploads.push(req.url());return r.abort()}return r.continue()});
 const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));const cdp=await c.newCDPSession(p);
 await p.goto(origin+'/ferramentas/'+(embedded?'reels/':'legendas/'),{waitUntil:'domcontentloaded'});
 if(embedded){await p.locator('#corta-app-root[aria-busy=false]').waitFor({timeout:19000});await p.locator('#file').setInputFiles(media);await p.locator('#srt').setInputFiles(file);await button(p,'Advanced subtitle editor').tap()}
 const root=p.locator('.sub-workspace');await p.waitForFunction(()=>document.querySelector('.sub-workspace')?.getAttribute('lang')==='en');
 if(!embedded){await root.locator('input[type=file][accept^=".srt"]').setInputFiles(file);await root.locator('input[type=file][accept^="video"]').setInputFiles(media)}
 const list=root.locator('.sub-table-scroll'), text=root.getByRole('textbox',{name:'Text',exact:true}),handle=root.locator('.sub-mobile-handle');
 await root.locator('.sub-table tbody tr').first().waitFor();await viewport(p,root);
 const initial=await root.locator('.sub-stage').boundingBox();
 await gesture(cdp,handle,-82);await root.locator('.sub-mobile-handle[aria-pressed=true]').waitFor();assert.ok((await root.locator('.sub-stage').boundingBox()).height<initial.height);
 await gesture(cdp,handle,75);await root.locator('.sub-mobile-handle[aria-pressed=false]').waitFor();
 await gesture(cdp,handle,-24,28);assert.equal(await handle.getAttribute('aria-pressed'),'false');
 const docScroll=await p.evaluate(()=>scrollY);await list.evaluate(el=>{el.scrollTop=el.scrollHeight});assert.ok(await list.evaluate(el=>el.scrollTop>125));assert.equal(await p.evaluate(()=>scrollY),docScroll);
 await list.locator('tbody tr').last().locator('button').tap();await text.fill('Mobile keeps the selected edit.');
 await button(root.locator('.sub-mobile-bar'),'Waveform').tap();await root.locator('.sub-wave').waitFor();await root.getByRole('slider',{name:'Timeline position',exact:true}).waitFor();await viewport(p,root);
 await button(root.locator('.sub-mobile-bar'),'Cues').tap();assert.equal(await text.inputValue(),'Mobile keeps the selected edit.');
 await button(root,'Editor tools').tap();await root.locator('.sub-chrome').waitFor();await button(root,'Subtitle styles').tap();await button(root,'High contrast').tap();await button(root,'Close panel').tap();await viewport(p,root);
 // Desktop Chromium cannot summon the OS soft keyboard. Keep the field genuinely focused
 // and simulate its visual viewport reduction; do not mislabel this as a device keyboard run.
 await text.focus();await p.setViewportSize({width,height:Math.min(345,height-150)});await root.locator('xpath=self::*[contains(@class,"sub-keyboard-open")]').waitFor();
 await viewport(p,root,{stage:false});await p.keyboard.insertText(' + keyboard');assert.match(await text.inputValue(),/\+ keyboard/);
 if(width===390)await p.screenshot({path:join(proof,`subtitle-mobile-keyboard-sim-${embedded?'corta':'solo'}.png`)});
 await p.setViewportSize({width,height});await text.blur();await viewport(p,root);await root.locator('.sub-table tbody tr.selected').waitFor();
 if(width===390)await p.screenshot({path:join(proof,`subtitle-mobile-fixed-${embedded?'corta':'solo'}.png`)});
 if(embedded){await button(root,'Apply to reels').tap();await button(root,'Return to reel').tap();await p.locator('.corta-subtitle-dialog:not([open])').waitFor({state:'attached'});await button(p,'Advanced subtitle editor').tap();assert.match(await text.inputValue(),/\+ keyboard/)}
 await c.close();console.log(`PASS ${embedded?'Corta':'standalone'} ${width}×${height}: fixed viewport, cue scroll, touch threshold, waveform tab, simulated soft key viewport`);
}
try{for(const [w,h] of [[320,568],[390,844],[600,720]]){await run(w,h,false);await run(w,h,true)}assert.deepEqual(errors,[]);assert.deepEqual(uploads,[]);console.log(`Evidence ${proof}`)}finally{await b.close()}
