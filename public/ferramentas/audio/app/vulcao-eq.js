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
      '  <div class="vq-linha"><input type="text" class="vq-nome" placeholder="nome da curva" maxlength="40">' +
      '  <button type="button" class="vq-mini" data-acao="salvar">Salvar</button></div>' +
      '  <div class="vq-linha vq-global" hidden>' +
      '    <label>ganho <input type="number" class="vq-gain" min="-30" max="30" step="0.5" value="0"> dB</label>' +
      '    <label>mix <input type="number" class="vq-mix" min="0" max="100" step="5" value="100"> %</label>' +
      '    <label class="vq-lig"><input type="checkbox" class="vq-inv"> inverter</label>' +
      '  </div>' +
      '  <div class="vq-linha"><select class="vq-salvas"></select>' +
      '  <button type="button" class="vq-mini" data-acao="aplicar">Aplicar</button>' +
      '  <button type="button" class="vq-mini" data-acao="apagar">Apagar</button></div>' +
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
      var w = cv.width, h = cv.height;
      var my = Math.max(22, Math.min(58, h * 0.095));   // folga para o anel do nó não cortar
      return {
        w: w, h: h,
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
      desenhar();
    }

    function desenhar() {
      var g = geom(), w = g.w, h = g.h;
      var u = unidade();
      c.clearRect(0, 0, w, h);

      // fundo
      var fundo = c.createLinearGradient(0, 0, 0, h);
      fundo.addColorStop(0, '#120d0a'); fundo.addColorStop(1, '#0a0807');
      c.fillStyle = fundo; c.fillRect(0, 0, w, h);

      // grade
      c.strokeStyle = 'rgba(63,48,41,.75)'; c.lineWidth = Math.max(1, h / 320);
      [-12, -6, 6, 12].forEach(function (db) { var y = g.y(db); c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); });
      [30, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].forEach(function (f) {
        var x = g.x(f);
        c.strokeStyle = (f === 100 || f === 1000 || f === 10000) ? 'rgba(63,48,41,.9)' : 'rgba(63,48,41,.35)';
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
      });

      // espectro: do áudio local (editor) ou do evento do plugin
      if (modoPlugin && binsEspectro) {
        var nb = binsEspectro.length;
        c.beginPath(); c.moveTo(0, h);
        for (var bx = 0; bx < w; bx++) {
          var idx = Math.min(nb - 1, Math.round((bx / w) * (nb - 1)));
          var v = (binsEspectro[idx] || 0) / 255;
          c.lineTo(bx, h - v * (h - 8));
        }
        c.lineTo(w, h); c.closePath();
        var gp = c.createLinearGradient(0, 0, 0, h);
        gp.addColorStop(0, 'rgba(150,150,160,.34)');
        gp.addColorStop(1, 'rgba(150,150,160,.05)');
        c.fillStyle = gp; c.fill();
      } else if (espectro) {
        var N = espectro.mag.length;
        var maxDb = -200, minDb = -110;
        var vals = new Float32Array(w);
        for (var px = 0; px < w; px++) {
          var f = g.f(px);
          var bin = Math.round(f / (espectro.taxa / espectro.N));
          bin = Math.max(1, Math.min(N - 1, bin));
          var m = Math.max(espectro.mag[bin], 1e-6);
          vals[px] = 20 * Math.log10(m);
          if (vals[px] > maxDb) maxDb = vals[px];
        }
        var topo = Math.max(-20, maxDb);
        c.beginPath();
        c.moveTo(0, h);
        for (var x2 = 0; x2 < w; x2++) {
          var norm = Math.max(0, Math.min(1, (vals[x2] - (topo - 80)) / 80));
          c.lineTo(x2, h - norm * (h - 6));
        }
        c.lineTo(w, h); c.closePath();
        var gr = c.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, 'rgba(132,132,144,.40)');
        gr.addColorStop(1, 'rgba(132,132,144,.05)');
        c.fillStyle = gr; c.fill();
      }

      // no modo plugin a curva vem medida pelo próprio plugin
      if (modoPlugin && curvaMedida && curvaMedida.length) {
        var Nm = curvaMedida.length;
        c.beginPath();
        for (var km = 0; km < Nm; km++) {
          var xm = (km / (Nm - 1)) * w, ym = g.y(curvaMedida[km]);
          if (km === 0) c.moveTo(xm, ym); else c.lineTo(xm, ym);
        }
        c.strokeStyle = u.ativo ? '#ff5b00' : '#6b6058';
        c.lineWidth = Math.max(2, h / 150); c.stroke();
        c.lineTo(w, g.y(0)); c.lineTo(0, g.y(0)); c.closePath();
        c.fillStyle = u.ativo ? 'rgba(255,91,0,.13)' : 'rgba(107,96,88,.10)'; c.fill();
        c.strokeStyle = 'rgba(245,239,232,.30)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(0, g.y(0)); c.lineTo(w, g.y(0)); c.stroke();
        desenharNos(g, u, c, h, w);
        desenharEixos(g, c, h, w);
        return;
      }

      // resposta de cada faixa: linha e ÁREA preenchida na cor da faixa
      var resp = resposta(u.pontos, Math.max(160, Math.round(w / 2)));
      if (!resp) return;
      var i = 0;
      u.pontos.forEach(function (b, idx) {
        if (b.on === false || Math.abs(b.g) < 0.05) return;
        var mag = resp.porBanda[i++];
        if (!mag) return;
        var cor = CORES[idx % CORES.length];
        c.beginPath();
        for (var k = 0; k < mag.length; k++) {
          var dbb = 20 * Math.log10(Math.max(mag[k], 1e-6));
          var xx = (k / (mag.length - 1)) * w, yy = g.y(dbb);
          if (k === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
        }
        c.strokeStyle = cor + '88';
        c.lineWidth = Math.max(1, h / 320);
        c.stroke();
        // área entre a resposta da faixa e a linha de 0 dB
        c.lineTo(w, g.y(0)); c.lineTo(0, g.y(0)); c.closePath();
        c.fillStyle = cor + (idx === selecionada ? '2e' : '1c');
        c.fill();
      });

      // curva total, com área preenchida
      c.beginPath();
      for (var k2 = 0; k2 < resp.total.length; k2++) {
        var dbt = 20 * Math.log10(Math.max(resp.total[k2], 1e-6));
        var px2 = (k2 / (resp.total.length - 1)) * w, py2 = g.y(dbt);
        if (k2 === 0) c.moveTo(px2, py2); else c.lineTo(px2, py2);
      }
      c.strokeStyle = u.ativo ? '#ff5b00' : '#6b6058';
      c.lineWidth = Math.max(2, h / 150);
      c.stroke();
      c.lineTo(w, g.y(0)); c.lineTo(0, g.y(0)); c.closePath();
      c.fillStyle = u.ativo ? 'rgba(255,91,0,.13)' : 'rgba(107,96,88,.10)';
      c.fill();

      // linha de 0 dB
      c.strokeStyle = 'rgba(245,239,232,.30)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(0, g.y(0)); c.lineTo(w, g.y(0)); c.stroke();

      desenharNos(g, u, c, h, w);
      desenharEixos(g, c, h, w);
    }

    function desenharNos(g, u, c, h, w) {
      // nós
      var raio = Math.max(5, Math.min(9, h / 34));
      c.textBaseline = 'middle';
      c.font = Math.round(Math.max(10, h / 26)) + 'px system-ui, sans-serif';
      u.pontos.forEach(function (b, idx) {
        var bx = g.x(b.f), by = g.y(b.g);
        var cor = CORES[idx % CORES.length];
        if (idx === selecionada) {
          c.beginPath(); c.arc(bx, by, raio + 6, 0, Math.PI * 2);
          c.strokeStyle = cor; c.lineWidth = Math.max(2, h / 150); c.stroke();
          c.beginPath(); c.arc(bx, by, raio + 10, 0, Math.PI * 2);
          c.strokeStyle = cor + '55'; c.lineWidth = 1; c.stroke();
        }
        c.beginPath(); c.arc(bx, by, raio, 0, Math.PI * 2);
        c.fillStyle = b.on === false ? '#3a302a' : cor;
        c.fill();
        c.strokeStyle = '#0b0a09'; c.lineWidth = Math.max(2, h / 140); c.stroke();
        if (b.on === false || Math.abs(b.g) < 0.5) return;
        var txt = hzTxt(b.f) + '  ' + dbTxt(b.g) + (b.t === 'peaking' ? '  Q' + (Math.round(b.q * 10) / 10).toString().replace('.', ',') : '');
        var lw = c.measureText(txt).width;
        var lx = Math.min(Math.max(bx - lw / 2, 4), w - lw - 4);
        var ly = by < h / 2 ? by - raio - 9 : by + raio + 9;
        if (idx % 2) ly += by < h / 2 ? -16 : 16;   // alterna para não sobrepor
        c.fillStyle = 'rgba(11,10,9,.72)';
        c.fillRect(lx - 4, ly - 9, lw + 8, 18);
        c.fillStyle = cor;
        c.fillText(txt, lx, ly);
      });
    }

    function desenharEixos(g, c, h, w) {
      c.fillStyle = '#8d8175';
      c.textBaseline = 'alphabetic';
      var ultimoX = -99;
      [50, 100, 200, 500, 1000, 2000, 5000, 10000].forEach(function (f) {
        var t = f >= 1000 ? (f / 1000) + 'k' : String(f);
        var larg = c.measureText(t).width;
        var lx2 = Math.min(Math.max(g.x(f) - larg / 2, 2), w - larg - 2);
        if (lx2 - ultimoX < larg + 6) return;      // não deixa colar no anterior
        ultimoX = lx2;
        c.fillText(t, lx2, h - 3);
      });
      ['+18', '+9', '0', '-9', '-18'].forEach(function (t, idx) {
        var dbs = [18, 9, 0, -9, -18][idx];
        c.fillStyle = '#6b6058';
        c.fillText(t, 3, Math.min(h - 14, g.y(dbs) + 4));
      });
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
      var left = Math.max(4, Math.min(r.width - pr.width - 4, nx - pr.width / 2));
      var top;
      if (grande) {
        top = Math.max(4, r.height - pr.height - 16);     // ancorado baixo, não cobre a curva
      } else {
        top = ny - pr.height - 26;
        if (top < 4) top = Math.min(r.height - pr.height - 4, ny + 18);
      }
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
      cvk.addEventListener('mousedown', function (ev) { arrastandoKnob = true; ultimoY = ev.clientY; ev.preventDefault(); });
      window.addEventListener('mousemove', function (ev) {
        if (!arrastandoKnob) return;
        var d = (ultimoY - ev.clientY) / 3;
        ultimoY = ev.clientY;
        if (d) mexerKnob(campo, d);
      });
      window.addEventListener('mouseup', function () { arrastandoKnob = false; });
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
        cv.style.cursor = perto(ev).i >= 0 ? 'grab' : 'crosshair';
        return;
      }
      var r = cv.getBoundingClientRect();
      var x = (ev.clientX - r.left) * (cv.width / r.width);
      var y = (ev.clientY - r.top) * (cv.height / r.height);
      var g = geom(), b = unidade().pontos[arrastando];
      if (!b) return;
      b.f = Math.max(MIN, Math.min(MAX, g.f(x)));
      b.g = Math.max(-DB, Math.min(DB, Math.round(g.db(y) * 10) / 10));
      desenharFaixas(); desenhar(); atualizarPainel();
      if (modoPlugin) sincronizarPlugin();
      if (aoMudar) aoMudar(bandasAtivas());
      ev.preventDefault();
    });

    global.addEventListener('mouseup', function () { arrastando = -1; });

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
      if (api.onSpectrum) api.onSpectrum(function (bins) { binsEspectro = bins; desenhar(); });
      if (api.spectrumStart) { try { api.spectrumStart({ fps: 20 }); } catch (e) {} }
    } else {
      atualizar();
    }
    listarSalvas();
    setTimeout(ajustarTamanho, 0);

    return {
      elemento: el,
      get unidades() { return unidades; },
      bandasAtivas: bandasAtivas,
      get curva() { return curvaMedida; },
      get modo() { return modoPlugin ? 'plugin' : 'editor'; },
      espectro: function (canais, taxa) { espectro = espectroDe(canais, taxa, 1024); desenhar(); },
      redesenhar: atualizar,
      selecionar: function (i) { selecionada = i; atualizarPainel(); desenhar(); },
      destruir: function () { el.remove(); }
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
