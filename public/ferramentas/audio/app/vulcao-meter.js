/* VULCÃO ÁUDIO — medidor de volume (ITU-R BS.1770-4 / EBU R128).
 *
 * Captura o contexto de áudio do app (embrulhando o construtor antes dele
 * existir), mede LUFS momentâneo (400 ms), curto (3 s) e integrado, mais true
 * peak, e mostra numa faixa da casca. Nada é gravado nem sai do aparelho.
 */
(function () {
  'use strict';

  var ALVOS = {
    Spotify: -14, YouTube: -14, Apple: -16, Podcast: -16, 'EBU R128': -23
  };

  // ---- DSP puro (testável fora do navegador) ----------------------------
  // Coeficientes de K-weighting (BS.1770-4, 48 kHz). Para outras taxas,
  // recalculamos a partir das especificações analógicas.
  function kCoefs(fs) {
    // estágio 1: high-shelf (+4 dB acima de ~1,5 kHz)
    var f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196;
    var K = Math.tan(Math.PI * f0 / fs);
    var Vh = Math.pow(10, G / 20), Vb = Math.pow(Vh, 0.4996667741545416);
    var a0 = 1 + K / Q + K * K;
    var b0 = (Vh + Vb * K / Q + K * K) / a0;
    var b1 = 2 * (K * K - Vh) / a0;
    var b2 = (Vh - Vb * K / Q + K * K) / a0;
    var a1 = 2 * (K * K - 1) / a0;
    var a2 = (1 - K / Q + K * K) / a0;
    var s1 = { b0: b0, b1: b1, b2: b2, a1: a1, a2: a2 };
    // estágio 2: high-pass (RLB, ~38 Hz)
    var f02 = 38.13547087602444, Q2 = 0.5003270373238773;
    var K2 = Math.tan(Math.PI * f02 / fs);
    var a02 = 1 + K2 / Q2 + K2 * K2;
    var c0 = 1 / a02, c1 = -2 / a02, c2 = 1 / a02;
    var ca1 = 2 * (K2 * K2 - 1) / a02;
    var ca2 = (1 - K2 / Q2 + K2 * K2) / a02;
    var s2 = { b0: c0, b1: c1, b2: c2, a1: ca1, a2: ca2 };
    return [s1, s2];
  }

  function biquad(x, c) {
    var y = new Float32Array(x.length);
    var x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (var i = 0; i < x.length; i++) {
      var v = c.b0 * x[i] + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
      x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
    }
    return y;
  }

  function kWeight(x, fs) {
    var c = kCoefs(fs);
    return biquad(biquad(x, c[0]), c[1]);
  }

  // energia média de blocos de 400 ms com 75% de sobreposição (passo 100 ms)
  function blocos(x, fs) {
    var passo = Math.round(fs * 0.1), janela = Math.round(fs * 0.4);
    var out = [];
    if (x.length < janela) return out;
    for (var i = 0; i + janela <= x.length; i += passo) {
      var s = 0;
      for (var j = 0; j < janela; j++) { var v = x[i + j]; s += v * v; }
      out.push(s / janela);
    }
    return out;
  }

  function lufsDeEnergia(e) { return -0.691 + 10 * Math.log10(e); }

  // integrado com gating absoluto (-70 LUFS) e relativo (-10 LU)
  function integrado(energias) {
    if (!energias.length) return -Infinity;
    var abs = energias.filter(function (e) { return lufsDeEnergia(e) > -70; });
    if (!abs.length) return -Infinity;
    var m = abs.reduce(function (a, b) { return a + b; }, 0) / abs.length;
    var lim = lufsDeEnergia(m) - 10;
    var rel = abs.filter(function (e) { return lufsDeEnergia(e) > lim; });
    if (!rel.length) return -Infinity;
    var m2 = rel.reduce(function (a, b) { return a + b; }, 0) / rel.length;
    return lufsDeEnergia(m2);
  }

  function truePeak(canais) {
    var p = 0;
    for (var c = 0; c < canais.length; c++) {
      var x = canais[c];
      for (var i = 0; i < x.length; i++) {
        var a = Math.abs(x[i]);
        if (a > p) p = a;
      }
    }
    return p;
  }

  var DSP = { kCoefs: kCoefs, kWeight: kWeight, blocos: blocos, integrado: integrado, lufsDeEnergia: lufsDeEnergia, truePeak: truePeak };

  // ---- análise do arquivo aberto (relatório) ----------------------------
  function analisarCanais(canais, fs) {
    if (!canais || !canais.length) return null;
    var pico = 0, clipes = 0, somaDC = 0, n = 0;
    for (var c = 0; c < canais.length; c++) {
      var x = canais[c];
      for (var i = 0; i < x.length; i++) {
        var a = Math.abs(x[i]);
        if (a > pico) pico = a;
        if (a >= 0.999) clipes++;
        somaDC += x[i]; n++;
      }
    }
    var k = kWeight(canais[0], fs);
    var e = blocos(k, fs);
    var lufs = integrado(e);
    // LRA: 10º e 95º percentil das janelas de 3 s
    var curtas = [];
    for (var j = 0; j + 30 <= e.length; j += 10) {
      var m = 0;
      for (var q = 0; q < 30; q++) m += e[j + q];
      curtas.push(lufsDeEnergia(m / 30));
    }
    curtas = curtas.filter(function (v) { return isFinite(v) && v > -70; }).sort(function (a, b) { return a - b; });
    var lra = 0;
    if (curtas.length > 3) {
      lra = curtas[Math.floor(curtas.length * 0.95)] - curtas[Math.floor(curtas.length * 0.10)];
    }
    // silêncio: % de amostras abaixo de -60 dBFS
    var sil = 0, tot = 0;
    for (var c2 = 0; c2 < canais.length; c2++) {
      var y = canais[c2];
      for (var i2 = 0; i2 < y.length; i2++) { if (Math.abs(y[i2]) < 0.001) sil++; tot++; }
    }
    return {
      picoDb: pico > 0 ? 20 * Math.log10(pico) : -Infinity,
      lufs: lufs,
      lra: lra,
      clipes: clipes,
      dc: n ? somaDC / n : 0,
      silencio: tot ? 100 * sil / tot : 0,
      duracao: canais[0].length / fs
    };
  }

  function cartao(r) {
    var velho = document.getElementById('vo-relatorio');
    if (velho) velho.remove();
    if (!r) return;
    var el = document.createElement('div');
    el.id = 'vo-relatorio';
    var dentro = isFinite(r.lufs) && Math.abs(r.lufs - alvo) <= 1;
    el.innerHTML =
      '<header><b>Relatório do arquivo</b><button type="button" aria-label="Fechar">×</button></header>' +
      '<dl>' +
      '<dt>Duração</dt><dd>' + r.duracao.toFixed(1) + ' s</dd>' +
      '<dt>Pico</dt><dd>' + (isFinite(r.picoDb) ? r.picoDb.toFixed(1) : '-inf') + ' dBFS</dd>' +
      '<dt>Loudness</dt><dd class="' + (dentro ? 'ok' : 'fora') + '">' + (isFinite(r.lufs) ? r.lufs.toFixed(1) : '-inf') + ' LUFS</dd>' +
      '<dt>Faixa (LRA)</dt><dd>' + r.lra.toFixed(1) + ' LU</dd>' +
      '<dt>Clipes</dt><dd>' + r.clipes + '</dd>' +
      '<dt>DC</dt><dd>' + r.dc.toFixed(4) + '</dd>' +
      '<dt>Silêncio</dt><dd>' + r.silencio.toFixed(0) + '%</dd>' +
      (isFinite(r.lufs) ? '<dt>Para o alvo</dt><dd class="dica">' +
        (Math.abs(alvo - r.lufs) < 0.5 ? 'já está no alvo' :
         (alvo - r.lufs > 0 ? '+' : '') + (alvo - r.lufs).toFixed(1) + ' dB (Amplify)') + '</dd>' : '') +
      '</dl>';
    el.querySelector('button').addEventListener('click', function () { el.remove(); });
    document.body.appendChild(el);
  }


  /* Quando um arquivo é aberto, mede e mostra o cartão, e entrega o áudio para
   * a Oficina.
   *
   * O gancho NÃO é no evento "change" do <input type="file">: o Wavacity cria o
   * input fora do DOM (nunca é anexado à página), então o evento não chega ao
   * document e a Oficina ficava sem áudio. Todo áudio que o app abre — botão
   * "Abrir arquivo", Ctrl+O, arrastar e o handoff do DJ — passa por
   * file.arrayBuffer(); é aí que a gente pega.
   */
  var ultimoArquivo = { chave: '', t: 0 };

  function capturarArquivo(blob, bytes) {
    if (!blob || !bytes) return;
    var nome = String(blob.name || 'audio');
    var tipo = String(blob.type || '');
    if (!/^audio\//i.test(tipo) &&
        !/\.(wav|mp3|ogg|oga|flac|m4a|aac|aif|aiff|opus|webm|mp4|wma)$/i.test(nome)) return;
    var chave = nome + '|' + bytes.byteLength;
    var agora = Date.now();
    if (chave === ultimoArquivo.chave && agora - ultimoArquivo.t < 5000) return;
    ultimoArquivo = { chave: chave, t: agora };
    var AC2 = window.AudioContext || window.webkitAudioContext;
    if (!AC2) return;
    var copia = bytes.slice(0);                       // decodeAudioData consome o buffer
    var off = new OfflineAudioContext(1, 1, 44100);
    off.decodeAudioData(copia).then(function (ab) {
      var canais = [];
      for (var c = 0; c < ab.numberOfChannels; c++) canais.push(ab.getChannelData(c));
      cartao(analisarCanais(canais, ab.sampleRate));
      if (window.VULCAO_OFICINA) window.VULCAO_OFICINA.definirBuffer(ab, nome);
    }).catch(function () {});
  }

  if (typeof Blob !== 'undefined' && Blob.prototype.arrayBuffer) {
    var arrayBufferOriginal = Blob.prototype.arrayBuffer;
    Blob.prototype.arrayBuffer = function () {
      var alvo = this;
      return arrayBufferOriginal.apply(this, arguments).then(function (buf) {
        try { capturarArquivo(alvo, buf); } catch (e) {}
        return buf;
      });
    };
  }

  DSP.analisar = analisarCanais;
  if (typeof module !== 'undefined' && module.exports) { module.exports = DSP; return; }
  if (typeof window === 'undefined') return;
  window.VULCAO_DSP = DSP;
  window.VULCAO_ANALISAR = analisarCanais;
  window.VULCAO_CARTAO = cartao;

  // ---- captura do contexto do app ---------------------------------------
  var ctxCapturado = null, analyser = null, buf = null, acumulado = [];

  function instalar(ctx) {
    if (ctxCapturado === ctx) return;
    ctxCapturado = ctx;
    try {
      analyser = ctx.createAnalyser();
      analyser.fftSize = 8192;
      analyser.smoothingTimeConstant = 0;
      var mudo = ctx.createGain();
      mudo.gain.value = 0;
      analyser.connect(mudo);
      mudo.connect(ctx.destination);
      buf = new Float32Array(analyser.fftSize);
    } catch (e) { analyser = null; }
  }

  var AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    var Envolvido = function () {
      var c = new (Function.prototype.bind.apply(AC, [null].concat([].slice.call(arguments))))();
      try { instalar(c); } catch (e) {}
      return c;
    };
    Envolvido.prototype = AC.prototype;
    window.AudioContext = Envolvido;
    if (window.webkitAudioContext) window.webkitAudioContext = Envolvido;
  }

  var connectOriginal = window.AudioNode && AudioNode.prototype.connect;
  if (connectOriginal) {
    AudioNode.prototype.connect = function (dest) {
      var r = connectOriginal.apply(this, arguments);
      try {
        if (analyser && dest === this.context.destination) connectOriginal.call(this, analyser);
      } catch (e) {}
      return r;
    };
  }

  // ---- medição ao vivo --------------------------------------------------
  var alvo = -14;
  function medir() {
    if (!analyser || !ctxCapturado) return null;
    analyser.getFloatTimeDomainData(buf);
    var soma = 0;
    for (var i = 0; i < buf.length; i++) soma += buf[i] * buf[i];
    var rms = Math.sqrt(soma / buf.length);
    var pico = 0;
    for (var k = 0; k < buf.length; k++) { var a = Math.abs(buf[k]); if (a > pico) pico = a; }
    var e = (rms * rms) * 1.0; // canal único no tap
    var m = e > 0 ? -0.691 + 10 * Math.log10(e) : -Infinity;
    acumulado.push(e);
    if (acumulado.length > 300) acumulado.shift();
    var curtas = [];
    for (var j = 0; j + 30 <= acumulado.length; j += 10) {
      var soma3 = 0;
      for (var q = 0; q < 30; q++) soma3 += acumulado[j + q];
      curtas.push(lufsDeEnergia(soma3 / 30));
    }
    curtas = curtas.filter(function (v) { return isFinite(v) && v > -70; }).sort(function (a, b) { return a - b; });
    var lra = curtas.length > 3
      ? curtas[Math.floor(curtas.length * 0.95)] - curtas[Math.floor(curtas.length * 0.10)]
      : 0;
    return {
      momento: m,
      curto: integrado(acumulado.slice(-30)),
      integrado: integrado(acumulado),
      lra: lra,
      pico: pico
    };
  }

  // ---- faixa na casca ---------------------------------------------------
  function fmt(v) { return isFinite(v) ? v.toFixed(1) : '-inf'; }

  function montar() {
    if (document.getElementById('vo-medidor')) return;
    var el = document.createElement('div');
    el.id = 'vo-medidor';
    el.innerHTML =
      '<span class="rot">LUFS</span>' +
      '<span class="val"><b id="vo-m">-inf</b><i>M</i></span>' +
      '<span class="val"><b id="vo-s">-inf</b><i>S</i></span>' +
      '<span class="val"><b id="vo-i">-inf</b><i>I</i></span>' +
      '<span class="val"><b id="vo-p">-inf</b><i>pico</i></span>' +
      '<span id="vo-selo" class="selo">sem sinal</span>' +
      '<select id="vo-alvo" title="Alvo de loudness">' +
      Object.keys(ALVOS).map(function (k) {
        return '<option value="' + ALVOS[k] + '"' + (ALVOS[k] === alvo ? ' selected' : '') + '>' + k + ' ' + ALVOS[k] + '</option>';
      }).join('') + '</select>';
    document.getElementById('app-bar').appendChild(el);
    el.querySelector('#vo-alvo').addEventListener('change', function () {
      alvo = parseFloat(this.value);
    });
  }

  function pintar() {
    montar();
    var d = medir();
    var m = document.getElementById('vo-m');
    if (!m) return;
    if (!d) { m.textContent = '-inf'; return; }
    m.textContent = fmt(d.momento);
    document.getElementById('vo-s').textContent = fmt(d.curto);
    document.getElementById('vo-i').textContent = fmt(d.integrado);
    document.getElementById('vo-p').textContent = isFinite(d.pico) && d.pico > 0 ? (20 * Math.log10(d.pico)).toFixed(1) : '-inf';
    var selo = document.getElementById('vo-selo');
    if (!isFinite(d.integrado)) { selo.textContent = 'sem sinal'; selo.className = 'selo'; }
    else if (d.integrado > alvo + 1) { selo.textContent = 'alto ' + (d.integrado - alvo).toFixed(1) + ' dB'; selo.className = 'selo alto'; }
    else if (d.integrado < alvo - 1) { selo.textContent = 'baixo ' + (alvo - d.integrado).toFixed(1) + ' dB'; selo.className = 'selo baixo'; }
    else { selo.textContent = 'dentro'; selo.className = 'selo ok'; }
    if (isFinite(d.integrado) && d.lra > 0) selo.title = 'LRA ' + d.lra.toFixed(1) + ' LU';
  }


  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { montar(); setInterval(pintar, 250); });
  } else { montar(); setInterval(pintar, 250); }
})();
