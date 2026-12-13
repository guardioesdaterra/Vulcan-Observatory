<template>
  <figure ref="root" class="reel" :class="{ on: active }" :aria-hidden="!active">
    <img class="reel-p" :src="poster" alt="" decoding="async" @error="fallbackPoster" />
    <video v-if="load" ref="vid" class="reel-v" :class="{ ok: playing }" :src="src" :poster="poster" playsinline loop :muted="muted" preload="auto" :aria-label="label" @playing="playing = true" @pause="playing = false" @canplay="sync" @error="onErr" />
    <div class="reel-ctl">
      <button type="button" class="reel-b" :aria-label="playing ? t('Pausar vídeo') : t('Tocar vídeo')" :aria-pressed="playing" :tabindex="active ? 0 : -1" @click="toggle">
        <svg v-if="playing" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4h3.5v16H7zM13.500 4H17v16h-3.500z" fill="currentColor" /></svg>
        <svg v-else viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor" /></svg>
      </button>
      <button type="button" class="reel-b" :aria-label="muted ? t('Ligar o som') : t('Desligar o som')" :aria-pressed="!muted" :tabindex="active ? 0 : -1" @click="soundOn = !soundOn">
        <svg v-if="muted" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM17 9l4 6M21 9l-4 6" /></svg>
        <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12" /></svg>
      </button>
    </div>
  </figure>
</template>

<script setup lang="ts">
// Vertical 9:16 clip inside the hero. Muted autoplay only when the slide is the current one, the hero is on screen, the tab is visible and the user has not asked for reduced motion.
// With reduced motion, data saver or an error it stays a poster and the play button starts it on request.
// Sound is one shared control: the mute button here toggles the global bg-audio state (useBgAudio), the same switch the
// fixed speaker button and the section background clips follow, so one tap silences or unmutes every clip on the home.
// Keep playback controls in the media pane rather than under the document layers or text card.
import { useDocumentVisibility, usePreferredReducedMotion } from '@vueuse/core'
const props = defineProps<{ src: string; poster: string; fallback?: string; active: boolean; label?: string }>()
const { t } = useLocale()
const vid = ref<HTMLVideoElement | null>(null), playing = ref(false), mounted = ref(false)
const { on: soundOn } = useBgAudio()
const root = ref<HTMLElement | null>(null)
const reduce = usePreferredReducedMotion(), visibility = useDocumentVisibility(), inView = useOnScreen(root, '0px')
const saveData = ref(false), userPaused = ref(false), askedPlay = ref(false), failed = ref(false)
const canPlay = computed(() => mounted.value && props.active && inView.value && visibility.value === 'visible'
  && !userPaused.value && !failed.value && (askedPlay.value || (reduce.value !== 'reduce' && !saveData.value)))
const load = ref(false)
const muted = computed(() => !props.active || !soundOn.value)
let pending: Promise<void> | undefined
function sync() {
  const v = vid.value
  if (!v) return
  v.muted = muted.value
  if (!canPlay.value) { v.pause(); return }
  if (!v.paused || pending) return
  const request = v.play()
  pending = request
  request.catch(() => {}).finally(() => {
    if (pending !== request) return
    pending = undefined
    if (!canPlay.value || v !== vid.value) v.pause()
    if (canPlay.value && v !== vid.value) sync()
  })
}
function fallbackPoster(e: Event) {
  const el = e.currentTarget as HTMLImageElement
  if (props.fallback && el.getAttribute('src') !== props.fallback) el.src = props.fallback
}
function onErr() { failed.value = true; playing.value = false; load.value = false }
function toggle() {
  if (playing.value) { userPaused.value = true; vid.value?.pause(); return }
  failed.value = false; userPaused.value = false; askedPlay.value = true
  // An already mounted clip can reuse the click's user activation without another tick.
  if (vid.value) sync()
}
watch(canPlay, (run) => { if (run) load.value = true; else vid.value?.pause() })
watch([vid, canPlay, muted], sync, { flush: 'post' })
watch(() => props.src, () => { failed.value = false; playing.value = false })
onMounted(() => { saveData.value = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData; mounted.value = true })
onBeforeUnmount(() => { vid.value?.pause() })
</script>

<style scoped>
.reel{display:none}
.reel.on{display:block;position:relative;aspect-ratio:9/16;height:min(42svh,330px);min-height:152px;max-width:100%;margin:12px 0;border:1px solid #79523b;border-radius:13px;background:#000}
.reel-p,.reel-v{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;object-fit:cover;pointer-events:none}
.reel-v{opacity:0;transition:opacity .35s}.reel-v.ok{opacity:1}
.reel-ctl{position:absolute;z-index:4;top:8px;right:8px;display:flex;flex-direction:column;gap:6px}
.reel-b{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;border:1px solid #ffffff65;background:#100905e8;color:#fff;cursor:pointer;scroll-margin-block:72px max(120px,var(--dock-h,0px))}
.reel-b:focus-visible{outline:2px solid #ffc1a4;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.reel-v{transition:none}}
</style>
