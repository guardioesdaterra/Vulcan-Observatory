import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource-variable/inter-tight/wght.css';
import '@fontsource-variable/oswald/wght.css';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-600.css';
import '@fontsource/noto-sans/latin-700.css';
import '@fontsource/noto-sans/latin-800.css';
import '@fontsource/noto-sans/latin-900.css';
import '@fontsource/noto-serif-display/latin-600.css';
import './site.css';
import {analyze,openLocal,outputSpec,renderToFile,previewCanvas,MAX_REEL} from './media.js';
import {planNames} from './destination.mjs';
import {clamp,phrases,suggestTopics,makeTimeline,intervalDuration,remapCaptions,srt,parseSrt} from './planner.mjs';
// Dentro do site (/ferramentas/reels/?embed=1) o cabecalho e a navegacao sao os do
// Observatorio, montados na pagina: o app nao repete a barra.
if (new URLSearchParams(location.search).has('embed')) document.documentElement.classList.add('embed');
const $=id=>document.getElementById(id), show=(id,yes=true)=>{$(id).hidden=!yes;};
const video=$('video'), frame=$('frame');
const canSave=()=>window.isSecureContext&&typeof window.showDirectoryPicker==='function'&&typeof OffscreenCanvas==='function';
const caps={media:null,clips:[],words:[],silences:[],verifiedQuiet:[],cues:[],selected:null,caption:null,op:null,preview:0,busy:false,url:null,next:1,generated:[],silenceMeasured:false};
const F='pt-BR';
const num=(v,d=2)=>v.toLocaleString(F,{maximumFractionDigits:d});
const sec=(s)=>{const n=Math.floor(s);return n<3600?`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`:`${Math.floor(n/3600)}:${String(Math.floor(n/60)%60).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;};
const errorMessage=e=>e?.message||'Não foi possível concluir.';
const current=()=>caps.clips.find(c=>c.id===caps.selected);
const add=id=>document.createElement(id);
const set=(id,s)=>{$(id).textContent=s;};
const replaceOptions=(el,list)=>el.replaceChildren(...list);
const errs=['error','export-error'];
function flash(id,text){set(id,text);show(id,!!text);}
function setBusy(value){
 caps.busy=value;
 for(const id of ['pick','file','language','threshold','analyze','silences','new-clip','import-sub','srt','start','end','title','credit','call','fit','set-start','set-end','photos','photo-credit','poster','clear-photos','clear-poster','delete-clip','remove-silence','size','save-srt'])$(id).disabled=value;
 $('caption-edit').disabled=value||!caps.caption;
 for(const x of document.querySelectorAll('.clip-select,.clip-row input,.caption-list button'))x.disabled=value;
 updateSummary();
}
function updateStep(n){document.querySelectorAll('.steps a').forEach((node,i)=>{if(i===n)node.setAttribute('aria-current','step');else node.removeAttribute('aria-current');});}
function make(plan){return {...plan,id:`clip-${caps.next++}`,credit:'',fit:'cover',photos:[],photoCredit:'',poster:null,captionStyle:'template',captionAnimation:'auto'};}
function untilEnd(value){return clamp(value,0,caps.media?.duration??Infinity);}
function validate(c){return Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.start>=0&&c.end<=caps.media.duration+.015&&c.end-c.start>=.5;}
const validCues=(c)=>caps.cues.filter(x=>x.end>c.start&&x.start<c.end);
function timeline(c){
 const protectedWords=caps.words.length?caps.words:caps.cues.map(x=>({start:x.start,end:x.end}));
 return makeTimeline({start:untilEnd(c.start),end:untilEnd(c.end)},caps.silences,protectedWords,$('remove-silence').checked,caps.verifiedQuiet);
}
function updateSummary(){
 const valid=caps.clips.filter(c=>c.enabled);
 show('browser-warning',!canSave());
 set('clip-count',`${valid.length} ${valid.length===1?'REEL MARCADO':'REELS MARCADOS'}`);
 const c=current();
 set('selected-info',c?(validate(c)?(()=>{const before=c.end-c.start,after=intervalDuration(timeline(c)),delta=before-after;return `${num(after,1)} s previstos${delta>.05?` · ${num(delta,1)} s de pausas aparadas`:''}${after>MAX_REEL?' · Divida trechos acima de 3 minutos antes de exportar.':''}${$('remove-silence').checked&&!caps.silenceMeasured?' · Detecte as pausas para apará-las.':''}`;})():'O fim precisa estar ao menos 0,5 s depois do início e dentro do vídeo.'):'');
 $('save').disabled=!canSave()||!valid.length||caps.busy;
 set('compat',canSave()?'MP4 quando o navegador oferece vídeo H.264; WebM nos demais navegadores compatíveis.':'Para salvar diretamente numa pasta, abra esta página em uma janela própria do Chrome ou Edge atualizado no computador. Outros navegadores podem abrir o editor, mas não salvar na pasta.');
}
function updateList(){
 const items=caps.clips.map((c,i)=>{const row=add('div'),check=add('input'),button=add('button'),text=add('span'),detail=add('small');row.className='clip-row';check.type='checkbox';check.checked=c.enabled;check.disabled=caps.busy;check.setAttribute('aria-label',`Incluir reel ${i+1} ao salvar`);check.addEventListener('change',()=>{c.enabled=check.checked;updateSummary();});button.type='button';button.className='clip-select';button.dataset.id=c.id;button.disabled=caps.busy;button.setAttribute('aria-pressed',c.id===caps.selected?'true':'false');text.textContent=`${String(i+1).padStart(2,'0')} · ${c.title||'Sem título'}`;detail.textContent=validate(c)?`${sec(c.start)} – ${sec(c.end)}${c.oversize?' · revisar duração':''}`:'Ajuste o tempo do corte';button.append(text,detail);button.addEventListener('click',()=>select(c.id,true));row.append(check,button);return row;});
 if(!items.length){const msg=add('p');msg.className='small';msg.textContent='Nenhum corte ainda. Use “Novo corte” ou detecte os temas acima.';items.push(msg);}
 replaceOptions($('clip-list'),items);updateSummary();
}
function updateCaptionList(){
 const c=current();const list=c?validCues(c):[];
 set('caption-count',`(${list.length})`);
 $('caption-edit').disabled=caps.busy||!caps.caption;
 if(!list.length){const p=add('p');p.className='small';p.textContent='Não há legendas neste trecho. Rode a análise de fala ou abra um SRT.';replaceOptions($('caption-list'),[p]);return;}
 replaceOptions($('caption-list'),list.map(cue=>{const b=add('button'),s=add('small'),v=add('span');b.type='button';b.setAttribute('aria-pressed',cue===caps.caption?'true':'false');b.disabled=caps.busy;s.textContent=sec(cue.start);v.textContent=cue.text||'(vazio)';b.append(s,v);b.addEventListener('click',()=>{caps.caption=cue;$('caption-edit').value=cue.text;updateCaptionList();$('caption-edit').focus({preventScroll:true});seek(cue.start+.1);});return b;}));
}
function seek(t){if(!caps.media)return;video.pause();try{video.currentTime=untilEnd(t);}catch{};requestPreview(t);}
function select(id,go=false){
 caps.selected=id;caps.caption=null;const c=current();show('edit-fields',!!c);
 if(c){
  for(const id of ['start','end','title','credit','call','fit','photo-credit'])$(id).value=id==='photo-credit'?c.photoCredit:id==='start'||id==='end'?Number.isFinite(c[id])?c[id].toFixed(2):'':c[id]??'';
  $('caption-style').value=c.captionStyle||'template';$('caption-animation').value=c.captionAnimation||'auto';
  $('photos').value='';$('poster').value='';$('caption-edit').value='';
  if(go&&validate(c))seek(c.start+.13);else requestPreview();
 }else requestPreview();
 updateList();updateCaptionList();
 if(go&&id)$('clip-list').querySelector(`[data-id="${id}"]`)?.focus({preventScroll:true});
}
let previewTimer=0;
function requestPreview(t){
 const version=++caps.preview;clearTimeout(previewTimer);
 previewTimer=setTimeout(async()=>{
  if(!caps.media)return;
  const associated=current();const at=clamp(t??video.currentTime??0,0,Math.max(0,caps.media.duration-.02));
  const c=associated?{...associated,renderDuration:validate(associated)?intervalDuration(timeline(associated)):30}:{start:0,title:'',fit:'cover',captionStyle:$('caption-style').value,captionAnimation:$('caption-animation').value};
  try{
   const tmp=document.createElement('canvas');tmp.width=frame.width;tmp.height=frame.height;
   await previewCanvas(caps.media,c,at,tmp,caps.cues);
   if(version!==caps.preview)return;
   frame.getContext('2d').drawImage(tmp,0,0);set('preview-help',`Vídeo de origem · ${sec(at)}. Esta é uma prévia de quadro, não o reel final.`);
  }catch{if(version===caps.preview)set('preview-help','A prévia do quadro não está disponível nesta posição.');}
 },90);
}
async function loadFile(file){
 if(!file||caps.busy)return;
 errs.forEach(id=>flash(id,''));setBusy(true);show('operation');show('cancel',false);set('status','Abrindo vídeo local…');$('progress').removeAttribute('value');
 try{
  const m=await openLocal(file);caps.media?.input.dispose();if(caps.url)URL.revokeObjectURL(caps.url);
  caps.media=m;caps.url=URL.createObjectURL(file);video.src=caps.url;caps.clips.forEach(c=>{c.photos.forEach(x=>x.close());c.poster?.close();});
  Object.assign(caps,{clips:[],words:[],silences:[],verifiedQuiet:[],cues:[],generated:[],silenceMeasured:false});
  set('file-name',file.name);set('file-info',`${sec(m.duration)} de vídeo · ${num(file.size/1048576,1)} MB${m.audio?'':' · Sem faixa de áudio'}`);
  backendView();show('source-ready');show('editor');show('add-suggested',false);show('empty',false);show('export-result',false);select(null);updateStep(1);requestPreview(0);
 }catch(e){flash('error',errorMessage(e));}finally{setBusy(false);show('operation',false);}
}
$('pick').addEventListener('click',async()=>{
 if(typeof window.showOpenFilePicker!=='function')return $('file').click();
 let handles;
 try{handles=await window.showOpenFilePicker({multiple:false,types:[{description:'Vídeo',accept:{'video/*':['.mp4','.mov','.webm','.mkv','.m4v','.avi','.ts']}}]});}
 catch(e){if(e.name==='AbortError')return;if(e.name==='SecurityError')return $('file').click();flash('error',errorMessage(e));return;}
 if(handles?.[0])try{await loadFile(await handles[0].getFile());}catch(e){flash('error',errorMessage(e));}
});
$('file').addEventListener('change',()=>{const file=$('file').files[0];$('file').value='';loadFile(file);});
for(const evt of ['dragover','dragleave','drop'])$('drop').addEventListener(evt,e=>{e.preventDefault();$('drop').classList.toggle('drag',evt==='dragover'&&!caps.busy);if(evt==='drop')loadFile(e.dataTransfer?.files?.[0]);});
video.addEventListener('seeked',()=>requestPreview());video.addEventListener('loadeddata',()=>requestPreview());video.addEventListener('pause',()=>requestPreview());
function operation(progress,txt){$('progress').value=progress;set('status',txt);}
function backendView({mode,phase,reason}={}){
 const el=$('backend');
 el.dataset.mode=mode||'auto';el.dataset.phase=phase||'idle';el.dataset.reason=reason||'';
 const name=mode==='webgpu'?'GPU · WebGPU (FP16)':'CPU · WebAssembly';
 let label='Transcrição automática: tenta GPU e usa CPU quando necessário.';
 if(phase==='loading')label=mode==='webgpu'?'Verificando GPU e preparando o modelo WebGPU (FP16)…':reason==='gpu-error'?'GPU não conseguiu continuar. Preparando CPU (WebAssembly)…':'Preparando transcrição na CPU (WebAssembly)…';
 if(phase==='ready')label=mode==='webgpu'?`Transcrição: ${name}`:reason==='gpu-error'?`Transcrição: ${name}. A GPU não conseguiu continuar.`:`Transcrição: ${name}. WebGPU FP16 indisponível.`;
 if(phase==='incomplete')label='Transcrição não concluída. Você pode tentar novamente.';
 el.querySelector('span').textContent=label;
}
async function doAnalyze(transcribe){
 if(!caps.media||caps.busy)return;
 if(!caps.media.audio){flash('error','Este vídeo não tem faixa de áudio. Monte os cortes manualmente ou importe um arquivo SRT.');return;}
 flash('error','');setBusy(true);show('operation');show('cancel');
 const controller=new AbortController();caps.op=controller;
 try{
  const out=await analyze(caps.media,{language:$('language').value,level:Number($('threshold').value),transcribe,signal:controller.signal,onProgress:operation,onBackend:backendView});
  caps.silences=out.silences;caps.verifiedQuiet=out.verifiedQuiet;caps.silenceMeasured=true;
  if(transcribe){
   if(out.words.length){
    caps.words=out.words;caps.cues=phrases(out.words);const suggested=suggestTopics(out.words,{duration:caps.media.duration}).map(make);
    if(!caps.clips.length){caps.clips=suggested;select(caps.clips[0]?.id,true);}
    else {caps.generated=suggested;show('add-suggested',!!suggested.length);select(caps.selected);}
    operation(1,`${caps.cues.length} ${caps.cues.length===1?'legenda':'legendas'}, ${suggested.length} ${suggested.length===1?'sugestão de corte':'sugestões de corte'} e ${caps.silences.length} ${caps.silences.length===1?'pausa detectada':'pausas detectadas'}. São sugestões: confira cada corte e legenda antes de salvar.`);
   }else{operation(1,'Não encontrei fala suficiente para sugerir temas. Você ainda pode fazer cortes manuais ou abrir um SRT.');}
  }else operation(1,`${caps.silences.length} pausas detectadas. Revise a duração dos cortes.`);
 }catch(e){if(transcribe)backendView({phase:'incomplete'});show('operation',false);if(e.name==='AbortError'){show('operation');operation(0,'Análise cancelada.');}else flash('error',`Não consegui terminar a análise local. Pode tentar novamente, abrir um SRT ou editar manualmente. ${errorMessage(e)}`);}
 finally{show('cancel',false);caps.op=null;setBusy(false);}
}
$('analyze').addEventListener('click',()=>doAnalyze(true));$('silences').addEventListener('click',()=>doAnalyze(false));$('cancel').addEventListener('click',()=>caps.op?.abort());
$('add-suggested').addEventListener('click',()=>{if(caps.busy||!caps.generated.length)return;caps.clips.push(...caps.generated);const id=caps.generated[0]?.id;caps.generated=[];show('add-suggested',false);select(id,true);});
$('new-clip').addEventListener('click',()=>{const m=caps.media;if(!m||caps.busy)return;const start=clamp(video.currentTime||0,0,m.duration-.5),end=Math.min(start+60,m.duration);const c=make({start,end,title:`Reel ${caps.clips.length+1}`,call:'',enabled:true});caps.clips.push(c);select(c.id,true);});
// Estúdio de legendas (/ferramentas/legendas/) numa moldura: o botão "Aplicar aos
// reels" devolve as falas por postMessage e elas entram na lista deste vídeo.
const legendasOverlay=$('legendas-overlay'),legendasFrame=$('legendas-frame');
function abrirLegendas(){
 if(!caps.media){flash('error','Abra um vídeo antes de usar o Estúdio de legendas.');return;}
 flash('error','');
 const url=new URL('/ferramentas/legendas/',location.href);
 url.searchParams.set('embed','1');
 // O Estúdio de legendas entra em português, como o resto do Corta.
 url.searchParams.set('lang','pt');
 legendasFrame.src=url.href;
 legendasOverlay.hidden=false;
}
function fecharLegendas(){legendasOverlay.hidden=true;legendasFrame.src='about:blank';}
$('open-legendas').addEventListener('click',abrirLegendas);
$('close-legendas').addEventListener('click',fecharLegendas);
function enviarMidia(){
 if(!caps.media||legendasFrame.src==='about:blank')return;
 try{legendasFrame.contentWindow?.postMessage({tipo:'vo-legendas-midia',file:caps.media.file,duration:caps.media.duration},location.origin);}catch(_){}
}
function enviarLegendasIniciais(){
 if(legendasFrame.src==='about:blank')return;
 try{legendasFrame.contentWindow?.postMessage({tipo:'vo-legendas-iniciais',cues:caps.cues.map(({start,end,text})=>({start,end,text}))},location.origin);}catch(_){}
}
window.addEventListener('message',(e)=>{
 if(e.origin!==location.origin)return;
 const data=e.data||{};
 if(data.tipo==='vo-legendas-pronto'){enviarMidia();enviarLegendasIniciais();return;}
 if(data.tipo!=='vo-legendas'||!Array.isArray(data.cues))return;
 if(!caps.media){flash('error','Abra um vídeo antes de aplicar as legendas do Estúdio.');return;}
 const cues=data.cues.map(c=>({start:Number(c.start),end:Number(c.end),text:String(c.text||'')})).filter(c=>Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.end>c.start&&c.text.trim());
 if(!cues.length){flash('error','O Estúdio não devolveu falas com texto e tempo.');return;}
 caps.cues=cues;caps.caption=null;
 // O Estúdio de legendas manda o estilo escolhido junto com as falas.
 const estilo=typeof data.captionStyle==='string'?data.captionStyle:null,anim=typeof data.captionAnimation==='string'?data.captionAnimation:null;
 if(estilo||anim)for(const clip of caps.clips){if(estilo)clip.captionStyle=estilo;if(anim)clip.captionAnimation=anim;}
 // Sem corte marcado não existe onde mostrar as legendas: cria um corte com o vídeo inteiro.
 if(!caps.clips.length){const c=make({start:0,end:caps.media?.duration??cues.at(-1).end,title:'Vídeo com legendas',call:'',enabled:true});caps.clips.push(c);caps.selected=c.id;}
 select(caps.selected);updateCaptionList();requestPreview();
 fecharLegendas();
 show('operation');operation(1,`${cues.length} ${cues.length===1?'legenda veio':'legendas vieram'} do Estúdio. Confira cada trecho antes de salvar.`);
});
$('import-sub').addEventListener('click',()=>$('srt').click());
$('srt').addEventListener('change',async()=>{
 const file=$('srt').files[0];$('srt').value='';if(!file||!caps.media||caps.busy)return;
 try{
  if(file.size>4*1024**2)throw Error('Abra um SRT de até 4 MB.');
  const cues=parseSrt(await file.text(),caps.media.duration);if(!cues.length)throw Error('O SRT não tem legendas válidas nesta duração.');
  caps.words=[];caps.cues=cues;caps.caption=null;select(caps.selected);flash('error','');show('operation');operation(1,`${cues.length} legendas do SRT foram abertas para este vídeo.`);
 }catch(e){flash('error',errorMessage(e));}
});
for(const id of ['title','credit','call','fit','photo-credit','caption-style','caption-animation'])$(id).addEventListener('input',()=>{
 if(caps.busy)return;
 const key=id==='photo-credit'?'photoCredit':id==='caption-style'?'captionStyle':id==='caption-animation'?'captionAnimation':id;
 const c=current();
 // Estilo e animação valem também sem corte selecionado: a prévia sintética usa os seletores.
 if(key==='captionStyle'||key==='captionAnimation'){if(c)c[key]=$(id).value;updateList();clearTimeout(previewTimer);requestPreview(video.currentTime);return;}
 if(!c)return;c[key]=$(id).value;updateList();requestPreview();
});
for(const id of ['start','end'])$(id).addEventListener('change',()=>{const c=current();if(!c||caps.busy)return;c[id]=$(id).valueAsNumber;updateList();updateCaptionList();if(Number.isFinite(c[id]))requestPreview(id==='start'?c.start+.13:Math.max(0,c.end-.16));});
for(const id of ['start','end'])$(`set-${id}`).addEventListener('click',()=>{const c=current();if(!c||caps.busy)return;c[id]=untilEnd(video.currentTime);$(id).value=c[id].toFixed(2);updateList();updateCaptionList();requestPreview();});
$('caption-edit').addEventListener('input',()=>{if(!caps.caption||caps.busy)return;caps.caption.text=$('caption-edit').value;const list=$('caption-list');const b=list.querySelector('[aria-pressed=true] span');if(b)b.textContent=caps.caption.text||'(vazio)';requestPreview();});
$('remove-silence').addEventListener('change',()=>{updateSummary();requestPreview();});
$('delete-clip').addEventListener('click',()=>{const c=current();if(!c||caps.busy)return;const i=caps.clips.indexOf(c);c.photos.forEach(p=>p.close());c.poster?.close();caps.clips.splice(i,1);const next=caps.clips[Math.min(i,caps.clips.length-1)];select(next?.id??null,!!next);if(!next)$('new-clip').focus();});
for(const id of ['photos','poster'])$(id).addEventListener('change',async()=>{
 const c=current();if(!c||caps.busy)return;const list=Array.from($(id).files);
 const images=[];try{
  if(!list.length)return;if(list.length>12)throw Error('Escolha até 12 fotos de uma vez.');if(list.some(f=>f.size>12*1024**2))throw Error('Use imagens de até 12 MB cada.');
  for(const f of list)images.push(await createImageBitmap(f,{resizeWidth:800,resizeQuality:'high'}));
  if(!caps.clips.includes(c)){images.forEach(f=>f.close());return;}
  if(id==='photos'){c.photos.forEach(x=>x.close());c.photos=images;}else{c.poster?.close();[c.poster]=images;}
  if(current()===c)requestPreview();flash('error','');
 }catch(e){images.forEach(f=>f.close());flash('error',`Não consegui abrir as imagens. ${errorMessage(e)}`);}
});
for(const id of ['photos','poster'])$(`clear-${id}`).addEventListener('click',()=>{const c=current();if(!c)return;if(id==='photos'){c.photos.forEach(p=>p.close());c.photos=[];}else{c.poster?.close();c.poster=null;}$(id).value='';requestPreview();});
const runId=()=>new Date().toISOString().slice(0,19).replace(/[-:T]/gu,'')+'-'+crypto.randomUUID().slice(0,8);
function exportStatus(done,text){$('export-bar').value=done;set('export-status',text);}
async function saveToFolder(){
 if(caps.busy||!caps.media||!canSave())return;
 const clips=caps.clips.filter(c=>c.enabled),invalid=clips.find(c=>!validate(c));
 flash('export-error','');
 if(invalid){flash('export-error',`Ajuste o início e o fim do corte “${invalid.title||'Sem título'}”.`);return;}
 const plans=clips.map(c=>({c,keep:timeline(c)}));const large=plans.find(p=>intervalDuration(p.keep)>MAX_REEL);
 if(large){flash('export-error',`Divida o corte “${large.c.title||'Sem título'}”. O limite por reel é de 3 minutos.`);return;}
 let folder;
 try{folder=await window.showDirectoryPicker({mode:'readwrite',id:'vulcan-reels-saida'});}catch(e){if(e.name==='AbortError'){show('export-progress');$('stop-export').disabled=true;exportStatus(0,'Nenhum arquivo foi salvo: o seletor foi fechado ou o acesso à pasta não foi concedido.');}else flash('export-error','Não consegui abrir a pasta: acesso não permitido. Escolha uma pasta pessoal em uma janela própria do Chrome ou Edge.');return;}
 if(!folder||!plans.length)return;
 const controller=new AbortController();caps.op=controller;const signal=controller.signal,stamp=runId();
 const done=[];
 setBusy(true);show('export-progress');show('export-result',false);$('stop-export').disabled=false;updateStep(2);exportStatus(0,`Preparando para salvar em ${folder.name}…`);
 try{
  if(folder.queryPermission&&(await folder.queryPermission({mode:'readwrite'}))!=='granted')throw Error('O navegador não concedeu permissão de escrita nesta pasta.');
  const width=Number($('size').value),height=Math.round(width*16/9),spec=await outputSpec(width,height,!!caps.media.audio);
  const names=await planNames(folder,clips,stamp,spec.extension,$('save-srt').checked);
  await Promise.all(['500','600','700','800','900'].map(w=>document.fonts.load(`${w} 32px "Noto Sans"`)).concat(['600','700'].map(w=>document.fonts.load(`${w} 32px "Noto Serif Display"`))));
  for(const [i,{c,keep}] of plans.entries()){
   signal.throwIfAborted();const {video:name,srt:srtName}=names[i];
   exportStatus(i/plans.length,`Salvando reel ${i+1} de ${plans.length} · ${spec.extension.toUpperCase()}`);
   const handle=await folder.getFileHandle(name,{create:true});
   // A unique run ID means an interrupted write never targets a prior reel.
   try{await renderToFile(caps.media,{...c,renderDuration:intervalDuration(keep)},keep,validCues(c),handle,spec,{width,height,signal,onProgress:n=>exportStatus((i+n)/plans.length,`Salvando reel ${i+1} de ${plans.length} · ${Math.floor(n*100)}%`)});}catch(e){await folder.removeEntry(name).catch(()=>{});throw e;}
   done.push(name);
   const shifted=remapCaptions(validCues(c),keep);
   if(srtName&&shifted.length){
    const fname=srtName,sub=await folder.getFileHandle(fname,{create:true}),writer=await sub.createWritable();
    try{await writer.write(srt(shifted));await writer.close();done.push(fname);}catch(e){await writer.abort().catch(()=>{});await folder.removeEntry(fname).catch(()=>{});throw e;}
   }
  }
  exportStatus(1,clips.length===1?'O reel foi salvo.':`Os ${clips.length} reels foram salvos.`);
 }catch(e){
  if(e.name==='AbortError')exportStatus(done.length/plans.length,'Exportação cancelada. Os arquivos já concluídos ficam na pasta.');
  else {exportStatus(0,'A exportação parou antes de terminar.');flash('export-error',`Não consegui salvar tudo. Confira o espaço e as permissões da pasta. ${errorMessage(e)}`);}
 }finally{
  $('stop-export').disabled=true;caps.op=null;setBusy(false);
  if(done.length){const head=add('p'),list=add('ul');head.textContent=`Salvo na pasta “${folder.name}”:`;for(const file of done){const item=add('li');item.textContent=file;list.append(item);}$('export-result').replaceChildren(head,list);show('export-result');}
 }
}
$('save').addEventListener('click',saveToFolder);$('stop-export').addEventListener('click',()=>{caps.op?.abort();$('stop-export').disabled=true;});
window.addEventListener('pagehide',()=>{caps.op?.abort();});
updateSummary();
