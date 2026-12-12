import type { Ref } from 'vue'

type Ctx = { gsap: typeof import('gsap').gsap; ScrollTrigger: any; SplitText: any; Flip: any; mm: any }

/**
 * Build in a scoped GSAP context. Revert timelines and media-query effects
 * together on route change, even when mounting was interrupted.
 */
export function useGsapScope(root: Ref<HTMLElement | undefined | null>, build: (c: Ctx) => void) {
  const { $gsap: gsap, $ScrollTrigger: ScrollTrigger, $SplitText: SplitText, $Flip: Flip } = useNuxtApp() as any
  let ctx: any, mm: any, disposed = false
  const ready = import.meta.client ? trackBootMotion() : undefined
  const refresh = () => { if (!disposed) ScrollTrigger.refresh() }
  onMounted(async () => {
    await nextTick()
    if (disposed) { ready?.(); return }
    const html = document.documentElement
    try {
      mm = gsap.matchMedia()
      ctx = gsap.context(() => {}, root.value ?? undefined)
      ctx.add(() => {
        html.classList.add('gsap-ready')
        build({ gsap, ScrollTrigger, SplitText, Flip, mm })
      })
      // Fonts and images change trigger positions. Do not refresh a departed route.
      if (document.readyState !== 'complete') window.addEventListener('load', refresh, { once: true })
      document.fonts?.ready.then(refresh)
    } catch (e) {
      mm?.revert(); ctx?.revert()
      console.error('gsap setup failed, showing static content', e)
      html.classList.remove('gsap-ready')
    } finally { ready?.() }
  })
  onBeforeUnmount(() => { disposed = true; ready?.(); if (import.meta.client) window.removeEventListener('load', refresh); mm?.revert(); ctx?.revert() })
}
