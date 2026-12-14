<template>
  <div ref="box" class="bgv" aria-hidden="true">
    <img class="bgv-p" :src="poster" alt="" loading="lazy" decoding="async" />
    <video v-if="enabled" ref="vid" class="bgv-v" :class="{ on: ready }" muted loop playsinline preload="none" :poster="poster" @playing="ready = true" @error="onErr" @timeupdate="clamp" @ended="restart"  />
    <div class="bgv-scrim" />
  </div>
  <div v-if="bubble" class="bgv-rail" aria-hidden="true">
    <div class="bgv-bub" :class="['sh-' + shape, side]" :style="{ '--bd': (idx % 5) * -3 + 'rem' }">
      <canvas ref="cv" width="420" height="420" />
    </div>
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
  const go = () => { clearTimeout(timer); evs.forEach((e) => removeEventListener(e, go)); res() }
  evs.forEach((e) => addEventListener(e, go, { passive: true, once: true }))
  const timer = setTimeout(go, 12000)
})
</script>

<script setup lang="ts">
// Full-bleed background clip behind a section. Muted, looped over its first `limit` seconds so the download stays bounded,
// started only when the section is near the viewport and paused when it leaves. Poster only for reduced motion / data saver / errors.
// While the clip is playable and on screen it marks itself present in the shared bg-audio state, which is what makes the
// global mute/unmute button (SoundToggle) show up over the section.
const props = withDefaults(defineProps<{ clip: string; bg: string; poster?: string; limit?: number; bubble?: boolean }>(), { limit: 45, bubble: true })
const { t } = useLocale()
// Clips are not in the repo: the Cloudflare mirror serves them at /media/doc. GitHub Pages (a sub-path) has no copy, so it points at the mirror.
const clipUrl = (name: string) => (/github\.io$/.test(location.hostname) || /(^|\.)vulcao\.org$/.test(location.hostname) ? 'https://vulcan-preview.earthguardians-host.workers.dev' : '') + `/media/doc/${name}.mp4`
const img = useImg()
const poster = computed(() => img(props.poster || 'sc-' + props.clip.replace('scene-', '')))
const box = ref<HTMLElement>(), vid = ref<HTMLVideoElement | null>(null)
const enabled = ref(false), ready = ref(false)
const documentarySurfaces = useDocumentarySurfaces()
const onScreen = ref(false)
let reported = false
let viewportObserver: IntersectionObserver | undefined
function reportDocumentary(showing: boolean) {
  if (showing === reported) return
  reported = showing
  documentarySurfaces.value += showing ? 1 : -1
}
watch([onScreen, enabled, ready], ([visible, hasVideo, showing]) => {
  reportDocumentary(visible && hasVideo && showing)
}, { flush: 'sync' })
// Floating "bubble": the same clip drawn on a canvas in a soft shape, so the film can be watched clearly while the section background stays blurred.
// No extra download (it paints frames of the background video). Shape and side follow the clip number.
const cv = ref<HTMLCanvasElement | null>(null)
const idx = computed(() => parseInt(props.clip.replace(/\D/g, '') || '0', 10))
const SHAPES = ['blob', 'circle', 'arch', 'leaf', 'pill']
const shape = computed(() => SHAPES[idx.value % SHAPES.length])
const side = computed(() => (idx.value % 2 ? 'sd-r' : 'sd-l'))

const { on: soundOn, ratios, report, forget, target, register, setPresent } = useBgAudio()
const failed = ref(false)
const onErr = () => { failed.value = true; ready.value = false; enabled.value = false; forget(props.bg) }
let inView = false, withAudio = false, cur = 0, raf = 0, disposed = false
let cancelAudioRetry: (() => void) | undefined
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
  const events = ['pointerdown', 'keydown', 'touchend']
  const cleanup = () => { events.forEach((e) => removeEventListener(e, retry)); v.removeEventListener('canplay', canPlay); cancelAudioRetry = undefined }
  const retry = () => { if (!disposed && inView && v.paused) v.play().then(cleanup).catch(() => {}) }
  const canPlay = () => { if (!v.paused) cleanup(); else retry() }
  events.forEach((e) => addEventListener(e, retry, { passive: true }))
  v.addEventListener('canplay', canPlay, { once: true })
  cancelAudioRetry = cleanup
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
const restart = () => { const v = vid.value; if (v) { v.currentTime = 0; if (inView) v.play().catch(() => {}) } }
const clamp = () => { const v = vid.value; if (v && v.currentTime >= props.limit - 0.05) v.currentTime = 0 }
let io: IntersectionObserver | undefined, io2: IntersectionObserver | undefined
onMounted(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const paint = (src: CanvasImageSource, w: number, h: number) => {
    const c = cv.value, g = c?.getContext('2d'); if (!c || !g || !w || !h) return
    const r = Math.max(c.width / w, c.height / h), dw = w * r, dh = h * r
    g.drawImage(src, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh)
  }
  const pimg = new Image(); pimg.crossOrigin = 'anonymous'
  pimg.onload = () => { if (!ready.value) paint(pimg, pimg.naturalWidth, pimg.naturalHeight) }
  pimg.src = poster.value
  let vis = false
  const stopPaint = () => { cancelPaint?.(); cancelPaint = undefined }
  let cancelPaint: (() => void) | undefined
  const schedulePaint = () => {
    const v = vid.value
    if (cancelPaint || !vis || !v || !ready.value || v.paused || document.hidden) return
    const frame = () => {
      cancelPaint = undefined
      if (!vis || v.paused || document.hidden || !ready.value) return
      if (v.readyState >= 2) { try { paint(v, v.videoWidth, v.videoHeight) } catch {} }
      schedulePaint()
    }
    if (typeof v.requestVideoFrameCallback === 'function') {
      const id = v.requestVideoFrameCallback(frame)
      cancelPaint = () => v.cancelVideoFrameCallback(id)
    } else {
      const id = window.setTimeout(frame, 40)
      cancelPaint = () => window.clearTimeout(id)
    }
  }
  if (cv.value && !reduce && 'IntersectionObserver' in window) {
    const bio = new IntersectionObserver((es) => { vis = !!es[0]?.isIntersecting; if (vis) schedulePaint(); else stopPaint() }, { rootMargin: '10% 0px' })
    bio.observe(cv.value)
    watch(vid, (v, _prev, invalidate) => {
      stopPaint()
      if (!v) return
      v.addEventListener('playing', schedulePaint); v.addEventListener('pause', stopPaint)
      invalidate(() => { v.removeEventListener('playing', schedulePaint); v.removeEventListener('pause', stopPaint) })
    }, { flush: 'post' })
    watch(ready, (loaded) => { if (loaded) schedulePaint(); else stopPaint() })
    const visibility = () => { if (document.hidden) stopPaint(); else schedulePaint() }
    document.addEventListener('visibilitychange', visibility)
    onBeforeUnmount(() => { bio.disconnect(); stopPaint(); document.removeEventListener('visibilitychange', visibility) })
  }
  if (reduce || !('IntersectionObserver' in window)) return
  const c = (navigator as any).connection
  if (c?.saveData) return
  viewportObserver = new IntersectionObserver((entries) => {
    onScreen.value = entries.at(-1)?.isIntersecting === true
  })
  viewportObserver.observe(box.value!)
  io = new IntersectionObserver(async (es) => {
    const on = es[es.length - 1]?.isIntersecting
    inView = !!on
    if (on && !failed.value && !enabled.value && !vid.value) { await waitGate(); if (disposed || !inView || enabled.value || failed.value) return; enabled.value = true; await nextTick(); if (disposed) return; const v = vid.value as HTMLVideoElement | null; if (v) { v.src = clipUrl(props.bg); v.muted = true; register(props.bg, v) } }
    setPresent(props.bg, inView && enabled.value)
    const v = vid.value
    if (!v) return
    if (inView) v.play().catch(() => {}); else v.pause()
    kick()
  }, { rootMargin: '25% 0px' })
  io.observe(box.value!)
  // The visibility ratio decides which clip owns the sound, so the fine-grained observer only runs while sound is on
  // (before: 11 thresholds on every clip, each crossing rebuilt the shared ratios object and woke every clip's watcher).
  watch(soundOn, (v) => {
    io2?.disconnect(); io2 = undefined
    if (!v) return
    io2 = new IntersectionObserver((es) => report(props.bg, es[es.length - 1]?.intersectionRatio ?? 0), { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] })
    io2.observe(box.value!)
  }, { immediate: true })
})
onBeforeUnmount(() => { disposed = true; inView = false; viewportObserver?.disconnect(); reportDocumentary(false); cancelAudioRetry?.(); cancelAnimationFrame(raf); io?.disconnect(); io2?.disconnect(); forget(props.bg); vid.value?.pause() })
</script>

<style scoped>
.bgv { position:absolute; inset:0; z-index:0; overflow:hidden; background:#000; pointer-events:none }
.bgv-p, .bgv-v { position:absolute; inset:0; width:100%; height:100%; object-fit:cover }
.bgv-v { opacity:0; transition:opacity 1s } .bgv-v.on { opacity:1 }
.bgv-rail { position:absolute; inset:0; z-index:0; overflow:clip; pointer-events:none }
.bgv-bub { position:sticky; top:calc(50vh - var(--bs) / 2); --bs:clamp(190px, 26vw, 400px); width:var(--bs); height:var(--bs); margin-top:12vh; overflow:hidden; border:1px solid rgba(239,234,226,.35); box-shadow:0 24px 70px rgba(0,0,0,.45), 0 0 0 6px rgba(255,255,255,.06); background:#000; animation:bubF 9s ease-in-out infinite alternate, bubM 14s ease-in-out infinite alternate }
.bgv-bub canvas { display:block; width:100%; height:100%; filter:saturate(1.08) }
.bgv-bub::after { content:''; position:absolute; inset:0; background:radial-gradient(circle at 50% 40%, transparent 55%, rgba(0,0,0,.28)); pointer-events:none }
.sd-l { margin-left:max(1.2rem, 3vw) } .sd-r { margin-left:auto; margin-right:max(1.2rem, 3vw) }
.sh-blob { border-radius:58% 42% 37% 63% / 52% 38% 62% 48% }
.sh-circle { border-radius:50% }
.sh-arch { border-radius:50% 50% 14% 14% / 62% 62% 14% 14% }
.sh-leaf { border-radius:0 72% 0 72% }
.sh-pill { border-radius:999px; width:calc(var(--bs) * .72); height:calc(var(--bs) * 1.15) }
@keyframes bubF { from { translate:0 -10px } to { translate:0 12px } }
@keyframes bubM { from { rotate:-2deg } to { rotate:2.5deg } }
.sh-blob { animation:bubF 9s ease-in-out infinite alternate, bubB 12s ease-in-out infinite alternate }
@keyframes bubB { 50% { border-radius:40% 60% 55% 45% / 45% 55% 45% 55% } to { border-radius:62% 38% 44% 56% / 38% 60% 40% 62% } }
@media (max-width:800px) { .bgv-rail { z-index:2 } .bgv-bub { --bs:128px; top:calc(100svh - 300px); margin-top:0; opacity:.96; box-shadow:0 10px 30px rgba(0,0,0,.5) } .sd-l, .sd-r { margin-left:12px; margin-right:0 } .sh-pill { width:92px; height:140px } }
@media (prefers-reduced-motion:reduce) { .bgv-bub { animation:none } }
</style>
