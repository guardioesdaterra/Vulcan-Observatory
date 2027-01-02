/* excalidraw.js — the board keeps its scene in localStorage "excalidraw"
 * (an array of Excalidraw elements) and restores it on boot. */
(function () {
  'use strict';
  var KEY = 'excalidraw';
  var MAX_ELS = 2000;
  function read() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function write(els) { localStorage.setItem(KEY, JSON.stringify(els)); }
  function base(o) {
    return {
      id: o.id, type: o.type, x: o.x, y: o.y, width: o.width, height: o.height,
      angle: 0, strokeColor: o.strokeColor || '#1e1e1e', backgroundColor: o.backgroundColor || 'transparent',
      fillStyle: 'solid', strokeWidth: o.strokeWidth || 2, strokeStyle: o.strokeStyle || 'solid',
      roughness: 1, opacity: 100, groupIds: [], frameId: null, roundness: o.roundness || null,
      seed: Math.floor(Math.random() * 100000), version: 1, versionNonce: Math.floor(Math.random() * 100000),
      isDeleted: false, boundElements: null, updated: Date.now(), link: null, locked: false
    };
  }
  function rid() { return 'va' + Math.random().toString(36).slice(2, 10); }
  function commit(els, ctx, reload) {
    if (els.length > MAX_ELS) { var e = new Error('too many elements'); e.code = 'limit'; throw e; }
    write(els);
    if (reload !== false) setTimeout(function () { ctx.reload(); }, 60);
    return { elements: els.length, reloaded: reload !== false };
  }
  vulcaoAgent.register({
    id: 'excalidraw', title: 'Excalidraw', appUrl: 'https://vulcao.org/ferramentas/excalidraw/app/?lng=pt-BR',
    commands: {
      'scene.get': { scope: 'excalidraw:write', summary: 'read the scene elements',
        run: function () { return { elements: read() }; } },
      'scene.set': { scope: 'excalidraw:write', summary: 'replace the scene',
        run: function (a, ctx) {
          if (!Array.isArray(a.elements)) { var e = new Error('elements[] required'); e.code = 'bad_args'; throw e; }
          return commit(a.elements, ctx, a.reload);
        } },
      'scene.add': { scope: 'excalidraw:write', summary: 'append elements to the scene',
        run: function (a, ctx) {
          if (!Array.isArray(a.elements)) { var e = new Error('elements[] required'); e.code = 'bad_args'; throw e; }
          var els = read().concat(a.elements);
          return commit(els, ctx, a.reload);
        } },
      'scene.clear': { scope: 'excalidraw:write', summary: 'empty the scene',
        run: function (a, ctx) { return commit([], ctx, a.reload); } },
      'el.rect': { scope: 'excalidraw:write', summary: 'build a rectangle element',
        run: function (a) {
          return base({ id: a.id || rid(), type: 'rectangle', x: a.x || 0, y: a.y || 0, width: a.width || 160,
            height: a.height || 100, backgroundColor: a.fill, roundness: a.round === false ? null : { type: 3 } });
        } },
      'el.text': { scope: 'excalidraw:write', summary: 'build a text element',
        run: function (a) {
          var t = String(a.text == null ? '' : a.text).slice(0, 5000);
          return Object.assign(base({ id: a.id || rid(), type: 'text', x: a.x || 0, y: a.y || 0,
            width: a.width || Math.max(60, t.length * (a.size || 20) * 0.6), height: (a.size || 20) * 1.25,
            strokeColor: a.color || '#1e1e1e' }), {
            text: t, originalText: t, fontSize: a.size || 20, fontFamily: a.font || 5,
            textAlign: 'left', verticalAlign: 'top', containerId: null, lineHeight: 1.25, baseline: a.size || 20
          });
        } },
      'el.arrow': { scope: 'excalidraw:write', summary: 'build an arrow element',
        run: function (a) {
          var el = base({ id: a.id || rid(), type: 'arrow', x: a.x || 0, y: a.y || 0,
            width: Math.abs(a.dx || 200), height: Math.abs(a.dy || 0) });
          el.points = [[0, 0], [a.dx || 200, a.dy || 0]];
          el.startBinding = null; el.endBinding = null; el.startArrowhead = null; el.endArrowhead = 'arrow';
          return el;
        } }
    }
  });
})();
