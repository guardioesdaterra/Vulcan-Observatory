// Shared count-up engine: one IntersectionObserver and one rAF loop serve every VoNum on the page.
interface CountAnim { set: (v: number) => void; from: number; to: number; t0: number; dur: number }
const anims = new Set<CountAnim>()
let rafId = 0
const tick = (now: number) => {
  for (const a of anims) {
    const p = Math.min(1, (now - a.t0) / a.dur)
    a.set(a.from + (a.to - a.from) * (1 - Math.pow(1 - p, 3)))
    if (p >= 1) anims.delete(a)
  }
  rafId = anims.size ? requestAnimationFrame(tick) : 0
}
export function playCount(a: Omit<CountAnim, 't0'>) {
  anims.add({ ...a, t0: performance.now() })
  if (!rafId) rafId = requestAnimationFrame(tick)
}

const waiters = new Map<Element, () => void>()
let sharedIo: IntersectionObserver | null = null
export function observeOnce(el: Element, cb: () => void) {
  if (!sharedIo) {
    sharedIo = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue
        const fn = waiters.get(e.target)
        if (fn) { waiters.delete(e.target); sharedIo!.unobserve(e.target); fn() }
      }
    }, { threshold: 0.35 })
  }
  waiters.set(el, cb)
  sharedIo.observe(el)
}
export function unobserve(el: Element) { if (waiters.delete(el)) sharedIo?.unobserve(el) }
