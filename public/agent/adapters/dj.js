/* dj.js — DJ-VULCÃO. The mixer runs inside a sandboxed frame (no
 * allow-same-origin), so this file has to be loaded INSIDE
 * /dj/convidado/desktop, not in the wrapper page.
 *
 * Loading a track has no public entry point either: the deck reacts to the
 * app's own drag/drop and to its library, and synthetic drops do nothing. So
 * the load command calls the host hook the mixer has to expose:
 *   window.vulcaoHost = { load: async (deck, file) => {...} }
 * Transport and level commands read the DOM, which is stable enough to be useful.
 */
(function () {
  'use strict';
  function host() { return window.vulcaoHost && typeof window.vulcaoHost.load === 'function' ? window.vulcaoHost : null; }
  function decks() {
    var out = [];
    document.querySelectorAll('[class*=deck], section, div').forEach(function (el) {
      var t = (el.textContent || '');
      var m = /Deck\s+([A-D])/.exec(t);
      if (m && el.querySelectorAll('*').length < 200) {
        out.push({
          deck: m[1],
          loaded: !/Arraste um áudio/.test(t),
          time: (/0:\d\d\.\d\d/.exec(t) || [null])[0]
        });
      }
    });
    var seen = {};
    return out.filter(function (d) { if (seen[d.deck]) return false; seen[d.deck] = 1; return true; });
  }
  function press(label) {
    var b = [].slice.call(document.querySelectorAll('button,[role=button]')).filter(function (x) {
      return (x.textContent || '').trim() === label;
    })[0];
    if (!b) { var e = new Error('control not found: ' + label); e.code = 'no_button'; throw e; }
    b.click();
    return true;
  }
  vulcaoAgent.register({
    id: 'dj', title: 'DJ-VULCÃO', appUrl: 'https://vulcao.org/dj/convidado/desktop',
    commands: {
      'status': {
        scope: 'dj:control', summary: 'decks and what is loaded',
        run: function () { return { decks: decks(), hostHook: !!host() }; }
      },
      'load': {
        scope: 'dj:control', summary: 'load an audio file into a deck (needs the host hook)',
        run: function (a, ctx) {
          var deck = String(a.deck || 'A').toUpperCase();
          if (!a.url && !a.base64) { var e = new Error('url or base64 required'); e.code = 'bad_args'; throw e; }
          if (!host()) {
            var err = new Error('the mixer has no programmatic load yet: it needs window.vulcaoHost.load(deck, file)');
            err.code = 'needs_host_hook';
            throw err;
          }
          return ctx.blobFrom(a).then(function (blob) {
            var file = new File([blob], String(a.name || 'faixa'), { type: a.type || blob.type });
            return host().load(deck, file);
          }).then(function (r) { return { deck: deck, loaded: true, result: r === undefined ? null : r }; });
        }
      },
      'play': { scope: 'dj:control', summary: 'press play on the focused deck', run: function () { press('▶ Ⅱ'); return { pressed: 'play' }; } },
      'cue': { scope: 'dj:control', summary: 'press CUE', run: function () { press('CUE'); return { pressed: 'cue' }; } },
      'record': { scope: 'dj:control', summary: 'toggle the mixer recording', run: function () { press('● REC'); return { pressed: 'rec' }; } }
    }
  });
})();
