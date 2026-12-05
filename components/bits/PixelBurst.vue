<template>
  <canvas ref="cv" class="pxb" aria-hidden="true" />
</template>

<script setup lang="ts">
// Pixel-art prismatic burst: radiating lava wedges on a tiny canvas, scaled up with crisp edges.
// Lean replacement for the WebGL PrismaticBurst (988-line shader + 4-pass bloom): this is one
// small 2D canvas, redrawn in steps at ~9 fps, paused offscreen/hidden/reduced-motion.
const props = withDefaults(defineProps<{ colors?: string[]; speed?: number; lightMode?: boolean }>(), {
  colors: () => ['#ff4d1f', '#ff2bd6', '#7b3dff', '#e8ff2a'],
  speed: 1,
  lightMode: false,
})
const cv = ref<HTMLCanvasElement>()
let timer = 0, rot = 0, visible = true
const reduce = import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches

const draw = () => {
  const c = cv.value; if (!c) return
  const g = c.getContext('2d')!
  const { width: w, height: h } = c
  g.fillStyle = props.lightMode ? '#fff3dc' : '#0b0618'
  g.fillRect(0, 0, w, h)
  const cx = w * 0.5, cy = h * 0.62, R = Math.hypot(w, h)
  const n = 26
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i / n) * Math.PI * 2
    const a1 = a0 + (Math.PI * 2 / n) * (0.28 + 0.2 * Math.sin(i * 2.7 + rot * 3))
    const r = R * (0.55 + 0.45 * ((i * 7919) % 13) / 13)
    g.fillStyle = props.colors[i % props.colors.length]!
    g.globalAlpha = props.lightMode ? 0.16 : 0.22
    g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a0, a1); g.closePath(); g.fill()
  }
  // stepped grain
  g.globalAlpha = 0.05
  for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#000000'; g.fillRect((i * 37 + Math.floor(rot * 40) * 11) % w, (i * 53) % h, 1, 1) }
  g.globalAlpha = 1
}
const size = () => { const c = cv.value; if (!c) return; c.width = Math.max(24, Math.round(c.clientWidth / 14)); c.height = Math.max(24, Math.round(c.clientHeight / 14)); draw() }
const step = () => {
  timer = 0
  rot += 0.055; draw()
  if (visible && !document.hidden && !reduce) timer = setTimeout(step, Math.round(110 / props.speed)) as unknown as number
}
const wake = () => { if (!timer && visible && !document.hidden && !reduce) timer = setTimeout(step, 0) as unknown as number }
onMounted(() => {
  size(); addEventListener('resize', size)
  if (reduce) { draw(); return }
  const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) wake() }, { rootMargin: '10% 0px' })
  io.observe(cv.value!)
  document.addEventListener('visibilitychange', wake)
  wake()
  onUnmounted(() => { io.disconnect(); removeEventListener('resize', size); document.removeEventListener('visibilitychange', wake); if (timer) clearTimeout(timer) })
})
</script>

<style scoped>
.pxb { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated }
</style>
