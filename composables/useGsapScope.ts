import type { Ref } from 'vue'

type Ctx = { gsap: typeof import('gsap').gsap; ScrollTrigger: any; SplitText: any; Flip: any; mm: any }

/**
 * Runs `build` inside gsap.context() (scoped selectors, one revert on unmount) and gsap.matchMedia()
 * (reduced motion and desktop/mobile variants). Content stays visible if anything throws.
 */
export function useGsapScope(root: Ref<HTMLElement | undefined | null>, build: (c: Ctx) => void) {
  let ctx: any
  onMounted(async () => {
    await nextTick()
    const { $gsap: gsap, $ScrollTrigger: ScrollTrigger, $SplitText: SplitText, $Flip: Flip } = useNuxtApp() as any
    const html = document.documentElement
    try {
      const mm = gsap.matchMedia()
      ctx = gsap.context(() => {
        html.classList.add('gsap-ready')
        build({ gsap, ScrollTrigger, SplitText, Flip, mm })
      }, root.value ?? undefined)
      // Images and fonts change layout, so positions are measured again.
      window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
    } catch (e) {
      console.error('gsap setup failed, showing static content', e)
      html.classList.remove('gsap-ready')
    }
  })
  onBeforeUnmount(() => { ctx?.revert() })
}
