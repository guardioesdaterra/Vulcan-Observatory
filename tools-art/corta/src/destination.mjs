const clean=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/gu,'-').replace(/^-|-$/gu,'').slice(0,60)||'reel';
async function exists(folder,name){
 try{await folder.getFileHandle(name);return true;}
 catch(e){if(e.name==='NotFoundError')return false;if(e.name==='TypeMismatchError')return true;throw e;}
}
// All names are checked before the first video is rendered; a collision changes both file names as a pair.
// The File System Access API has no atomic create-if-absent; the batch stamp adds 32 random bits to the names.
export async function planNames(folder,items,stamp,extension,sidecars){
 const assigned=new Set(),out=[];
 for(const [i,item] of items.entries()){
  const root=`${String(i+1).padStart(2,'0')}-${clean(item.title)}-${stamp}`;
  let suffix=1;
  for(;;){
   const stem=suffix===1?root:`${root}-${suffix}`,video=`${stem}.${extension}`,srt=sidecars?`${stem}.srt`:null;
   if(!assigned.has(video)&&!(await exists(folder,video))&&(!srt||!assigned.has(srt)&&!(await exists(folder,srt)))){
    assigned.add(video);if(srt)assigned.add(srt);out.push({video,srt});break;
   }
   if(++suffix>1000)throw Error('Há nomes demais em conflito nesta pasta. Escolha outra pasta.');
  }
 }
 return out;
}
