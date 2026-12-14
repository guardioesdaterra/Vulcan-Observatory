// Anchor links: scroll to #id under the fixed header, wait for async content to settle, then highlight the target.
// Works on first load, on route changes (the page transition resets scroll to 0) and after a language switch (the page remounts).
const ALIAS: Record<string, string> = {
  biodiversidade: 'xp-bio', bio: 'xp-bio', biofauna: 'fauna', animais: 'fauna', 'fauna-flora': 'xp-municipios-biota', 'flora-fauna': 'xp-municipios-biota',
  regiao: 'xp-regiao', minerio: 'xp-minerio', mineracao: 'xp-minerio', agua: 'xp-agua', unidades: 'xp-unidades', ucs: 'xp-unidades',
  prata: 'xp-prata', municipios: 'xp-municipios', clima: 'xp-clima', processos: 'processos', anm: 'processos', filme: 'filme', documentario: 'filme', diretorio: 'dir',
}
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  let run = 0
  const resolve = (hash: string) => {
    let id = hash.replace(/^#/, '')
    try { id = decodeURIComponent(id) } catch {}
    return document.getElementById(id) || (ALIAS[id] ? document.getElementById(ALIAS[id]) : null)
  }
  function finish(el: HTMLElement) {
    const d = el.closest('details'); if (d) d.open = true
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
    el.focus({ preventScroll: true })
    el.classList.add('anchor-hit')
    setTimeout(() => el.classList.remove('anchor-hit'), 2400)
  }
  function go(hash: string) {
    if (!hash || hash === '#') return
    const my = ++run
    const start = performance.now()
    let cancelled = false, stable = 0, tries = 0
    const stop = () => { cancelled = true }
    const evs = ['wheel', 'touchstart', 'keydown']
    evs.forEach((e) => addEventListener(e, stop, { once: true, passive: true }))
    const done = () => evs.forEach((e) => removeEventListener(e, stop))
    const step = () => {
      if (cancelled || my !== run) return done()
      const el = resolve(hash)
      if (el) {
        const headerOff = ((document.querySelector('.vh-bar') as HTMLElement | null)?.offsetHeight ?? 56) + 24
        const preferred = el.dataset.anchorScrollMargin === "true" ? Number.parseFloat(getComputedStyle(el).scrollMarginTop) : 0
        const off = Math.max(headerOff + 16, preferred || 0)
        const y = Math.max(0, Math.round(el.getBoundingClientRect().top + scrollY - off))
        if (Math.abs(scrollY - y) > 4) {
          stable = 0
          const l = (nuxtApp as any).$lenis
          if (l) l.scrollTo(y, { immediate: true, force: true })
          window.scrollTo(0, y)
        } else stable++
        if (stable >= 4 && performance.now() - start > 1600) { done(); return finish(el) }
      }
      if (++tries < 45) setTimeout(step, 150)
      else { done(); if (el) finish(el) }
    }
    setTimeout(step, 100)
  }
  router.afterEach((to) => { if (to.hash) nextTick(() => go(to.hash)) })
  nuxtApp.hook('page:finish', () => { if (location.hash) go(location.hash) })
  nuxtApp.hook('app:mounted', () => { if (location.hash) go(location.hash) })
})
