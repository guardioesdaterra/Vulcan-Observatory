import {mkdir,readFile,writeFile,copyFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname} from 'node:path';
const m=JSON.parse(await readFile(new URL('../weights.json',import.meta.url),'utf8'));
const manifest=JSON.stringify(m);
try {const old=JSON.parse(await readFile('public/model/manifest.json','utf8'));
 if(old.model!==m.model)await rm('public/model',{recursive:true,force:true});}
catch {await rm('public/model',{recursive:true,force:true});}
await mkdir('public/runtime',{recursive:true});
await Promise.all(['mjs','wasm','jsep.mjs','jsep.wasm'].map(ext=>copyFile(`node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.${ext}`, `public/runtime/ort-wasm-simd-threaded.${ext}`)));
for(const [file,info] of Object.entries(m.files)){
 const target=`public/model/${m.model}/${file}`;
 const parts=info.parts?Array.from({length:info.parts},(_,i)=>`${target}.part${i}`):[target];
 const hash=b=>createHash('sha256').update(b).digest('hex');
 try{
  const have=await Promise.all(parts.map(x=>readFile(x)));
  if(hash(Buffer.concat(have))===info.sha256)continue;
 }catch{}
 console.log(`Preparando Whisper: ${file}`);
 const response=await fetch(m.origin+file,{signal:AbortSignal.timeout(180000)});
 if(!response.ok)throw Error(`${file}: HTTP ${response.status}`);
 const bytes=Buffer.from(await response.arrayBuffer());
 if(bytes.length!==info.bytes||hash(bytes)!==info.sha256)throw Error(`Arquivo de modelo inválido: ${file}`);
 await mkdir(dirname(target),{recursive:true});
 if(info.parts)for(let i=0;i<info.parts;i++)await writeFile(parts[i],bytes.subarray(i*m.partBytes,(i+1)*m.partBytes));
 else await writeFile(target,bytes);
}
await writeFile('public/model/manifest.json',manifest);
