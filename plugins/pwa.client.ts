// PWA: service worker registration and live theme-color. Keep the browser toolbar in sync with the user theme.
import { appInstalled, pendingInstallPrompt, type InstallPromptEvent } from '~/utils/installPrompt'

const COLORS = { light: '#f6f1f4', dark: '#0c0912' }
export default defineNuxtPlugin((nuxtApp) => {
  appInstalled.value = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    pendingInstallPrompt.value = event as InstallPromptEvent
  })
  window.addEventListener('appinstalled', () => {
    appInstalled.value = true
    pendingInstallPrompt.value = null
  })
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
    const cfg = useRuntimeConfig().app
    // The build id versions the SW script URL: each deploy registers a new sw.js?v=<buildId>, and sw.js
    // names its caches after that v, so a new deploy installs a fresh worker and purges the old caches on activate.
    const reg = () => navigator.serviceWorker.register(cfg.baseURL + 'sw.js?v=' + encodeURIComponent(cfg.buildId || ''), { scope: cfg.baseURL }).catch(() => { /* offline support is optional */ })
    document.readyState === 'complete' ? reg() : addEventListener('load', reg, { once: true })
    // Ask the browser to keep the offline caches (pages + data) under storage pressure. Best-effort: the
    // browser may grant silently, ask, or refuse; nothing to do with the answer either way.
    try { void navigator.storage?.persist?.().catch(() => {}) } catch { /* persistence is optional */ }
  }
})
