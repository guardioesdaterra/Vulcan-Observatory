// Observatório do Vulcão service worker. Scope = the folder it is served from (works under /Vulcan-Observatory/ and at the root).
// Never touches: /api, /admin, other origins, non-GET, Range requests (video seeking), audio/video.
// Cache prefix comes from the registration query (?v=<build id>, set in plugins/pwa.client.ts): a new deploy means a new prefix,
// and activate below deletes every cache that does not start with it, so old deploys' pages/assets are purged.
const V = 'vo-' + (new URL(self.location).searchParams.get('v') || 'v1'), PAGES = V + '-pages', ASSETS = V + '-assets'
const SCOPE = self.registration.scope, SCOPE_PATH = new URL(SCOPE).pathname
const PRE = ['offline.html', 'favicon.svg', 'favicon.ico', 'icons/icon-192.png']
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(PRE.map((p) => SCOPE + p))).then(() => self.skipWaiting())) })
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !k.startsWith(V)).map((k) => caches.delete(k)))).then(() => self.clients.claim())) })
const trim = async (name, max) => { const c = await caches.open(name), ks = await c.keys(); for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]) }
self.addEventListener('fetch', (e) => {
  const r = e.request
  if (r.method !== 'GET' || r.headers.has('range')) return
  const u = new URL(r.url)
  if (u.origin !== location.origin) return
  const p = u.pathname.startsWith(SCOPE_PATH) ? u.pathname.slice(SCOPE_PATH.length) : null
  if (p === null || /^(api|admin|legacy)(\/|$)/.test(p) || /\/admin(\/|$)/.test(p) || r.destination === 'video' || r.destination === 'audio' || /\.(mp4|webm|mp3|ogg)$/i.test(p)) return
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(PAGES).then((c) => c.put(r, cp)).then(() => trim(PAGES, 30)) } return res })
      .catch(() => caches.match(r).then((m) => m || caches.match(SCOPE + 'offline.html'))))
    return
  }
  if (p.startsWith('data/')) { // fresh data first, cached copy offline
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(ASSETS).then((c) => c.put(r, cp)) } return res }).catch(() => caches.match(r)))
    return
  }
  if (p.startsWith('_nuxt/') || /\.(woff2?|webp|png|jpe?g|svg|ico)$/i.test(p)) { // hashed or static files: cache first, refresh in the background
    e.respondWith(caches.match(r).then((m) => {
      const net = fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(ASSETS).then((c) => c.put(r, cp)).then(() => trim(ASSETS, 160)) } return res }).catch(() => m)
      return m || net
    }))
  }
})
