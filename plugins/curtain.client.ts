// Red page transition. The curtain covers the screen BEFORE the route changes (router guard waits for it),
// the route swaps behind it, and the curtain leaves once the new page has rendered.
// Visibility:hidden at rest and a hard timeout on every wait mean a stuck tween can never leave the page covered.
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const el = () => document.querySelector<HTMLElement>('.curtain')
  const g = () => (nuxtApp as any).$gsap
  let covering = false, safety: ReturnType<typeof setTimeout> | undefined
  const reset = () => {
    clearTimeout(safety); covering = false
    const c = el(); if (!c) return
    g()?.killTweensOf(c); c.classList.remove('on'); g()?.set(c, { yPercent: 100 })
  }
  const cover = () => new Promise<void>((ok) => {
    const c = el(); if (!c || !g()) return ok()
    covering = true; c.classList.add('on')
    const t = setTimeout(ok, 1200)
    g().fromTo(c, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'power4.inOut', onComplete: () => { clearTimeout(t); ok() } })
    safety = setTimeout(reset, 6000)
  })
  const reveal = () => {
    const c = el(); if (!covering || !c) return reset()
    const lenis = (nuxtApp as any).$lenis
    lenis?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0)
    clearTimeout(safety)
    g().to(c, { yPercent: -100, duration: 0.55, ease: 'power4.inOut', delay: 0.05, onComplete: reset })
  }
  reset()
  router.beforeEach(async (to, from) => {
    if (reduce || !from.matched.length || to.path === from.path) return
    await cover()
  })
  // hash-only moves and failed navigations never leave the curtain up
  router.afterEach((_to, _from, failure) => { if (failure) reset() })
  router.onError(reset)
  nuxtApp.hook('page:finish', () => { if (covering) requestAnimationFrame(() => requestAnimationFrame(reveal)) })
})
