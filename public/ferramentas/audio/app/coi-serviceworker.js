/* Isolamento de origem por service worker (padrão "coi-serviceworker").
   O GitHub Pages não permite configurar cabeçalhos; este SW reescreve as
   respostas same-origin para que o documento fique cross-origin isolated,
   que é o que o SharedArrayBuffer (threads do WebAssembly) exige. */
if (typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
  self.addEventListener('message', (e) => { if (e.data && e.data.type === 'deregister') self.registration.unregister(); });
  self.addEventListener('fetch', function (event) {
    const r = event.request;
    if (r.cache === 'only-if-cached' && r.mode !== 'same-origin') return;
    event.respondWith(
      fetch(r).then(function (response) {
        if (response.status === 0) return response;
        const h = new Headers(response.headers);
        h.set('Cross-Origin-Embedder-Policy', 'require-corp');
        h.set('Cross-Origin-Opener-Policy', 'same-origin');
        h.set('Cross-Origin-Resource-Policy', 'cross-origin');
        return new Response(response.body, { status: response.status, statusText: response.statusText, headers: h });
      }).catch(function (e) { console.error('coi sw fetch', e); })
    );
  });
} else {
  (function () {
    if (window.crossOriginIsolated === true) return;
    if (!('serviceWorker' in navigator)) return;
    const reloaded = sessionStorage.getItem('coi-reloaded') === location.pathname;
    navigator.serviceWorker.register('coi-serviceworker.js', { scope: './' }).then(function (reg) {
      if (reg.active && !navigator.serviceWorker.controller) {
        if (!reloaded) { sessionStorage.setItem('coi-reloaded', location.pathname); location.reload(); }
      }
    });
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!reloaded) { sessionStorage.setItem('coi-reloaded', location.pathname); location.reload(); }
    });
  })();
}
