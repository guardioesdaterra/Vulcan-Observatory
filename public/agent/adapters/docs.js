/* docs.js — Vulcão Docs (textos). The page editor is TipTap/ProseMirror in a
 * contenteditable div (.tiptap.ProseMirror). Typing through execCommand goes
 * through the editor's own input handling, so the app saves it as a real edit. */
(function () {
  'use strict';
  function editor() {
    return document.querySelector('.tiptap.ProseMirror[contenteditable=true]') ||
      document.querySelector('[contenteditable=true]');
  }
  function title() {
    var h = document.querySelector('h1');
    return h ? (h.textContent || '').trim() : (document.title || '');
  }
  vulcaoAgent.register({
    id: 'docs', title: 'Vulcão Docs (textos)', appUrl: 'https://vulcao.org/ferramentas/vulcan-docs/app/?tool=docs&embed=1',
    commands: {
      'doc.read': {
        scope: 'docs:write', summary: 'read the open page: title and text',
        run: function () {
          var ce = editor();
          if (!ce) { var e = new Error('editor not found'); e.code = 'not_ready'; throw e; }
          return { title: title(), text: (ce.innerText || '').slice(0, 200000) };
        }
      },
      'doc.append': {
        scope: 'docs:write', summary: 'type text at the cursor (appends when the cursor is at the end)',
        run: function (a) {
          var ce = editor();
          if (!ce) { var e = new Error('editor not found'); e.code = 'not_ready'; throw e; }
          var text = String(a.text == null ? '' : a.text);
          if (!text) { var e2 = new Error('text required'); e2.code = 'bad_args'; throw e2; }
          if (text.length > 20000) { var e3 = new Error('text too long for one call'); e3.code = 'limit'; throw e3; }
          ce.focus();
          if (a.newParagraph) document.execCommand('insertParagraph');
          document.execCommand('insertText', false, text);
          return { typed: text.length, title: title(), tail: (ce.innerText || '').slice(-120) };
        }
      },
      'doc.replace': {
        scope: 'docs:write', summary: 'replace the whole page text', destructive: true,
        run: function (a) {
          var ce = editor();
          if (!ce) { var e = new Error('editor not found'); e.code = 'not_ready'; throw e; }
          ce.focus();
          document.execCommand('selectAll');
          document.execCommand('insertText', false, String(a.text == null ? '' : a.text));
          return { replaced: true, title: title() };
        }
      }
    }
  });
})();
