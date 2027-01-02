/* reels.js — Vulcão Edits (/ferramentas/reels/app/).
 * Inputs: #file (video), #srt, #photos, #poster. */
(function () {
  'use strict';
  function btn(re) { return [].slice.call(document.querySelectorAll('button')).filter(function (b) { return re.test(b.textContent || ''); })[0] || null; }
  function setFile(input, blob, name, type) {
    var dt = new DataTransfer();
    dt.items.add(new File([blob], name, { type: type || blob.type }));
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  vulcaoAgent.register({
    id: 'reels', title: 'Vulcão Edits (reels)', appUrl: 'https://vulcao.org/ferramentas/reels/app/?embed=1',
    commands: {
      'video.open': {
        scope: 'corta:edit', summary: 'open a same-origin video and report what the page read',
        run: function (a, ctx) {
          if (!a.url && !a.base64) { var e = new Error('url or base64 required'); e.code = 'bad_args'; throw e; }
          var input = document.querySelector('#file') || document.querySelector('input[type=file]');
          if (!input) { var e2 = new Error('video input not found'); e2.code = 'no_input'; throw e2; }
          return ctx.blobFrom(a).then(function (blob) {
            setFile(input, blob, String(a.name || 'video.mp4'), blob.type);
            return ctx.waitFor(function () {
              var t = document.body.innerText || '';
              var m = /(\d+:\d\d) de vídeo/.exec(t);
              return m ? m[0] : false;
            }, 15000);
          }).then(function (line) { return { duration: line }; });
        }
      },
      'cuts.detect_silence': {
        scope: 'corta:edit', summary: 'run silence detection on the open video',
        run: function (a, ctx) {
          var b = btn(/Só detectar silêncios/);
          if (!b) { var e = new Error('button not found'); e.code = 'no_button'; throw e; }
          if (b.disabled) { var e2 = new Error('open a video first'); e2.code = 'not_ready'; throw e2; }
          b.click();
          return ctx.waitFor(function () {
            var m = /(\d+)\s*REELS? MARCADOS?/i.exec(document.body.innerText || '');
            return m ? +m[1] : false;
          }, 25000).then(function (n) { return { markedCuts: n }; }, function () { return { markedCuts: null, note: 'still running' }; });
        }
      },
      'subs.detect': {
        scope: 'corta:edit', summary: 'start topic + subtitle detection (loads the speech model)',
        run: function () {
          var b = btn(/Detectar temas e legendas/);
          if (!b) { var e = new Error('button not found'); e.code = 'no_button'; throw e; }
          if (b.disabled) { var e2 = new Error('open a video first'); e2.code = 'not_ready'; throw e2; }
          b.click();
          return { started: true, note: 'model download and transcription continue in the page' };
        }
      }
    }
  });
})();
