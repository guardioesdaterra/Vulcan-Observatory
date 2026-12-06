// Page transition: vines grow up from the bottom, bloom into mandalas and fill the screen; the route swaps behind them,
// then the whole thing lifts away once the new page has rendered. (Replaces the old flat red wipe.)
// Visibility:hidden at rest and a hard timeout on every wait mean a stuck tween can never leave the page covered.
// Reduced motion: a short plain fade, no growth.
const NS = 'http://www.w3.org/2000/svg'
const W = 100
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647) })()
const el = (n: string, a: Record<string, string | number>, p?: Element) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, String(a[k])); p?.appendChild(e); return e }
const greens = ['#2f6b3f', '#3f8a52', '#5aa468', '#86bd7d', '#a6cf8a']
const palettes = [['#d9c27a', '#c8643a', '#efeae2', '#8a3b2a'], ['#e9a8c0', '#b84a74', '#f6e3ea', '#6e2347'], ['#8fd0c8', '#3f9a96', '#e6f6f2', '#1f5d63'], ['#f0c46a', '#e08a2e', '#fff1cf', '#9a4b12'], ['#c7b3ea', '#7d5cc0', '#efe9fb', '#3f2a7a']]

function build(host: HTMLElement, H: number) {
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', class: 'vn', 'aria-hidden': 'true' }) as SVGElement
  const gM = el('g', {}, svg), gV = el('g', {}, svg), gL = el('g', {}, svg)
  const n = H < 90 ? 9 : 7
  const step = 7
  for (let vi = 0; vi < n; vi++) {
    const x0 = ((vi + 0.5) / n) * W + (rnd() - 0.5) * 4
    const amp = 4 + rnd() * 5, f = 0.05 + rnd() * 0.035, ph = rnd() * 6
    const pts: [number, number][] = []
    for (let y = H + 6; y > -8; y -= step) pts.push([x0 + amp * Math.sin((H - y) * f + ph), y])
    let d = `M${pts[0]![0]} ${pts[0]![1]}`
    for (let i = 1; i < pts.length - 1; i++) { const m: [number, number] = [(pts[i]![0] + pts[i + 1]![0]) / 2, (pts[i]![1] + pts[i + 1]![1]) / 2]; d += `Q${pts[i]![0]} ${pts[i]![1]} ${m[0]} ${m[1]}` }
    const sw = 0.9 + rnd() * 0.7
    el('path', { d, pathLength: 1, class: 'vn-v', 'data-d': vi * 0.03, stroke: greens[vi % 4]!, 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round' }, gV)
    pts.forEach(([px, py], i) => {
      if (i < 1 || i >= pts.length - 2) return
      const [qx, qy] = pts[i + 1]!
      const base = (Math.atan2(qy - py, qx - px) * 180) / Math.PI + 90
      const prog = 1 - py / (H + 6) // 0 bottom, 1 top
      const t0 = vi * 0.03 + prog * 0.5
      // leaves unfurl
      const side = i % 2 ? 1 : -1, sc = 2 + rnd() * 2.2
      const og = el('g', { transform: `translate(${px} ${py}) rotate(${base + side * 60})` }, gL)
      el('path', { d: 'M0 0C-1 -1.4 -.9 -3.4 0 -5 C.9 -3.4 1 -1.4 0 0Z', class: 'vn-l', fill: greens[(vi + i) % 5]!, 'data-s': sc, 'data-t': t0, 'data-r': -side * 70 }, og)
      // tendrils: curling spiral
      if (i % 3 === 0 && rnd() > 0.2) {
        const dir = side, len = 5 + rnd() * 4
        let td = `M${px} ${py}`, ang = (base - 90) * Math.PI / 180 + dir * 0.9, cx = px, cy = py, r = len
        for (let k = 0; k < 14; k++) { cx += Math.cos(ang) * r * 0.35; cy += Math.sin(ang) * r * 0.35; ang += dir * (0.25 + k * 0.07); r *= 0.9; td += `L${cx.toFixed(2)} ${cy.toFixed(2)}` }
        el('path', { d: td, pathLength: 1, class: 'vn-t', 'data-t': t0 + 0.04, stroke: greens[(vi + 2) % 5]!, 'stroke-width': 0.35, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gV)
      }
    })
  }
  // mandalas, jittered grid, bloom bottom to top
  const cols = H < 90 ? 5 : 3, rows = Math.max(3, Math.round((H / W) * cols * 1.05))
  const petal = 'M0 0C-.34 -.35 -.24 -.8 0 -1C.24 -.8 .34 -.35 0 0Z'
  let mi = 0
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cx = ((c + 0.5 + (r % 2 ? 0.3 : -0.2)) / cols) * W + (rnd() - 0.5) * 6
    const cy = H - ((r + 0.5) / rows) * H + (rnd() - 0.5) * 6
    const R = (W / cols) * (0.38 + rnd() * 0.12), pal = palettes[mi++ % palettes.length]!
    const prog = 1 - cy / H
    const outer = el('g', { transform: `translate(${cx.toFixed(1)} ${cy.toFixed(1)})` }, gM)
    const rings: [number, number, number, string, number][] = [[14, 1, 0.45, pal[0]!, 0.3], [18, 0.74, 0.5, pal[1]!, 0.35], [12, 0.5, 0.55, pal[2]!, 0.5], [8, 0.28, 0.6, pal[3]!, 0.7]]
    rings.forEach(([cnt, k, w, col, fo], ri) => {
      const g = el('g', { class: 'vn-m', 'data-t': 0.12 + prog * 0.42 + ri * 0.06, 'data-r': ri % 2 ? 30 : -30 }, outer)
      for (let i = 0; i < cnt; i++) el('path', { d: petal, transform: `rotate(${(360 / cnt) * i}) scale(${R * k})`, fill: col, 'fill-opacity': fo * 0.35, stroke: col, 'stroke-width': w / (R * k), 'stroke-opacity': 0.9 }, g)
    })
    const dots = el('g', { class: 'vn-m', 'data-t': 0.3 + prog * 0.42, 'data-r': 60 }, outer)
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; el('circle', { cx: (Math.cos(a) * R * 1.12).toFixed(2), cy: (Math.sin(a) * R * 1.12).toFixed(2), r: 0.5, fill: greens[3]! }, dots) }
    el('circle', { r: R * 1.04, fill: 'none', stroke: greens[2]!, 'stroke-width': 0.35 }, dots)
    const core = el('g', { class: 'vn-m', 'data-t': 0.36 + prog * 0.42, 'data-r': 0 }, outer)
    el('circle', { r: R * 0.12, fill: pal[0]! }, core); el('circle', { r: R * 0.05, fill: pal[3]! }, core)
  }
  host.appendChild(svg)
  return svg
}

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const el0 = () => document.querySelector<HTMLElement>('.curtain')
  const g = () => (nuxtApp as any).$gsap
  let svgH = 0, covering = false, safety: ReturnType<typeof setTimeout> | undefined, tl: any, svg: SVGElement | null = null
  const parts = () => svg ? { v: svg.querySelectorAll('.vn-v'), t: svg.querySelectorAll('.vn-t'), l: svg.querySelectorAll('.vn-l'), m: svg.querySelectorAll('.vn-m') } : null
  const rest = () => {
    const p = parts(); if (!p || !g()) return
    g().set([p.v, p.t], { strokeDasharray: 1, strokeDashoffset: 1 }); p.l.forEach((l: Element) => g().set(l, { scale: 0, rotation: Number(l.getAttribute('data-r')), transformOrigin: '0 0' })); p.m.forEach((m: Element) => g().set(m, { scale: 0, rotation: Number(m.getAttribute('data-r')), transformOrigin: '0 0' }))
  }
  const reset = () => {
    clearTimeout(safety); covering = false; tl?.kill()
    const c = el0(); if (!c) return
    g()?.killTweensOf(c); c.classList.remove('on'); c.style.opacity = ''; g()?.set(c, { yPercent: 100 })
    rest()
  }
  const cover = () => new Promise<void>((ok) => {
    const c = el0(); if (!c || !g()) return ok()
    covering = true; c.classList.add('on')
    const t = setTimeout(ok, 1800)
    const done = () => { clearTimeout(t); ok() }
    safety = setTimeout(reset, 6000)
    if (reduce) { g().fromTo(c, { yPercent: 0, opacity: 0 }, { opacity: 1, duration: 0.15, onComplete: done }); return }
    const H = Math.round((W * innerHeight) / innerWidth)
    if (!svg || Math.abs(H - svgH) / svgH > 0.2) { svg?.remove(); svgH = H; svg = build(c, H); rest() }
    const p = parts()!, G = g()
    tl = G.timeline({ onComplete: done })
    tl.fromTo(c, { yPercent: 0, opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'sine.inOut' }, 0)
    p.v.forEach((v: Element) => tl.to(v, { strokeDashoffset: 0, duration: 0.62, ease: 'power1.inOut' }, Number(v.getAttribute('data-d'))))
    p.t.forEach((t: Element) => tl.to(t, { strokeDashoffset: 0, duration: 0.3, ease: 'power2.out' }, Number(t.getAttribute('data-t'))))
    p.l.forEach((l: Element) => tl.to(l, { scale: Number(l.getAttribute('data-s')), rotation: 0, duration: 0.28, ease: 'back.out(1.8)' }, Number(l.getAttribute('data-t'))))
    p.m.forEach((m: Element) => tl.to(m, { scale: 1, rotation: 0, duration: 0.38, ease: 'back.out(1.3)' }, Number(m.getAttribute('data-t'))))
  })
  const reveal = () => {
    const c = el0(); if (!covering || !c) return reset()
    const lenis = (nuxtApp as any).$lenis
    lenis?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0)
    clearTimeout(safety)
    if (reduce) { g().to(c, { opacity: 0, duration: 0.2, onComplete: reset }); return }
    g().to(c, { yPercent: -100, duration: 0.5, ease: 'power3.inOut', onComplete: reset })
  }
  reset()
  router.beforeEach(async (to, from) => {
    if (!from.matched.length || to.path === from.path) return
    await cover()
  })
  // hash-only moves and failed navigations never leave the curtain up
  router.afterEach((_to, _from, failure) => { if (failure) reset() })
  router.onError(reset)
  nuxtApp.hook('page:finish', () => { if (covering) requestAnimationFrame(() => requestAnimationFrame(reveal)) })
})
