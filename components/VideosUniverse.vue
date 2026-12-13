<template>
  <canvas ref="cv" class="universe" aria-hidden="true" />
  <div ref="spark" class="spark" aria-hidden="true"><i /><i /><i /><i /><b /></div>
</template>

<script setup lang="ts">
// 8-bit universe: pixel stars in three parallax layers, code-drawn pixel planets,
// occasional comets. Cursor proximity brightens stars and pulls a pixel sparkle
// (hover effect); layers drift at different speeds. Static frame under reduced motion.
const cv = ref<HTMLCanvasElement | null>(null)
const spark = ref<HTMLDivElement | null>(null)

type Star = { x: number; y: number; s: number; a: number; ph: number; sp: number; c: string; layer: number }
type Planet = { x: number; y: number; r: number; cell: number; kind: 'ringed' | 'moon' | 'far'; depth: number; dim?: number }
type Comet = { x: number; y: number; vx: number; vy: number; life: number }

const STAR_COLORS = ['#ffffff', '#ffd9a0', '#FDAA59', '#FDAA59', '#ff8a3d', '#ff7a1a', '#ffe9c9']

onMounted(() => {
  const el = cv.value!
  const ctx = el.getContext('2d')!
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  let w = 0, h = 0, raf = 0
  const stars: Star[] = []
  const planets: Planet[] = []
  const comets: Comet[] = []
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let nextComet = 0

  function resize() {
    w = window.innerWidth
    h = window.innerHeight
    el.width = w * dpr
    el.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = false
    stars.length = 0
    const n = Math.round((w * h) / 6500)
    for (let i = 0; i < n; i++) {
      const layer = i % 3
      stars.push({
        x: Math.random() * w, y: Math.random() * h,
        s: [2, 3, 4][layer], a: 0.45 + Math.random() * 0.55,
        ph: Math.random() * Math.PI * 2, sp: 0.4 + Math.random() * 1.4,
        c: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)], layer,
      })
    }
    planets.length = 0
    const small = w < 720
    const big = Math.max(4, Math.round(w / (small ? 260 : 220)))
    // Small screens: planets slide low and dim so they never fight the content.
    planets.push({ x: w * (small ? 0.76 : 0.82), y: h * (small ? 0.86 : 0.2), r: 9, cell: big, kind: 'ringed', depth: 26, dim: small ? 0.38 : 1 })
    planets.push({ x: w * 0.12, y: h * 0.68, r: 4, cell: big + 1, kind: 'moon', depth: 16, dim: small ? 0.5 : 1 })
    planets.push({ x: w * 0.62, y: h * 0.78, r: 3, cell: Math.max(3, big - 2), kind: 'far', depth: 8 })
    if (reduced) frame(0) // a resize clears the canvas; repaint the static frame
  }

  function px(x: number, y: number, s: number, c: string, a: number) {
    ctx.globalAlpha = Math.max(0, Math.min(1, a))
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x), Math.round(y), s, s)
  }

  function drawPlanet(p: Planet, ox: number, oy: number) {
    const R = p.r, cell = p.cell, cx = p.x + ox, cy = p.y + oy
    const pal = p.kind === 'ringed'
      ? { hi: '#ffe4bd', mid: '#FDAA59', lo: '#d97a24', ring: '#ffcf92', rock: '' }
      : p.kind === 'moon'
        ? { hi: '#e8e2d4', mid: '#b9b2a4', lo: '#7d776c', ring: '', rock: '#8f897d' }
        : { hi: '#c9b8ff', mid: '#8a6fd8', lo: '#5a3fa8', ring: '', rock: '' }
    for (let gy = -R; gy <= R; gy++) {
      for (let gx = -R; gx <= R; gx++) {
        const d = Math.sqrt(gx * gx + gy * gy)
        if (d > R) continue
        const shade = (gx - gy) / (R * 2) // -1 top-left light .. 1 bottom-right dark
        let c = shade < -0.25 ? pal.hi : shade > 0.35 ? pal.lo : pal.mid
        if (p.kind === 'moon' && pal.rock && ((gx + 1) ** 2 + (gy - 1) ** 2 < 2 || (gx - 2) ** 2 + (gy + 2) ** 2 < 1.5)) c = pal.rock
        px(cx + gx * cell, cy + gy * cell, cell, c, p.dim ?? 1)
      }
    }
    if (p.kind === 'ringed') {
      const rw = R * 2.1, rh = R * 0.62
      for (let gy = -Math.ceil(rh); gy <= Math.ceil(rh); gy++) {
        for (let gx = -Math.ceil(rw); gx <= Math.ceil(rw); gx++) {
          const e = (gx * gx) / (rw * rw) + (gy * gy) / (rh * rh)
          if (e < 0.72 || e > 1.05) continue
          if (Math.sqrt(gx * gx + gy * gy) < R && gy < 0) continue // pass behind the top half
          px(cx + gx * cell, cy + gy * cell, cell, pal.ring, 0.9 * (p.dim ?? 1))
        }
      }
    }
  }

  function frame(t: number) {
    // deep space
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#000000')
    g.addColorStop(0.55, '#030304')
    g.addColorStop(1, '#080605')
    ctx.globalAlpha = 1
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    mouse.x += (mouse.tx - mouse.x) * 0.12
    mouse.y += (mouse.ty - mouse.y) * 0.12
    const nx = mouse.active ? (mouse.x / w - 0.5) : 0
    const ny = mouse.active ? (mouse.y / h - 0.5) : 0

    for (const s of stars) {
      const drift = reduced ? 0 : (t / 1000) * (s.layer + 1) * 1.6
      const y = (s.y + drift) % (h + 8)
      const ox = -nx * (s.layer + 1) * 10
      const oy = -ny * (s.layer + 1) * 8
      const tw = reduced ? 1 : 0.65 + 0.35 * Math.sin(s.ph + (t / 1000) * s.sp)
      let a = s.a * tw
      const dx = s.x + ox - mouse.x, dy = y + oy - mouse.y
      const hover = mouse.active ? Math.max(0, 1 - Math.hypot(dx, dy) / 150) : 0
      if (hover) {
        a = Math.min(1, a + hover * 0.9)
        if (s.s >= 3) { // cross sparkle on big stars near the cursor
          const g2 = hover * 0.85
          px(s.x + ox - s.s, y + oy, s.s, s.c, g2); px(s.x + ox + s.s, y + oy, s.s, s.c, g2)
          px(s.x + ox, y + oy - s.s, s.s, s.c, g2); px(s.x + ox, y + oy + s.s, s.s, s.c, g2)
        }
      }
      px(s.x + ox, y + oy, s.s, s.c, a)
    }

    for (const p of planets) drawPlanet(p, -nx * p.depth, -ny * p.depth)

    // comets
    if (!reduced && t > nextComet) {
      nextComet = t + 3500 + Math.random() * 6000
      const sx = Math.random() * w * 0.7 + w * 0.15
      comets.push({ x: sx, y: -10, vx: (Math.random() > 0.5 ? 1 : -1) * (2.2 + Math.random() * 1.6), vy: 3.2 + Math.random() * 1.8, life: 1 })
    }
    for (let i = comets.length - 1; i >= 0; i--) {
      const c = comets[i]
      c.x += c.vx; c.y += c.vy; c.life -= 0.012
      if (c.life <= 0 || c.y > h + 20) { comets.splice(i, 1); continue }
      for (let k = 0; k < 7; k++) {
        px(c.x - c.vx * k * 2.2, c.y - c.vy * k * 2.2, k === 0 ? 4 : 3, k === 0 ? '#fff3e0' : '#FDAA59', c.life * (1 - k / 7))
      }
    }

    // cursor nebula glow + pixel sparkle
    if (mouse.active) {
      const rg = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 170)
      rg.addColorStop(0, 'rgba(253,170,89,0.3)')
      rg.addColorStop(1, 'rgba(253,170,89,0)')
      ctx.globalAlpha = 1
      ctx.fillStyle = rg
      ctx.fillRect(mouse.x - 170, mouse.y - 170, 340, 340)
    }
    if (spark.value) {
      spark.value.style.opacity = mouse.active ? '1' : '0'
      spark.value.style.transform = `translate(${Math.round(mouse.x)}px, ${Math.round(mouse.y)}px)`
    }
    ctx.globalAlpha = 1
  }

  const onMove = (e: PointerEvent) => { mouse.tx = e.clientX; mouse.ty = e.clientY; mouse.active = true }
  const onLeave = () => { mouse.active = false; mouse.tx = -9999; mouse.ty = -9999 }

  resize()
  window.addEventListener('resize', resize)
  if (reduced) {
    frame(0)
  } else {
    const loop = (t: number) => { frame(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
  }

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerdown', onMove)
    document.removeEventListener('pointerleave', onLeave)
  })
})
</script>

<style scoped>
.universe { position: fixed; inset: 0; z-index: -1; width: 100vw; height: 100vh; pointer-events: none; image-rendering: pixelated; background: #000 }
.spark { position: fixed; left: 0; top: 0; z-index: 3; width: 0; height: 0; pointer-events: none; opacity: 0; transition: opacity .25s; mix-blend-mode: screen }
.spark i, .spark b { position: absolute; width: 5px; height: 5px; background: #ffd9a8 }
.spark i:nth-child(1) { left: -11px; top: -2px }
.spark i:nth-child(2) { left: 6px; top: -2px }
.spark i:nth-child(3) { left: -2px; top: -11px }
.spark i:nth-child(4) { left: -2px; top: 7px }
.spark b { left: -2px; top: -2px; background: #FDAA59 }
</style>
