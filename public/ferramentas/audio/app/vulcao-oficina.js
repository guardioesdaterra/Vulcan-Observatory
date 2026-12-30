/* VULCÃO ÁUDIO — Coleção de efeitos aplicada ao arquivo aberto.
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

  var plugin = { ativo: false, nome: '', params: [], valores: {}, codigo: '' };
  var wam = null;          // cliente VULCAO_WAM: o plugin roda em outra origem
  var wamPlugin = null;    // plugin WAM carregado agora

  function estadoWam(txt) {
    var el = document.getElementById('vo-wam-estado');
    if (el) el.textContent = txt;
  }

  function cliente() {
    if (wam) return wam;
    if (!window.VULCAO_WAM) return null;
    wam = window.VULCAO_WAM.criar({
      alvo: document.getElementById('vo-wam-palco'),
      aoErro: function (e) { estadoWam('erro: ' + (e && e.message || e)); }
    });
    return wam;
  }

  // plugin "texto" (.js do exemplo): roda no mesmo sandbox, nunca nesta página
  function textoCarregar(codigo) {
    var c = cliente();
    if (!c) return Promise.reject(new Error('cliente de plugins não carregado'));
    return c.carregarTexto(codigo);
  }

  function textoProcessar(canais, taxa) {
    if (!plugin.ativo || !plugin.codigo) return Promise.resolve(canais);
    var c = cliente();
    if (!c) return Promise.reject(new Error('cliente de plugins não carregado'));
    var bloco = 8192, total = canais[0].length;
    var saida = canais.map(function (x) { return new Float32Array(x.length); });
    var cadeia = Promise.resolve();
    for (var inicio = 0; inicio < total; inicio += bloco) {
      (function (ini) {
        cadeia = cadeia.then(function () {
          var fim = Math.min(ini + bloco, total);
          var partes = canais.map(function (x) { return x.slice(ini, fim); });
          return c.processarTexto(partes, taxa, plugin.valores, ini).then(function (res) {
            for (var k = 0; k < saida.length; k++) {
              var src = res[k] || res[0];
              if (src) saida[k].set(src, ini);
            }
          });
        });
      })(inicio);
    }
    return cadeia.then(function () { return saida; });
  }

  // plugin WAM: um render só para o arquivo inteiro (reverb e delay guardam estado)
  function wamProcessar(canais, taxa) {
    if (!wamPlugin) return Promise.resolve(null);
    var c = cliente();
    if (!c) return Promise.reject(new Error('cliente de plugins não carregado'));
    return c.processar(canais, taxa);
  }

  /* Normaliza depois dos efeitos: alvo LUFS do painel (padrão -14) e pico
   * abaixo de 0 dBFS. Plugin de terceiro estoura fácil (o QuadraFuzz e o Grey
   * Hole passavam de 1,0 com entrada em 0,25), então o pico é tratado aqui. */
  function normalizarFinal(canais, taxa) {
    if (!window.VULCAO_ANALISAR) return null;
    var med = window.VULCAO_ANALISAR(canais, taxa);
    if (!med || !isFinite(med.lufs)) return null;
    var alvo = valor('norm', 'lufs');
    if (typeof alvo !== 'number' || !isFinite(alvo)) alvo = -14;
    var ganhoDb = Math.max(-24, Math.min(24, alvo - med.lufs));
    var g = Math.pow(10, ganhoDb / 20);
    var pico = 0;
    for (var c = 0; c < canais.length; c++) {
      var ch = canais[c];
      for (var i = 0; i < ch.length; i++) {
        ch[i] *= g;
        var a = Math.abs(ch[i]);
        if (a > pico) pico = a;
      }
    }
    var limitado = false;
    if (pico > 0.999) {
      var k = 0.999 / pico;
      for (var c2 = 0; c2 < canais.length; c2++) {
        var ch2 = canais[c2];
        for (var j = 0; j < ch2.length; j++) ch2[j] *= k;
      }
      limitado = true;
    }
    return { lufsAntes: med.lufs, alvo: alvo, ganhoDb: ganhoDb, limitado: limitado };
  }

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
    { id: 'norm', nome: 'Normalizar para alvo', params: [
      { k: 'lufs', rot: 'Alvo LUFS', min: -24, max: -9, step: 1, val: -14 }] },
    { id: 'zumbido', nome: 'Tirar zumbido', params: [
      { k: 'hz', rot: 'Rede Hz', min: 50, max: 60, step: 10, val: 60 }] },
    { id: 'fade', nome: 'Fade', params: [
      { k: 'entra', rot: 'Entrada s', min: 0, max: 10, step: 0.1, val: 0.5 },
      { k: 'sai', rot: 'Saída s', min: 0, max: 10, step: 0.1, val: 0.5 }] },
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

    if (marcado('norm') && buffer) {
      var alvoLufs = valor('norm', 'lufs');
      var canais0 = [];
      for (var ci = 0; ci < buffer.numberOfChannels; ci++) canais0.push(buffer.getChannelData(ci));
      var medida = (window.VULCAO_ANALISAR ? window.VULCAO_ANALISAR(canais0, buffer.sampleRate) : null);
      if (medida && isFinite(medida.lufs)) {
        var gn = ctx.createGain();
        gn.gain.value = Math.pow(10, (alvoLufs - medida.lufs) / 20);
        ligar(gn);
      }
    }
    if (marcado('zumbido')) {
      var rede = valor('zumbido', 'hz');
      [1, 2, 3, 4].forEach(function (h) {
        var f = ctx.createBiquadFilter();
        f.type = 'notch'; f.frequency.value = rede * h; f.Q.value = 18;
        ligar(f);
      });
    }
    if (marcado('fade')) {
      var gf = ctx.createGain();
      var dur = ctx.duration || (buffer ? buffer.duration : 0);
      var ent = Math.min(valor('fade', 'entra'), dur / 2);
      var sai = Math.min(valor('fade', 'sai'), dur / 2);
      var p = gf.gain;
      p.setValueAtTime(ent > 0 ? 0.0001 : 1, 0);
      if (ent > 0) p.exponentialRampToValueAtTime(1, ent);
      p.setValueAtTime(1, Math.max(ent, dur - sai));
      if (sai > 0) p.exponentialRampToValueAtTime(0.0001, dur);
      ligar(gf);
    }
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
      textoProcessar(canais, saida.sampleRate).then(function (depoisTexto) {
        return wamProcessar(depoisTexto, saida.sampleRate).then(function (depoisWam) {
          var final = depoisWam || depoisTexto;
          var norm = null;
          if (wamPlugin || plugin.ativo) norm = normalizarFinal(final, saida.sampleRate);
          cb({ canais: final, taxa: saida.sampleRate, normalizado: norm });
        });
      }).catch(function (e) {
        aviso('Plugin: ' + (e && e.message || 'falhou') + ' — resultado sem o plugin.');
        cb({ canais: canais, taxa: saida.sampleRate });
      });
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
      var extra = f.eq ? '<canvas class="curva" data-curva="' + f.id + '" width="300" height="104"></canvas>' : '';
      return '<div class="fx"><label class="cab"><input type="checkbox" data-fx="' + f.id + '"><b>' + f.nome + '</b></label>' +
        '<div class="params">' + ps + extra + '</div></div>';
    }).join('');
    el.innerHTML =
      '<header><b>Coleção de efeitos</b><button type="button" id="vo-of-fechar" aria-label="Fechar">×</button></header>' +
      '<div class="corpo">' +
      '<p class="arq" id="vo-of-arq">Abra um arquivo no editor para usar a oficina.</p>' +
      linhas +
      '<div class="acoes">' +
      '<button type="button" id="vo-of-ouvir">Ouvir resultado</button>' +
      '<button type="button" id="vo-of-baixar" disabled>Baixar WAV</button>' +
      '<button type="button" id="vo-of-editor" disabled>Abrir no editor</button>' +
      '<button type="button" id="vo-of-deck-a" disabled>Enviar p/ deck A</button>' +
      '<button type="button" id="vo-of-deck-b" disabled>Enviar p/ deck B</button>' +
      '</div>' +
      (window.VULCAO_WAM_ATIVO ?
      '<div class="plugins" id="vo-wam">' +
      '<div class="cab2"><b>Plugins de efeito (WAM)</b><span id="vo-wam-estado">—</span></div>' +
      '<label class="p"><span>Plugin</span><select id="vo-wam-sel"></select></label>' +
      '<div class="acoes"><button type="button" id="vo-wam-carregar">Carregar</button>' +
      '<button type="button" id="vo-wam-limpar" disabled>Descarregar</button></div>' +
      '<div id="vo-wam-palco"></div>' +
      '<p class="nota">O plugin roda num host separado do vulcao.org: outra origem, sem cookie, ' +
      'sem armazenamento e sem rede. Só entram plugins com licença declarada. ' +
      'Efeitos: Sequencer Party / Burns Audio (MIT) · Web Audio Modules 2 (MIT).</p>' +
      '</div>' : '') +
      '<div class="plugins">' +
      '<div class="cab2"><b>Plugin (.js)</b><span id="vo-pl-estado">nenhum</span></div>' +
      '<label class="arq2"><input type="file" id="vo-pl-arquivo" accept=".js,text/javascript">Carregar plugin</label>' +
      '<div id="vo-pl-params"></div>' +
      '<p class="nota">O plugin roda isolado (iframe sem acesso ao site), só troca amostras. ' +
      'Só carregue plugin de fonte confiável e com licença declarada.</p>' +
      '</div>' +
      '<p class="nota">Os efeitos acima são nós nativos do navegador. Nada é enviado para fora do aparelho.</p>' +
      '</div>';
    document.body.appendChild(el);
    if (buffer) mostrarArquivo();

    el.querySelectorAll('.fx .cab input[type=checkbox]').forEach(function (c) {
      c.addEventListener('change', function () {
        c.closest('.fx').classList.toggle('aberto', c.checked);
      });
    });
    function pintarTrilho(r) {
      var min = parseFloat(r.min || 0), max = parseFloat(r.max || 100);
      var pct = max > min ? ((parseFloat(r.value) - min) / (max - min)) * 100 : 0;
      r.style.setProperty('--vo-fill', Math.max(0, Math.min(100, pct)).toFixed(1) + '%');
    }
    el.querySelectorAll('input[type=range]').forEach(function (r) {
      pintarTrilho(r);
      r.addEventListener('input', function () {
        pintarTrilho(r);
        r.parentNode.querySelector('b').textContent = r.value;
        var cv = el.querySelector('canvas[data-curva]');
        if (cv && r.dataset.p && r.dataset.p.indexOf('eq.') === 0) desenharCurva(cv);
      });
    });
    var cv0 = el.querySelector('canvas[data-curva]');
    if (cv0) desenharCurva(cv0);
    document.getElementById('vo-of-fechar').addEventListener('click', function () { el.hidden = true; });
    var arq = document.getElementById('vo-pl-arquivo');
    if (arq) arq.addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      var leitor = new FileReader();
      leitor.onload = function () {
        var codigo = String(leitor.result || '');
        textoCarregar(codigo).then(function (info) {
          plugin.codigo = codigo;
          plugin.nome = info.nome;
          plugin.params = info.params || [];
          plugin.ativo = true;
          plugin.valores = {};
          plugin.params.forEach(function (p) { plugin.valores[p.k] = p.val; });
          document.getElementById('vo-pl-estado').textContent = info.nome + ' (isolado)';
          var alvo = document.getElementById('vo-pl-params');
          alvo.innerHTML = plugin.params.map(function (p) {
            return '<label class="p"><span>' + p.rot + '</span>' +
              '<input type="range" data-pl="' + p.k + '" min="' + p.min + '" max="' + p.max +
              '" step="' + p.step + '" value="' + p.val + '"><b>' + p.val + '</b></label>';
          }).join('');
          alvo.querySelectorAll('input[type=range]').forEach(function (r) {
            r.addEventListener('input', function () {
              plugin.valores[r.dataset.pl] = parseFloat(r.value);
              r.parentNode.querySelector('b').textContent = r.value;
            });
          });
        }).catch(function (e) {
          document.getElementById('vo-pl-estado').textContent = 'recusado: ' + (e && e.message || 'erro');
        });
      };
      leitor.readAsText(f);
    });
    if (!window.VULCAO_WAM_ATIVO) {
      // host de plugins ainda não publicado: o painel nem aparece
    } else {
    var selWam = document.getElementById('vo-wam-sel');
    var btnWam = document.getElementById('vo-wam-carregar');
    var btnLimpar = document.getElementById('vo-wam-limpar');
    function preencherCatalogo() {
      var c = cliente();
      if (!c) { estadoWam('cliente de plugins não carregado'); return; }
      c.catalogo().then(function (lista) {
        selWam.innerHTML = lista.map(function (p) {
          return '<option value="' + p.url + '">' + p.nome + ' · ' + p.licenca + '</option>';
        }).join('');
        estadoWam('host pronto');
        c.abrir().then(function (caps) {
          estadoWam('host pronto' + (caps && caps.csp === true ? ' · sem rede' : ''));
        }).catch(function (e) {
          estadoWam('host fora do ar: ' + (e && e.message || e));
        });
      }).catch(function (e) { estadoWam('catálogo falhou: ' + (e && e.message || e)); });
    }
    if (btnWam) btnWam.addEventListener('click', function () {
      var c = cliente();
      var url = selWam && selWam.value;
      if (!c || !url) { estadoWam('sem plugin escolhido'); return; }
      estadoWam('carregando…');
      c.carregar(url).then(function (info) {
        wamPlugin = info;
        // plugin só com GUI (Faust) não expõe parâmetros: não anuncia "0 parâmetros"
        var nomePl = (info.descricao && info.descricao.nome) || 'plugin';
        estadoWam(info.params.length ? nomePl + ' · ' + info.params.length + ' parâmetros' : nomePl);
        btnLimpar.disabled = false;
      }).catch(function (e) { estadoWam('falhou: ' + (e && e.message || e)); });
    });
    if (btnLimpar) btnLimpar.addEventListener('click', function () {
      wamPlugin = null;
      var c = cliente();
      if (c) c.descarregar();
      estadoWam('nenhum');
      btnLimpar.disabled = true;
    });
    preencherCatalogo();
    }
    document.getElementById('vo-of-ouvir').addEventListener('click', ouvir);
    document.getElementById('vo-of-baixar').addEventListener('click', baixar);
    document.getElementById('vo-of-editor').addEventListener('click', abrirNoEditor);
    document.getElementById('vo-of-deck-a').addEventListener('click', function () { enviarParaDeck(0); });
    document.getElementById('vo-of-deck-b').addEventListener('click', function () { enviarParaDeck(1); });
  }

  // resposta em frequência da EQ, medida pelo próprio navegador
  /* Curva do EQ: resposta real dos três filtros (getFrequencyResponse), eixo de
   * frequência em escala logarítmica, e cada banda marcada com o Hz e o ganho.
   * Frequências fixas: graves 140 Hz (lowshelf), médios 1 kHz (peaking),
   * agudos 8 kHz (highshelf) — as mesmas do plugin Vulcão EQ. */
  var BANDAS_EQ = [
    { t: 'lowshelf', f: 140, q: 0.7, g: 'low', rot: 'graves' },
    { t: 'peaking', f: 1000, q: 1.0, g: 'mid', rot: 'médios' },
    { t: 'highshelf', f: 8000, q: 0.7, g: 'high', rot: 'agudos' }
  ];

  function hzTxt(f) {
    return f >= 1000 ? (f / 1000) + ' kHz' : f + ' Hz';
  }

  function desenharCurva(cv) {
    var c = cv.getContext('2d');
    var w = cv.width, h = cv.height;
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#0b0a09'; c.fillRect(0, 0, w, h);
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;

    var N = 160, MIN = 20, MAX = 20000;
    function xDeHz(f) { return (Math.log(f / MIN) / Math.log(MAX / MIN)) * w; }
    function yDeDb(db) { return h / 2 - (db / 18) * (h / 2 - 10); }

    // grade: 0 dB, ±6 e ±12 dB, e frequências de referência
    c.strokeStyle = 'rgba(63,48,41,.85)'; c.lineWidth = 1;
    [-12, -6, 6, 12].forEach(function (db) {
      var y = yDeDb(db);
      c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
    });
    [100, 1000, 10000].forEach(function (f) {
      var x = xDeHz(f);
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
    });
    c.strokeStyle = 'rgba(245,239,232,.35)';
    c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();

    var ctx = new AC();
    var nos = BANDAS_EQ.map(function (b) {
      var n = ctx.createBiquadFilter();
      n.type = b.t; n.frequency.value = b.f; n.Q.value = b.q; n.gain.value = valor('eq', b.g);
      return n;
    });
    var freqs = new Float32Array(N);
    for (var i2 = 0; i2 < N; i2++) freqs[i2] = MIN * Math.pow(MAX / MIN, i2 / (N - 1));
    var total = new Float32Array(N).fill(1);
    nos.forEach(function (n) {
      var mag = new Float32Array(N), ph = new Float32Array(N);
      n.getFrequencyResponse(freqs, mag, ph);
      for (var k = 0; k < N; k++) total[k] *= mag[k];
    });
    if (ctx.close) ctx.close();

    c.beginPath();
    for (var x = 0; x < N; x++) {
      var db = 20 * Math.log10(Math.max(total[x], 1e-6));
      var px = (x / (N - 1)) * w, py = yDeDb(db);
      if (x === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.strokeStyle = '#ff5b00'; c.lineWidth = 1.8; c.stroke();

    // marca de cada banda: ponto na curva + Hz + ganho
    c.font = '9px system-ui, sans-serif';
    c.textBaseline = 'middle';
    BANDAS_EQ.forEach(function (b, i) {
      var mag = new Float32Array(1), ph = new Float32Array(1);
      nos[i].getFrequencyResponse(new Float32Array([b.f]), mag, ph);
      var db = 20 * Math.log10(Math.max(mag[0], 1e-6));
      var bx = xDeHz(b.f), by = yDeDb(db);
      c.fillStyle = '#ff5b00';
      c.beginPath(); c.arc(bx, by, 2.6, 0, Math.PI * 2); c.fill();
      var g = valor('eq', b.g);
      var txt = hzTxt(b.f) + ' ' + (g > 0 ? '+' : '') + g + ' dB';
      var lx = Math.min(Math.max(bx - c.measureText(txt).width / 2, 2), w - c.measureText(txt).width - 2);
      c.fillStyle = '#d4cdc0';
      c.fillText(txt, lx, by < h / 2 ? by - 9 : by + 10);
    });

    // eixo de frequência
    c.fillStyle = '#8d8175';
    c.textBaseline = 'alphabetic';
    [100, 1000, 10000].forEach(function (f) {
      var t = hzTxt(f), x2 = Math.min(Math.max(xDeHz(f) - c.measureText(t).width / 2, 2), w - c.measureText(t).width - 2);
      c.fillText(t, x2, h - 2);
    });
    c.fillStyle = '#6b6058';
    c.fillText('+18', 2, 10);
    c.fillText('-18', 2, h - 12);
  }

  function aviso(txt) {
    var el = document.getElementById('vo-of-arq');
    if (el) el.textContent = txt;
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
    var pk = 0;
    for (var c = 0; c < r.canais.length; c++) {
      var ch = r.canais[c];
      for (var i = 0; i < ch.length; i++) { var a = Math.abs(ch[i]); if (a > pk) pk = a; }
    }
    var lufsFinal = '';
    if (window.VULCAO_ANALISAR) {
      var med = window.VULCAO_ANALISAR(r.canais, r.taxa);
      if (med && isFinite(med.lufs)) lufsFinal = ' · ' + med.lufs.toFixed(1) + ' LUFS';
    }
    mostrarArquivo(' · resultado ' + Math.round(blob.size / 1024) + ' KB · pico ' +
      (pk > 0 ? (20 * Math.log10(pk)).toFixed(1) : '-inf') + ' dBFS' + lufsFinal +
      (r.normalizado ? ' · normalizado ' + (r.normalizado.ganhoDb >= 0 ? '+' : '') +
        r.normalizado.ganhoDb.toFixed(1) + ' dB' + (r.normalizado.limitado ? ' (pico limitado)' : '') : ''));
    document.getElementById('vo-of-baixar').disabled = false;
    document.getElementById('vo-of-editor').disabled = false;
    var da = document.getElementById('vo-of-deck-a'), db = document.getElementById('vo-of-deck-b');
    if (da) da.disabled = false;
    if (db) db.disabled = false;
  }

  function baixar() {
    if (!urlResultado) return;
    var a = document.createElement('a');
    a.href = urlResultado;
    a.download = (nome || 'audio').replace(/\.[^.]+$/, '') + '-vulcao.wav';
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* Enviar para o deck do DJ.
   * Contrato: IndexedDB "dj-vulcao-deck" v1, store "takes", keyPath id,
   * um slot só (limpa antes). Registro {id:'pending', name, mime, bytes: Blob,
   * size, createdAt, source:'vulcao-editor', meta:{deck:0|1}}. Depois do
   * commit, avisa no BroadcastChannel "dj-vulcao-deck" {type:'take-ready'}.
   * O DJ responde {type:'take-consumed', id} e apaga o registro. Se não houver
   * mesa aberta, abre /dj/convidado/?dj-take=pending (ou /dj/mesa/ se logado).
   */
  function enviarParaDeck(deck, canaisAvulsos, taxaAvulsa) {
    var canais = canaisAvulsos || (resultado && resultado.canais);
    var taxa = taxaAvulsa || (resultado && resultado.taxa);
    if (!canais) return;
    var blob = wav(canais, taxa);
    if (blob.size > 128 * 1024 * 1024) { aviso('Arquivo grande demais para o deck (limite 128 MB).'); return; }
    var nomeDeck = (nome || 'audio').replace(/\.[^.]+$/, '') + '-vulcao.wav';
    var db = indexedDB.open('dj-vulcao-deck', 1);
    db.onupgradeneeded = function () {
      var d = db.result;
      if (!d.objectStoreNames.contains('takes')) d.createObjectStore('takes', { keyPath: 'id' });
    };
    db.onerror = function () { aviso('Não deu para abrir o armazenamento do deck.'); };
    db.onsuccess = function () {
      var d = db.result;
      var tx = d.transaction('takes', 'readwrite');
      var st = tx.objectStore('takes');
      st.clear();
      st.put({
        id: 'pending', name: nomeDeck, mime: 'audio/wav', bytes: blob, size: blob.size,
        createdAt: Date.now(), source: 'vulcao-editor', meta: { deck: deck }
      });
      tx.oncomplete = function () {
        d.close();
        var consumido = false;
        var canal = null;
        try { canal = new BroadcastChannel('dj-vulcao-deck'); } catch (e) {}
        if (canal) {
          canal.onmessage = function (ev) {
            var m = ev.data || {};
            if (m.type === 'take-consumed' && m.id === 'pending') {
              consumido = true;
              aviso('Deck ' + (deck ? 'B' : 'A') + ' recebeu: ' + nomeDeck);
              try { canal.close(); } catch (e) {}
            }
          };
          canal.postMessage({ type: 'take-ready', id: 'pending', name: nomeDeck });
        }
        setTimeout(function () {
          if (consumido) return;
          aviso('Deck ' + (deck ? 'B' : 'A') + ' guardado como pendente; abrindo o DJ.');
          var url = 'https://vulcao.org/dj/convidado/?dj-take=pending';
          try { window.open(url, '_blank', 'noopener'); }
          catch (e) { aviso('Deck guardado. Abra o DJ para receber: ' + url); }
        }, 1800);
      };
      tx.onerror = function () { aviso('Falhou ao gravar no deck.'); };
    };
  }

  window.VULCAO_ENVIAR_DECK = enviarParaDeck;
  window.VULCAO_TEM_RESULTADO = function () { return !!resultado; };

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

  function canaisDoArquivo() {
    if (!buffer) return null;
    var canais = [];
    for (var c = 0; c < buffer.numberOfChannels; c++) canais.push(new Float32Array(buffer.getChannelData(c)));
    return { canais: canais, taxa: buffer.sampleRate };
  }

  window.VULCAO_OFICINA = {
    abrir: abrir,
    temArquivo: function () { return !!buffer; },
    temResultado: function () { return !!resultado; },
    /* manda o resultado processado (o que já foi ouvido) para o deck */
    enviarResultado: function (deck) {
      if (!resultado) return false;
      enviarParaDeck(deck);
      return true;
    },
    /* manda o arquivo aberto, sem efeito, direto para o deck do DJ */
    enviarAberto: function (deck) {
      var a = canaisDoArquivo();
      if (!a) return false;
      enviarParaDeck(deck, a.canais, a.taxa);
      return true;
    },
    definirBuffer: function (b, n) {
    buffer = b; nome = n || 'audio'; mostrarArquivo();
  } };
})();
