// Page transition: vines grow up from the bottom, bloom into mandalas and fill the screen; the route swaps behind them,
// then the whole thing lifts away once the new page has rendered. (Replaces the old flat red wipe.)
// Visibility:hidden at rest and a hard timeout on every wait mean a stuck tween can never leave the page covered.
// Reduced motion: a short plain fade, no growth.
const NS = 'http://www.w3.org/2000/svg'
const W = 100, H = 178
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647) })()
const el = (n: string, a: Record<string, string | number>, p?: Element) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, String(a[k])); p?.appendChild(e); return e }

function build(host: HTMLElement) {
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', class: 'vn', 'aria-hidden': 'true' }) as SVGElement
  const gM = el('g', {}, svg), gV = el('g', {}, svg), gL = el('g', {}, svg)
  const greens = ['#2f6b3f', '#3f8a52', '#5aa468', '#86bd7d']
  // vines
  const xs = [6, 20, 34, 50, 66, 80, 94]
  xs.forEach((x0, vi) => {
    const amp = 5 + rnd() * 5, f = 0.05 + rnd() * 0.03, ph = rnd() * 6
    const pts: [number, number][] = []
    for (let y = H + 6; y > -8; y -= 7) pts.push([x0 + amp * Math.sin((H - y) * f + ph), y])
    let d = `M${pts[0]![0]} ${pts[0]![1]}`
    for (let i = 1; i < pts.length - 1; i++) { const m: [number, number] = [(pts[i]![0] + pts[i + 1]![0]) / 2, (pts[i]![1] + pts[i + 1]![1]) / 2]; d += `Q${pts[i]![0]} ${pts[i]![1]} ${m[0]} ${m[1]}` }
    el('path', { d, pathLength: 1, class: 'vn-v', stroke: greens[vi % 4]!, 'stroke-width': 1.1 + rnd() * 0.7, fill: 'none', 'stroke-linecap': 'round' }, gV)
    // leaves
    for (let i = 2; i < pts.length - 2; i += 2) {
      const [px, py] = pts[i]!, [qx, qy] = pts[i + 1]!
      const ang = (Math.atan2(qy - py, qx - px) * 180) / Math.PI + 90
      const side = i % 4 === 0 ? 1 : -1, s = 2.2 + rnd() * 2.2
      el('path', { d: 'M0 0C-1 -1.4 -.9 -3.4 0 -5 C.9 -3.4 1 -1.4 0 0Z', class: 'vn-l', fill: greens[(vi + i) % 4]!, transform: `translate(${px} ${py}) rotate(${ang + side * 58}) scale(${s})`, 'data-y': py, 'data-s': s }, gL)
    }
  })
  // mandalas
  const spots: [number, number, number][] = [[22, 150, 17], [74, 126, 20], [38, 92, 22], [82, 58, 16], [20, 38, 15], [58, 12, 18], [52, 138, 9], [10, 100, 9]]
  const petal = 'M0 0C-.3 -.35 -.2 -.8 0 -1C.2 -.8 .3 -.35 0 0Z'
  spots.forEach(([cx, cy, R]) => {
    const g = el('g', { class: 'vn-m', 'data-y': cy, transform: `translate(${cx} ${cy})` }, gM)
    const inner = el('g', {}, g)
    ;([[12, 1, '#d9c27a', 0.9], [16, 0.62, '#c8643a', 0.8], [8, 0.34, '#efeae2', 0.8]] as const).forEach(([n, k, col, w]) => {
      for (let i = 0; i < n; i++) el('path', { d: petal, transform: `rotate(${(360 / n) * i}) scale(${R * k})`, fill: 'none', stroke: col, 'stroke-width': w, 'vector-effect': 'non-scaling-stroke' }, inner)
    })
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; el('circle', { cx: Math.cos(a) * R * 1.1, cy: Math.sin(a) * R * 1.1, r: 0.55, fill: '#86bd7d' }, inner) }
    el('circle', { r: R * 0.1, fill: '#d9c27a' }, inner)
    el('circle', { r: R * 1.05, fill: 'none', stroke: '#5aa468', 'stroke-width': 0.7, 'vector-effect': 'non-scaling-stroke' }, inner)
  })
  host.appendChild(svg)
  return svg
}

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const el0 = () => document.querySelector<HTMLElement>('.curtain')
  const g = () => (nuxtApp as any).$gsap
  let covering = false, safety: ReturnType<typeof setTimeout> | undefined, tl: any, svg: SVGElement | null = null
  const parts = () => svg ? { v: svg.querySelectorAll('.vn-v'), l: svg.querySelectorAll('.vn-l'), m: svg.querySelectorAll('.vn-m') } : null
  const rest = () => {
    const p = parts(); if (!p || !g()) return
    g().set(p.v, { strokeDasharray: 1, strokeDashoffset: 1 }); g().set(p.l, { scale: 0, transformOrigin: '0 0' }); g().set(p.m, { scale: 0, rotation: -40, transformOrigin: '0 0' })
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
    const t = setTimeout(ok, 1500)
    const done = () => { clearTimeout(t); ok() }
    safety = setTimeout(reset, 6000)
    if (reduce) { g().fromTo(c, { yPercent: 0, opacity: 0 }, { opacity: 1, duration: 0.15, onComplete: done }); return }
    if (!svg) { svg = build(c); rest() }
    const p = parts()!, G = g()
    tl = G.timeline({ onComplete: done })
    tl.fromTo(c, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'power3.out' }, 0)
    tl.to(p.v, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out', stagger: 0.035 }, 0)
    p.l.forEach((l: Element) => { const y = Number(l.getAttribute('data-y')); tl.to(l, { scale: Number(l.getAttribute('data-s') || 1), duration: 0.22, ease: 'back.out(2)' }, 0.05 + (1 - y / H) * 0.4) })
    p.m.forEach((m: Element) => { const y = Number(m.getAttribute('data-y')); tl.to(m, { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(1.4)' }, 0.1 + (1 - y / H) * 0.3) })
  })
  const reveal = () => {
    const c = el0(); if (!covering || !c) return reset()
    const lenis = (nuxtApp as any).$lenis
    lenis?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0)
    clearTimeout(safety)
    if (reduce) { g().to(c, { opacity: 0, duration: 0.2, onComplete: reset }); return }
    g().to(c, { yPercent: -100, duration: 0.55, ease: 'power3.inOut', delay: 0.05, onComplete: reset })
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
