/* slides.js — Vulcão Docs: Apresentações (decks are kept in localStorage
 * under "vulcao.slides.v1"; the app loads that model on boot).
 * Model: {decks:[{id,title,slides:[{id,bg,els:[element]}],updated}],activeId}
 * Text element: {id,kind:"text",x,y,w,h,text,size,color,bold,italic,align,serif,fill}
 */
(function () {
  'use strict';
  var KEY = 'vulcao.slides.v1';
  var MAX_SLIDES = 200, MAX_ELS = 300, MAX_TEXT = 20000;

  function read() {
    try {
      var m = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!m || !Array.isArray(m.decks)) return { decks: [], activeId: null };
      return m;
    } catch (e) { return { decks: [], activeId: null }; }
  }
  function write(m) { localStorage.setItem(KEY, JSON.stringify(m)); }
  function rid(p) { return (p || 'x') + Math.random().toString(36).slice(2, 9); }
  function findDeck(m, id) {
    var d = m.decks.filter(function (x) { return x.id === id; })[0];
    if (!d) { var e = new Error('no deck ' + id); e.code = 'not_found'; throw e; }
    return d;
  }
  function touch(d) { d.updated = Date.now(); }

  vulcaoAgent.register({
    id: 'slides',
    title: 'Vulcão Docs — Apresentações',
    appUrl: 'https://vulcao.org/ferramentas/vulcan-docs/app/?tool=apresentacoes&embed=1',
    commands: {
      'deck.list': {
        scope: 'slides:deck:write', summary: 'list decks: id, title, slide count',
        run: function () {
          var m = read();
          return { activeId: m.activeId, decks: m.decks.map(function (d) {
            return { id: d.id, title: d.title, slides: (d.slides || []).length, updated: d.updated };
          }) };
        }
      },
      'deck.get': {
        scope: 'slides:deck:write', summary: 'read one deck (full model)',
        run: function (a) { return findDeck(read(), a.id); }
      },
      'deck.create': {
        scope: 'slides:deck:write', summary: 'create a deck, optionally with slides',
        run: function (a, ctx) {
          var m = read();
          if (m.decks.length > 50) { var e = new Error('too many decks'); e.code = 'limit'; throw e; }
          var deck = {
            id: rid('d'), title: String(a.title || 'Apresentação'), updated: Date.now(),
            slides: (a.slides || [{ bg: '#141110' }]).slice(0, MAX_SLIDES).map(function (s) {
              return { id: rid('s'), bg: s.bg || '#141110', els: [] };
            })
          };
          m.decks.push(deck); m.activeId = deck.id; write(m);
          if (a.reload !== false) setTimeout(function () { ctx.reload(); }, 60);
          return { id: deck.id, slides: deck.slides.map(function (s) { return s.id; }), reloaded: a.reload !== false };
        }
      },
      'deck.set': {
        scope: 'slides:deck:write', summary: 'replace a deck with a full model',
        run: function (a, ctx) {
          if (!a.deck || !Array.isArray(a.deck.slides)) { var e = new Error('deck.slides required'); e.code = 'bad_args'; throw e; }
          if (a.deck.slides.length > MAX_SLIDES) { var e2 = new Error('too many slides'); e2.code = 'limit'; throw e2; }
          var m = read(), deck = a.deck;
          deck.id = deck.id || rid('d'); deck.updated = Date.now();
          deck.slides.forEach(function (s, i) {
            s.id = s.id || rid('s'); s.bg = s.bg || '#141110'; s.els = s.els || [];
            if (s.els.length > MAX_ELS) { var e3 = new Error('too many elements on slide ' + i); e3.code = 'limit'; throw e3; }
          });
          var i = m.decks.map(function (d) { return d.id; }).indexOf(deck.id);
          if (i >= 0) m.decks[i] = deck; else m.decks.push(deck);
          m.activeId = deck.id; write(m);
          if (a.reload !== false) setTimeout(function () { ctx.reload(); }, 60);
          return { id: deck.id, slides: deck.slides.length, reloaded: a.reload !== false };
        }
      },
      'deck.add_slide': {
        scope: 'slides:deck:write', summary: 'append a slide to a deck',
        run: function (a, ctx) {
          var m = read(), d = findDeck(m, a.deckId);
          if (d.slides.length >= MAX_SLIDES) { var e = new Error('too many slides'); e.code = 'limit'; throw e; }
          var s = { id: rid('s'), bg: a.bg || '#141110', els: [] };
          d.slides.push(s); touch(d); m.activeId = d.id; write(m);
          if (a.reload !== false) setTimeout(function () { ctx.reload(); }, 60);
          return { deckId: d.id, slideId: s.id, index: d.slides.length - 1 };
        }
      },
      'deck.add_text': {
        scope: 'slides:deck:write', summary: 'add a text element to a slide',
        run: function (a, ctx) {
          var m = read(), d = findDeck(m, a.deckId);
          var s = a.slideId ? d.slides.filter(function (x) { return x.id === a.slideId; })[0] : d.slides[d.slides.length - 1];
          if (!s) { var e = new Error('no slide'); e.code = 'not_found'; throw e; }
          if (s.els.length >= MAX_ELS) { var e2 = new Error('too many elements'); e2.code = 'limit'; throw e2; }
          var text = String(a.text == null ? '' : a.text).slice(0, MAX_TEXT);
          var el = {
            id: rid('e'), kind: 'text',
            x: a.x == null ? 96 : a.x, y: a.y == null ? 104 : a.y,
            w: a.w == null ? 760 : a.w, h: a.h == null ? 48 : a.h,
            text: text, size: a.size || 32, color: a.color || '#ffd0c2',
            bold: !!a.bold, italic: !!a.italic, align: a.align || 'left',
            serif: !!a.serif, fill: null
          };
          s.els.push(el); touch(d); m.activeId = d.id; write(m);
          if (a.reload !== false) setTimeout(function () { ctx.reload(); }, 60);
          return { deckId: d.id, slideId: s.id, elementId: el.id };
        }
      },
      'deck.remove': {
        scope: 'slides:deck:write', summary: 'delete a deck',
        run: function (a, ctx) {
          var m = read();
          m.decks = m.decks.filter(function (d) { return d.id !== a.id; });
          if (m.activeId === a.id) m.activeId = m.decks.length ? m.decks[0].id : null;
          write(m);
          if (a.reload !== false) setTimeout(function () { ctx.reload(); }, 60);
          return { removed: a.id, left: m.decks.length };
        }
      }
    }
  });
})();
