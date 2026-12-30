<template>
  <section class="sub-wave" :aria-label="l('Linha do tempo de áudio', 'Audio timeline')">
    <div class="sub-wave-head"><b>{{ l('FORMA DE ONDA', 'WAVEFORM') }}</b><span data-testid="wave-status" role="status">{{ waveLabel }}</span><span class="sub-wave-key"><i /> {{ l('Legenda', 'Cue') }} <i /> {{ l('Reprodução', 'Playhead') }}</span></div>
    <div ref="surface" class="sub-wave-view" role="group" :aria-label="l('Trecho visível da linha do tempo', 'Visible timeline range')" tabindex="0" @pointerdown.self="jump" @keydown.left.self.prevent="emit('seek', clamp(time-.1,0,duration))" @keydown.right.self.prevent="emit('seek',clamp(time+.1,0,duration))">
      <canvas ref="canvas" aria-hidden="true" />
      <div v-for="tick in ticks" :key="tick" class="sub-tick" :style="{left: position(tick)}" aria-hidden="true"><span>{{ short(tick) }}</span></div>
      <div v-for="cue in visible" :key="cue.id" class="sub-wave-cue" :class="{ selected: cue.id === selected, playing: cue.start<=time && cue.end>time }" :style="cueStyle(cue)">
        <button class="sub-wave-label" type="button" :tabindex="cue.id === selected ? 0 : -1" :aria-label="l('Selecionar legenda', 'Select cue') + ' ' + plainSubtitle(cue.text)" @pointerdown="begin($event,cue,'move')" @keydown.enter.prevent="emit('select',cue.id)">{{ plainSubtitle(cue.text) || '…' }}</button>
        <button v-if="cue.start>=viewport" class="sub-grip sub-grip-start" type="button" tabindex="-1" :aria-label="l('Ajustar início', 'Adjust start')" @pointerdown="begin($event,cue,'start')" />
        <button v-if="cue.end<=viewport+span" class="sub-grip sub-grip-end" type="button" tabindex="-1" :aria-label="l('Ajustar fim', 'Adjust end')" @pointerdown="begin($event,cue,'end')" />
      </div>
      <span v-if="time>=viewport&&time<=viewport+span" class="sub-playhead" :style="{left:position(time)}" aria-hidden="true" />
      <span v-if="!file" class="sub-wave-placeholder">{{ l('Abra áudio ou vídeo para exibir a forma de onda', 'Open audio or video to draw its waveform') }}</span>
    </div>
    <div class="sub-wave-bar" role="group" :aria-label="l('Controles da linha do tempo', 'Timeline controls')">
      <button type="button" :aria-label="playing?l('Pausar','Pause'):l('Reproduzir','Play')" :title="playing?l('Pausar','Pause'):l('Reproduzir','Play')" :disabled="!file" @click="emit('play')"><SubtitleIcon :name="playing?'pause':'play'"/></button>
      <button type="button" :aria-pressed="repeat" :title="l('Repetir legenda','Repeat cue')" :aria-label="l('Repetir legenda','Repeat cue')" :disabled="!file||selected==null" @click="emit('repeat')"><SubtitleIcon name="replace"/></button>
      <button type="button" :aria-label="l('Inserir na posição atual','Insert at playhead')" :title="l('Inserir na posição atual','Insert at playhead')" @click="emit('insert')"><SubtitleIcon name="plus"/></button>
      <button type="button" :disabled="selected==null" :aria-label="l('Mover início e deslocar seguintes','Set start and shift following')" :title="l('Mover início e deslocar seguintes','Set start and shift following')" @click="emit('ripple')"><SubtitleIcon name="ripple"/></button>
      <button type="button" :disabled="selected==null" :aria-label="l('Definir início pelo vídeo','Set start from playhead')" :title="l('Definir início pelo vídeo','Set start from playhead')" @click="emit('set-start')"><SubtitleIcon name="left"/></button>
      <button type="button" :disabled="selected==null" :aria-label="l('Definir fim pelo vídeo','Set end from playhead')" :title="l('Definir fim pelo vídeo','Set end from playhead')" @click="emit('set-end')"><SubtitleIcon name="right"/></button>
      <label class="sub-slider" :title="l('Zoom horizontal','Horizontal zoom')"><span aria-hidden="true">↔</span><input v-model.number="zoom" type="range" min="1" max="8" step="1" :aria-label="l('Zoom horizontal','Horizontal zoom')"><output>{{ zoom*100 }}%</output></label>
      <label class="sub-slider" :title="l('Ganho visual','Vertical amplitude')"><span aria-hidden="true">↕</span><input v-model.number="gain" type="range" min="1" max="6" step=".25" :aria-label="l('Ganho visual','Vertical amplitude')"><output>{{ Math.round(gain*100) }}%</output></label>
      <label class="sub-slider sub-scroll"><span class="sub-sr">{{ l('Rolar linha do tempo','Scroll timeline') }}</span><input type="range" :value="viewport" min="0" :max="maxViewport" step=".01" :disabled="maxViewport<=0" :aria-label="l('Rolar linha do tempo','Scroll timeline')" @input="pan(Number(($event.target as HTMLInputElement).value))"></label>
      <label class="sub-speed">{{ l('Vel.','Speed') }} <select :value="speed" :aria-label="l('Velocidade de reprodução','Playback speed')" @change="emit('speed',Number(($event.target as HTMLSelectElement).value))"><option v-for="n in [.25,.5,.75,1,1.25,1.5,2]" :key="n" :value="n">{{ n }}×</option></select></label>
      <button type="button" :aria-pressed="autoSelect" :aria-label="l('Selecionar legenda em reprodução','Select playing cue')" :title="l('Selecionar legenda em reprodução','Select playing cue')" @click="emit('auto-select')"><SubtitleIcon name="stack"/></button>
      <button type="button" :aria-pressed="follow" :aria-label="l('Centralizar no cursor','Center on playhead')" :title="l('Centralizar no cursor','Center on playhead')" @click="toggleFollow"><SubtitleIcon name="target"/></button>
      <button type="button" :aria-label="l('Opções de onda','Waveform options')" :title="l('Opções de onda','Waveform options')" @click="emit('settings')"><SubtitleIcon name="more"/></button>
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { clamp, plainSubtitle, timing } from '../../utils/corta/subtitle-document.mjs'
import type { Cue } from '../../utils/corta/subtitle-types'
import SubtitleIcon from './SubtitleIcon.vue'
const props = defineProps<{ cues: Cue[]; file: File | null; duration: number; fileDuration: number; time: number; selected: number | null; locale: string; playing: boolean; speed: number; repeat: boolean; autoSelect: boolean; mutedWave: boolean; snap: boolean }>()
const emit = defineEmits<{ seek:[time:number]; select:[id:number]; drag:[id:number,start:number,end:number]; play:[]; repeat:[]; insert:[]; ripple:[]; 'set-start':[]; 'set-end':[]; speed:[n:number]; 'auto-select':[]; settings:[] }>()
const l=(pt:string,en:string)=>props.locale==='en'?en:pt
const canvas=ref<HTMLCanvasElement|null>(null),surface=ref<HTMLElement|null>(null)
const zoom=ref(1),gain=ref(1),viewport=ref(0),follow=ref(true),state=ref('idle'),progress=ref(0)
const drag=ref<{id:number;start:number;end:number}|null>(null)
let worker:Worker|undefined, observer:ResizeObserver|undefined, peaks:Float32Array|undefined, density=50, ticket=0
let releasePointer:(()=>void)|undefined
const span=computed(()=>Math.min(props.duration,10/zoom.value))
const maxViewport=computed(()=>Math.max(0,props.duration-span.value))
const visible=computed(()=>props.cues.filter(c=>c.end>viewport.value&&c.start<viewport.value+span.value).slice(0,120))
const position=(t:number)=>`${(t-viewport.value)/Math.max(.001,span.value)*100}%`
const step=computed(()=>span.value>=6?1:span.value>=3?.5:.25)
const ticks=computed(()=>Array.from({length:Math.ceil(span.value/step.value)+1},(_,i)=> (Math.ceil((viewport.value-1e-8)/step.value)+i)*step.value).filter(t=>t>=viewport.value&&t<=viewport.value+span.value))
function short(t:number){const mins=Math.floor(t/60);const sec=Math.floor((t%60)*100)/100;return (mins?`${mins}:${String(sec).padStart(2,'0')}`:String(sec)).replace('.',props.locale==='en'?'.':',')}
const waveLabel=computed(()=>({ idle: l('Som local', 'Local audio'), loading: l(`Lendo áudio · ${progress.value}%`,`Reading audio · ${progress.value}%`), ready:l('Picos reais · local','Real peaks · local'), silent:l('Sem faixa de áudio','No audio track'), unsupported:l('O navegador não conseguiu decodificar o áudio. A linha do tempo continua disponível.','The browser could not decode this audio. Timeline editing is still available.'), disabled:l('Forma de onda oculta','Waveform hidden') })[state.value])
function draw(){
  const el=canvas.value, area=surface.value;if(!el||!area)return
  const w=Math.round(area.clientWidth*Math.min(devicePixelRatio||1,2)),h=Math.round(area.clientHeight*Math.min(devicePixelRatio||1,2));if(!w||!h)return
  if(el.width!==w)el.width=w;if(el.height!==h)el.height=h
  const ctx=el.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,w,h);if(!peaks||props.mutedWave)return
  const mid=h*.5, start=viewport.value, len=span.value
  const flame=ctx.createLinearGradient(0,0,0,h);flame.addColorStop(0,'#ffad62');flame.addColorStop(.46,'#e7944e');flame.addColorStop(.5,'#649b72');flame.addColorStop(.54,'#e7944e');flame.addColorStop(1,'#ffad62');ctx.fillStyle=flame
  for(let x=0;x<w;x+=2){
    const a=Math.floor((start+x/w*len)*density),b=Math.ceil((start+(x+2)/w*len)*density);let value=0
    for(let i=a;i<Math.max(a+1,b);i++)value=Math.max(value,peaks[i]||0)
    if(value<.002)continue
    const d=Math.max(.9,Math.min(mid*.95,Math.pow(value,.56)*mid*.87*gain.value));ctx.fillRect(x,mid-d,1.2,2*d)
  }
}
function cancelWorker(){ticket++;worker?.terminate();worker=undefined}
watch(()=>[props.file,props.fileDuration,props.mutedWave] as const,([file,len,hidden]:readonly [File|null,number,boolean],[oldFile,oldLen]:readonly unknown[]=[])=>{
  cancelWorker();if(file!==oldFile||len!==oldLen){peaks=undefined;viewport.value=0}progress.value=0
  if(hidden||!file||!(len>0)){state.value=hidden?'disabled':'idle';draw();return}
  if(peaks){state.value='ready';draw();return}
  state.value='loading';const own=ticket
  try{
    worker=new Worker(new URL('../../utils/corta/subtitle-waveform.worker.ts',import.meta.url),{type:'module'})
    worker.onmessage=({data})=>{
      if(own!==ticket)return
      if(data.type==='progress'){progress.value=data.value;return}
      if(data.type==='done'){peaks=data.peaks;density=data.density;state.value='ready'}else state.value=data.type
      cancelWorker();draw()
    }
    worker.onerror=()=>{if(own===ticket){state.value='unsupported';cancelWorker();draw()}}
    worker.postMessage({file,duration:len})
  }catch{state.value='unsupported'}
},{immediate:true})
watch([span,viewport,gain],draw,{flush:'post'})
watch(zoom,()=>{viewport.value=clamp(props.time-span.value*.5,0,maxViewport.value)})
watch(()=>props.time,(time)=>{ if(follow.value) viewport.value=clamp(time-span.value*.5,0,maxViewport.value);else if(time<viewport.value||time>viewport.value+span.value&&props.playing===false) viewport.value=clamp(time-span.value*.45,0,maxViewport.value) })
watch(maxViewport,(max)=>{viewport.value=clamp(viewport.value,0,max)})
onMounted(()=>{if(surface.value&&typeof ResizeObserver==='function'){observer=new ResizeObserver(draw);observer.observe(surface.value)}draw()})
onBeforeUnmount(()=>{cancelWorker();observer?.disconnect();releasePointer?.()})
function cueStyle(c:Cue){const value=drag.value?.id===c.id?drag.value:c;return {left:position(Math.max(viewport.value,value.start)),right:`${(1-(Math.min(viewport.value+span.value,value.end)-viewport.value)/span.value)*100}%`}}
function pan(n:number){follow.value=false;viewport.value=clamp(n,0,maxViewport.value)}
function toggleFollow(){follow.value=!follow.value;if(follow.value)viewport.value=clamp(props.time-span.value*.5,0,maxViewport.value)}
function jump(e:PointerEvent){const rect=surface.value?.getBoundingClientRect();if(rect)emit('seek',clamp(viewport.value+(e.clientX-rect.left)/rect.width*span.value,0,props.duration))}
function begin(e:PointerEvent,c:Cue,kind:'start'|'end'|'move'){
 if(e.button!==0||!surface.value)return
 const el=e.currentTarget as HTMLElement
 el.setPointerCapture(e.pointerId);el.focus({preventScroll:true});emit('select',c.id)
 const anchor=e.clientX, factor=span.value/Math.max(1,surface.value.clientWidth), duration=c.end-c.start, max=props.fileDuration||Math.max(props.duration,c.end+10)
 const minSpan=Math.min(.05,duration)
 function move(p:PointerEvent){
   if(Math.abs(p.clientX-anchor)<3&&!drag.value)return
   let d=(p.clientX-anchor)*factor;if(props.snap)d=Math.round(d/.04)*.04
   let start=c.start,end=c.end
   if(kind==='start')start=clamp(start+d,0,end-minSpan)
   if(kind==='end')end=clamp(end+d,start+minSpan,max)
   if(kind==='move'){start=clamp(start+d,0,max-duration);end=start+duration}
   const bounds=timing(start,end,max);if(bounds)drag.value={id:c.id,...bounds}
 }
 function clear(){el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',finish);el.removeEventListener('pointercancel',cancel);el.removeEventListener('lostpointercapture',cancel);drag.value=null;releasePointer=undefined}
 function finish(){const next=drag.value;clear();if(next)emit('drag',next.id,next.start,next.end);else emit('seek',c.start)}
 function cancel(){clear()}
 releasePointer?.();releasePointer=clear
 el.addEventListener('pointermove',move);el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',cancel);el.addEventListener('lostpointercapture',cancel)
}
</script>
