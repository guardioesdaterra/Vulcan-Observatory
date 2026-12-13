import Lenis from 'lenis'

// Lenis only schedules frames while scrolling. GSAP is loaded on demand by loadGsap()
// (composables/useGsap.ts), which wires ScrollTrigger to Lenis once it arrives.
export default defineNuxtPlugin(() => {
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
  }
  return { provide: { lenis } }
})
