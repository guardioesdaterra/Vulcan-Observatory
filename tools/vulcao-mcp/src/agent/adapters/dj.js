/* dj.js — DJ-VULCÃO, shell side (/dj/convidado/).
 *
 * The mixer itself runs in a sandboxed frame (allow-scripts, no
 * allow-same-origin), so nothing outside can read or drive its DOM. The shell
 * exposes the only stable entry point:
 *   window.vulcaoHost.load('A'|'B'|'C'|'D'|0-3, File) -> {ok, deck, id, title, duration}
 * which forwards to the mixer over the app's internal postMessage channel.
 * Load this file in the SHELL, not in the frame.
 *
 * Transport commands (play, cue, record) live in dj-frame.js, which has to be
 * loaded inside /dj/convidado/desktop.
 */
(function () {
  'use strict';
  function host() { return window.vulcaoHost && typeof window.vulcaoHost.load === 'function' ? window.vulcaoHost : null; }
  function clean(v) { try { return JSON.parse(JSON.stringify(v === undefined ? null : v)); } catch (e) { return { ok: true }; } }

  vulcaoAgent.register({
    id: 'dj', title: 'DJ-VULCÃO', appUrl: 'https://vulcao.org/dj/convidado/',
    commands: {
      'status': {
        scope: 'dj:control', summary: 'whether the shell exposes the load hook',
        run: function () {
          return {
            hostHook: !!host(),
            mixer: (function () { var f = document.querySelector('iframe'); return f ? f.getAttribute('src') : null; })(),
            hint: host() ? null : 'this page has no window.vulcaoHost.load'
          };
        }
      },
      'load': {
        scope: 'dj:control', summary: 'load an audio file into a deck',
        run: function (a, ctx) {
          var deck = String(a.deck == null ? 'A' : a.deck).toUpperCase();
          if (!a.url && !a.base64) { var e = new Error('url or base64 required'); e.code = 'bad_args'; throw e; }
          if (!host()) { var err = new Error('no window.vulcaoHost.load on this page'); err.code = 'needs_host_hook'; throw err; }
          return ctx.blobFrom(a).then(function (blob) {
            var file = new File([blob], String(a.name || 'faixa'), { type: a.type || blob.type });
            /* The mixer decodes on the main thread and can hold it for a while,
               so answer as soon as the file is handed over instead of waiting
               for a promise that may not settle inside the caller's timeout. */
            var p = host().load(deck, file);
            if (p && typeof p.then === 'function') {
              p.then(function (r) { window.__vulcaoLastLoad = clean(r); }, function (e) { window.__vulcaoLastLoad = { error: String(e) }; });
            }
            return { deck: deck, queued: true, note: 'handed to the mixer; ask dj.status in a moment' };
          });
        }
      }
    }
  });
})();
