/* audio.js — VULCÃO ÁUDIO (/ferramentas/audio/app/, Wavacity/Audacity wasm).
 *
 * The engine imports a file by writing it into its Emscripten FS and calling
 * back into the app (window.showFileDialog does FS.writeFile then
 * ccall("OpenFileCallback", ...) with a dialog handle that only the app owns).
 * There is no public entry point, so this adapter calls the host hook the app
 * has to expose. Until that hook exists the command answers needs_host_hook
 * instead of pretending to work.
 *
 * Hook contract for the app:
 *   window.vulcaoHost = {
 *     openFile: async (file) => { ...same path as the Open menu, using the
 *       dialog id the menu uses... return when the track is on the timeline }
 *   }
 */
(function () {
  'use strict';
  function host() { return window.vulcaoHost && typeof window.vulcaoHost.openFile === 'function' ? window.vulcaoHost : null; }
  function status() {
    var t = document.body.innerText || '';
    return {
      engineReady: !/Preparar o isolamento|Baixar o motor/.test(t),
      project: (document.title || '').replace(/^VULCÃO ÁUDIO\s*·?\s*/, '') || null,
      hostHook: !!host(),
      hint: host() ? null : 'the app has to expose window.vulcaoHost.openFile(file); see the header of this adapter'
    };
  }
  vulcaoAgent.register({
    id: 'audio', title: 'VULCÃO ÁUDIO', appUrl: 'https://vulcao.org/ferramentas/audio/app/',
    commands: {
      'status': { scope: 'estudio:edit', summary: 'engine state and whether the host hook exists', run: status },
      'open': {
        scope: 'estudio:edit', summary: 'open an audio file in the editor (needs the host hook)',
        run: function (a, ctx) {
          if (!a.url && !a.base64) { var e = new Error('url or base64 required'); e.code = 'bad_args'; throw e; }
          if (!host()) {
            var err = new Error('this app has no programmatic open yet: it needs window.vulcaoHost.openFile(file)');
            err.code = 'needs_host_hook';
            throw err;
          }
          return ctx.blobFrom(a).then(function (blob) {
            var file = new File([blob], String(a.name || 'audio'), { type: a.type || blob.type });
            return host().openFile(file);
          }).then(function (r) { return { opened: true, result: r === undefined ? null : r }; });
        }
      }
    }
  });
})();
