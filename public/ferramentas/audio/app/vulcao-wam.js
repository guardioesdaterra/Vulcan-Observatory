/* VULCÃO — cliente de plugins (compartilhado entre o editor de áudio e o DJ).
 *
 * Não importa nada, não depende do editor: qualquer página do vulcao.org pode
 * usar. O código do plugin NUNCA roda na origem do vulcao.org: ele roda num
 * iframe de OUTRA origem (o host de plugins), com sandbox="allow-scripts"
 * (origem opaca: sem cookie, sem localStorage, sem IndexedDB), CSP que só deixa
 * falar com o próprio host e uma prova de rede no frame antes de aceitar
 * qualquer coisa.
 *
 * Uso mínimo:
 *   const p = VULCAO_WAM.criar({ alvo: document.getElementById('palco') });
 *   await p.abrir();
 *   const cat = await p.catalogo();          // [{id, nome, licenca, arquivo}]
 *   await p.carregar(cat[0].url);            // monta a GUI dentro do iframe
 *   const saida = await p.processar([esq, dir], 44100);
 *
 * Regras que este arquivo garante:
 *   - só aceita mensagem do iframe que ele mesmo criou e com o nonce da sessão;
 *   - nunca manda dado de sessão para o iframe: só PCM e parâmetros;
 *   - se o host não responder (fora do ar, sem CSP, origem errada), falha com
 *     erro claro em vez de fingir que funcionou.
 */
(function (global) {
  'use strict';

  var HOST_PADRAO = 'https://wam-vulcao.pages.dev';

  // Cópia local do catálogo: só entra aqui o que tem licença declarada e
  // permissiva. O host publica catalog.json; se ele não responder, vale isto.
  var CATALOGO_PADRAO = [
    { id: 'simpleEQ', nome: 'Equalizador 3 bandas', fornecedor: 'Sequencer Party', licenca: 'MIT', arquivo: 'plugins/burns-audio/simpleEQ/index.js' },
    { id: 'delay', nome: 'Delay', fornecedor: 'Sequencer Party', licenca: 'MIT', arquivo: 'plugins/burns-audio/delay/index.js' },
    { id: 'distortion', nome: 'Distorção', fornecedor: 'Sequencer Party', licenca: 'MIT', arquivo: 'plugins/burns-audio/distortion/index.js' },
    { id: 'reverb', nome: 'Microverb (reverb)', fornecedor: 'Sequencer Party', licenca: 'MIT', arquivo: 'plugins/burns-audio/reverb/index.js' }
  ];

  function nonce() {
    var b = new Uint8Array(16);
    (global.crypto || global.msCrypto).getRandomValues(b);
    var s = '';
    for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
    return s;
  }

  function criar(opcoes) {
    var o = opcoes || {};
    var host = String(o.host || global.VULCAO_WAM_HOST || HOST_PADRAO).replace(/\/+$/, '');
    var alvo = o.alvo || null;
    var aoAltura = o.aoAltura || null;
    var aoErro = o.aoErro || null;
    var limiteAbertura = o.limiteAbertura || 9000;
    var limiteRender = o.limiteRender || 180000;

    var sessao = nonce();
    var iframe = null;
    var pronto = null;
    var caps = null;
    var sequencia = 0;
    var pendentes = {};
    var pluginAtual = null;

    function falhar(msg) {
      var e = new Error(msg);
      if (aoErro) { try { aoErro(e); } catch (x) {} }
      return e;
    }

    function criarFrame() {
      if (iframe) return iframe;
      iframe = document.createElement('iframe');
      iframe.id = 'vulcao-wam-frame';
      iframe.setAttribute('sandbox', 'allow-scripts');
      iframe.setAttribute('referrerpolicy', 'no-referrer');
      iframe.setAttribute('allow', '');
      iframe.title = 'Plugins (sandbox)';
      iframe.style.cssText = 'display:block;width:100%;height:0;border:0;background:#0b0b0d;border-radius:8px';
      iframe.src = host + '/frame.html#' + sessao;
      if (alvo) alvo.appendChild(iframe);
      return iframe;
    }

    global.addEventListener('message', function (ev) {
      if (!iframe || ev.source !== iframe.contentWindow) return;
      var d = ev.data;
      if (!d || typeof d !== 'object' || d.nonce !== sessao) return;

      if (d.tipo === 'pronto') { caps = d.caps || {}; if (pronto) pronto.ok(caps); return; }
      if (d.tipo === 'recusado') { if (pronto) pronto.falha(falhar('sandbox recusou: ' + (d.motivo || '?'))); return; }
      if (d.tipo === 'gui-altura' && typeof d.altura === 'number') {
        if (iframe) iframe.style.height = Math.max(0, d.altura) + 'px';
        if (aoAltura) aoAltura(d.altura);
        return;
      }
      if (d.tipo === 'erro' && aoErro) { aoErro(new Error(d.mensagem || 'erro no sandbox')); return; }

      if (d.id && pendentes[d.id]) {
        var p = pendentes[d.id];
        delete pendentes[d.id];
        if (d.ok) p.ok(d); else p.falha(new Error(d.erro || 'falhou no sandbox'));
      }
    });

    function abrir() {
      if (pronto) return pronto.promessa;
      criarFrame();
      var resolve, reject;
      var promessa = new Promise(function (res, rej) { resolve = res; reject = rej; });
      pronto = { promessa: promessa, ok: resolve, falha: reject };
      setTimeout(function () {
        if (caps) return;
        reject(falhar('host de plugins não respondeu em ' + Math.round(limiteAbertura / 1000) + 's (' + host + ')'));
      }, limiteAbertura);
      return promessa;
    }

    function pedir(op, dados, transferir, limite) {
      return abrir().then(function () {
        if (caps && caps.csp === false) throw falhar('host de plugins sem CSP: recusando carregar código de terceiro');
        return new Promise(function (ok, falha) {
          var id = 'r' + (++sequencia);
          pendentes[id] = { ok: ok, falha: falha };
          var msg = { nonce: sessao, id: id, op: op };
          for (var k in dados) if (Object.prototype.hasOwnProperty.call(dados, k)) msg[k] = dados[k];
          // destino '*' de propósito: o frame é de origem opaca ("null"), então um
          // targetOrigin com o host seria descartado. Quem protege é o nonce.
          iframe.contentWindow.postMessage(msg, '*', transferir || []);
          setTimeout(function () {
            if (pendentes[id]) { delete pendentes[id]; falha(falhar(op + ': tempo esgotado')); }
          }, limite || 60000);
        });
      });
    }

    function urlAbsoluta(arquivo) {
      return /^https?:/i.test(arquivo) ? arquivo : host + '/' + String(arquivo).replace(/^\/+/, '');
    }

    return {
      get host() { return host; },
      get caps() { return caps; },
      get iframe() { return iframe; },
      get plugin() { return pluginAtual; },

      abrir: abrir,

      catalogo: function () {
        return fetch(host + '/catalog.json', { cache: 'no-store', referrerPolicy: 'no-referrer' })
          .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(function (j) {
            var lista = (j && j.plugins) || [];
            if (!lista.length) throw new Error('catálogo vazio');
            return lista.map(function (p) {
              return { id: p.id, nome: p.nome, fornecedor: p.fornecedor, licenca: p.licenca, url: urlAbsoluta(p.arquivo) };
            });
          })
          .catch(function () {
            return CATALOGO_PADRAO.map(function (p) {
              return { id: p.id, nome: p.nome, fornecedor: p.fornecedor, licenca: p.licenca, url: urlAbsoluta(p.arquivo) };
            });
          });
      },

      carregar: function (url) {
        return pedir('load', { url: url }).then(function (r) {
          pluginAtual = { url: url, descricao: r.descricao || {}, params: r.params || [], stateKeys: r.stateKeys || [] };
          return pluginAtual;
        });
      },

      processar: function (canais, taxa, opts) {
        var op = opts || {};
        var copia = canais.map(function (c) { return c instanceof Float32Array ? c : new Float32Array(c); });
        return pedir('render', {
          url: op.url || (pluginAtual && pluginAtual.url),
          taxa: taxa || 48000,
          canais: copia,
          params: op.params || null,
          state: op.state || null
        }, copia.map(function (c) { return c.buffer; }), limiteRender).then(function (r) {
          return r.canais.map(function (c) { return c instanceof Float32Array ? c : new Float32Array(c); });
        });
      },

      estado: function () { return pedir('state', {}).then(function (r) { return r.state; }); },
      definirEstado: function (st) { return pedir('setState', { state: st }); },
      definirParam: function (nome, valor) { return pedir('setParam', { nome: nome, valor: valor }); },

      /* plugin "texto": fonte .js enviada como string (formato do exemplo). */
      carregarTexto: function (codigo) { return pedir('texto-carregar', { codigo: String(codigo) }); },
      processarTexto: function (canais, taxa, params, inicio) {
        var copia = canais.map(function (c) { return c instanceof Float32Array ? c : new Float32Array(c); });
        return pedir('texto-processar', {
          taxa: taxa, params: params || {}, inicio: inicio || 0, canais: copia
        }, copia.map(function (c) { return c.buffer; })).then(function (r) {
          return r.canais.map(function (c) { return c instanceof Float32Array ? c : new Float32Array(c); });
        });
      },

      descarregar: function () { pluginAtual = null; return pedir('dispose', {}).catch(function () {}); },

      destruir: function () {
        pendentes = {};
        if (iframe && iframe.parentNode) iframe.parentNode.removeChild(iframe);
        iframe = null;
        pronto = null;
        caps = null;
      }
    };
  }

  global.VULCAO_WAM = { criar: criar, HOST_PADRAO: HOST_PADRAO, CATALOGO_PADRAO: CATALOGO_PADRAO };
})(window);
