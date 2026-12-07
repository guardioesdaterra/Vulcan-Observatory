// PWA: service worker registration and live theme-color. The static head carries light and dark theme-color tags (for first paint);
// once the page runs, every tag follows the theme the user actually sees, so the Android Chrome toolbar matches the site toggle.
const COLORS = { light: '#f6f1f4', dark: '#0c0912' }
export default defineNuxtPlugin((nuxtApp) => {
  const root = document.documentElement
  const apply = () => {
    const c = root.classList.contains('dark') ? COLORS.dark : COLORS.light
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => { m.removeAttribute('media'); m.content = c })
    root.style.colorScheme = root.classList.contains('dark') ? 'dark' : 'light'
  }
  apply()
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['class'] })
  nuxtApp.hook('page:finish', apply)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const base = useRuntimeConfig().app.baseURL
    const reg = () => navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(() => { /* offline support is optional */ })
    document.readyState === 'complete' ? reg() : addEventListener('load', reg, { once: true })
  }
})
