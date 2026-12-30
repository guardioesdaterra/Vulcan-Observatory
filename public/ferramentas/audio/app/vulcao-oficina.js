/* VULCÃO ÁUDIO — Oficina: efeitos aplicados ao arquivo aberto.
 *
 * Roda na casca, sem depender do wasm: pega o áudio que o usuário abriu,
 * processa fora da tela (OfflineAudioContext) com nós nativos do navegador,
 * deixa ouvir A/B, baixar em WAV e devolver para o editor.
 * Nenhum código de terceiro é executado aqui: os efeitos são nós nativos.
 */
(function () {
  'use strict';

  var buffer = null, nome = 'audio';
  var resultado = null, urlResultado = null;
  var ctxOuvir = null, fonte = null;

  var EFEITOS = [
    { id: 'ganho', nome: 'Ganho', params: [{ k: 'db', rot: 'dB', min: -24, max: 24, step: 0.5, val: 0 }] },
    { id: 'eq', nome: 'EQ 3 bandas', eq: true, params: [
      { k: 'low', rot: 'Grave dB', min: -18, max: 18, step: 1, val: 0 },
      { k: 'mid', rot: 'Médio dB', min: -18, max: 18, step: 1, val: 0 },
      { k: 'high', rot: 'Agudo dB', min: -18, max: 18, step: 1, val: 0 }] },
    { id: 'hp', nome: 'Corta-graves', params: [{ k: 'hz', rot: 'Hz', min: 20, max: 800, step: 10, val: 80 }] },
    { id: 'lp', nome: 'Corta-agudos', params: [{ k: 'hz', rot: 'Hz', min: 1000, max: 20000, step: 100, val: 16000 }] },
    { id: 'comp', nome: 'Compressor', params: [
      { k: 'thr', rot: 'Limiar dB', min: -60, max: 0, step: 1, val: -24 },
      { k: 'ratio', rot: 'Taxa', min: 1, max: 20, step: 0.5, val: 4 }] },
    { id: 'lim', nome: 'Limitador', params: [{ k: 'ceil', rot: 'Teto dB', min: -12, max: 0, step: 0.5, val: -1 }] },
    { id: 'rev', nome: 'Reverb', params: [{ k: 'wet', rot: 'Mistura %', min: 0, max: 100, step: 5, val: 20 }] },
    { id: 'dly', nome: 'Delay', params: [
      { k: 'ms', rot: 'ms', min: 50, max: 800, step: 10, val: 250 },
      { k: 'fb', rot: 'Retorno %', min: 0, max: 80, step: 5, val: 30 },
      { k: 'wet', rot: 'Mistura %', min: 0, max: 100, step: 5, val: 25 }] },
    { id: 'mono', nome: 'Mono', params: [] },
    { id: 'inv', nome: 'Inverter polaridade', params: [] }
  ];

  function marcado(id) {
    var el = document.querySelector('#vo-oficina input[data-fx="' + id + '"]');
    return !!(el && el.checked);
  }

  function valor(id, k) {
    var el = document.querySelector('#vo-oficina input[data-p="' + id + '.' + k + '"]');
    return el ? parseFloat(el.value) : 0;
  }

  // ---- cadeia de efeitos (nós nativos) ----------------------------------
  function montarCadeia(ctx, entrada, saida) {
    var atual = entrada;
    function ligar(no) { atual.connect(no); atual = no; }

    if (marcado('eq')) {
      var bandas = [
        { t: 'lowshelf', f: 140, q: 0.7, g: valor('eq', 'low') },
        { t: 'peaking', f: 1000, q: 1.0, g: valor('eq', 'mid') },
        { t: 'highshelf', f: 8000, q: 0.7, g: valor('eq', 'high') }
      ];
      bandas.forEach(function (b) {
        var n = ctx.createBiquadFilter();
        n.type = b.t; n.frequency.value = b.f; n.Q.value = b.q; n.gain.value = b.g;
        ligar(n);
      });
    }
    if (marcado('hp')) {
      var hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = valor('hp', 'hz'); hp.Q.value = 0.707;
      ligar(hp);
    }
    if (marcado('lp')) {
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = valor('lp', 'hz'); lp.Q.value = 0.707;
      ligar(lp);
    }
    if (marcado('comp')) {
      var cp = ctx.createDynamicsCompressor();
      cp.threshold.value = valor('comp', 'thr');
      cp.ratio.value = valor('comp', 'ratio');
      cp.knee.value = 6; cp.attack.value = 0.005; cp.release.value = 0.15;
      ligar(cp);
    }
    if (marcado('dly')) {
      var d = ctx.createDelay(2);
      d.delayTime.value = valor('dly', 'ms') / 1000;
      var fb = ctx.createGain(); fb.gain.value = valor('dly', 'fb') / 100;
      var wet = ctx.createGain(); wet.gain.value = valor('dly', 'wet') / 100;
      var seco = ctx.createGain(); seco.gain.value = 1;
      var soma = ctx.createGain();
      atual.connect(seco); seco.connect(soma);
      atual.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(soma);
      atual = soma;
    }
    if (marcado('rev')) {
      var conv = ctx.createConvolver();
      conv.buffer = impulso(ctx, 1.8);
      var rw = ctx.createGain(); rw.gain.value = valor('rev', 'wet') / 100;
      var rs = ctx.createGain(); rs.gain.value = 1;
      var rsoma = ctx.createGain();
      atual.connect(rs); rs.connect(rsoma);
      atual.connect(conv); conv.connect(rw); rw.connect(rsoma);
      atual = rsoma;
    }
    if (marcado('lim')) {
      var lim = ctx.createDynamicsCompressor();
      lim.threshold.value = valor('lim', 'ceil');
      lim.ratio.value = 20; lim.knee.value = 0; lim.attack.value = 0.001; lim.release.value = 0.05;
      ligar(lim);
    }
    if (marcado('ganho')) {
      var g = ctx.createGain();
      g.gain.value = Math.pow(10, valor('ganho', 'db') / 20);
      ligar(g);
    }
    atual.connect(saida);
  }

  function impulso(ctx, seg) {
    var n = Math.floor(ctx.sampleRate * seg);
    var b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = b.getChannelData(c);
      for (var i = 0; i < n; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
      }
    }
    return b;
  }

  function processar(cb) {
    if (!buffer) { cb(null); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    var off = new OfflineAudioContext(Math.max(1, buffer.numberOfChannels), buffer.length, buffer.sampleRate);
    var src = off.createBufferSource();
    src.buffer = buffer;
    montarCadeia(off, src, off.destination);
    src.start(0);
    off.startRendering().then(function (saida) {
      var canais = [];
      for (var c = 0; c < saida.numberOfChannels; c++) canais.push(saida.getChannelData(c));
      if (marcado('mono')) {
        var mono = new Float32Array(saida.length);
        for (var i = 0; i < saida.length; i++) {
          var s = 0;
          for (var c2 = 0; c2 < canais.length; c2++) s += canais[c2][i];
          mono[i] = s / canais.length;
        }
        canais = [mono];
      }
      if (marcado('inv')) {
        for (var c3 = 0; c3 < canais.length; c3++) {
          var ch = canais[c3];
          for (var j = 0; j < ch.length; j++) ch[j] = -ch[j];
        }
      }
      cb({ canais: canais, taxa: saida.sampleRate });
    }).catch(function () { cb(null); });
  }

  // ---- WAV 16 bits ------------------------------------------------------
  function wav(canais, taxa) {
    var n = canais[0].length, nc = canais.length;
    var bytes = 44 + n * nc * 2;
    var b = new ArrayBuffer(bytes), v = new DataView(b);
    function str(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); v.setUint32(4, bytes - 8, true); str(8, 'WAVE');
    str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, nc, true); v.setUint32(24, taxa, true);
    v.setUint32(28, taxa * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, n * nc * 2, true);
    var o = 44;
    for (var i = 0; i < n; i++) {
      for (var c = 0; c < nc; c++) {
        var s = Math.max(-1, Math.min(1, canais[c][i]));
        v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        o += 2;
      }
    }
    return new Blob([b], { type: 'audio/wav' });
  }

  // ---- interface --------------------------------------------------------
  function montar() {
    if (document.getElementById('vo-oficina')) return;
    var el = document.createElement('section');
    el.id = 'vo-oficina';
    el.hidden = true;
    var linhas = EFEITOS.map(function (f) {
      var ps = f.params.map(function (p) {
        return '<label class="p"><span>' + p.rot + '</span>' +
          '<input type="range" data-p="' + f.id + '.' + p.k + '" min="' + p.min + '" max="' + p.max +
          '" step="' + p.step + '" value="' + p.val + '"><b>' + p.val + '</b></label>';
      }).join('');
      var extra = f.eq ? '<canvas class="curva" data-curva="' + f.id + '" width="252" height="72"></canvas>' : '';
      return '<div class="fx"><label class="cab"><input type="checkbox" data-fx="' + f.id + '"><b>' + f.nome + '</b></label>' +
        '<div class="params">' + ps + extra + '</div></div>';
    }).join('');
    el.innerHTML =
      '<header><b>Oficina de efeitos</b><button type="button" id="vo-of-fechar" aria-label="Fechar">×</button></header>' +
      '<div class="corpo">' +
      '<p class="arq" id="vo-of-arq">Abra um arquivo no editor para usar a oficina.</p>' +
      linhas +
      '<div class="acoes">' +
      '<button type="button" id="vo-of-ouvir">Ouvir resultado</button>' +
      '<button type="button" id="vo-of-baixar" disabled>Baixar WAV</button>' +
      '<button type="button" id="vo-of-editor" disabled>Abrir no editor</button>' +
      '</div>' +
      '<p class="nota">Os efeitos são nós nativos do navegador. Nada é enviado para fora do aparelho.</p>' +
      '</div>';
    document.body.appendChild(el);
    if (buffer) mostrarArquivo();

    el.querySelectorAll('.fx .cab input[type=checkbox]').forEach(function (c) {
      c.addEventListener('change', function () {
        c.closest('.fx').classList.toggle('aberto', c.checked);
      });
    });
    el.querySelectorAll('input[type=range]').forEach(function (r) {
      r.addEventListener('input', function () {
        r.parentNode.querySelector('b').textContent = r.value;
        var cv = el.querySelector('canvas[data-curva]');
        if (cv && r.dataset.p && r.dataset.p.indexOf('eq.') === 0) desenharCurva(cv);
      });
    });
    var cv0 = el.querySelector('canvas[data-curva]');
    if (cv0) desenharCurva(cv0);
    document.getElementById('vo-of-fechar').addEventListener('click', function () { el.hidden = true; });
    document.getElementById('vo-of-ouvir').addEventListener('click', ouvir);
    document.getElementById('vo-of-baixar').addEventListener('click', baixar);
    document.getElementById('vo-of-editor').addEventListener('click', abrirNoEditor);
  }

  // resposta em frequência da EQ, medida pelo próprio navegador
  function desenharCurva(cv) {
    var c = cv.getContext('2d');
    var w = cv.width, h = cv.height;
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#0b0a09'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#3f3029'; c.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach(function (f) { c.beginPath(); c.moveTo(0, h * f); c.lineTo(w, h * f); c.stroke(); });
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC();
    var bandas = [
      { t: 'lowshelf', f: 140, q: 0.7, g: valor('eq', 'low') },
      { t: 'peaking', f: 1000, q: 1.0, g: valor('eq', 'mid') },
      { t: 'highshelf', f: 8000, q: 0.7, g: valor('eq', 'high') }
    ];
    var nos = bandas.map(function (b) {
      var n = ctx.createBiquadFilter();
      n.type = b.t; n.frequency.value = b.f; n.Q.value = b.q; n.gain.value = b.g;
      return n;
    });
    var N = 128;
    var freqs = new Float32Array(N);
    for (var i2 = 0; i2 < N; i2++) freqs[i2] = 20 * Math.pow(1000, i2 / (N - 1));
    var total = new Float32Array(N).fill(1);
    nos.forEach(function (n) {
      var mag = new Float32Array(N), ph = new Float32Array(N);
      n.getFrequencyResponse(freqs, mag, ph);
      for (var k = 0; k < N; k++) total[k] *= mag[k];
    });
    if (ctx.close) ctx.close();
    c.beginPath();
    for (var x = 0; x <= N - 1; x++) {
      var db = 20 * Math.log10(Math.max(total[x], 1e-6));
      var y = h / 2 - (db / 18) * (h / 2 - 4);
      var px = (x / (N - 1)) * w;
      if (x === 0) c.moveTo(px, y); else c.lineTo(px, y);
    }
    c.strokeStyle = '#ff5b00'; c.lineWidth = 1.6; c.stroke();
    // linha de 0 dB
    c.strokeStyle = 'rgba(245,239,232,.25)';
    c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
  }

  function ouvir() {
    processar(function (r) {
      if (!r) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!ctxOuvir) ctxOuvir = new AC();
      if (fonte) { try { fonte.stop(); } catch (e) {} }
      var buf = ctxOuvir.createBuffer(r.canais.length, r.canais[0].length, r.taxa);
      for (var c = 0; c < r.canais.length; c++) buf.copyToChannel(r.canais[c], c);
      fonte = ctxOuvir.createBufferSource();
      fonte.buffer = buf;
      fonte.connect(ctxOuvir.destination);
      fonte.start(0);
      prepararSaida(r);
    });
  }

  function prepararSaida(r) {
    resultado = r;
    var blob = wav(r.canais, r.taxa);
    if (urlResultado) URL.revokeObjectURL(urlResultado);
    urlResultado = URL.createObjectURL(blob);
    mostrarArquivo(' · resultado ' + Math.round(blob.size / 1024) + ' KB');
    document.getElementById('vo-of-baixar').disabled = false;
    document.getElementById('vo-of-editor').disabled = false;
  }

  function baixar() {
    if (!urlResultado) return;
    var a = document.createElement('a');
    a.href = urlResultado;
    a.download = (nome || 'audio').replace(/\.[^.]+$/, '') + '-vulcao.wav';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function abrirNoEditor() {
    if (!resultado) return;
    var blob = wav(resultado.canais, resultado.taxa);
    var id = 'oficina-' + Date.now();
    var db = indexedDB.open('dj-vulcao-editor', 1);
    db.onupgradeneeded = function () {
      var d = db.result;
      if (!d.objectStoreNames.contains('handoff')) d.createObjectStore('handoff', { keyPath: 'id' });
    };
    db.onsuccess = function () {
      var d = db.result;
      var tx = d.transaction('handoff', 'readwrite');
      tx.objectStore('handoff').put({
        id: id,
        name: (nome || 'audio').replace(/\.[^.]+$/, '') + '-vulcao.wav',
        mime: 'audio/wav', bytes: blob, size: blob.size,
        createdAt: Date.now(), source: 'oficina', meta: {}
      });
      tx.oncomplete = function () {
        d.close();
        location.href = 'index.html?dj-handoff=' + encodeURIComponent(id);
      };
    };
  }

  function abrir() {
    montar();
    var el = document.getElementById('vo-oficina');
    el.hidden = !el.hidden;
  }

  function mostrarArquivo(extra) {
    var p = document.getElementById('vo-of-arq');
    if (!p || !buffer) return;
    p.textContent = nome + ' · ' + buffer.duration.toFixed(1) + ' s · ' + buffer.sampleRate + ' Hz' + (extra || '');
  }

  window.VULCAO_OFICINA = { abrir: abrir, definirBuffer: function (b, n) {
    buffer = b; nome = n || 'audio'; mostrarArquivo();
  } };
})();
