<template>
  <div ref="box" class="bgv" aria-hidden="true">
    <img class="bgv-p" :src="poster" alt="" loading="lazy" decoding="async" />
    <video v-if="enabled" ref="vid" class="bgv-v" :class="{ on: ready }" muted loop playsinline preload="none" :poster="poster" @playing="ready = true" @error="enabled = false" @timeupdate="clamp" @pause="onPause" />
    <div class="bgv-scrim" />
  </div>
</template>

<script setup lang="ts">
// Full-bleed background clip behind a section. Muted, looped over its first `limit` seconds so the download stays bounded,
// started only when the section is near the viewport and paused when it leaves. Poster only for reduced motion / data saver / errors.
// Network gate: no clip bytes before the page is idle (desktop) or the first touch/scroll/key (phones), so the hero and LCP get the bandwidth.
let gate: Promise<void> | undefined
const waitGate = () => gate ||= new Promise<void>((res) => {
  const mobile = matchMedia('(max-width: 800px), (pointer: coarse)').matches
  const idle = () => (window as any).requestIdleCallback ? (window as any).requestIdleCallback(() => res(), { timeout: 4000 }) : setTimeout(res, 2500)
  const after = () => document.readyState === 'complete' ? idle() : addEventListener('load', idle, { once: true })
  if (!mobile) return after()
  const evs = ['scroll', 'touchstart', 'pointerdown', 'keydown', 'wheel']
  const go = () => { evs.forEach((e) => removeEventListener(e, go)); res() }
  evs.forEach((e) => addEventListener(e, go, { passive: true, once: true }))
  setTimeout(go, 12000)
})
const props = withDefaults(defineProps<{ clip: string; bg: string; poster?: string; limit?: number }>(), { limit: 45 })
const { t } = useLocale()
const img = useImg()
const poster = computed(() => img(props.poster || 'sc-' + props.clip.replace('scene-', '')))
const box = ref<HTMLElement>(), vid = ref<HTMLVideoElement>()
const enabled = ref(false), ready = ref(false)
const { on: soundOn, active, report, forget } = useBgAudio()
let inView = false, withAudio = false
// Sound: only the most visible clip, only after the user turned it on. First time, swap to the -a file (same clip with AAC audio) at the same position.
const applySound = () => {
  const v = vid.value
  if (!v) return
  const want = soundOn.value && active.value === props.bg
  if (!want) { v.muted = true; return }
  const go = () => { v.muted = false; v.volume = 1; if (inView) v.play().catch(() => { v.muted = true; soundOn.value = false }) }
  if (withAudio) return go()
  withAudio = true
  const t0 = v.currentTime
  v.src = `/media/doc/${props.bg}-a.mp4`
  v.addEventListener('loadedmetadata', () => { try { v.currentTime = t0 } catch {} go() }, { once: true })
  v.load()
}
watch([soundOn, active], applySound)
const onPause = () => {}
const clamp = () => { const v = vid.value; if (v && v.currentTime > props.limit) v.currentTime = 0 }
let io: IntersectionObserver | undefined, io2: IntersectionObserver | undefined
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = (navigator as any).connection
  if (c?.saveData) return
  io = new IntersectionObserver(async (es) => {
    const on = es[0]?.isIntersecting
    inView = !!on
    if (on && !enabled.value && !vid.value) { await waitGate(); if (!inView || enabled.value) return; enabled.value = true; await nextTick(); if (vid.value) { vid.value.src = `/media/doc/${props.bg}.mp4`; vid.value.muted = true } }
    const v = vid.value
    if (!v) return
    if (on) v.play().catch(() => {}); else v.pause()
    applySound()
  }, { rootMargin: '25% 0px' })
  io.observe(box.value!)
  // visibility ratio decides which clip owns the sound
  io2 = new IntersectionObserver((es) => report(props.bg, es[0]?.intersectionRatio ?? 0), { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] })
  io2.observe(box.value!)
})
onBeforeUnmount(() => { io?.disconnect(); io2?.disconnect(); forget(props.bg); vid.value?.pause() })
</script>

<style scoped>
.bgv { position:absolute; inset:0; z-index:0; overflow:hidden; background:#000; pointer-events:none }
.bgv-p, .bgv-v { position:absolute; inset:0; width:100%; height:100%; object-fit:cover }
.bgv-v { opacity:0; transition:opacity 1s } .bgv-v.on { opacity:1 }
</style>
