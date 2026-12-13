<template>
  <dialog ref="rootEl" class="rf" :class="{ 'rf-clean': clean }" :aria-label="label('Reels do Vulcan', 'Vulcan Reels')" @cancel.prevent="captionText ? closeCaption() : emit('close')" @keydown="onKey">
    <header class="rf-top" :inert="!!captionText">
      <button type="button" class="rf-close" :aria-label="label('Fechar reels', 'Close reels')" @click="emit('close')">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
      </button>
      <span class="rf-brand mono">REELS · VULCAN</span>
      <button type="button" class="rf-art-toggle" :aria-pressed="clean" @click="clean = !clean">{{ clean ? label('Mostrar HUD', 'Show HUD') : label('Ver arte', 'View artwork') }}</button>
      <span class="rf-count mono">{{ current + 1 }} / {{ reels.length }}</span>
    </header>

    <div ref="track" class="rf-track" data-lenis-prevent tabindex="0" :inert="!!captionText" :aria-label="label('Vídeos em sequência', 'Video feed')" @scroll.passive="onScroll" @touchstart.passive="touchStart" @touchcancel.passive="gesture = null" @touchend.passive="touchEnd">
      <div v-for="(v, i) in reels" :key="v.id" class="rf-slide" :class="{ 'rf-current': i === current }" :aria-label="`${api.showSpeaker(v)} · ${api.showTitle(v) || t('vídeo')}`">
        <video
          v-if="i === current"
          :key="v.id + ':' + api.activeUrl(v)"
          class="rf-video"
          :class="{ wide: !portraitOf(v.id) }"
          :src="api.activeUrl(v)"
          :poster="api.poster ? api.poster(v) || undefined : undefined"
          :muted="muted"
          playsinline
          loop
          preload="metadata"
          @loadedmetadata="onMeta(v, $event)"
          @canplay="resume(i)"
          @play="playing[i] = true"
          @pause="playing[i] = false"
          @timeupdate="onTime(i, $event)"
          @click="toggle(i)"
        />
        <img v-else-if="Math.abs(i - current) === 1 && api.poster" class="rf-video wide" :src="api.poster(v)" alt="" loading="lazy" />
        <div v-if="!clean" class="rf-shade" aria-hidden="true" />
        <transition name="rf-flash">
          <div v-if="flash === i" class="rf-flash" aria-hidden="true">
            <svg v-if="playing[i]" viewBox="0 0 24 24" width="44" height="44" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
            <svg v-else viewBox="0 0 24 24" width="44" height="44" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
          </div>
        </transition>

        <div v-if="!clean" class="rf-rail" :inert="i !== current">
          <button type="button" class="rf-act" :aria-pressed="!muted" :aria-label="muted ? t('Ativar som') : t('Silenciar')" @click="muted = !muted">
            <svg v-if="muted" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" fill="currentColor" stroke="none" /><path d="m16 9 5 6m0-6-5 6" /></svg>
            <svg v-else viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" fill="currentColor" stroke="none" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.4 5.6a9.4 9.4 0 0 1 0 12.8" /></svg>
            <span class="mono">{{ muted ? label('SOM', 'SOUND') : label('MUDO', 'MUTE') }}</span>
          </button>
          <button v-if="api.saveUrl(v) && !(i === current && saveHref)" type="button" class="rf-act" :disabled="saveBusy" :aria-label="t('Baixar vídeo')" @click="prepareSave(v)">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16" /></svg>
            <span class="mono">{{ saveBusy ? label('PREPARANDO', 'PREPARING') : label('BAIXAR', 'DOWNLOAD') }}</span>
          </button>
          <a v-else-if="i === current && saveHref" class="rf-act" :href="saveHref" :download="saveName" :aria-label="label('Salvar MP4', 'Save MP4')">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16" /></svg>
            <span class="mono">{{ label('SALVAR', 'SAVE') }}</span>
          </a>
          <a v-else class="rf-act" :href="api.downloadUrl(v)" target="_blank" rel="noopener noreferrer" :aria-label="label('Abrir arquivo MP4', 'Open MP4 file')">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16" /></svg>
            <span class="mono">{{ label('ABRIR MP4', 'OPEN MP4') }}</span>
          </a>
          <a v-if="v.instagram && !api.isAlternate(v)" class="rf-act" :href="v.instagram" target="_blank" rel="noopener noreferrer" :aria-label="t('Ver no Instagram')">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" /></svg>
            <span class="mono">INSTA</span>
          </a>
          <button v-if="api.showCaption(v)" type="button" class="rf-act" :aria-label="t('Copiar legenda')" @click="copyCaption(v)">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
            <span class="mono">{{ copied === captionId(v) ? label('COPIADA', 'COPIED') : label('COPIAR', 'COPY') }}</span>
          </button>
        </div>

        <div v-if="!clean" class="rf-info" :inert="i !== current">
          <p class="rf-speaker serif">{{ api.showSpeaker(v) }}</p>
          <p v-if="api.showTitle(v)" class="rf-title">{{ api.showTitle(v) }}</p>
          <p v-if="api.showCaption(v)" class="rf-caption">{{ api.showCaption(v) }}</p>
          <button v-if="api.showCaption(v)" class="rf-read" type="button" @click="openCaption(v, $event)">{{ label('Ler legenda completa', 'Read full caption') }}</button>
          <p v-if="i === current && saveMessage" class="rf-save-note" role="status">{{ saveMessage }} <a v-if="saveError" :href="api.downloadUrl(v)" target="_blank" rel="noopener noreferrer">{{ label('Abrir MP4', 'Open MP4') }}</a></p>
          <p class="rf-meta mono">{{ [eventLabel, eventDate, v.duration].filter(Boolean).join(' · ') }}</p>
          <div v-if="v.versions.length > 1" class="rf-vers" role="group" :aria-label="t('Versões do vídeo')">
            <button
              v-for="ver in v.versions"
              :key="ver.key"
              type="button"
              class="rf-ver mono"
              :class="{ on: api.currentVer(v) === ver.key }"
              :aria-pressed="api.currentVer(v) === ver.key"
              @click="api.setVersion(v, ver.key)"
            >{{ ver.label || t('Versão') + ' ' + ver.key }}</button>
          </div>
        </div>

        <div class="rf-progress" aria-hidden="true"><i :style="{ width: (prog[i] || 0) + '%' }" /></div>
      </div>
    </div>
    <footer v-if="clean" class="rf-art-controls" :inert="!!captionText">
      <button type="button" @click="toggle(current)">{{ playing[current] ? label('Pausar', 'Pause') : label('Reproduzir', 'Play') }}</button>
      <button type="button" @click="muted = !muted">{{ muted ? label('Ativar som', 'Unmute') : label('Silenciar', 'Mute') }}</button>
      <button type="button" :disabled="current === 0" :aria-label="label('Reel anterior', 'Previous reel')" @click="goTo(current - 1)">↑</button>
      <button type="button" :disabled="current === reels.length - 1" :aria-label="label('Próximo reel', 'Next reel')" @click="goTo(current + 1)">↓</button>
    </footer>
    <section v-if="captionText" class="rf-transcript" role="region" :aria-label="label('Legenda completa', 'Full caption')" data-lenis-prevent>
      <div class="rf-transcript-head"><h2>{{ label('Legenda completa', 'Full caption') }}</h2><button ref="captionClose" type="button" class="rf-close" :aria-label="label('Fechar legenda', 'Close caption')" @click="closeCaption">×</button></div>
      <div class="rf-transcript-body" tabindex="0">{{ captionText }}</div>
    </section>
  </dialog>
</template>

<script setup lang="ts">
import { fetchReelDownload } from '~/utils/reelDownload.mjs'
export type FeedVer = { key: string; label: string; url: string; speaker: string; title: string; caption: string }
export type FeedReel = { id: string; speaker: string; title: string; url: string; duration: string; caption: string; instagram: string; versions: FeedVer[]; activeVersion: string }
export type FeedApi = {
  currentVer(v: FeedReel): string
  isAlternate(v: FeedReel): boolean
  activeUrl(v: FeedReel): string
  saveUrl(v: FeedReel): string
  downloadUrl(v: FeedReel): string
  activeFile(v: FeedReel): string
  showSpeaker(v: FeedReel): string
  showTitle(v: FeedReel): string
  showCaption(v: FeedReel): string
  setVersion(v: FeedReel, key: string): void
  poster?(v: FeedReel): string
}
const props = defineProps<{ reels: FeedReel[]; startId: string; eventLabel: string; eventDate: string; api: FeedApi }>()
const emit = defineEmits<{ close: [] }>()
const { t, locale } = useLocale()
const label = (pt: string, en: string) => locale.value === 'en' ? en : pt

const track = ref<HTMLElement | null>(null)
const rootEl = ref<HTMLDialogElement | null>(null)
const current = ref(Math.max(0, props.reels.findIndex(v => v.id === props.startId)))
const muted = ref(true)
const clean = ref(false)
const playing = reactive<Record<number, boolean>>({})
const prog = reactive<Record<number, number>>({})
const portraits = reactive<Record<string, boolean>>({})
const flash = ref(-1)
const copied = ref('')
const captionText = ref('')
const captionClose = ref<HTMLButtonElement | null>(null)
let captionOpener: HTMLElement | null = null
let flashTimer: ReturnType<typeof setTimeout> | undefined
let raf = 0
let previousOverflow = ''
let returnFocus: HTMLElement | null = null
let manuallyPaused = false

const portraitOf = (id: string) => portraits[id] !== false
const captionId = (v: FeedReel) => `${v.id}:${props.api.currentVer(v)}`
const videoAt = (i: number) => track.value?.children[i]?.querySelector('video') as HTMLVideoElement | null

const onMeta = (v: FeedReel, e: Event) => {
  const vid = e.target as HTMLVideoElement
  portraits[v.id] = vid.videoHeight >= vid.videoWidth
}
const onTime = (i: number, e: Event) => {
  const vid = e.target as HTMLVideoElement
  prog[i] = vid.duration ? (vid.currentTime / vid.duration) * 100 : 0
}
const setPlaying = (i: number, on: boolean) => {
  playing[i] = on
  flash.value = i
  clearTimeout(flashTimer)
  flashTimer = setTimeout(() => { flash.value = -1 }, 550)
}
const toggle = async (i: number) => {
  const vid = videoAt(i)
  if (!vid) return
  if (vid.paused) { manuallyPaused = false; await vid.play().then(() => setPlaying(i, true)).catch(() => {}) }
  else { manuallyPaused = true; vid.pause(); setPlaying(i, false) }
}
const copyCaption = async (v: FeedReel) => {
  const text = props.api.showCaption(v)
  if (!text) return
  try { await navigator.clipboard.writeText(text) } catch { return }
  copied.value = captionId(v)
  setTimeout(() => { if (copied.value === captionId(v)) copied.value = '' }, 2500)
}
const saveHref = ref('')
const saveName = ref('')
const saveMessage = ref('')
const saveError = ref(false)
const saveBusy = ref(false)
let downloadJob: AbortController | undefined
const clearSave = () => {
  downloadJob?.abort()
  downloadJob = undefined
  if (saveHref.value) URL.revokeObjectURL(saveHref.value)
  saveHref.value = ''
  saveMessage.value = ''
  saveError.value = false
  saveBusy.value = false
}
const activeSaveSource = computed(() => {
  const v = props.reels[current.value]
  return v ? `${v.id}:${props.api.currentVer(v)}:${props.api.saveUrl(v)}` : ''
})
watch(activeSaveSource, clearSave, { flush: 'sync' })
const prepareSave = async (v: FeedReel) => {
  const url = props.api.saveUrl(v)
  if (!url || saveBusy.value || v.id !== props.reels[current.value]?.id) return
  clearSave()
  const job = new AbortController()
  downloadJob = job
  saveBusy.value = true
  const timeout = setTimeout(() => job.abort(), 90000)
  try {
    const file = await fetchReelDownload(url, job.signal)
    if (downloadJob !== job || job.signal.aborted) return
    saveName.value = (props.api.activeFile(v).replace(/[^a-zA-Z0-9._-]/g, '-').replace(/^\.+/, '').slice(0, 140) || 'vulcan')
    if (!/\.mp4$/i.test(saveName.value)) saveName.value += '.mp4'
    saveHref.value = URL.createObjectURL(file)
    saveMessage.value = label('Pronto. Toque em Salvar para baixar.', 'Ready. Tap Save to download.')
  } catch (error) {
    if (downloadJob !== job) return
    saveError.value = true
    saveMessage.value = error instanceof Error && error.message === 'size'
      ? label('Acima de 64 MiB para salvar aqui.', 'Over 64 MiB for in-player saving.')
      : label('Não deu para preparar o arquivo.', 'Could not prepare the file.')
  } finally {
    clearTimeout(timeout)
    if (downloadJob === job) { downloadJob = undefined; saveBusy.value = false }
  }
}
const openCaption = (v: FeedReel, event: MouseEvent) => {
  captionOpener = event.currentTarget as HTMLElement
  videoAt(current.value)?.pause()
  captionText.value = props.api.showCaption(v)
  void nextTick(() => captionClose.value?.focus())
}
const closeCaption = () => {
  captionText.value = ''
  void nextTick(() => { captionOpener?.focus({ preventScroll: true }); resume(current.value) })
}
const resume = (i: number) => {
  if (i !== current.value || manuallyPaused || captionText.value || document.hidden) return
  const vid = videoAt(i)
  if (!vid) return
  void vid.play().catch((error: DOMException) => {
    if (error.name !== 'NotAllowedError' || muted.value || vid !== videoAt(current.value)) return
    muted.value = true
    vid.muted = true
    void vid.play().catch(() => {})
  })
}
const visibility = () => {
  if (document.hidden) videoAt(current.value)?.pause()
  else resume(current.value)
}
const goTo = (i: number, smooth = true) => {
  const el = track.value
  if (el) el.scrollTo({ top: i * el.clientHeight, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' })
}
let gesture: { x: number; y: number; start: number; id: number } | null = null
const touchStart = (e: TouchEvent) => {
  gesture = null
  if (e.touches.length !== 1 || (e.target as HTMLElement).closest('button, a')) return
  const touch = e.touches[0]
  gesture = { x: touch.clientX, y: touch.clientY, start: current.value, id: touch.identifier }
}
const touchEnd = (e: TouchEvent) => {
  const begin = gesture
  gesture = null
  if (!begin || e.touches.length || !track.value) return
  const end = Array.from(e.changedTouches).find(touch => touch.identifier === begin.id)
  if (!end) return
  const dy = begin.y - end.clientY
  if (Math.abs(dy) < Math.max(64, track.value.clientHeight * .14) || Math.abs(dy) < Math.abs(begin.x - end.clientX) * 1.3) return
  const target = Math.max(0, Math.min(props.reels.length - 1, begin.start + Math.sign(dy)))
  // Native drag remains on. Settle at one card on release, including slow drags
  // that would otherwise snap back to the original card at half a viewport.
  goTo(target)
}
const onScroll = () => {
  if (raf) return
  raf = requestAnimationFrame(() => {
    raf = 0
    const el = track.value
    if (!el?.clientHeight) return
    const next = Math.min(props.reels.length - 1, Math.round(el.scrollTop / el.clientHeight))
    if (next < 0 || current.value === next) return
    videoAt(current.value)?.pause()
    manuallyPaused = false
    current.value = next
    void nextTick(() => resume(next))
  })
}
const onKey = (e: KeyboardEvent) => {
  if (captionText.value) return
  if (e.key === 'ArrowDown') { e.preventDefault(); goTo(Math.min(current.value + 1, props.reels.length - 1)) }
  else if (e.key === 'ArrowUp') { e.preventDefault(); goTo(Math.max(current.value - 1, 0)) }
  else if (e.key === ' ' && e.target === track.value) { e.preventDefault(); void toggle(current.value) }
}
onMounted(() => {
  previousOverflow = document.documentElement.style.overflow
  returnFocus = document.activeElement as HTMLElement | null
  document.documentElement.style.overflow = 'hidden'
  rootEl.value?.showModal()
  goTo(current.value, false)
  resume(current.value)
  document.addEventListener('visibilitychange', visibility)
})
onBeforeUnmount(() => {
  clearSave()
  videoAt(current.value)?.pause()
  document.documentElement.style.overflow = previousOverflow
  document.removeEventListener('visibilitychange', visibility)
  rootEl.value?.close()
  returnFocus?.focus({ preventScroll: true })
  cancelAnimationFrame(raf)
  clearTimeout(flashTimer)
})
</script>

<style scoped>
.rf { position:fixed; inset:0; margin:0; padding:0; width:100%; height:100dvh; max-width:none; max-height:none; border:0; background:#0b0a08; color:#f2eee7; flex-direction:column }
.rf[open] { display:flex }
.rf::backdrop { background:#0b0a08 }
.rf-top { position:absolute; inset:0 0 auto; z-index:3; display:grid; grid-template-columns:44px minmax(0,1fr) max-content max-content; align-items:center; gap:clamp(6px,1.8vw,14px); padding:calc(.6rem + env(safe-area-inset-top)) .9rem .6rem; background:linear-gradient(180deg,rgba(11,10,8,.75),transparent) }
.rf-close { display:grid; place-items:center; width:44px; height:44px; border:1px solid rgba(242,238,231,.35); border-radius:999px; background:rgba(11,10,8,.45); color:inherit; cursor:pointer }
.rf-brand { min-width:0; overflow-wrap:anywhere; line-height:1.12; font-size:clamp(11px,3.5vw,15px); letter-spacing:.12em; color:#FDAA59 }
.rf-count { white-space:nowrap; font-size:clamp(11px,3.3vw,15px); letter-spacing:.04em; color:rgba(242,238,231,.8) }
.rf-track { flex:1; min-height:0; overflow-y:auto; scroll-snap-type:y mandatory; touch-action:pan-y pinch-zoom; scrollbar-width:none; overscroll-behavior:contain }
.rf-track::-webkit-scrollbar { display:none }
.rf-slide { display:block; position:relative; height:100dvh; scroll-snap-align:start; scroll-snap-stop:always; overflow:clip }
.rf-video { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; background:#000 }
.rf-video.wide { object-fit:contain }
.rf-shade { position:absolute; inset:0; pointer-events:none; background:linear-gradient(180deg,rgba(11,10,8,.4),transparent 22%,transparent 60%,rgba(11,10,8,.82)) }
.rf-flash { position:absolute; inset:0; display:grid; place-items:center; color:rgba(242,238,231,.9); pointer-events:none; text-shadow:0 2px 18px rgba(0,0,0,.6) }
.rf-flash-enter-active, .rf-flash-leave-active { transition:opacity .45s }
.rf-flash-enter-from, .rf-flash-leave-to { opacity:0 }
.rf-rail { position:absolute; right:max(.25rem, env(safe-area-inset-right)); bottom:calc(6.2rem + env(safe-area-inset-bottom)); z-index:2; display:flex; flex-direction:column; gap:clamp(.1rem, 2dvh, 1rem) }
.rf-act { display:flex; flex-direction:column; align-items:center; gap:.2rem; min-width:52px; min-height:52px; justify-content:center; padding:.3rem; border:0; background:none; color:#f2eee7; text-decoration:none; cursor:pointer; text-shadow:0 1px 10px rgba(0,0,0,.75) }
.rf-act span { font-size:.58rem; letter-spacing:.12em }
.rf-act:hover, .rf-act:focus-visible { color:#FDAA59; outline:none }
.rf-act:focus-visible { outline:2px solid #FDAA59; outline-offset:2px; border-radius:10px }
.rf-info { position:absolute; left:max(.95rem, env(safe-area-inset-left)); right:4.4rem; bottom:calc(1.15rem + env(safe-area-inset-bottom)); z-index:2; text-shadow:0 1px 12px rgba(0,0,0,.7) }
.rf-speaker { margin:0; font-size:1.3rem; line-height:1.15 }
.rf-title { margin:.15rem 0 0; font-weight:600 }
.rf-caption { margin:.35rem 0 0; font-size:.92rem; line-height:1.35; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden }
.rf-meta { margin:.5rem 0 0; font-size:.68rem; letter-spacing:.1em; color:rgba(242,238,231,.78); text-transform:uppercase }
.rf-vers { display:flex; gap:.4rem; margin-top:.55rem; flex-wrap:wrap }
.rf-ver { min-height:44px; padding:.2rem .8rem; border:1px solid rgba(242,238,231,.5); border-radius:999px; background:rgba(11,10,8,.4); color:inherit; font-size:.7rem; letter-spacing:.1em; cursor:pointer }
.rf-ver.on { background:#FDAA59; border-color:#FDAA59; color:#200f00 }
.rf-progress { position:absolute; left:0; right:0; bottom:0; height:3px; background:rgba(242,238,231,.18); z-index:2 }
.rf-progress i { display:block; height:100%; background:#FDAA59 }

.rf-read { min-height:44px; padding:0; border:0; background:none; color:#f2eee7; font:inherit; font-size:.8rem; text-align:left; text-decoration:underline; cursor:pointer }
.rf-transcript { position:absolute; z-index:5; inset:auto .55rem max(.55rem, env(safe-area-inset-bottom)); max-height:75dvh; display:flex; flex-direction:column; background:#1d1712; color:#f2eee7; border:1px solid #88674d; border-radius:18px; padding:.9rem; box-shadow:0 0 0 100vmax #0009 }
.rf-transcript-head { display:flex; gap:1rem; align-items:center; justify-content:space-between; margin-bottom:.6rem }
.rf-transcript-head h2 { margin:0; font-size:1.05rem }
.rf-transcript-body { overflow:auto; overscroll-behavior:contain; white-space:pre-wrap; overflow-wrap:anywhere; min-height:0; font-size:1rem; line-height:1.5; touch-action:pan-y pinch-zoom }
@media (min-width: 680px) { .rf { margin-inline:auto; width:min(100%, max(390px, 56.25dvh)) } }
@media (max-height: 630px) { .rf-rail { bottom:calc(3.1rem + env(safe-area-inset-bottom)) } .rf-info .rf-caption { -webkit-line-clamp:2 } }
.rf-save-note { margin:.2rem 0; font-size:.75rem; line-height:1.35; color:#fff; background:#211912; border-radius:8px; padding:.3rem .5rem; overflow-wrap:anywhere }
.rf-act:disabled { opacity:.78; cursor:progress }

.rf-art-toggle, .rf-art-controls button { min-height:44px; min-width:44px; padding:.25rem .55rem; border:1px solid #ac8a6c; border-radius:.6rem; background:#1d1712; color:#f2eee7; font:inherit; font-size:.7rem; cursor:pointer; white-space:nowrap }
.rf-art-controls button:disabled { opacity:.5; cursor:default }
.rf-clean { --rf-top-space:calc(64px + env(safe-area-inset-top)); --rf-bottom-space:calc(62px + env(safe-area-inset-bottom)); }
.rf-clean .rf-top { background:#0b0a08; box-sizing:border-box; height:var(--rf-top-space); padding-block:env(safe-area-inset-top) 0 }
.rf-clean .rf-video { inset:var(--rf-top-space) 0 var(--rf-bottom-space); height:calc(100% - var(--rf-top-space) - var(--rf-bottom-space)) }
.rf-art-controls { position:absolute; inset:auto 0 0; z-index:3; height:var(--rf-bottom-space); padding:0 6px env(safe-area-inset-bottom); display:flex; justify-content:center; align-items:center; gap:5px; background:#0b0a08 }
@media (max-width: 360px) { .rf-top { gap:.45rem; padding-inline:.55rem } .rf-brand { letter-spacing:.08em } .rf-count { white-space:nowrap } }
</style>
