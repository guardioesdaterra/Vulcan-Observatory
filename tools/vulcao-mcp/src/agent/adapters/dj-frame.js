/* dj-frame.js — DJ-VULCÃO, mixer side (/dj/convidado/desktop).
 *
 * Load INSIDE the sandboxed frame. Reads the decks and presses transport
 * controls; loading a track is the shell's job (dj.js), because the hook lives
 * there. Nothing here touches storage: a sandboxed frame has no same-origin
 * localStorage.
 */
(function () {
  'use strict';
  function decks() {
    var out = [];
    document.querySelectorAll('div,section').forEach(function (el) {
      var t = (el.textContent || '');
      var m = /Deck\s+([A-D])/.exec(t);
      if (m && el.querySelectorAll('*').length < 200) {
        out.push({ deck: m[1], loaded: !/Arraste um áudio/.test(t), time: (/0:\d\d\.\d\d/.exec(t) || [null])[0] });
      }
    });
    var seen = {};
    return out.filter(function (d) { if (seen[d.deck]) return false; seen[d.deck] = 1; return true; });
  }
  function press(label) {
    var b = [].slice.call(document.querySelectorAll('button,[role=button]')).filter(function (x) { return (x.textContent || '').trim() === label; })[0];
    if (!b) { var e = new Error('control not found: ' + label); e.code = 'no_button'; throw e; }
    b.click();
    return true;
  }
  vulcaoAgent.register({
    id: 'dj-frame', title: 'DJ-VULCÃO (mesa)', appUrl: 'https://vulcao.org/dj/convidado/desktop',
    commands: {
      'status': { scope: 'dj:control', summary: 'decks and what is loaded', run: function () { return { decks: decks() }; } },
      'play': { scope: 'dj:control', summary: 'press play', run: function () { press('▶ Ⅱ'); return { pressed: 'play' }; } },
      'cue': { scope: 'dj:control', summary: 'press CUE', run: function () { press('CUE'); return { pressed: 'cue' }; } },
      'record': { scope: 'dj:control', summary: 'toggle recording', run: function () { press('● REC'); return { pressed: 'rec' }; } }
    }
  });
})();
