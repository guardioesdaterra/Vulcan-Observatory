import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
if(!process.env.QA_SPEECH_FILE)throw Error('Set QA_SPEECH_FILE to a local synthetic English video with clear spoken lines.');
const origin=process.env.QA_URL||'http://127.0.0.1:9472';
const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-dawn-features=allow_unsafe_apis']});
try{
 const ctx=await b.newContext({locale:'en-US',viewport:{width:390,height:900},serviceWorkers:'allow',reducedMotion:'reduce'});
 await ctx.addInitScript(()=>{try{localStorage.setItem('vo-locale','en')}catch{}});
 let localModels=0;const errors=[],writes=[];
 // Assert site-only weight retrieval separately from ordinary header/site GETs.
 await ctx.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin!==new URL(origin).origin)return route.abort();if(!['GET','HEAD'].includes(route.request().method())||route.request().postData()){writes.push(url.pathname);return route.abort()};return route.continue()});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.ok()&&r.url().startsWith(origin+'/ferramentas/reels/model/'))localModels++});
 await p.goto(origin+'/ferramentas/legendas/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('.sub-workspace')?.getAttribute('lang')==='en');
 await p.locator('.sub-workspace input[type=file][accept^="video"]').setInputFiles(process.env.QA_SPEECH_FILE);
 await p.locator('.sub-menu-bar').getByRole('button',{name:'Tools',exact:true}).click();await p.getByRole('button',{name:'Transcribe local media',exact:true}).click();
 await p.getByRole('combobox',{name:'Spoken language'}).selectOption('english');await p.getByRole('button',{name:'Generate captions',exact:true}).click();
 await p.getByText(/cues generated\. Review before using/).waitFor({timeout:95000});
 const count=await p.locator('.sub-table tbody tr').count(), backend=await p.locator('.sub-dialog').innerText();
 assert.ok(count>0);assert.equal(writes.length,0);assert.equal(errors.length,0);assert.ok(localModels>0,`No local model requests; ${backend}`);
 console.log(`PASS standalone English ASR: ${count} cues, ${localModels} same-origin model GETs, zero uploads`);
}finally{await b.close()}
