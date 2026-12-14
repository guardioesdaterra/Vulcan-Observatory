<template>
  <div
    ref="root"
    class="vp"
    :class="{ playing, portrait, idle: playing && !showUi, 'deferred-load': preload === 'none' }"
    @mousemove="wake"
    @touchstart.passive="wake"
  >
    <video
      ref="vid"
      class="vp-video"
      :src="src"
      :poster="poster || undefined"
      :preload="preload || 'metadata'"
      playsinline
      :aria-label="label"
      @loadedmetadata="onMeta"
      @timeupdate="onTime"
      @play="onPlayState(true)"
      @pause="onPlayState(false)"
      @ended="onPlayState(false)"
      @waiting="busy = true"
      @playing="busy = false"
      @canplay="busy = false"
      @error="busy = false; emit('error')"
      @click="toggle"
      @dblclick="fullscreen"
    />

    <div v-if="busy" class="vp-busy" aria-hidden="true"><i /></div>

    <button v-if="!playing" type="button" class="vp-big" :aria-label="t('Reproduzir vídeo')" @click.stop="toggle">
      <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
    </button>

    <div class="vp-ui" :class="{ off: playing && !showUi }">
      <div
        class="vp-bar"
        role="slider"
        :aria-label="t('Progresso do vídeo')"
        :aria-valuenow="Math.round(pct)"
        aria-valuemin="0"
        aria-valuemax="100"
        tabindex="0"
        @pointerdown="seekStart"
        @keydown.right.prevent="nudge(5)"
        @keydown.left.prevent="nudge(-5)"
      >
        <div class="vp-bar-fill" :style="{ width: pct + '%' }" />
        <div class="vp-bar-knob" :style="{ left: pct + '%' }" />
      </div>

      <div class="vp-controls">
        <button type="button" class="vp-btn" :aria-label="playing ? t('Pausar') : t('Reproduzir vídeo')" @click="toggle">
          <svg v-if="!playing" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
        </button>

        <span class="vp-time mono">{{ fmt(cur) }}<i>/</i>{{ fmt(dur) }}</span>

        <span class="vp-spacer" />

        <button type="button" class="vp-btn" :aria-label="muted || vol === 0 ? t('Ativar som') : t('Silenciar')" @click="toggleMute">
          <svg v-if="muted || vol === 0" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" fill="currentColor" stroke="none" /><path d="m16 9 5 6m0-6-5 6" /></svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" fill="currentColor" stroke="none" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.4 5.6a9.4 9.4 0 0 1 0 12.8" /></svg>
        </button>
        <input
          v-model.number="vol"
          class="vp-vol"
          type="range"
          min="0"
          max="1"
          step="0.05"
          :aria-label="t('Volume')"
          @input="onVol"
        >

        <button type="button" class="vp-btn" :aria-label="isFs ? t('Sair da tela cheia') : t('Tela cheia')" @click="fullscreen">
          <svg v-if="!isFs" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" /></svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Custom player: own controls (play/pause, seek bar, volume, fullscreen),
// glass + orange accent to match the site identity, controls auto-hide while
// playing, portrait reels get a taller stage instead of a wide letterbox.
const props = defineProps<{ src: string; label?: string; poster?: string; preload?: 'none' | 'metadata' }>()
const emit = defineEmits<{ error: [] }>()
const { t } = useLocale()

const root = ref<HTMLDivElement | null>(null)
const vid = ref<HTMLVideoElement | null>(null)
const playing = ref(false)
const busy = ref(false)
const cur = ref(0)
const dur = ref(0)
const vol = ref(1)
const muted = ref(false)
const isFs = ref(false)
const showUi = ref(true)
const portrait = ref(false)
const seeking = ref(false)
let idleTimer: ReturnType<typeof setTimeout> | undefined

const label = computed(() => props.label || t('Vídeo'))
const pct = computed(() => (dur.value ? (cur.value / dur.value) * 100 : 0))
const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return '--:--'
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

const toggle = () => {
  const v = vid.value
  if (!v) return
  if (v.paused) v.play().catch(() => {})
  else v.pause()
}
const onPlayState = (p: boolean) => {
  playing.value = p
  showUi.value = true
  wake()
}
const onMeta = () => {
  const v = vid.value
  if (!v) return
  dur.value = v.duration
  portrait.value = v.videoHeight > v.videoWidth
}
const onTime = () => { if (!seeking.value && vid.value) cur.value = vid.value.currentTime }
const onVol = () => {
  const v = vid.value
  if (!v) return
  v.volume = vol.value
  v.muted = vol.value === 0 ? v.muted : false
  if (vol.value > 0) muted.value = false
}
const toggleMute = () => {
  const v = vid.value
  if (!v) return
  v.muted = !v.muted
  muted.value = v.muted
}
const fullscreen = () => {
  const el = root.value
  const v = vid.value
  if (!el || !v) return
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  else if (el.requestFullscreen) el.requestFullscreen().catch(() => {})
  else (v as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.()
}
const onFsChange = () => { isFs.value = !!document.fullscreenElement }

// Seek with pointer drag on the progress bar.
const seekTo = (e: PointerEvent) => {
  const bar = e.currentTarget as HTMLElement
  const r = bar.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
  if (vid.value && dur.value) {
    vid.value.currentTime = ratio * dur.value
    cur.value = ratio * dur.value
  }
}
const seekStart = (e: PointerEvent) => {
  seeking.value = true
  seekTo(e)
  const bar = e.currentTarget as HTMLElement
  try { bar.setPointerCapture(e.pointerId) } catch { /* synthetic pointers têm id inválido */ }
  const move = (ev: PointerEvent) => seekTo(ev)
  const up = () => {
    seeking.value = false
    bar.removeEventListener('pointermove', move)
    bar.removeEventListener('pointerup', up)
    bar.removeEventListener('pointercancel', up)
  }
  bar.addEventListener('pointermove', move)
  bar.addEventListener('pointerup', up)
  bar.addEventListener('pointercancel', up)
}
const nudge = (s: number) => { if (vid.value) vid.value.currentTime = Math.max(0, Math.min(dur.value || 0, vid.value.currentTime + s)) }

const wake = () => {
  showUi.value = true
  clearTimeout(idleTimer)
  if (playing.value) idleTimer = setTimeout(() => { showUi.value = false }, 2600)
}

onMounted(() => document.addEventListener('fullscreenchange', onFsChange))
onBeforeUnmount(() => {
  clearTimeout(idleTimer)
  document.removeEventListener('fullscreenchange', onFsChange)
})
</script>

<style scoped>
.vp { position: relative; width: 100%; max-width: 56rem; background: #020305; border-radius: calc(var(--r) / 2); overflow: hidden; border: 1px solid rgba(253, 170, 89, .28); box-shadow: 0 18px 50px rgba(0, 0, 0, .55); user-select: none }
.vp.deferred-load:not(.portrait) .vp-video { min-height: 200px }
.vp.deferred-load .vp-big { z-index: 1 }
.vp.idle { cursor: none }
.vp-video { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: contain; background: #020305 }
.vp.portrait .vp-video { aspect-ratio: auto; height: min(72vh, 46rem); width: auto; max-width: 100%; margin: 0 auto }

.vp-big { position: absolute; inset: 0; margin: auto; width: 4.6rem; height: 4.6rem; display: grid; place-items: center; border-radius: 50%; border: 1px solid rgba(253, 170, 89, .7); background: rgba(8, 10, 20, .55); color: #FDAA59; cursor: pointer; backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); transition: transform .25s, background .25s; box-shadow: 0 8px 30px rgba(0, 0, 0, .5) }
.vp-big:hover { transform: scale(1.08); background: rgba(253, 170, 89, .18) }

.vp-busy { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none }
.vp-busy i { width: 2.4rem; height: 2.4rem; border-radius: 50%; border: 3px solid rgba(253, 170, 89, .25); border-top-color: #FDAA59; animation: vp-spin .8s linear infinite }
@keyframes vp-spin { to { transform: rotate(360deg) } }

.vp-ui { position: absolute; left: 0; right: 0; bottom: 0; background: linear-gradient(transparent, rgba(2, 3, 6, .88) 38%); padding: 2.2rem .9rem .55rem; transition: opacity .3s, transform .3s }
.vp-ui.off { opacity: 0; transform: translateY(8px); pointer-events: none }

.vp-bar { position: relative; height: 18px; display: flex; align-items: center; cursor: pointer; touch-action: none }
.vp-bar::before { content: ''; position: absolute; left: 0; right: 0; height: 4px; border-radius: 99px; background: rgba(255, 255, 255, .22); transition: height .15s }
.vp-bar:hover::before, .vp-bar:focus-visible::before { height: 6px }
.vp-bar-fill { position: absolute; left: 0; height: 4px; border-radius: 99px; background: #FDAA59; pointer-events: none; transition: height .15s }
.vp-bar:hover .vp-bar-fill { height: 6px }
.vp-bar-knob { position: absolute; width: 12px; height: 12px; border-radius: 50%; background: #FDAA59; transform: translateX(-50%) scale(0); transition: transform .15s; pointer-events: none; box-shadow: 0 0 0 3px rgba(253, 170, 89, .3) }
.vp-bar:hover .vp-bar-knob, .vp-bar:focus-visible .vp-bar-knob { transform: translateX(-50%) scale(1) }

.vp-controls { display: flex; align-items: center; gap: .55rem; margin-top: .15rem }
.vp-btn { display: grid; place-items: center; width: 2.3rem; height: 2.3rem; border-radius: 50%; border: 0; background: transparent; color: #f7f2ea; cursor: pointer; transition: background .2s, color .2s }
.vp-btn:hover { background: rgba(253, 170, 89, .18); color: #ffd9a8 }
.vp-time { color: rgba(247, 242, 234, .85); font-size: .78rem; letter-spacing: .04em }
.vp-time i { font-style: normal; opacity: .45; margin: 0 .35em }
.vp-spacer { flex: 1 }
.vp-vol { width: 5.2rem; accent-color: #FDAA59; cursor: pointer }

/* Fullscreen belongs to the stage: the video takes it whole. Layout caps
   (portrait height, page max-width) are page concerns and reset here, so any
   page that mounts the player gets correct fullscreen without its own fixes. */
.vp:fullscreen { max-width: none; border: 0; border-radius: 0; box-shadow: none }
.vp:fullscreen .vp-video, .vp.portrait:fullscreen .vp-video { width: 100%; height: 100%; max-width: none; aspect-ratio: auto; object-fit: contain; margin: 0 }

@media (pointer: coarse) {
  .vp-vol { display: none } /* iOS/Android não deixam o JS controlar o volume */
}
@media (max-width: 720px) {
  .vp-time { font-size: .72rem }
  .vp-btn { width: 2.6rem; height: 2.6rem } /* alvo de toque maior */
}
</style>
