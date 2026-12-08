import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import Lenis from 'lenis'

// GSAP 3 (all plugins are free). Lenis gives the smooth scroll and is driven by the GSAP ticker so ScrollTrigger stays in sync.
export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, ScrollToPlugin)
  gsap.defaults({ ease: 'power3.out', duration: 0.9 })
  let lenis: Lenis | null = null
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis!.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
    // idle: stop the per-frame Lenis tick when nothing scrolls and no tween runs
    let idleT: ReturnType<typeof setTimeout> | null = null
    const arm = () => { if (idleT) clearTimeout(idleT); idleT = setTimeout(() => { if (!gsap.globalTimeline.getChildren(true, true, true).length) gsap.ticker.sleep() }, 400) }
    lenis.on('scroll', () => { gsap.ticker.wake(); arm() })
    addEventListener('pointerdown', () => gsap.ticker.wake(), { capture: true, passive: true })
  }
  return { provide: { gsap, ScrollTrigger, SplitText, Flip, lenis } }
})
