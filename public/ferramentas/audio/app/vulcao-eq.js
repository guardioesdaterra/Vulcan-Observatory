/* VULCÃO EQ — componente de equalizador visual, autossuficiente.
 *
 * Feito para ser usado em qualquer página do vulcao.org (a Coleção do editor e,
 * depois, o plugin Vulcão EQ do DJ). Não depende de nada do editor: recebe um
 * elemento onde montar e, opcionalmente, o áudio aberto para desenhar o
 * espectro atrás da curva.
 *
 *   var eq = VULCAO_EQ.criar({ alvo: div, aoMudar: fn });
 *   eq.espectro(canais, taxa);      // desenha o espectro do áudio
 *   eq.bandasAtivas();              // [{t,f,q,g}] pronto para createBiquadFilter
 *
 * Controles:
 *   clique na área vazia ....... novo ponto naquele Hz/dB (até 8 por unidade)
 *   arrastar o ponto ........... move Hz e dB (curva recalcula a cada movimento)
 *   roda do mouse sobre ponto .. largura (Q) do ponto
 *   duplo clique no ponto ...... remove
 *   faixa de baixo ............. tipo, Hz, dB, Q, liga/desliga e remover
 *   abas ....................... várias unidades em série, cada uma com sua curva
 *   salvar/aplicar/apagar ...... curvas por nome, guardadas no navegador
 */
(function (global) {
  'use strict';

  var MIN = 20, MAX = 20000, DB = 18, MAX_PONTOS = 8, MAX_UNIDADES = 4;
  var CHAVE = 'vulcao-eq-curvas';
  var CORES = ['#ff5b00', '#ffc46b', '#7fd4ff', '#9dff8a', '#ff8ad4', '#c9a6ff', '#ffe066', '#8affe0'];

  var TIPO_PARA_CONTRATO = { peaking: 'bell', lowshelf: 'lowshelf', highshelf: 'highshelf', highpass: 'lowcut', lowpass: 'highcut', notch: 'notch' };
  var TIPO_DO_CONTRATO = { bell: 'peaking', lowshelf: 'lowshelf', highshelf: 'highshelf', lowcut: 'highpass', highcut: 'lowpass', notch: 'notch', tilt: 'peaking' };

  function hzTxt(f) {
    if (f >= 1000) return (Math.round(f / 100) / 10).toFixed(f >= 10000 ? 0 : 1).replace('.', ',') + ' kHz';
    return Math.round(f) + ' Hz';
  }

  function dbTxt(g) { return (g > 0 ? '+' : '') + (Math.round(g * 10) / 10).toFixed(1).replace('.', ',') + ' dB'; }

  function novaUnidade(n) {
    return {
      nome: 'EQ ' + n,
      ativo: true,
      pontos: [
        { t: 'lowshelf', f: 140, q: 0.7, g: 0, on: true },
        { t: 'peaking', f: 1000, q: 1.0, g: 0, on: true },
        { t: 'highshelf', f: 8000, q: 0.7, g: 0, on: true }
      ]
    };
  }

  function resposta(pontos, N) {
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    var ctx = new AC();
    var usados = pontos.filter(function (b) { return b.on !== false && Math.abs(b.g) >= 0.05; });
    var nos = usados.map(function (b) {
      var n = ctx.createBiquadFilter();
      n.type = b.t; n.frequency.value = b.f; n.Q.value = b.q; n.gain.value = b.g;
      return n;
    });
    var freqs = new Float32Array(N);
    for (var i = 0; i < N; i++) freqs[i] = MIN * Math.pow(MAX / MIN, i / (N - 1));
    var total = new Float32Array(N).fill(1);
    var porBanda = [];
    nos.forEach(function (n) {
      var mag = new Float32Array(N), ph = new Float32Array(N);
      n.getFrequencyResponse(freqs, mag, ph);
      porBanda.push(mag);
      for (var k = 0; k < N; k++) total[k] *= mag[k];
    });
    if (ctx.close) ctx.close();
    return { freqs: freqs, total: total, porBanda: porBanda };
  }

  /* FFT simples (radix-2) só para o espectro de fundo. */
  function espectroDe(canais, taxa, N) {
    N = N || 1024;
    var mono = new Float32Array(N);
    var total = canais[0].length;
    var passo = Math.max(1, Math.floor(total / N));
    for (var i = 0; i < N; i++) {
      var s = 0;
      for (var c = 0; c < canais.length; c++) s += canais[c][Math.min(total - 1, i * passo)];
      mono[i] = s / canais.length;
    }
    // janela de Hann
    for (var j = 0; j < N; j++) mono[j] *= 0.5 - 0.5 * Math.cos((2 * Math.PI * j) / (N - 1));
    // FFT iterativa
    var re = Float32Array.from(mono), im = new Float32Array(N);
    for (var i2 = 1, j2 = 0; i2 < N; i2++) {
      var bit = N >> 1;
      for (; j2 & bit; bit >>= 1) j2 ^= bit;
      j2 ^= bit;
      if (i2 < j2) {
        var tr = re[i2]; re[i2] = re[j2]; re[j2] = tr;
        var ti = im[i2]; im[i2] = im[j2]; im[j2] = ti;
      }
    }
    for (var len = 2; len <= N; len <<= 1) {
      var ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (var i3 = 0; i3 < N; i3 += len) {
        var cr = 1, ci = 0;
        for (var k2 = 0; k2 < len / 2; k2++) {
          var ur = re[i3 + k2], ui = im[i3 + k2];
          var vr = re[i3 + k2 + len / 2] * cr - im[i3 + k2 + len / 2] * ci;
          var vi = re[i3 + k2 + len / 2] * ci + im[i3 + k2 + len / 2] * cr;
          re[i3 + k2] = ur + vr; im[i3 + k2] = ui + vi;
          re[i3 + k2 + len / 2] = ur - vr; im[i3 + k2 + len / 2] = ui - vi;
          var ncr = cr * wr - ci * wi;
          ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
    var mag = new Float32Array(N / 2);
    for (var b2 = 0; b2 < N / 2; b2++) mag[b2] = Math.sqrt(re[b2] * re[b2] + im[b2] * im[b2]) / (N / 2);
    return { mag: mag, taxa: taxa, N: N };
  }

  function paraContrato(pontos) {
    return pontos.map(function (b, i) {
      return {
        id: b.id || ('b' + (i + 1)),
        type: TIPO_PARA_CONTRATO[b.t] || 'bell',
        freq: Math.round(b.f * 10) / 10,
        gain: Math.round(b.g * 10) / 10,
        q: Math.round(b.q * 100) / 100,
        enabled: b.on !== false
      };
    });
  }

  function doContrato(bands) {
    return (bands || []).map(function (b, i) {
      return {
        id: b.id || ('b' + (i + 1)),
        t: TIPO_DO_CONTRATO[b.type] || 'peaking',
        f: Math.max(10, Math.min(22000, b.freq || 1000)),
        g: Math.max(-30, Math.min(30, b.gain || 0)),
        q: Math.max(0.1, Math.min(18, b.q || 1)),
        on: b.enabled !== false
      };
    });
  }

  function criar(opcoes) {
    var o = opcoes || {};
    var alvo = o.alvo;
    if (!alvo) throw new Error('VULCAO_EQ: alvo é obrigatório');
    var aoMudar = o.aoMudar || null;
    /* Modo plugin: a janela passa a falar com o frame isolado do WAM
     * (contrato client/EQ-PLUGIN-API.md). O estado das bandas vai por setBands,
     * a curva vem de getResponse (dB medido dos biquads reais) e o espectro
     * chega por evento. Sem api, é a janela local do editor. */
    var api = o.api || null;
    var modoPlugin = !!api;
    var grande = !!o.grande;          // janela grande (overlay), gráfico alto
    var curvaMedida = null;      // Float32Array de dB medida pelo plugin
    var binsEspectro = null;     // 160 bins 0..255
    var globalPlug = { gain: 0, mix: 1, invert: false };
    var unidades = (o.unidades && o.unidades.length) ? o.unidades : [novaUnidade(1)];
    var aberta = 0;
    var selecionada = -1;
    var espectro = null;

    var el = document.createElement('div');
    el.className = 'vq' + (grande ? ' vq-grande' : '');
    el.addEventListener('selectstart', function (ev) { ev.preventDefault(); });
    el.innerHTML =
      '<div class="vq-topo">' +
      '  <div class="vq-abas" role="tablist"></div>' +
      '  <div class="vq-topo-dir">' +
      '    <button type="button" class="vq-mini" data-acao="add" title="Acrescentar outra unidade de EQ">+ EQ</button>' +
      '    <button type="button" class="vq-mini" data-acao="del" title="Remover esta unidade">− EQ</button>' +
      '    <label class="vq-lig"><input type="checkbox" data-acao="ativo"> ligado</label>' +
      '  </div>' +
      '</div>' +
      '<div class="vq-tela"><canvas class="vq-cv"></canvas>' +
      '  <div class="vq-painel" hidden>' +
      '    <div class="vq-painel-topo"><span class="vq-painel-nome"></span>' +
      '      <button type="button" class="vq-mini" data-painel="on" title="Ligar/desligar a faixa">●</button>' +
      '      <button type="button" class="vq-mini" data-painel="rm" title="Remover a faixa">×</button></div>' +
      '    <div class="vq-painel-tipo"><select data-painel="t"></select></div>' +
      '    <div class="vq-knobs">' +
      '      <label class="vq-knob"><canvas width="96" height="96"></canvas><span>FREQ</span><b data-k="f"></b></label>' +
      '      <label class="vq-knob"><canvas width="96" height="96"></canvas><span>GANHO</span><b data-k="g"></b></label>' +
      '      <label class="vq-knob"><canvas width="96" height="96"></canvas><span>Q</span><b data-k="q"></b></label>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<details class="vq-lista"><summary>faixas</summary><div class="vq-faixas"></div></details>' +
      '<div class="vq-rodape">' +
      '  <input type="text" class="vq-nome" placeholder="nome da curva" maxlength="40">' +
      '  <button type="button" class="vq-mini" data-acao="salvar">Salvar</button>' +
      '  <select class="vq-salvas"></select>' +
      '  <button type="button" class="vq-mini" data-acao="aplicar">Aplicar</button>' +
      '  <button type="button" class="vq-mini" data-acao="apagar">Apagar</button>' +
      '  <span class="vq-global" hidden>ganho <input type="number" class="vq-gain" min="-30" max="30" step="0.5" value="0"> dB ' +
      '  mix <input type="number" class="vq-mix" min="0" max="100" step="5" value="100"> % ' +
      '  <label class="vq-lig"><input type="checkbox" class="vq-inv"> inverter</label></span>' +
      '</div>';

    alvo.innerHTML = '';
    alvo.appendChild(el);

    var cv = el.querySelector('.vq-cv');
    var c = cv.getContext('2d');
    var abasEl = el.querySelector('.vq-abas');
    var faixasEl = el.querySelector('.vq-faixas');
    var salvasEl = el.querySelector('.vq-salvas');
    var nomeEl = el.querySelector('.vq-nome');
    var ativoEl = el.querySelector('[data-acao=ativo]');

    function unidade() {
      if (aberta >= unidades.length) aberta = 0;
      return unidades[aberta];
    }

    function geom() {
      var full = cv.width, h = cv.height;
      /* Canaleta à direita para a escala de dB e o medidor: sem ela, num
       * aparelho de 390 px o ponto de 10 kHz encosta na escala. */
      var dpr = global.devicePixelRatio || 1;
      var guto = Math.round((Math.max(18, Math.min(34, (full / dpr) * 0.06)) + 14) * dpr);   // escala (6% em px de CSS, 18 a 34) + folga do nó
      var w = full - guto;
      var my = Math.max(22, Math.min(58, h * 0.095));   // folga para o anel do nó não cortar
      return {
        w: w, h: h, full: full, guto: guto,
        x: function (f) { return (Math.log(f / MIN) / Math.log(MAX / MIN)) * w; },
        f: function (x) { return MIN * Math.pow(MAX / MIN, Math.max(0, Math.min(1, x / w))); },
        y: function (db) { return h / 2 - (db / DB) * (h / 2 - my); },
        db: function (y) { return ((h / 2 - y) / (h / 2 - my)) * DB; }
      };
    }

    function ajustarTamanho() {
      var r = el.querySelector('.vq-tela').getBoundingClientRect();
      var dpr = global.devicePixelRatio || 1;
      cv.width = Math.max(200, Math.round(r.width * dpr));
      cv.height = Math.max(120, Math.round(r.height * dpr));
      cv.style.width = '100%';
      cv.style.height = '100%';
      fundoW = 0;   // força redesenhar grade e escalas no novo tamanho
      desenhar();
    }

    /* Plugin: ocupa a altura que o frame oferece.
     * O frame do DJ pode entregar o componente dentro de uma caixa de altura
     * automática (com um rodapé fixo embaixo). Medimos o espaço real livre,
     * descontando o primeiro elemento fixo/sticky que estiver por baixo, e
     * esticamos o componente até lá. Se o frame já der altura definida, o CSS
     * resolve e aqui não muda nada. */
    function preencher() {
      if (!modoPlugin) return;
      try { preencherInterno(); } catch (e) { el.dataset.erroPreencher = (e && e.message) || 'erro'; }
    }
    function preencherInterno() {
      el.style.height = '';
      var r = el.getBoundingClientRect();
      if (!r.height) return;
      var fim = window.innerHeight;
      var p = el.parentElement;
      while (p && p !== document.documentElement) {
        var cs = getComputedStyle(p);
        if (/(auto|scroll|hidden)/.test(cs.overflowY)) {
          var rc = p.getBoundingClientRect();
          fim = Math.min(fim, rc.bottom - (parseFloat(cs.paddingBottom) || 0));
          break;
        }
        if (cs.position === 'fixed' || cs.position === 'sticky') { fim = Math.min(fim, p.getBoundingClientRect().bottom); }
        p = p.parentElement;
      }
      // rodapé fixo por cima da área: recua até o topo dele
      var cx = Math.round(r.left + r.width / 2);
      var alvo = document.elementsFromPoint ? document.elementsFromPoint(cx, Math.max(0, fim - 2)) : [];
      for (var i = 0; i < alvo.length; i++) {
        var a = alvo[i];
        if (a === el || el.contains(a) || a.contains(el)) continue;
        var pos = getComputedStyle(a).position;
        if ((pos === 'fixed' || pos === 'sticky') && a.getBoundingClientRect().top > r.top + 30) {
          fim = Math.min(fim, a.getBoundingClientRect().top);
          break;
        }
      }
      var espaco = Math.floor(fim - r.top - 4);
      el.dataset.espaco = String(espaco) + '/' + Math.round(r.height) + '/' + Math.round(fim);
      if (espaco > r.height + 40) { el.style.height = espaco + 'px'; ajustarTamanho(); }
    }

    // ---- desenho -------------------------------------------------------
    var fundoCv = document.createElement('canvas');
    var fundoW = 0, fundoH = 0;
    var binsSuave = null, nivelSuave = 0, picoHold = 0, hover = -1;
    var binsVivo = null, quadrosVivo = 0;
    var anim = 0, ultimoBinsEm = 0, desenhoAgendado = false;

    function pedirDesenho() {
      if (desenhoAgendado) return;
      desenhoAgendado = true;
      requestAnimationFrame(function () { desenhoAgendado = false; desenhar(); });
    }

    function construirFundo() {
      var g = geom(), w = g.w, h = g.h;
      if (fundoW !== g.full || fundoH !== h) { fundoCv.width = g.full; fundoCv.height = h; fundoW = g.full; fundoH = h; }
      var f = fundoCv.getContext('2d');
      f.clearRect(0, 0, g.full, h);
      var fundo = f.createLinearGradient(0, 0, 0, h);
      fundo.addColorStop(0, '#151110'); fundo.addColorStop(.45, '#0e0b0a'); fundo.addColorStop(1, '#070606');
      f.fillStyle = fundo; f.fillRect(0, 0, g.full, h);
      [-18, -12, -6, 0, 6, 12, 18].forEach(function (db) {
        var y = Math.round(g.y(db)) + .5;
        f.strokeStyle = db === 0 ? 'rgba(232,220,206,.30)'
          : (db === 18 || db === -18 ? 'rgba(150,124,104,.34)' : 'rgba(110,88,74,.20)');
        f.beginPath(); f.moveTo(0, y); f.lineTo(w, y); f.stroke();
      });
      [20, 30, 50, 70, 100, 200, 300, 500, 700, 1000, 2000, 3000, 5000, 7000, 10000, 20000].forEach(function (fr) {
        var x = Math.round(g.x(fr)) + .5;
        var forte = (fr === 100 || fr === 1000 || fr === 10000);
        f.strokeStyle = forte ? 'rgba(150,124,104,.34)' : 'rgba(110,88,74,.16)';
        f.beginPath(); f.moveTo(x, 0); f.lineTo(x, h); f.stroke();
      });
    }

    /* Escalas desenhadas por ÚLTIMO, direto no canvas principal: ficam por
     * cima do analisador e das curvas, e são desenhadas uma vez só. */
    function desenharEscalas(g) {
      var w = g.w, h = g.h, dpr = global.devicePixelRatio || 1;
      var fs = Math.round(Math.max(10, Math.min(15, h / 40)));
      c.textBaseline = 'middle';
      c.font = fs + 'px ui-monospace, SFMono-Regular, Menlo, monospace';
      [18, 12, 6, 0, -6, -12].forEach(function (db) {
        var y = Math.max(12, Math.min(h - 40, g.y(db)));
        var t = (db > 0 ? '+' : '') + db;
        c.fillStyle = db === 0 ? 'rgba(232,220,206,.82)' : 'rgba(168,148,132,.78)';
        c.textAlign = 'left'; c.fillText(t, 7, y);
        c.textAlign = 'right'; c.fillText(t, g.full - Math.round(10 * dpr), y);
      });
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      c.font = Math.round(fs * 1.05) + 'px ui-monospace, SFMono-Regular, Menlo, monospace';
      var ultimo = -999;
      [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].forEach(function (fr) {
        var t = fr >= 1000 ? (fr / 1000) + 'k' : String(fr);
        var larg = c.measureText(t).width;
        var lx = Math.min(Math.max(g.x(fr) - larg / 2, 4), w - larg - 2);
        if (lx - ultimo < larg + 12) return;
        ultimo = lx;
        c.fillStyle = 'rgba(168,148,132,.72)';
        c.fillText(t, lx, h - 7);
      });
      c.textBaseline = 'middle';
    }

    function desenharEspectro(g) {
      var w = g.w, h = g.h, base = h - 2, topo = g.y(18);
      var pontos = null;
      var fonteBins = binsVivo || (modoPlugin ? binsEspectro : null);
      if (fonteBins) {
        if (!binsSuave || binsSuave.length !== fonteBins.length) binsSuave = new Float32Array(fonteBins.length);
        for (var i = 0; i < fonteBins.length; i++) {
          var nv = fonteBins[i] / 255;
          binsSuave[i] = nv > binsSuave[i] ? nv : binsSuave[i] * 0.90;   // sobe rápido, desce macio
        }
        pontos = new Float32Array(w);
        for (var px = 0; px < w; px++) {
          var fi = Math.min(binsSuave.length - 1, Math.round((px / w) * (binsSuave.length - 1)));
          pontos[px] = binsSuave[fi];
        }
      } else if (espectro) {
        /* Espectro do arquivo: interpola entre bins (o mapa é log, então
         * vários pixels caem no mesmo bin) e alisa na horizontal. */
        var N = espectro.mag.length, passo = espectro.taxa / espectro.N;
        var vals = new Float32Array(w), maxDb = -200;
        for (var x = 0; x < w; x++) {
          var pos = g.f(x) / passo;
          var i0 = Math.max(1, Math.min(N - 2, Math.floor(pos)));
          var frac = Math.max(0, Math.min(1, pos - i0));
          var m0 = Math.max(espectro.mag[i0], 1e-7), m1 = Math.max(espectro.mag[i0 + 1], 1e-7);
          var m = Math.exp(Math.log(m0) * (1 - frac) + Math.log(m1) * frac);
          vals[x] = 20 * Math.log10(m);
          if (vals[x] > maxDb) maxDb = vals[x];
        }
        var alisado = new Float32Array(w);
        var raio = Math.max(2, Math.round(w / 300));
        for (var x3 = 0; x3 < w; x3++) {
          var soma = 0, cont = 0;
          for (var d3 = -raio; d3 <= raio; d3++) {
            var ix = x3 + d3;
            if (ix < 0 || ix >= w) continue;
            soma += vals[ix]; cont++;
          }
          alisado[x3] = soma / Math.max(1, cont);
        }
        var topoDb = Math.max(-12, maxDb + 4);
        pontos = new Float32Array(w);
        for (var x2 = 0; x2 < w; x2++) {
          pontos[x2] = Math.max(0, Math.min(1, (alisado[x2] - (topoDb - 66)) / 66));
        }
      }
      if (!pontos) return;
      c.beginPath(); c.moveTo(0, base);
      for (var k = 0; k < w; k++) c.lineTo(k, base - pontos[k] * (base - topo) * 0.92);
      c.lineTo(w, base); c.closePath();
      c.fillStyle = 'rgba(188,202,218,.105)';
      c.fill();
      // textura fina: uma segunda passada deslocada, bem leve
      c.save();
      c.translate(0, 2);
      c.fillStyle = 'rgba(214,226,240,.05)';
      c.fill();
      c.restore();
      c.beginPath();
      for (var k2 = 0; k2 < w; k2++) {
        var y2 = base - pontos[k2] * (base - topo) * 0.92;
        if (k2 === 0) c.moveTo(0, y2); else c.lineTo(k2, y2);
      }
      c.strokeStyle = 'rgba(224,234,246,.34)'; c.lineWidth = 1; c.stroke();
      var soma2 = 0;
      for (var k3 = 0; k3 < pontos.length; k3++) soma2 += pontos[k3] * pontos[k3];
      var nivel = Math.sqrt(soma2 / Math.max(1, pontos.length)) * 0.85;   // RMS do analisador
      nivel = Math.max(0, Math.min(1, nivel));
      nivelSuave = Math.max(nivelSuave * 0.90, nivel);
      picoHold = Math.max(picoHold * 0.985, nivelSuave);
    }

    function desenharFaixasCurvas(g, u) {
      var w = g.w, h = g.h;
      var resp = resposta(u.pontos, Math.max(220, Math.round(w / 2)));
      if (!resp) return;
      var i = 0;
      u.pontos.forEach(function (b, idx) {
        if (b.on === false || Math.abs(b.g) < 0.05) return;
        var mag = resp.porBanda[i++];
        if (!mag) return;
        var cor = CORES[idx % CORES.length];
        var sel = (idx === selecionada || idx === hover);
        c.beginPath();
        for (var k = 0; k < mag.length; k++) {
          var dbb = 20 * Math.log10(Math.max(mag[k], 1e-6));
          var xx = (k / (mag.length - 1)) * w, yy = g.y(dbb);
          if (k === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
        }
        c.lineTo(w, g.y(0)); c.lineTo(0, g.y(0)); c.closePath();
        var gf = c.createLinearGradient(0, g.y(18), 0, g.y(-18));
        gf.addColorStop(0, cor + (sel ? '4d' : '30'));
        gf.addColorStop(.5, cor + (sel ? '22' : '13'));
        gf.addColorStop(1, cor + '07');
        c.fillStyle = gf; c.fill();
        c.save();
        c.shadowColor = cor; c.shadowBlur = sel ? 16 : 9;
        c.strokeStyle = cor + (sel ? 'ee' : 'b8');
        c.lineWidth = Math.max(1.4, h / 300);
        c.stroke();
        c.restore();
      });
      c.beginPath();
      for (var k2 = 0; k2 < resp.total.length; k2++) {
        var dbt = 20 * Math.log10(Math.max(resp.total[k2], 1e-6));
        var px2 = (k2 / (resp.total.length - 1)) * w, py2 = g.y(dbt);
        if (k2 === 0) c.moveTo(px2, py2); else c.lineTo(px2, py2);
      }
      var corTotal = u.ativo ? '#ff7a1a' : '#6b6058';
      c.save();
      c.shadowColor = corTotal; c.shadowBlur = 20;
      c.strokeStyle = corTotal; c.lineWidth = Math.max(2.2, h / 210); c.stroke();
      c.restore();
      c.save();
      c.strokeStyle = 'rgba(255,236,220,.85)'; c.lineWidth = Math.max(1, h / 420); c.stroke();
      c.restore();
      c.lineTo(w, g.y(0)); c.lineTo(0, g.y(0)); c.closePath();
      c.fillStyle = u.ativo ? 'rgba(255,122,26,.09)' : 'rgba(107,96,88,.07)';
      c.fill();
    }

    function desenharNos(g, u) {
      var h = g.h, w = g.w;
      var raio = Math.max(5, Math.min(9, h / 40));
      u.pontos.forEach(function (b, idx) {
        var bx = g.x(b.f), by = g.y(b.g), cor = CORES[idx % CORES.length];
        var sel = idx === selecionada, hov = idx === hover;
        if (sel || hov) {
          c.beginPath(); c.arc(bx, by, raio + 7, 0, Math.PI * 2);
          c.strokeStyle = cor; c.lineWidth = 1.6; c.stroke();
        }
        c.save();
        c.shadowColor = cor; c.shadowBlur = sel ? 18 : 9;
        c.beginPath(); c.arc(bx, by, raio, 0, Math.PI * 2);
        c.fillStyle = b.on === false ? '#3a302a' : cor; c.fill();
        c.restore();
        c.beginPath(); c.arc(bx, by, raio, 0, Math.PI * 2);
        c.strokeStyle = 'rgba(10,8,7,.9)'; c.lineWidth = 1.5; c.stroke();
      });
      var alvo = selecionada >= 0 ? selecionada : hover;
      if (alvo < 0 || alvo >= u.pontos.length) return;
      var b2 = u.pontos[alvo], cor2 = CORES[alvo % CORES.length];
      var txt = hzTxt(b2.f) + '   ' + dbTxt(b2.g) +
        (b2.t === 'peaking' ? '   Q ' + (Math.round(b2.q * 10) / 10).toString().replace('.', ',') : '');
      c.font = Math.round(Math.max(11, Math.min(16, h / 30))) + 'px ui-monospace, SFMono-Regular, Menlo, monospace';
      var lw = c.measureText(txt).width;
      var bx2 = g.x(b2.f), by2 = g.y(b2.g);
      var lx = Math.min(Math.max(bx2 - lw / 2, 6), w - lw - 34);
      var ly = by2 < h / 2 ? by2 - raio - 12 : by2 + raio + 16;
      if (ly < 16) ly = by2 + raio + 16;
      if (ly > h - 18) ly = by2 - raio - 12;
      c.save();
      c.textBaseline = 'middle';
      c.shadowColor = 'rgba(0,0,0,.95)'; c.shadowBlur = 6;
      c.fillStyle = cor2;
      c.fillText(txt, lx, ly);
      c.restore();
    }

    function desenharMedidor(g) {
      var dpr = global.devicePixelRatio || 1;
      var h = g.h, w = g.full, larg = Math.round(5 * dpr), x0 = w - Math.round(7 * dpr), topo = 12, base = h - 30;
      c.fillStyle = 'rgba(255,255,255,.025)'; c.fillRect(x0, topo, larg, base - topo);
      var alt = Math.max(0, Math.min(1, nivelSuave)) * (base - topo);
      if (alt > 0.5) {
        var gr = c.createLinearGradient(0, base, 0, topo);
        gr.addColorStop(0, '#33c463'); gr.addColorStop(.72, '#e6c53c'); gr.addColorStop(1, '#ff3d1f');
        c.fillStyle = gr; c.fillRect(x0, base - alt, larg, alt);
      }
      if (picoHold > 0.02) {
        var py = base - Math.min(1, picoHold) * (base - topo);
        c.fillStyle = 'rgba(245,239,232,.75)'; c.fillRect(x0 - 1, py - 1, larg + 2, 2);
      }
      c.strokeStyle = 'rgba(150,124,104,.22)'; c.lineWidth = 1;
      c.strokeRect(x0 + .5, topo + .5, larg - 1, base - topo - 1);
    }

    function desenhar() {
      var g = geom(), w = g.w, h = g.h, u = unidade();
      construirFundo();
      c.clearRect(0, 0, g.full, h);   // inclui a canaleta da direita
      c.drawImage(fundoCv, 0, 0);
      desenharEspectro(g);
      if (modoPlugin && curvaMedida && curvaMedida.length) {
        var Nm = curvaMedida.length;
        c.beginPath();
        for (var km = 0; km < Nm; km++) {
          var xm = (km / (Nm - 1)) * w, ym = g.y(curvaMedida[km]);
          if (km === 0) c.moveTo(xm, ym); else c.lineTo(xm, ym);
        }
        c.save();
        c.shadowColor = u.ativo ? '#ff7a1a' : '#6b6058'; c.shadowBlur = 18;
        c.strokeStyle = u.ativo ? '#ff7a1a' : '#6b6058';
        c.lineWidth = Math.max(2.2, h / 210); c.stroke();
        c.restore();
        c.lineTo(w, g.y(0)); c.lineTo(0, g.y(0)); c.closePath();
        c.fillStyle = u.ativo ? 'rgba(255,122,26,.10)' : 'rgba(107,96,88,.08)';
        c.fill();
        desenharNos(g, u);
        desenharEscalas(g);
        desenharMedidor(g);
        return;
      }
      desenharFaixasCurvas(g, u);
      desenharNos(g, u);
      desenharEscalas(g);
      desenharMedidor(g);
    }

    function iniciarAnim() {
      if (anim) return;
      function passo() {
        desenhar();
        if (Date.now() - ultimoBinsEm > 900) {
          cancelAnimationFrame(anim); anim = 0;
          if (binsVivo) { binsVivo = null; binsSuave = null; desenhar(); }
          return;
        }
        anim = requestAnimationFrame(passo);
      }
      anim = requestAnimationFrame(passo);
    }

    var painel = el.querySelector('.vq-painel');
    var tiposSel = painel.querySelector('[data-painel=t]');
    var TIPOS = [['peaking', 'pico'], ['lowshelf', 'grave'], ['highshelf', 'agudo'],
                 ['highpass', 'HP'], ['lowpass', 'LP'], ['notch', 'rejeita']];
    tiposSel.innerHTML = TIPOS.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('');
    var knobs = {
      f: painel.querySelector('.vq-knob canvas:nth-of-type(1)') || painel.querySelectorAll('.vq-knob canvas')[0],
      g: painel.querySelectorAll('.vq-knob canvas')[1],
      q: painel.querySelectorAll('.vq-knob canvas')[2]
    };
    var knobVals = { f: painel.querySelector('[data-k=f]'), g: painel.querySelector('[data-k=g]'), q: painel.querySelector('[data-k=q]') };

    function desenharKnob(cv, frac, cor, rotulo) {
      var c2 = cv.getContext('2d'), w2 = cv.width, h2 = cv.height;
      var cx = w2 / 2, cy = h2 / 2, r = Math.min(w2, h2) / 2 - 8;
      c2.clearRect(0, 0, w2, h2);
      c2.beginPath(); c2.arc(cx, cy, r, 0, Math.PI * 2);
      c2.fillStyle = '#120d0a'; c2.fill();
      c2.strokeStyle = 'rgba(63,48,41,.9)'; c2.lineWidth = 4; c2.stroke();
      var ini = Math.PI * 0.75, fim = Math.PI * 2.25;
      c2.beginPath();
      c2.arc(cx, cy, r, ini, ini + (fim - ini) * Math.max(0, Math.min(1, frac)));
      c2.strokeStyle = cor; c2.lineWidth = 5; c2.lineCap = 'round'; c2.stroke();
      var ang = ini + (fim - ini) * Math.max(0, Math.min(1, frac));
      c2.beginPath();
      c2.moveTo(cx + Math.cos(ang) * (r - 12), cy + Math.sin(ang) * (r - 12));
      c2.lineTo(cx + Math.cos(ang) * (r - 3), cy + Math.sin(ang) * (r - 3));
      c2.strokeStyle = '#f5efe8'; c2.lineWidth = 3; c2.stroke();
    }

    function atualizarPainel() {
      var u = unidade();
      if (selecionada < 0 || selecionada >= u.pontos.length) { painel.hidden = true; return; }
      var b = u.pontos[selecionada];
      var cor = CORES[selecionada % CORES.length];
      painel.hidden = false;
      painel.querySelector('.vq-painel-nome').textContent = 'faixa ' + (selecionada + 1);
      painel.querySelector('.vq-painel-nome').style.color = cor;
      tiposSel.value = b.t;
      knobVals.f.textContent = hzTxt(b.f);
      knobVals.g.textContent = dbTxt(b.g);
      knobVals.q.textContent = (Math.round(b.q * 10) / 10).toString().replace('.', ',');
      desenharKnob(knobs.f, Math.log(b.f / MIN) / Math.log(MAX / MIN), cor);
      desenharKnob(knobs.g, (b.g + DB) / (2 * DB), cor);
      desenharKnob(knobs.q, (Math.log(b.q / 0.3) / Math.log(12 / 0.3)), cor);

      // posição: acima do nó, ou abaixo se não couber
      var g = geom(), r = cv.getBoundingClientRect(), pr = painel.getBoundingClientRect();
      var nx = g.x(b.f) * (r.width / cv.width), ny = g.y(b.g) * (r.height / cv.height);
      var left = (nx < r.width / 2) ? nx + 34 : nx - pr.width - 34;
      left = Math.max(4, Math.min(r.width - pr.width - 4, left));
      var limite = r.height - 26;                        // zona dos rótulos de Hz
      var top = (ny < r.height / 2) ? ny + 30 : ny - pr.height - 30;
      top = Math.max(6, Math.min(top, limite - pr.height));
      painel.style.left = left + 'px';
      painel.style.top = top + 'px';
    }

    function mexerKnob(campo, delta) {
      var u = unidade();
      if (selecionada < 0) return;
      var b = u.pontos[selecionada];
      if (campo === 'f') b.f = Math.max(MIN, Math.min(MAX, b.f * Math.pow(1.06, delta)));
      if (campo === 'g') b.g = Math.max(-DB, Math.min(DB, b.g + delta * 0.5));
      if (campo === 'q') b.q = Math.max(0.3, Math.min(12, b.q * Math.pow(1.06, delta)));
      desenharFaixas(); desenhar(); atualizarPainel();
      if (modoPlugin) sincronizarPlugin();
      if (aoMudar) aoMudar(bandasAtivas());
    }

    Object.keys(knobs).forEach(function (campo) {
      var cvk = knobs[campo], arrastandoKnob = false, ultimoY = 0;
      cvk.addEventListener('mousedown', function (ev) { arrastandoKnob = true; mexendoKnob = true; ultimoY = ev.clientY; ev.preventDefault(); });
      window.addEventListener('mousemove', function (ev) {
        if (!arrastandoKnob) return;
        var d = (ultimoY - ev.clientY) / 3;
        ultimoY = ev.clientY;
        if (d) mexerKnob(campo, d);
      });
      window.addEventListener('mouseup', function () { arrastandoKnob = false; mexendoKnob = false; });
      cvk.addEventListener('wheel', function (ev) {
        mexerKnob(campo, ev.deltaY > 0 ? -1 : 1);
        ev.preventDefault();
      }, { passive: false });
    });

    tiposSel.addEventListener('change', function () {
      var u = unidade();
      if (selecionada < 0) return;
      u.pontos[selecionada].t = tiposSel.value;
      desenharFaixas(); desenhar(); atualizarPainel();
      if (modoPlugin) sincronizarPlugin();
    });

    painel.querySelector('[data-painel=on]').addEventListener('click', function () {
      var u = unidade();
      if (selecionada < 0) return;
      u.pontos[selecionada].on = u.pontos[selecionada].on === false;
      desenharFaixas(); desenhar(); atualizarPainel();
      if (modoPlugin) sincronizarPlugin();
    });

    painel.querySelector('[data-painel=rm]').addEventListener('click', function () {
      var u = unidade();
      if (selecionada < 0 || u.pontos.length <= 1) return;
      u.pontos.splice(selecionada, 1);
      selecionada = -1;
      atualizar();
    });

    function desenharAbas() {
      abasEl.innerHTML = unidades.map(function (u, i) {
        return '<button type="button" role="tab" class="vq-aba' + (i === aberta ? ' ativa' : '') +
          '" data-u="' + i + '">' + u.nome + (u.ativo ? '' : ' ·off') + '</button>';
      }).join('');
    }

    function desenharFaixas() {
      var u = unidade();
      var resumo = el.querySelector('.vq-lista summary');
      if (resumo) resumo.textContent = 'faixas (' + u.pontos.length + ')';
      faixasEl.innerHTML = u.pontos.map(function (b, i) {
        var cor = CORES[i % CORES.length];
        return '<div class="vq-faixa' + (b.on === false ? ' off' : '') + '" data-i="' + i + '">' +
          '<span class="vq-cor" style="background:' + cor + '"></span>' +
          '<select data-campo="t">' +
            '<option value="peaking"' + (b.t === 'peaking' ? ' selected' : '') + '>pico</option>' +
            '<option value="lowshelf"' + (b.t === 'lowshelf' ? ' selected' : '') + '>grave</option>' +
            '<option value="highshelf"' + (b.t === 'highshelf' ? ' selected' : '') + '>agudo</option>' +
            '<option value="highpass"' + (b.t === 'highpass' ? ' selected' : '') + '>HP</option>' +
            '<option value="lowpass"' + (b.t === 'lowpass' ? ' selected' : '') + '>LP</option>' +
            '<option value="notch"' + (b.t === 'notch' ? ' selected' : '') + '>rejeita</option>' +
          '</select>' +
          '<label><input type="number" data-campo="f" min="20" max="20000" step="1" value="' + Math.round(b.f) + '"><i>Hz</i></label>' +
          '<label><input type="number" data-campo="g" min="-18" max="18" step="0.5" value="' + b.g + '"><i>dB</i></label>' +
          '<label><input type="number" data-campo="q" min="0.3" max="12" step="0.1" value="' + b.q + '"><i>Q</i></label>' +
          '<button type="button" data-campo="on" title="Ligar/desligar esta faixa">' + (b.on === false ? '○' : '●') + '</button>' +
          '<button type="button" data-campo="rm" title="Remover esta faixa">×</button>' +
        '</div>';
      }).join('');
    }

    function atualizar() {
      var u = unidade();
      ativoEl.checked = u.ativo;
      desenharAbas(); desenharFaixas(); desenhar(); atualizarPainel();
      if (modoPlugin) sincronizarPlugin();
      if (aoMudar) aoMudar(bandasAtivas());
    }

    function bandasAtivas() {
      var out = [];
      unidades.forEach(function (u) {
        if (!u.ativo) return;
        u.pontos.forEach(function (b) {
          if (b.on === false || Math.abs(b.g) < 0.05) return;
          out.push({ t: b.t, f: b.f, q: b.q, g: b.g });
        });
      });
      return out;
    }

    // ---- interação na curva ------------------------------------------
    var arrastando = -1;

    function perto(ev) {
      var r = cv.getBoundingClientRect();
      var x = (ev.clientX - r.left) * (cv.width / r.width);
      var y = (ev.clientY - r.top) * (cv.height / r.height);
      var g = geom(), u = unidade(), melhor = -1, dist = Math.max(16, cv.width / 60);
      u.pontos.forEach(function (b, i) {
        var dx = g.x(b.f) - x, dy = g.y(b.g) - y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < dist) { dist = d; melhor = i; }
      });
      return { i: melhor, x: x, y: y, g: g };
    }

    cv.addEventListener('mousedown', function (ev) {
      var p = perto(ev), u = unidade();
      if (p.i >= 0) { arrastando = p.i; selecionada = p.i; desenhar(); atualizarPainel(); ev.preventDefault(); return; }
      if (u.pontos.length >= MAX_PONTOS) return;
      u.pontos.push({ t: 'peaking', f: p.g.f(p.x), q: 1.0, g: Math.round(p.g.db(p.y) * 10) / 10, on: true });
      arrastando = u.pontos.length - 1;
      selecionada = arrastando;
      atualizar();
      ev.preventDefault();
    });

    cv.addEventListener('mousemove', function (ev) {
      if (arrastando < 0) {
        var pi = perto(ev).i;
        cv.style.cursor = pi >= 0 ? 'grab' : 'crosshair';
        if (pi !== hover) { hover = pi; pedirDesenho(); }
        return;
      }
      var r = cv.getBoundingClientRect();
      var x = (ev.clientX - r.left) * (cv.width / r.width);
      var y = (ev.clientY - r.top) * (cv.height / r.height);
      var g = geom(), b = unidade().pontos[arrastando];
      if (!b) return;
      b.f = Math.max(MIN, Math.min(MAX, g.f(x)));
      b.g = Math.max(-DB, Math.min(DB, Math.round(g.db(y) * 10) / 10));
      var linha = faixasEl.querySelector('.vq-faixa[data-i="' + arrastando + '"]');
      if (linha) {
        linha.querySelector('[data-campo=f]').value = Math.round(b.f);
        linha.querySelector('[data-campo=g]').value = b.g;
      }
      pedirDesenho(); atualizarPainel();
      if (modoPlugin) sincronizarPlugin();
      if (aoMudar) aoMudar(bandasAtivas());
      ev.preventDefault();
    });

    global.addEventListener('mouseup', function () { arrastando = -1; });
    cv.addEventListener('mouseleave', function () { if (hover !== -1) { hover = -1; pedirDesenho(); } });

    cv.addEventListener('wheel', function (ev) {
      var p = perto(ev);
      if (p.i < 0) return;
      var b = unidade().pontos[p.i];
      b.q = Math.max(0.3, Math.min(12, b.q * (ev.deltaY > 0 ? 0.88 : 1.14)));
      desenharFaixas(); desenhar();
      if (modoPlugin) sincronizarPlugin();
      if (aoMudar) aoMudar(bandasAtivas());
      ev.preventDefault();
    }, { passive: false });

    cv.addEventListener('dblclick', function (ev) {
      var p = perto(ev), u = unidade();
      if (p.i < 0 || u.pontos.length <= 1) return;
      u.pontos.splice(p.i, 1);
      atualizar();
      ev.preventDefault();
    });

    // ---- abas, faixas, rodapé ----------------------------------------
    abasEl.addEventListener('click', function (ev) {
      var b = ev.target.closest('.vq-aba');
      if (!b) return;
      aberta = parseInt(b.dataset.u, 10) || 0;
      atualizar();
    });

    faixasEl.addEventListener('input', function (ev) {
      var linha = ev.target.closest('.vq-faixa');
      if (!linha) return;
      var b = unidade().pontos[parseInt(linha.dataset.i, 10)];
      if (!b) return;
      var campo = ev.target.dataset.campo;
      if (campo === 't') b.t = ev.target.value;
      if (campo === 'f') b.f = Math.max(MIN, Math.min(MAX, parseFloat(ev.target.value) || b.f));
      if (campo === 'g') b.g = Math.max(-DB, Math.min(DB, parseFloat(ev.target.value) || 0));
      if (campo === 'q') b.q = Math.max(0.3, Math.min(12, parseFloat(ev.target.value) || 1));
      desenhar();
      if (modoPlugin) sincronizarPlugin();
      if (aoMudar) aoMudar(bandasAtivas());
    });

    faixasEl.addEventListener('click', function (ev) {
      var campo = ev.target.dataset.campo;
      if (!campo) return;
      var linha = ev.target.closest('.vq-faixa');
      var idx = parseInt(linha.dataset.i, 10);
      var u = unidade();
      if (campo === 'on') { u.pontos[idx].on = u.pontos[idx].on === false; atualizar(); }
      if (campo === 'rm') { if (u.pontos.length > 1) { u.pontos.splice(idx, 1); selecionada = -1; atualizar(); } }
    });

    el.addEventListener('click', function (ev) {
      var acao = ev.target.dataset && ev.target.dataset.acao;
      if (!acao) return;
      if (acao === 'del') {
        if (unidades.length <= 1) return;
        unidades.splice(aberta, 1);
        if (aberta >= unidades.length) aberta = unidades.length - 1;
        atualizar();
      }
      if (acao === 'add') {
        if (unidades.length >= MAX_UNIDADES) return;
        unidades.push(novaUnidade(unidades.length + 1));
        aberta = unidades.length - 1;
        atualizar();
      }
      if (acao === 'salvar') {
        var n = (nomeEl.value || '').trim();
        if (!n) { nomeEl.focus(); return; }
        var todas = salvas();
        todas[n] = unidades;
        try { localStorage.setItem(CHAVE, JSON.stringify(todas)); } catch (e) {}
        listarSalvas(); salvasEl.value = n;
      }
      if (acao === 'aplicar') {
        var todas2 = salvas(), nome2 = salvasEl.value;
        if (!todas2[nome2]) return;
        unidades = JSON.parse(JSON.stringify(todas2[nome2]));
        aberta = 0;
        atualizar();
      }
      if (acao === 'apagar') {
        var todas3 = salvas(), nome3 = salvasEl.value;
        if (!todas3[nome3]) return;
        delete todas3[nome3];
        try { localStorage.setItem(CHAVE, JSON.stringify(todas3)); } catch (e) {}
        listarSalvas();
      }
    });

    ativoEl.addEventListener('change', function () { unidade().ativo = ativoEl.checked; atualizar(); });

    function salvas() {
      try { return JSON.parse(localStorage.getItem(CHAVE) || '{}') || {}; }
      catch (e) { return {}; }
    }
    function listarSalvas() {
      var nomes = Object.keys(salvas());
      salvasEl.innerHTML = nomes.length
        ? nomes.map(function (n) { return '<option>' + n.replace(/[<>&"]/g, '') + '</option>'; }).join('')
        : '<option value="">(nenhuma salva)</option>';
    }

    if (global.ResizeObserver) new ResizeObserver(function () { ajustarTamanho(); }).observe(el.querySelector('.vq-tela'));
    else global.addEventListener('resize', ajustarTamanho);

    function atualizarCurvaPlugin() {
      if (!modoPlugin || !api.getResponse) return;
      var N = 180, freqs = [];
      for (var i = 0; i < N; i++) freqs.push(MIN * Math.pow(MAX / MIN, i / (N - 1)));
      Promise.resolve(api.getResponse({ freqs: freqs })).then(function (r) {
        if (!r || !r.db) return;
        curvaMedida = (r.db && r.db.length) ? Float32Array.from(r.db) : null;
        desenhar();
      }).catch(function () {});
    }

    var assinaturaEnviada = '', lacoSync = 0, mexendoKnob = false;

    function assinaturaBandas(bs) {
      return (bs || []).map(function (b) {
        return [b.type, Math.round(b.freq), Math.round(b.gain * 100) / 100, Math.round(b.q * 100) / 100, b.enabled === false ? 0 : 1].join(':');
      }).join('|');
    }

    /* O host pode trocar as bandas por fora (setBands do frame). De tempos em
     * tempos a janela relê e adota o que veio, sem atropelar um arrasto. */
    function vigiarBandas() {
      if (!api || !api.getBands || lacoSync) return;
      lacoSync = setInterval(function () {
        if (arrastando >= 0 || mexendoKnob) return;
        Promise.resolve(api.getBands()).then(function (r) {
          if (!r || !r.bands) return;
          var assin = assinaturaBandas(r.bands);
          if (assin === assinaturaEnviada) return;
          assinaturaEnviada = assin;
          unidades = [{ nome: 'EQ', ativo: true, pontos: doContrato(r.bands) }];
          aberta = 0;
          if (selecionada >= unidades[0].pontos.length) selecionada = -1;
          desenharAbas(); desenharFaixas(); desenhar(); atualizarPainel();
          atualizarCurvaPlugin();
        }).catch(function () {});
      }, 500);
    }

    function sincronizarPlugin() {
      if (!modoPlugin || !api.setBands) return;
      Promise.resolve(api.setBands({ bands: paraContrato(unidade().pontos) })).then(function (r) {
        if (r && r.bands) unidade().pontos = doContrato(r.bands);
        atualizarCurvaPlugin();
      }).catch(function () {});
    }

    if (modoPlugin) {
      el.classList.add('vq-plugin');
      el.querySelector('.vq-topo').hidden = true;         // uma instância por frame
      var linhaGlobal = el.querySelector('.vq-global');
      if (api.setGlobal) {
        linhaGlobal.hidden = false;
        var gin = el.querySelector('.vq-gain'), mix = el.querySelector('.vq-mix'), inv = el.querySelector('.vq-inv');
        function mandarGlobal() {
          globalPlug = { gain: parseFloat(gin.value) || 0, mix: Math.max(0, Math.min(1, (parseFloat(mix.value) || 100) / 100)), invert: !!inv.checked };
          try { api.setGlobal({ global: globalPlug }); } catch (e) {}
          atualizarCurvaPlugin();   // o ganho global muda a curva: re-mede
        }
        gin.addEventListener('input', mandarGlobal);
        mix.addEventListener('input', mandarGlobal);
        inv.addEventListener('change', mandarGlobal);
        if (api.getGlobal) Promise.resolve(api.getGlobal()).then(function (r) {
          var gl = (r && r.global) || {};
          gin.value = gl.gain || 0;
          mix.value = Math.round((gl.mix === undefined ? 1 : gl.mix) * 100);
          inv.checked = !!gl.invert;
        }).catch(function () {});
      }
      if (api.getBands) Promise.resolve(api.getBands()).then(function (r) {
        if (r && r.bands && r.bands.length) {
          unidades = [{ nome: 'EQ', ativo: true, pontos: doContrato(r.bands) }];
          aberta = 0;
        }
        atualizar(); atualizarCurvaPlugin();
      }).catch(function () { atualizarCurvaPlugin(); });
      if (api.onSpectrum) api.onSpectrum(function (bins) { binsEspectro = bins; ultimoBinsEm = Date.now(); iniciarAnim(); });
      vigiarBandas();
      if (api.spectrumStart) { try { api.spectrumStart({ fps: 20 }); } catch (e) {} }
    } else {
      atualizar();
    }
    listarSalvas();
    setTimeout(function () { ajustarTamanho(); preencher(); }, 0);
    setTimeout(preencher, 260);
    if (global.ResizeObserver) new ResizeObserver(function () { ajustarTamanho(); }).observe(el.querySelector('.vq-tela'));
    if (global.addEventListener) global.addEventListener('resize', function () { preencher(); });

    return {
      elemento: el,
      get unidades() { return unidades; },
      bandasAtivas: bandasAtivas,
      get curva() { return curvaMedida; },
      get modo() { return modoPlugin ? 'plugin' : 'editor'; },
      espectro: function (canais, taxa) { espectro = espectroDe(canais, taxa, 1024); desenhar(); },
      /* bins 0..255 do áudio tocando: o analisador passa a andar */
      espectroAoVivo: function (bins) {
        if (!bins || !bins.length) return;
        binsVivo = bins; ultimoBinsEm = Date.now();
        quadrosVivo++;
        el.dataset.vivo = String(quadrosVivo);
        iniciarAnim();
      },
      redesenhar: atualizar,
      selecionar: function (i) { selecionada = i; atualizarPainel(); desenhar(); },
      destruir: function () { if (lacoSync) { clearInterval(lacoSync); lacoSync = 0; } el.remove(); }
    };
  }

  /* Janela grande do EQ: overlay quase em tela cheia, mesmo componente.
   * Serve ao editor (botão na Coleção) e ao plugin do DJ, que monta o mesmo
   * componente dentro do frame do WAM. */
  function abrirJanela(opcoes) {
    var o = opcoes || {};
    var cx = document.createElement('div');
    cx.className = 'vq-janela';
    cx.innerHTML =
      '<div class="vq-janela-cx"><header><b>EQ</b>' +
      '<span class="vq-janela-sub"></span>' +
      '<button type="button" class="vq-mini" data-fechar title="Fechar (Esc)">×</button></header>' +
      '<div class="vq-janela-mount"></div></div>';
    cx.querySelector('.vq-janela-sub').textContent = o.subtitulo || '';
    document.body.appendChild(cx);
    var comp = criar({
      alvo: cx.querySelector('.vq-janela-mount'),
      api: o.api || null,
      unidades: o.unidades || null,
      aoMudar: o.aoMudar || null,
      grande: true
    });
    function fechar() {
      try { comp.destruir(); } catch (e) {}
      cx.remove();
      document.removeEventListener('keydown', aoTeclar);
      if (o.aoFechar) o.aoFechar();
    }
    function aoTeclar(ev) { if (ev.key === 'Escape') fechar(); }
    cx.querySelector('[data-fechar]').addEventListener('click', fechar);
    cx.addEventListener('mousedown', function (ev) { if (ev.target === cx) fechar(); });
    document.addEventListener('keydown', aoTeclar);
    comp.fechar = fechar;
    try { comp.selecionar(0); } catch (e) {}
    return comp;
  }

  global.VULCAO_EQ = { criar: criar, abrirJanela: abrirJanela, cores: CORES };
})(window);
