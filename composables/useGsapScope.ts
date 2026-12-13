import type { Ref } from 'vue'
import type { GsapBundle } from '~/composables/useGsap'

type Ctx = GsapBundle & { mm: any }

// First paint must not wait on the animation chunk: if GSAP is not ready in time, the page
// reveals with plain content and this scope simply stays static for this load.
const BOOT_BUDGET_MS = 1500

/**
 * Build in a scoped GSAP context. Revert timelines and media-query effects
 * together on route change, even when mounting was interrupted.
 */
export function useGsapScope(root: Ref<HTMLElement | undefined | null>, build: (c: Ctx) => void) {
  let ctx: any, mm: any, disposed = false
  let ScrollTrigger: GsapBundle['ScrollTrigger'] | undefined
  const ready = import.meta.client ? trackBootMotion() : undefined
  const refresh = () => { if (!disposed) ScrollTrigger?.refresh() }
  onMounted(async () => {
    await nextTick()
    if (disposed) { ready?.(); return }
    const html = document.documentElement
    // Only gate the boot reveal while the loading overlay is still up; later scopes just load.
    const gating = html.classList.contains('vo-boot-loading')
    const bundle = await (gating
      ? Promise.race([loadGsap(), new Promise<undefined>((r) => setTimeout(() => r(undefined), BOOT_BUDGET_MS))])
      : loadGsap().catch(() => undefined))
    if (disposed || !bundle) { ready?.(); return }
    const { gsap, SplitText, Flip } = bundle
    const ST = bundle.ScrollTrigger
    ScrollTrigger = ST
    try {
      mm = gsap.matchMedia()
      ctx = gsap.context(() => {}, root.value ?? undefined)
      ctx.add(() => {
        html.classList.add('gsap-ready')
        build({ gsap, ScrollTrigger: ST, SplitText, Flip, mm })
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
