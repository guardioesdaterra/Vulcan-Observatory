/* converter.js — /ferramentas/converter/ (ffmpeg.wasm in the page).
 * Buttons: MP4 WebM GIF MP3 M4A WAV OGG, then "Converter arquivo". */
(function () {
  'use strict';
  var MIME = { MP3: 'audio/mpeg', WAV: 'audio/wav', OGG: 'audio/ogg', M4A: 'audio/mp4', MP4: 'video/mp4', WebM: 'video/webm', GIF: 'image/gif' };
  function btn(re) { return [].slice.call(document.querySelectorAll('button')).filter(function (b) { return re.test(b.textContent || ''); })[0] || null; }
  function hook() {
    var seen = []; var orig = URL.createObjectURL;
    URL.createObjectURL = function (b) { try { seen.push({ blob: b, type: b && b.type, size: b && b.size }); } catch (e) {} return orig.call(URL, b); };
    return { last: function () { return seen.length ? seen[seen.length - 1] : null; } };
  }
  vulcaoAgent.register({
    id: 'converter', title: 'Converter e cortar', appUrl: 'https://vulcao.org/ferramentas/converter/app/?embed=1',
    commands: {
      'convert': {
        scope: 'converter:run', summary: 'fetch a same-origin media file and convert it to a format',
        run: function (a, ctx) {
          var fmt = String(a.format || 'MP3').toUpperCase();
          if (!MIME[fmt]) { var e = new Error('format must be one of ' + Object.keys(MIME).join(', ')); e.code = 'bad_args'; throw e; }
          if (!a.url && !a.base64) { var e2 = new Error('url or base64 required'); e2.code = 'bad_args'; throw e2; }
          var input = document.querySelector('#file') || document.querySelector('input[type=file]');
          if (!input) { var e3 = new Error('file input not found'); e3.code = 'no_input'; throw e3; }
          return ctx.blobFrom(a).then(function (blob) {
            var dt = new DataTransfer();
            dt.items.add(new File([blob], String(a.name || 'entrada'), { type: a.type || blob.type }));
            input.files = dt.files;
            input.dispatchEvent(new Event('change', { bubbles: true }));
            return ctx.waitFor(function () { var b = btn(/Converter arquivo/); return b && !b.disabled ? b : false; }, 10000);
          }).then(function (go) {
            var f = btn(new RegExp('^' + fmt + '$'));
            if (!f) { var e4 = new Error('format button not found'); e4.code = 'no_button'; throw e4; }
            f.click();
            var h = hook();
            go.click();
            return ctx.waitFor(function () { var hit = h.last(); return hit && hit.type === MIME[fmt] ? hit : false; }, 27000)
              .then(function (hit) {
                return ctx.toBase64(hit.blob).then(function (out) {
                  return { format: fmt, bytes: out.bytes, type: out.type, base64: out.base64 };
                });
              }, function () {
                return { format: fmt, pending: true, note: 'engine still working; ask again in a few seconds' };
              });
          });
        }
      },
      'status': {
        scope: 'converter:run', summary: 'read the converter status line',
        run: function () {
          var t = document.body.innerText || '';
          var m = /PRONTO|Convertendo|Preparando[^\n]*|Pronto em [^\n]*/i.exec(t);
          return { status: m ? m[0] : null };
        }
      }
    }
  });
})();
