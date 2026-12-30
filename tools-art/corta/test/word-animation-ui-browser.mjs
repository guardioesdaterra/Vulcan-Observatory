import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {readFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
const site=process.env.QA_URL||'http://127.0.0.1:9477',proof=process.env.QA_EVIDENCE||'/tmp/subtitle-animation-controls';
await mkdir(proof,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const file=(name,b)=>({name,mimeType:'text/plain',buffer:Buffer.from(b)});
const exact=(p,name)=>p.getByRole('button',{name,exact:true});
const modes=['auto','word','off'];
try{
 for(const embed of [false,true]){
  const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,allowDownloads:true,serviceWorkers:'block'});
  await c.addInitScript(()=>localStorage.setItem('vo-locale','en'));
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(site+'/ferramentas/'+(embed?'reels/':'legendas/'),{waitUntil:'domcontentloaded'});
  if(embed){await p.locator('#corta-app-root[aria-busy=false]').waitFor();await p.locator('#file').setInputFiles('/tmp/review/subtitle-english-fixture.mp4');await p.locator('#srt').setInputFiles(file('local.srt','1\n00:00:00,100 --> 00:00:02,700\nCafé vulcão!'));await exact(p,'Advanced subtitle editor').tap();}
  const r=p.locator('.sub-workspace');await p.waitForFunction(()=>document.querySelector('.sub-workspace')?.getAttribute('lang')==='en');
  const input=r.locator('input[type=file][accept^=".srt"]');
  if(!embed)await input.setInputFiles(file('local.srt','1\n00:00:00,100 --> 00:00:02,700\nCafé vulcão!'));
  const open=async()=>{if((await exact(r,'Editor tools').getAttribute('aria-expanded'))!=='true')await exact(r,'Editor tools').tap();await exact(r,'Subtitle styles').tap();};
  await open();const panel=r.getByRole('dialog',{name:'Subtitle styles'}), select=panel.getByRole('combobox',{name:'Caption animation'});
  await select.waitFor();assert.deepEqual(await select.locator('option').evaluateAll(ns=>ns.map(n=>n.value)),modes);
  assert.match(await panel.getByTestId('word-timing-source').textContent(),/without audio alignment/);
  assert.equal(await panel.locator('.sub-style-grid button').count(),embed?15:14);
  await exact(panel,'Violet card').tap();await select.selectOption('word');assert.equal(await exact(panel,'Violet card').getAttribute('aria-pressed'),'true');
  await p.screenshot({path:join(proof,`animated-styles-${embed?'corta':'standalone'}-390.png`)});
  await exact(panel,'Close panel').tap();
  if(embed){await exact(r,'Apply to reels').tap();await exact(r,'Return to reel').tap();await p.locator('.corta-subtitle-dialog:not([open])').waitFor({state:'attached'});await exact(p,'Advanced subtitle editor').tap();await open();assert.equal(await select.inputValue(),'word');assert.equal(await exact(panel,'Violet card').getAttribute('aria-pressed'),'true');}
  else {
   await input.setInputFiles(file('local.legendas.json',JSON.stringify({version:1,format:'srt',sourceFormat:'srt',filename:'fixture',captionStyle:'cartela-violeta',captionAnimation:'word',cues:[{start:.1,end:2.7,text:'Café vulcão!',words:[{start:.1,end:1,text:'Café'},{start:1.1,end:2.5,text:'vulcão'}]}]})));
   const replace=exact(r,'Replace');if(await replace.isVisible())await replace.tap();await open();assert.match(await panel.getByTestId('word-timing-source').textContent(),/audio transcription/);assert.equal(await select.inputValue(),'word');
  }
  assert.deepEqual(errs,[]);await c.close();console.log(`PASS ${embed?'Corta':'standalone'} 390px: all choices reachable, word animation persists, timing source explicit.`);
 }
}finally{await b.close();}
