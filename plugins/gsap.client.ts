import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import Lenis from 'lenis'

// GSAP 3 (all plugins are free). Lenis only schedules frames while scrolling and reports them to ScrollTrigger.
export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, ScrollToPlugin)
  gsap.defaults({ ease: 'power3.out', duration: 0.9 })
  let lenis: Lenis | null = null
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      autoRaf: true,
      // Lenis must never cancel native gestures within dialogs, even at their edges.
      prevent: (el) => el.matches('dialog, [role="dialog"], [role="alertdialog"], [aria-modal="true"], [popover]'),
      // Other nested scroll containers (panes, rails and lists) remain native too.
      allowNestedScroll: true,
    })
    lenis.on('scroll', ScrollTrigger.update)
  }
  return { provide: { gsap, ScrollTrigger, SplitText, Flip, lenis } }
})
