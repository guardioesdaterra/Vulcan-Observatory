/* VULCÃO ÁUDIO · ponte para agentes e para o resto da casa
 *
 * window.vulcaoHost.openFile(file) abre um arquivo no editor pelo MESMO
 * caminho do botão "Abrir arquivo": o app pede o diálogo (showFileDialog)
 * e entrega um handle que só ele tem; aqui a gente segura esse handle,
 * grava o arquivo em /tmp/<nome> (com a mesma regra de desempate do app)
 * e responde com ccall OpenFileCallback, exatamente como o input.onchange
 * do próprio app faz. Nada de interface é acrescentado.
 *
 * Uso:
 *   const r = await window.vulcaoHost.openFile(new File([bytes], 'musica.wav'));
 *   // r = { path: '/tmp/musica.wav', bytes: 12345, nome: 'musica.wav' }
 */
(function () {
  'use strict';

  function motorPronto() {
    return typeof window.showFileDialog === 'function'
      && typeof window.ccall === 'function'
      && !!window.FS;
  }

  function esperarMotor(ms) {
    return new Promise(function (ok, falha) {
      var t0 = Date.now();
      (function olha() {
        if (motorPronto()) return ok(true);
        if (Date.now() - t0 > (ms || 60000)) return falha(new Error('vulcaoHost: o editor ainda não carregou'));
        setTimeout(olha, 60);
      })();
    });
  }

  // dispara o mesmo atalho do menu Abrir (Ctrl+O no canvas) e segura o handle
  function pedirDialogo() {
    return new Promise(function (ok, falha) {
      var original = window.showFileDialog;
      var pego = null;
      window.showFileDialog = function (multiple, dialog) {
        pego = { multiple: !!multiple, dialog: dialog };
      };
      try {
        var alvo = document.getElementById('canvas') || document.body;
        ['keydown', 'keypress', 'keyup'].forEach(function (t) {
          alvo.dispatchEvent(new KeyboardEvent(t, {
            key: 'o', code: 'KeyO', keyCode: 79, which: 79,
            ctrlKey: true, bubbles: true, cancelable: true
          }));
        });
      } finally {
        window.showFileDialog = original;
      }
      if (pego) ok(pego);
      else falha(new Error('vulcaoHost: o editor não pediu o diálogo de abrir (tem janela aberta na frente?)'));
    });
  }

  async function openFile(file) {
    if (!file || typeof file.arrayBuffer !== 'function') {
      throw new Error('vulcaoHost.openFile: passe um File (ou Blob) com nome');
    }
    if (window.__VULCAO_SO_MOBILE) {
      throw new Error('vulcaoHost.openFile: no celular o editor é o fluxo de app (use VULCAO_MOBILE.carregarEm)');
    }
    await esperarMotor();
    var nome = String(file.name || 'arquivo.wav').replace(/[\\/]/g, '_');
    var dlg = await pedirDialogo();

    var path = '/tmp/' + nome;
    var indice = 2;
    while (window.FS.analyzePath(path, true).exists) { path = '/tmp/' + (indice++) + '-' + nome; }

    var dados = new Uint8Array(await file.arrayBuffer());
    window.FS.writeFile(path, dados, { canOwn: true });

    window.ccall('OpenFileCallback', 'void', ['number', 'string', 'number'], [dlg.dialog, path, 0]);
    window.ccall('OpenFileCallback', 'void', ['number', 'string', 'number'], [dlg.dialog, null, 0]);

    return { path: path, bytes: dados.length, nome: nome };
  }

  window.vulcaoHost = { openFile: openFile };
})();
