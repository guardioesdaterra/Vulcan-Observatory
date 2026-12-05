<template>
  <canvas ref="cv" class="pxs" aria-hidden="true" />
</template>

<script setup lang="ts">
// Pixel starfield: chunky stars twinkling in steps on a tiny canvas (image-rendering: pixelated).
// Canvas 2D, ~8 fps stepped redraws, static single frame under reduced motion, paused offscreen/hidden.
const props = withDefaults(defineProps<{ density?: number; lightMode?: boolean }>(), { density: 1, lightMode: false })
const cv = ref<HTMLCanvasElement>()
const PALETTE = ['#f7f2ff', '#00f0ff', '#ff2bd6', '#e8ff2a', '#7b3dff']
let timer = 0, phase = 0, visible = true
const reduce = import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches
let stars: { x: number; y: number; c: string; p: number; s: number }[] = []

const draw = () => {
  const c = cv.value; if (!c) return
  const g = c.getContext('2d')!
  g.clearRect(0, 0, c.width, c.height)
  for (const st of stars) {
    const on = ((st.p + phase) % 4) !== 3
    g.globalAlpha = on ? 0.9 : 0.25
    g.fillStyle = st.c
    g.fillRect(st.x, st.y, st.s, st.s)
  }
  g.globalAlpha = 1
}
const size = () => {
  const c = cv.value; if (!c) return
  c.width = Math.max(32, Math.round(c.clientWidth / 9)); c.height = Math.max(32, Math.round(c.clientHeight / 9))
  const n = Math.round(c.width * c.height * 0.012 * props.density)
  stars = Array.from({ length: n }, (_, i) => ({
    x: (i * 197 + 31) % c.width, y: (i * 131 + 17) % c.height,
    c: PALETTE[(i * 7) % PALETTE.length]!, p: i % 4, s: i % 11 === 0 ? 2 : 1,
  }))
  draw()
}
const step = () => {
  timer = 0
  phase = (phase + 1) % 4; draw()
  if (visible && !document.hidden && !reduce) timer = setTimeout(step, 125) as unknown as number
}
const wake = () => { if (!timer && visible && !document.hidden && !reduce) timer = setTimeout(step, 0) as unknown as number }
onMounted(() => {
  size(); addEventListener('resize', size)
  if (reduce) return
  const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) wake() }, { rootMargin: '10% 0px' })
  io.observe(cv.value!)
  document.addEventListener('visibilitychange', wake)
  wake()
  onUnmounted(() => { io.disconnect(); removeEventListener('resize', size); document.removeEventListener('visibilitychange', wake); if (timer) clearTimeout(timer) })
})
</script>

<style scoped>
.pxs { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; opacity: .8 }
</style>
