/* sheets.js — Planilhas. Model in localStorage "vulcao.sheet.v1":
 * [{id,name,cells:{"A1":{v:"=1+2"}},cols:{}}] */
(function () {
  'use strict';
  var KEY = 'vulcao.sheet.v1';
  var MAX_CELLS = 5000, MAX_VALUE = 4000;
  function read() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) && a.length ? a : [{ id: 'sh1', name: 'Planilha 1', cells: {}, cols: {} }]; }
    catch (e) { return [{ id: 'sh1', name: 'Planilha 1', cells: {}, cols: {} }]; }
  }
  function write(a) { localStorage.setItem(KEY, JSON.stringify(a)); }
  function ref(r) {
    var m = /^([A-Z]{1,2})([1-9][0-9]{0,4})$/.exec(String(r).toUpperCase());
    if (!m) { var e = new Error('bad cell reference: ' + r); e.code = 'bad_args'; throw e; }
    return m[1] + m[2];
  }
  vulcaoAgent.register({
    id: 'sheets', title: 'Planilhas', appUrl: 'https://vulcao.org/ferramentas/vulcan-docs/app/?tool=planilhas&embed=1',
    commands: {
      'sheet.get': {
        scope: 'sheets:write', summary: 'read sheets and their cells',
        run: function (a) {
          var sheets = read();
          var out = sheets.map(function (s) { return { id: s.id, name: s.name, cells: s.cells, cols: s.cols }; });
          if (a.id) out = out.filter(function (s) { return s.id === a.id; });
          return { sheets: out };
        }
      },
      'sheet.set_cells': {
        scope: 'sheets:write', summary: 'write cells (values or formulas) into a sheet',
        run: function (a, ctx) {
          var sheets = read();
          var s = a.sheetId ? sheets.filter(function (x) { return x.id === a.sheetId; })[0] : sheets[0];
          if (!s) { var e = new Error('no sheet'); e.code = 'not_found'; throw e; }
          s.cells = s.cells || {};
          var keys = Object.keys(a.cells || {});
          if (Object.keys(s.cells).length + keys.length > MAX_CELLS) { var e2 = new Error('too many cells'); e2.code = 'limit'; throw e2; }
          keys.forEach(function (k) {
            var r = ref(k);
            var v = String(a.cells[k] == null ? '' : a.cells[k]).slice(0, MAX_VALUE);
            if (v === '') delete s.cells[r]; else s.cells[r] = { v: v };
          });
          write(sheets);
          if (a.reload !== false) setTimeout(function () { ctx.reload(); }, 60);
          return { sheetId: s.id, cells: Object.keys(s.cells).length, reloaded: a.reload !== false };
        }
      },
      'sheet.add': {
        scope: 'sheets:write', summary: 'add an empty sheet',
        run: function (a, ctx) {
          var sheets = read();
          if (sheets.length > 30) { var e = new Error('too many sheets'); e.code = 'limit'; throw e; }
          var s = { id: 'sh' + Math.random().toString(36).slice(2, 8), name: String(a.name || 'Planilha ' + (sheets.length + 1)), cells: {}, cols: {} };
          sheets.push(s); write(sheets);
          if (a.reload !== false) setTimeout(function () { ctx.reload(); }, 60);
          return { id: s.id, name: s.name };
        }
      }
    }
  });
})();
