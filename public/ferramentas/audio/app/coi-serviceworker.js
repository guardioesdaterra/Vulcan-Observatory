/* Isolamento de origem por service worker.
   O GitHub Pages não permite configurar cabeçalhos HTTP; este SW reescreve as
   respostas same-origin para que o documento fique cross-origin isolated, que é
   o que o SharedArrayBuffer (threads do WebAssembly) exige. Precisa ser servido
   do próprio caminho do app, em HTTPS. Na primeira visita a página recarrega
   uma vez, sozinha. */
if (typeof window === 'undefined') {
  self.addEventListener('install', function () { self.skipWaiting(); });
  self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
  self.addEventListener('fetch', function (event) {
    var r = event.request;
    if (r.cache === 'only-if-cached' && r.mode !== 'same-origin') return;
    event.respondWith(
      fetch(r).then(function (response) {
        if (response.status === 0) return response;
        var h = new Headers(response.headers);
        h.set('Cross-Origin-Embedder-Policy', 'require-corp');
        h.set('Cross-Origin-Opener-Policy', 'same-origin');
        h.set('Cross-Origin-Resource-Policy', 'cross-origin');
        return new Response(response.body, { status: response.status, statusText: response.statusText, headers: h });
      })
    );
  });
} else {
  (function () {
    if (window.crossOriginIsolated === true) return;
    if (!('serviceWorker' in navigator)) return;
    var marca = 'coi-reloaded';
    if (sessionStorage.getItem(marca) === location.pathname) return;
    navigator.serviceWorker.register('coi-serviceworker.js', { scope: './' }).then(function () {
      if (navigator.serviceWorker.controller) return;
      sessionStorage.setItem(marca, location.pathname);
      location.reload();
    });
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (sessionStorage.getItem(marca) === location.pathname) return;
      sessionStorage.setItem(marca, location.pathname);
      location.reload();
    });
  })();
}
