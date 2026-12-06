<template>
  <div ref="box" class="bgv" aria-hidden="true">
    <img class="bgv-p" :src="poster" alt="" loading="lazy" decoding="async" />
    <video v-if="enabled" ref="vid" class="bgv-v" :class="{ on: ready }" muted loop playsinline preload="none" :poster="poster" @playing="ready = true" @error="enabled = false" @timeupdate="clamp" @ended="restart" @pause="onPause" />
    <div class="bgv-scrim" />
  </div>
</template>

<script lang="ts">
// Network gate: no clip bytes before the page is idle (desktop) or the first touch/scroll/key (phones), so the hero and LCP get the bandwidth.
let gate: Promise<void> | undefined
export const waitGate = () => gate ||= new Promise<void>((res) => {
  const mobile = matchMedia('(max-width: 800px), (pointer: coarse)').matches
  const idle = () => (window as any).requestIdleCallback ? (window as any).requestIdleCallback(() => res(), { timeout: 4000 }) : setTimeout(res, 2500)
  const after = () => document.readyState === 'complete' ? idle() : addEventListener('load', idle, { once: true })
  if (!mobile) return after()
  const evs = ['scroll', 'touchstart', 'pointerdown', 'keydown', 'wheel']
  const go = () => { evs.forEach((e) => removeEventListener(e, go)); res() }
  evs.forEach((e) => addEventListener(e, go, { passive: true, once: true }))
  setTimeout(go, 12000)
})
</script>

<script setup lang="ts">
// Full-bleed background clip behind a section. Muted, looped over its first `limit` seconds so the download stays bounded,
// started only when the section is near the viewport and paused when it leaves. Poster only for reduced motion / data saver / errors.
const props = withDefaults(defineProps<{ clip: string; bg: string; poster?: string; limit?: number }>(), { limit: 45 })
const { t } = useLocale()
// Clips are not in the repo: the Cloudflare mirror serves them at /media/doc. GitHub Pages (a sub-path) has no copy, so it points at the mirror.
const clipUrl = (name: string) => (location.pathname.startsWith('/Vulcan-Observatory/') ? 'https://vulcan-preview.earthguardians-host.workers.dev' : '') + `/media/doc/${name}.mp4`
const img = useImg()
const poster = computed(() => img(props.poster || 'sc-' + props.clip.replace('scene-', '')))
const box = ref<HTMLElement>(), vid = ref<HTMLVideoElement | null>(null)
const enabled = ref(false), ready = ref(false)
const { on: soundOn, ratios, report, forget, target, register } = useBgAudio()
let inView = false, withAudio = false, cur = 0, raf = 0
// Sound: after the user turns it on, every visible clip gets its own volume (crossfade by how much of it is on screen).
// First time a clip needs sound it swaps to the -a file (same clip with AAC audio) at the same position.
const ensureAudio = () => {
  const v = vid.value
  if (!v || withAudio) return
  withAudio = true
  const t0 = v.currentTime
  v.src = clipUrl(`${props.bg}-a`)
  v.addEventListener('loadedmetadata', () => { try { v.currentTime = t0 } catch {} if (inView) v.play().catch(() => {}) }, { once: true })
  // If the browser refused play() after the swap (user activation expired while the file loaded), retry on the next tap or key.
  const retry = () => { if (inView && v.paused) v.play().catch(() => {}) }
  ;['pointerdown', 'keydown', 'touchend'].forEach((e) => addEventListener(e, retry, { passive: true, once: true }))
  v.addEventListener('canplay', retry, { once: true })
  v.load()
}
const step = () => {
  raf = 0
  const v = vid.value
  if (!v) return
  const tgt = soundOn.value ? target(props.bg) : 0
  if (tgt > 0.02) { ensureAudio(); if (v.muted && withAudio) v.muted = false; if (withAudio && inView && v.paused && v.readyState >= 2) v.play().catch(() => {}) }
  cur += (tgt - cur) * 0.14
  if (Math.abs(tgt - cur) < 0.01) cur = tgt
  try { v.volume = Math.max(0, Math.min(1, cur)) } catch {}
  if (cur === 0 && !v.muted) v.muted = true
  if (cur !== tgt) raf = requestAnimationFrame(step)
}
const kick = () => { if (!raf) raf = requestAnimationFrame(step) }
watch([soundOn, ratios], () => { if (!soundOn.value) { const v = vid.value; if (v) { v.muted = true; try { v.volume = 0 } catch {} } cur = 0 } else kick() }, { deep: false })
const onPause = () => {}
const restart = () => { const v = vid.value; if (v) { v.currentTime = 0; if (inView) v.play().catch(() => {}) } }
const clamp = () => { const v = vid.value; if (v && v.currentTime >= props.limit - 0.05) v.currentTime = 0 }
let io: IntersectionObserver | undefined, io2: IntersectionObserver | undefined
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = (navigator as any).connection
  if (c?.saveData) return
  io = new IntersectionObserver(async (es) => {
    const on = es[0]?.isIntersecting
    inView = !!on
    if (on && !enabled.value && !vid.value) { await waitGate(); if (!inView || enabled.value) return; enabled.value = true; await nextTick(); const v = vid.value as HTMLVideoElement | null; if (v) { v.src = clipUrl(props.bg); v.muted = true; register(props.bg, v) } }
    const v = vid.value
    if (!v) return
    if (on) v.play().catch(() => {}); else v.pause()
    kick()
  }, { rootMargin: '25% 0px' })
  io.observe(box.value!)
  // visibility ratio decides which clip owns the sound
  io2 = new IntersectionObserver((es) => report(props.bg, es[0]?.intersectionRatio ?? 0), { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] })
  io2.observe(box.value!)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); io?.disconnect(); io2?.disconnect(); forget(props.bg); vid.value?.pause() })
</script>

<style scoped>
.bgv { position:absolute; inset:0; z-index:0; overflow:hidden; background:#000; pointer-events:none }
.bgv-p, .bgv-v { position:absolute; inset:0; width:100%; height:100%; object-fit:cover }
.bgv-v { opacity:0; transition:opacity 1s } .bgv-v.on { opacity:1 }
</style>
