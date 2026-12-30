/* VULCÃO ÁUDIO — menu de contexto do editor.
 *
 * O app já tem o menu de contexto dele (Cortar, Copiar, Dividir clipe...),
 * desenhado DENTRO do canvas. Por isso este menu não briga pelo clique direito
 * puro: ele abre com Shift+clique direito em qualquer lugar, com clique direito
 * fora da área do app (barra, rodapé) e pelo botão "⋯" da barra.
 *
 * O que ele acrescenta é o que o app não tem: mandar áudio para o deck do
 * DJ-VULCÃO (arquivo aberto ou resultado da Oficina) e abrir editor/DJ em
 * outras telas, lado a lado ou em janela separada.
 */
(function () {
  'use strict';

  var DJ_URL = 'https://vulcao.org/dj/convidado/';
  var menu = null;
  var abertoEm = 0;

  function editorUrl() {
    return location.origin + location.pathname;
  }

  function telaAtual() {
    return {
      rotulo: 'esta tela',
      left: 0, top: 0,
      width: (window.screen && screen.availWidth) || 1280,
      height: (window.screen && screen.availHeight) || 800,
      principal: true,
    };
  }

  /* Lista de telas. A API de gerenciamento de janelas só existe em Chromium e
   * pede permissão; sem ela, sobra esta tela e a opção de abrir em outra janela
   * (o usuário arrasta). */
  function telas() {
    if (!window.getScreenDetails) return Promise.resolve([telaAtual()]);
    return window.getScreenDetails().then(function (d) {
      var lista = (d.screens || []).map(function (s, i) {
        return {
          rotulo: 'tela ' + (i + 1) + (s.isPrimary ? ' (principal)' : ''),
          left: s.availLeft, top: s.availTop,
          width: s.availWidth, height: s.availHeight,
          principal: !!s.isPrimary,
        };
      });
      return lista.length ? lista : [telaAtual()];
    }).catch(function () { return [telaAtual()]; });
  }

  function abrirJanela(url, nome, tela, metade) {
    var w = metade ? Math.round(tela.width / 2) : tela.width;
    var h = tela.height;
    var left = tela.left + (metade ? Math.round(tela.width / 2) : 0);
    var feats = 'popup=yes,left=' + left + ',top=' + tela.top + ',width=' + w + ',height=' + h;
    var w2 = window.open(url, nome, feats);
    if (w2) { try { w2.focus(); } catch (e) {} }
    return w2;
  }

  function aviso(txt) {
    var el = document.createElement('div');
    el.className = 'vo-aviso';
    el.textContent = txt;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('sai'); }, 2200);
    setTimeout(function () { el.remove(); }, 2800);
  }

  function enviar(deck, resultado) {
    var of = window.VULCAO_OFICINA;
    if (!of) { aviso('Coleção indisponível.'); return; }
    var ok = resultado ? (of.temResultado() && (of.enviarResultado ? of.enviarResultado(deck) : false))
                       : of.enviarAberto(deck);
    if (!ok) { aviso(resultado ? 'Nada processado ainda: abra a Coleção e ouça o resultado.' : 'Abra um arquivo primeiro.'); return; }
    aviso('Enviando para o deck ' + (deck ? 'B' : 'A') + '…');
  }

  function item(rotulo, acao, desabilitado) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'vo-mi';
    b.textContent = rotulo;
    if (desabilitado) b.disabled = true;
    else b.addEventListener('click', function () { fechar(); acao(); });
    return b;
  }

  function separador() {
    var d = document.createElement('div');
    d.className = 'vo-msep';
    return d;
  }

  function fechar() {
    if (!menu) return;
    menu.remove();
    menu = null;
  }

  function posicionar(x, y) {
    var r = menu.getBoundingClientRect();
    var px = Math.min(x, window.innerWidth - r.width - 8);
    var py = Math.min(y, window.innerHeight - r.height - 8);
    menu.style.left = Math.max(8, px) + 'px';
    menu.style.top = Math.max(8, py) + 'px';
  }

  function abrir(x, y) {
    fechar();
    abertoEm = Date.now();
    menu = document.createElement('div');
    menu.id = 'vo-menu';
    menu.setAttribute('role', 'menu');

    var temArquivo = !!(window.VULCAO_OFICINA && window.VULCAO_OFICINA.temArquivo && window.VULCAO_OFICINA.temArquivo());
    var temResultado = !!(window.VULCAO_OFICINA && window.VULCAO_OFICINA.temResultado && window.VULCAO_OFICINA.temResultado());

    menu.appendChild(item('Abrir arquivo…', function () {
      var b = document.getElementById('btn-open');
      if (b) b.click();
    }));
    menu.appendChild(item('Coleção de efeitos', function () {
      if (window.VULCAO_OFICINA) window.VULCAO_OFICINA.abrir();
    }));
    menu.appendChild(separador());
    menu.appendChild(item('Enviar arquivo aberto → deck A', function () { enviar(0, false); }, !temArquivo));
    menu.appendChild(item('Enviar arquivo aberto → deck B', function () { enviar(1, false); }, !temArquivo));
    menu.appendChild(item('Enviar resultado → deck A', function () { enviar(0, true); }, !temResultado));
    menu.appendChild(item('Enviar resultado → deck B', function () { enviar(1, true); }, !temResultado));
    menu.appendChild(separador());
    menu.appendChild(item('Lado a lado: DJ na metade direita', function () {
      var t = telaAtual();
      abrirJanela(DJ_URL, 'vulcao-dj', t, true);
    }));

    var grupoTelas = document.createElement('div');
    grupoTelas.className = 'vo-mgrupo';
    grupoTelas.textContent = 'Telas…';
    menu.appendChild(grupoTelas);

    menu.appendChild(separador());
    menu.appendChild(item('Tela cheia', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    }));

    document.body.appendChild(menu);
    posicionar(x, y);

    telas().then(function (lista) {
      if (!menu) return;
      var alvo = menu.querySelector('.vo-mgrupo');
      if (!alvo) return;
      var frag = document.createDocumentFragment();
      lista.forEach(function (t, i) {
        frag.appendChild(item('DJ na ' + t.rotulo, function () { abrirJanela(DJ_URL, 'vulcao-dj', t, false); }));
        frag.appendChild(item('Editor na ' + t.rotulo, function () { abrirJanela(editorUrl(), 'vulcao-editor-' + i, t, false); }));
      });
      if (lista.length === 1) {
        var nota = document.createElement('div');
        nota.className = 'vo-mnota';
        nota.textContent = 'Só uma tela detectada: a janela abre nesta e você arrasta.';
        frag.appendChild(nota);
      }
      alvo.parentNode.insertBefore(frag, alvo.nextSibling);
      posicionar(x, y);
    });
  }

  // botão "⋯" da barra (delegação: a barra é montada depois deste script)
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest('#btn-menu');
    if (!b) return;
    ev.preventDefault();
    var r = b.getBoundingClientRect();
    abrir(r.left, r.bottom + 6);
  });

  // Shift + clique direito em qualquer lugar; clique direito fora do app abre direto
  document.addEventListener('contextmenu', function (ev) {
    var dentroDoApp = ev.target && (ev.target.id === 'canvas' ||
      (ev.target.closest && ev.target.closest('#main-window')));
    if (!ev.shiftKey && dentroDoApp) return;   // deixa o menu do próprio app
    ev.preventDefault();
    abrir(ev.clientX, ev.clientY);
  }, true);

  document.addEventListener('mousedown', function (ev) {
    if (!menu) return;
    if (menu.contains(ev.target)) return;
    if (Date.now() - abertoEm < 120) return;
    fechar();
  }, true);

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') fechar();
  }, true);

  window.addEventListener('blur', fechar);

  window.VULCAO_MENU = { abrir: abrir, fechar: fechar, telas: telas };
})();
