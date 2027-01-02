/* legendas.js — Estúdio de legendas (/ferramentas/legendas/).
 * Three file inputs: subtitles (.srt,.vtt,.ass,...), media, dictionary. */
(function () {
  'use strict';
  function subInput() {
    return [].slice.call(document.querySelectorAll('input[type=file]')).filter(function (i) {
      return /srt|vtt|ass/i.test(i.accept || '');
    })[0] || null;
  }
  function cues() {
    var rows = [].slice.call(document.querySelectorAll('tr'));
    var out = [];
    rows.forEach(function (r) {
      var cells = [].slice.call(r.children).map(function (c) { return (c.textContent || '').trim(); });
      if (cells.length >= 5 && /^\d+$/.test(cells[0]) && /\d\d:\d\d:\d\d/.test(cells[1])) {
        out.push({ n: +cells[0], start: cells[1], end: cells[2], duration: cells[3], text: cells[4] });
      }
    });
    return out;
  }
  vulcaoAgent.register({
    id: 'subs', title: 'Estúdio de legendas', appUrl: 'https://vulcao.org/ferramentas/legendas/',
    commands: {
      'subs.open': {
        scope: 'legendas:edit', summary: 'open a subtitle file (same-origin URL or raw text) and report its cues',
        run: function (a, ctx) {
          var input = subInput();
          if (!input) { var e = new Error('subtitle input not found'); e.code = 'no_input'; throw e; }
          var p = a.url ? ctx.fetchSameOrigin(a.url) : Promise.resolve(new Blob([String(a.text || '')], { type: 'application/x-subrip' }));
          return p.then(function (blob) {
            var name = String(a.name || 'legendas.srt');
            var dt = new DataTransfer();
            dt.items.add(new File([blob], name, { type: 'application/x-subrip' }));
            input.files = dt.files;
            input.dispatchEvent(new Event('change', { bubbles: true }));
            return ctx.waitFor(function () { var c = cues(); return c.length ? c : false; }, 10000);
          }).then(function (c) { return { cues: c, count: c.length }; });
        }
      },
      'subs.get': {
        scope: 'legendas:edit', summary: 'read the cue list currently open',
        run: function () { var c = cues(); return { count: c.length, cues: c }; }
      }
    }
  });
})();
