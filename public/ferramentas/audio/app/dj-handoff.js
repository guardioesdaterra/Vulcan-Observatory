/* VULCÃO ÁUDIO — ponte com o DJ-VULCÃO.
 *
 * Contrato (lado do DJ grava, este lado lê):
 *   IndexedDB  db "dj-vulcao-editor", versão 1
 *              store "handoff", keyPath "id"
 *              registro { id, name, mime, bytes: Blob, size, createdAt, source, meta }
 *   URL        /ferramentas/audio/app/?dj-handoff=<id>
 *              ou #dj-handoff=<id>, e <id> = "latest" para o mais novo
 *
 * O editor lê o registro, monta um File com o nome original, apaga o registro
 * e entrega o arquivo ao app como se o usuário tivesse escolhido em
 * Arquivo > Abrir: o Wavacity cria um <input type="file">, a gente preenche com
 * esse File e dispara "change". Se não houver db ou registro, o editor abre
 * vazio, sem erro.
 */
(function () {
  'use strict';

  var DB = 'dj-vulcao-editor', VERSION = 1, STORE = 'handoff';
  var handoff = null;      // File vindo do DJ
  var entregue = false;    // já preenchemos o input do app

  // ---- 1. intercepta o <input type="file"> que o app cria ao abrir arquivo
  var criarOriginal = document.createElement.bind(document);
  document.createElement = function (tag) {
    var el = criarOriginal(tag);
    if (String(tag).toLowerCase() === 'input') {
      setTimeout(function () {
        if (!handoff || entregue) return;
        if (String(el.type).toLowerCase() !== 'file') return;
        try {
          var dt = new DataTransfer();
          dt.items.add(handoff);
          el.files = dt.files;
          entregue = true;
          el.dispatchEvent(new Event('change', { bubbles: true }));
          // o app não renomeia o projeto ao importar; ao menos o título da aba
          // passa a ser o nome do arquivo vindo do DJ
          try {
            var nome = String(handoff.name || '').replace(/\.[^.]+$/, '');
            if (nome) {
              setTimeout(function () { document.title = nome; }, 1500);
            }
          } catch (e) {}
        } catch (e) {
          if (window.console) console.warn('[vulcao-dj] nao deu para entregar a gravacao', e);
        }
      }, 0);
    }
    return el;
  };

  // ---- 2. qual registro pedir (query ou hash)
  function pedido() {
    var fontes = [location.search, location.hash.replace(/^#/, '?')];
    for (var i = 0; i < fontes.length; i++) {
      var v = new URLSearchParams(fontes[i] || '').get('dj-handoff');
      if (v) return v;
    }
    return null;
  }

  // ---- 3. lê (e apaga) o registro
  function ler(id, cb) {
    if (!window.indexedDB) return cb(null);
    var req;
    try { req = indexedDB.open(DB, VERSION); } catch (e) { return cb(null); }
    req.onupgradeneeded = function () {
      var db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onerror = function () { cb(null); };
    req.onsuccess = function () {
      var db = req.result;
      if (!db.objectStoreNames.contains(STORE)) { db.close(); return cb(null); }
      var tx = db.transaction(STORE, 'readwrite');
      var store = tx.objectStore(STORE);
      var done = function (rec) {
        try { if (rec && rec.id != null) store.delete(rec.id); } catch (e) {}
        tx.oncomplete = function () { db.close(); cb(rec || null); };
        tx.onerror = function () { db.close(); cb(rec || null); };
      };
      if (id === 'latest') {
        var all = store.getAll();
        all.onerror = function () { db.close(); cb(null); };
        all.onsuccess = function () {
          var lista = all.result || [];
          lista.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
          done(lista[0]);
        };
      } else {
        var get = store.get(id);
        get.onerror = function () { db.close(); cb(null); };
        get.onsuccess = function () { done(get.result); };
      }
    };
  }

  // ---- 4. pede ao app para abrir (Ctrl+O chega no canvas do Wavacity)
  function pedirAbrir() {
    var canvas = document.getElementById('canvas');
    if (!canvas) return setTimeout(pedirAbrir, 400);
    var ev = new KeyboardEvent('keydown', {
      key: 'o', code: 'KeyO', keyCode: 79, which: 79,
      ctrlKey: true, bubbles: true, cancelable: true
    });
    canvas.dispatchEvent(ev);
    setTimeout(function () {
      if (!entregue) { canvas.dispatchEvent(ev); window.dispatchEvent(ev); }
    }, 1200);
  }

  var id = pedido();
  if (!id) return;

  ler(id, function (rec) {
    if (!rec || !rec.bytes) return;          // sem registro: abre vazio, sem erro
    var blob = rec.bytes instanceof Blob ? rec.bytes : new Blob([rec.bytes]);
    handoff = new File([blob], rec.name || 'gravacao.wav', { type: rec.mime || blob.type || 'audio/wav' });
    window.__vulcaoHandoff = handoff;
    var t0 = Date.now();
    (function esperar() {
      var canvas = document.getElementById('canvas');
      if (!canvas || canvas.style.display === 'none') {
        if (Date.now() - t0 < 60000) return setTimeout(esperar, 400);
        return;
      }
      setTimeout(pedirAbrir, 600);
    })();
  });
})();
