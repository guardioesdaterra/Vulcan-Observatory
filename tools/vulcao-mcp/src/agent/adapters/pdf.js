/* pdf.js — the two PDF tools.
 * Merge/split page: /ferramentas/pdf-juntar/ (pdf-lib, one multi-file input,
 * buttons "Juntar"/"Dividir"/"Juntar e baixar").
 * Reader page: /ferramentas/pdf/ (pdf.js, page counter "1 / N"). */
(function () {
  'use strict';
  var isMerge = !!document.querySelector('input[type=file][accept*="pdf"]') && /pdf-juntar/.test(location.pathname);

  function blobHook() {
    var seen = [];
    var orig = URL.createObjectURL;
    URL.createObjectURL = function (b) {
      try { seen.push({ blob: b, type: b && b.type, size: b && b.size }); } catch (e) {}
      return orig.call(URL, b);
    };
    return {
      find: function (type) {
        for (var i = seen.length - 1; i >= 0; i--) {
          if (!type || seen[i].type === type || (type === 'pdf' && /pdf/.test(seen[i].type || ''))) return seen[i];
        }
        return null;
      }
    };
  }
  function buttonByText(re) {
    return [].slice.call(document.querySelectorAll('button')).filter(function (b) { return re.test(b.textContent || ''); })[0] || null;
  }
  function setFiles(input, files) {
    var dt = new DataTransfer();
    files.forEach(function (f) { dt.items.add(f); });
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  if (isMerge) {
    vulcaoAgent.register({
      id: 'pdf', title: 'PDF — juntar e dividir', appUrl: 'https://vulcao.org/ferramentas/pdf-juntar/',
      commands: {
        'pdf.merge': {
          scope: 'pdf:edit', summary: 'fetch same-origin PDFs, merge them, return the result',
          run: function (a, ctx) {
            var list = (a.files && a.files.length) ? a.files : (a.urls || []).map(function (u) { return { url: u }; });
            if (!list.length) { var e = new Error('urls[] or files[] required'); e.code = 'bad_args'; throw e; }
            if (list.length > 30) { var e2 = new Error('at most 30 files'); e2.code = 'limit'; throw e2; }
            var input = document.querySelector('input[type=file][accept*="pdf"]');
            if (!input) { var e3 = new Error('file input not found'); e3.code = 'no_input'; throw e3; }
            return Promise.all(list.map(function (f) { return ctx.blobFrom(f); })).then(function (blobs) {
              setFiles(input, blobs.map(function (b, i) {
                var nm = (list[i] && list[i].name) || ('doc' + (i + 1) + '.pdf');
                return new File([b], nm, { type: 'application/pdf' });
              }));
              return ctx.waitFor(function () {
                var b = buttonByText(/Juntar e baixar/);
                return b && !b.disabled ? b : false;
              }, 8000);
            }).then(function (btn) {
              var hook = blobHook();
              btn.click();
              return ctx.waitFor(function () { return hook.find('pdf'); }, 25000).then(function (hit) {
                return ctx.toBase64(hit.blob).then(function (out) {
                  return { bytes: out.bytes, type: out.type, base64: out.base64 };
                });
              });
            });
          }
        }
      }
    });
  } else {
    vulcaoAgent.register({
      id: 'pdf-read', title: 'Ler PDF', appUrl: 'https://vulcao.org/ferramentas/pdf/',
      commands: {
        'pdf.open': {
          scope: 'pdf:edit', summary: 'open a same-origin PDF and report its page count',
          run: function (a, ctx) {
            if (!a.url && !a.base64) { var e = new Error('url or base64 required'); e.code = 'bad_args'; throw e; }
            var input = document.querySelector('input[type=file]');
            if (!input) { var e2 = new Error('file input not found'); e2.code = 'no_input'; throw e2; }
            return ctx.blobFrom(a).then(function (b) {
              setFiles(input, [new File([b], String(a.name || 'documento.pdf'), { type: 'application/pdf' })]);
              return ctx.waitFor(function () {
                var m = /(\d+)\s*\/\s*(\d+)/.exec(document.body.innerText || '');
                return m ? { page: +m[1], pages: +m[2] } : false;
              }, 15000);
            });
          }
        }
      }
    });
  }
})();
