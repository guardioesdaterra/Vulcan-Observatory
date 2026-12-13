// A small route accent at the point of interaction. It never gates navigation.
export default defineNuxtPlugin(() => {
  const router = useRouter()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let press: { x: number; y: number; at: number } | undefined
  let accent: HTMLElement | undefined
  let clearTimer: ReturnType<typeof setTimeout> | undefined
  function clear() {
    clearTimeout(clearTimer)
    accent?.remove()
    accent = undefined
  }
  function target(e: Event) {
    return (e.target as Element | null)?.closest?.('a[href]') ?? null
  }
  function preload(anchor: Element | null) {
    const href = anchor?.getAttribute('href')
    if (href?.startsWith('/') && !href.startsWith('//')) preloadRouteComponents(href.split('#')[0]!).catch(() => {})
  }
  window.addEventListener('pointerdown', (e) => {
    const anchor = target(e)
    preload(anchor)
    if (anchor || (e.target as Element | null)?.closest?.('.vdock')) press = { x: e.clientX, y: e.clientY, at: performance.now() }
  }, { capture: true, passive: true })
  window.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') preload(target(e)) }, { passive: true })
  router.beforeEach((to, from) => {
    if (!from.matched.length || to.path === from.path) return
    const origin = press
    press = undefined
    clear()
    if (motion.matches || document.hidden || !origin || performance.now() - origin.at > 1500) return
    const node = document.createElement('span')
    node.className = 'route-accent'
    node.setAttribute('aria-hidden', 'true')
    node.style.left = `${origin.x}px`
    node.style.top = `${origin.y}px`
    accent = node
    node.addEventListener('animationend', () => { if (accent === node) clear() }, { once: true })
    document.body.appendChild(node)
    clearTimer = setTimeout(clear, 220)
  })
  router.onError(clear)
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear() })
  motion.addEventListener('change', () => { if (motion.matches) clear() })
})
