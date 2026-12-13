export type GsapBundle = {
  gsap: typeof import('gsap').gsap
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger
  SplitText: typeof import('gsap/SplitText').SplitText
  Flip: typeof import('gsap/Flip').Flip
}

// GSAP plus its plugins (~67 kB gzip) load on demand instead of inside the entry bundle:
// the first component that animates pulls one async chunk, which every later caller reuses.
// Once loaded, Lenis scroll frames are forwarded to ScrollTrigger like the old eager plugin did.
let pending: Promise<GsapBundle> | undefined

export function loadGsap(): Promise<GsapBundle> {
  return (pending ||= (async () => {
    const [{ gsap }, { ScrollTrigger }, { SplitText }, { Flip }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('gsap/SplitText'),
      import('gsap/Flip'),
    ])
    gsap.registerPlugin(ScrollTrigger, SplitText, Flip)
    gsap.defaults({ ease: 'power3.out', duration: 0.9 })
    if (import.meta.client) {
      try {
        const lenis = (useNuxtApp() as any).$lenis
        lenis?.on?.('scroll', ScrollTrigger.update)
      } catch {}
    }
    return { gsap, ScrollTrigger, SplitText, Flip }
  })())
}
