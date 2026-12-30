import {spawn} from 'node:child_process';
import {cp, mkdir, rm, readFile, writeFile, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const source=fileURLToPath(new URL('../tools-art/corta/',import.meta.url));
const site=fileURLToPath(new URL('../.output/public/',import.meta.url));
const out=join(site, 'ferramentas/reels/app');
function run(...args){
 return new Promise((resolve,reject)=>{
  const child=spawn(process.platform==='win32'?'npm.cmd':'npm',args,{cwd:source,stdio:'inherit',shell:process.platform==='win32'});
  child.on('error',reject);child.on('exit',(code)=>code===0?resolve():reject(Error(`Corta: npm ${args.join(' ')} falhou (${code}).`)));
 });
}
await run('ci','--ignore-scripts','--no-audit','--no-fund');
await run('test');
await run('run','build');
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
await cp(join(source,'dist'),out,{recursive:true});
// studio-entry.json: o Estúdio de legendas (/ferramentas/legendas/) importa o
// transcribeFile daqui para transcrever com o mesmo modelo, sem duplicar pesos.
const assets=await readdir(join(out,'assets'));
const entryJs=assets.find((f)=>/^studio-entry-[\w-]+\.js$/.test(f));
const entryCss=assets.find((f)=>/^studio-entry-[\w-]+\.css$/.test(f));
if(!entryJs)throw Error('Corta: entrada studio-entry não foi gerada.');
await writeFile(join(out,'studio-entry.json'),JSON.stringify({js:`assets/${entryJs}`,css:entryCss?[`assets/${entryCss}`]:[]}));
console.log('Corta: studio-entry.json →',entryJs);
const licenseDir=join(out,'licencas');
await mkdir(licenseDir,{recursive:true});
for(const [pkg, name] of [['@huggingface/transformers','Transformers.js'],['mediabunny','Mediabunny'],['@mediabunny/aac-encoder','AAC-Encoder'],['@fontsource/noto-sans','Noto-Sans'],['@fontsource/noto-serif-display','Noto-Serif-Display'],['@fontsource/instrument-serif','Instrument-Serif'],['@fontsource-variable/inter-tight','Inter-Tight'],['@fontsource-variable/oswald','Oswald']])
 await cp(join(source,'node_modules',pkg,'LICENSE'),join(licenseDir,`${name}.txt`));
await cp(join(source,'node_modules/@mediabunny/aac-encoder/licenses/ffmpeg'),join(licenseDir,'FFmpeg'),{recursive:true});
await cp(join(source,'LEIA-ME.md'),join(licenseDir,'README.md'));
const page=join(out,'index.html');
let html=await readFile(page,'utf8');
const prefix=(process.env.NUXT_APP_BASE_URL||'/Vulcan-Observatory/').replace(/\/?$/,'/');
if(!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(prefix))throw Error('Base pública inválida para a navegação do Corta.');
html=html.replace(/href="https:\/\/vulcao\.org\/([a-z\/]*)" data-vulcao-route="([a-z\/]*)"/g,(whole,link,route)=>link===route?`href="${prefix}${route}" data-vulcao-route="${route}"`:whole);
html=html.replace('</head>','<link rel="canonical" href="https://vulcao.org/ferramentas/reels/"></head>');
await writeFile(page,html);
let headers='';
try{headers=await readFile(join(site,'_headers'),'utf8');}catch(e){if(e.code!=='ENOENT')throw e;}
if(!headers.includes('/ferramentas/reels/*'))await writeFile(join(site,'_headers'),`${headers.trimEnd()}\n/ferramentas/reels/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: no-referrer\n  Cross-Origin-Opener-Policy: same-origin\n/ferramentas/reels/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/ferramentas/reels/model/*\n  Cache-Control: public, max-age=86400\n`);
console.log('Estúdio Corta! incluído em /ferramentas/reels/.');
