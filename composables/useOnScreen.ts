// One shared IntersectionObserver per margin for every element that only needs "is it on screen?" (frog loops, marquee, hero timer).
// Dozens of per-component observers become two; each callback fires only on a state change.
const pool = new Map<string, { io: IntersectionObserver; cbs: WeakMap<Element, (v: boolean) => void> }>()
const shared = (margin: string) => {
  let p = pool.get(margin)
  if (!p) {
    const cbs = new WeakMap<Element, (v: boolean) => void>()
    p = { io: new IntersectionObserver((es) => { for (const e of es) cbs.get(e.target)?.(e.isIntersecting) }, { rootMargin: margin }), cbs }
    pool.set(margin, p)
  }
  return p
}
export const useOnScreen = (el: Ref<HTMLElement | undefined | null>, margin = '120px 0px') => {
  const visible = ref(false)
  let target: Element | null = null, pm: ReturnType<typeof shared> | undefined
  onMounted(() => {
    target = el.value ?? null
    if (!target) return
    if (!('IntersectionObserver' in window)) { visible.value = true; return }
    pm = shared(margin); pm.cbs.set(target, (v) => { visible.value = v }); pm.io.observe(target)
  })
  onBeforeUnmount(() => { if (target && pm) { pm.io.unobserve(target); pm.cbs.delete(target) } })
  return visible
}
