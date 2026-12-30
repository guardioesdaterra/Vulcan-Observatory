/* VULCÃO ÁUDIO · fluxo de aplicativo para celular
 * Camada própria (HTML/CSS/JS) por cima do editor: em tela pequena o app do
 * wasm não é usável, então o telefone ganha um fluxo de aplicativo de verdade
 * — início, editor com onda e seleção, edições, efeitos, medição, exportação
 * e envio para o deck. O desktop segue com o editor completo (nada aqui roda
 * fora de tela pequena, ou de ?mobile=1).
 *
 * Contrato: este arquivo não toca no wasm. Ele abre o arquivo, decodifica com
 * o AudioContext, guarda os canais em Float32, edita em JS e exporta WAV.
 * As saídas para o DJ usam o mesmo canal do editor (localStorage do deck).
 */
(function () {
  'use strict';

  var MOBILE = /[?&]mobile=1/.test(location.search) ||
    (window.matchMedia && window.matchMedia('(max-width: 720px) and (pointer: coarse)').matches);
  if (!MOBILE) return;

  var TEMA = {
    fundo: '#000',
    papel: '#0b0a09',
    hair: 'rgba(255,255,255,.10)',
    laranja: '#ff6a00',
    ink: '#f4efe9',
    mut: '#9b9088'
  };

  // ---- estado ---------------------------------------------------------
  var canais = null;          // [Float32Array, ...]
  var taxa = 48000;
  var nome = '';
  var pilha = [];             // desfazer: snapshots dos canais
  var sel = null;             // {a, b} em segundos
  var tocando = false, fonte = null, ctx = null, inicioPlay = 0, posPlay = 0;
  var zoom = 1;               // 1 = arquivo inteiro na tela
  var arrastando = false;

  function $(id) { return document.getElementById(id); }
  function fmt(t) {
    if (!isFinite(t)) t = 0;
    var m = Math.floor(t / 60), s = t - m * 60;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1).replace('.', ',');
  }
  function duracao() { return canais ? canais[0].length / taxa : 0; }

  function audioCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }

  // ---- casca ----------------------------------------------------------
  var css = ''
    + '#vm{position:fixed;inset:0;z-index:99999;background:#000;color:#f4efe9;'
    + 'font:14px/1.35 system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;'
    + 'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);'
    + 'overscroll-behavior:contain}'
    + '#vm *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}'
    + '#vm-topo{display:flex;align-items:center;gap:10px;padding:10px 12px 8px;flex:0 0 auto}'
    + '#vm-topo h1{font-size:13px;letter-spacing:.14em;margin:0;font-weight:600;color:#ff6a00}'
    + '#vm-topo .nome{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#f4efe9;font-size:13px}'
    + '#vm-topo button{background:none;border:0;color:#f4efe9;font:inherit;font-size:20px;padding:4px 6px;line-height:1}'
    + '#vm-corpo{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 12px 12px}'
    + '.vm-tela{display:none} .vm-tela.ativa{display:block}'
    + '.vm-cartao{background:#0b0a09;border:1px solid rgba(255,255,255,.10);border-radius:16px;padding:16px;margin:0 0 12px}'
    + '.vm-cartao h2{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#9b9088;margin:0 0 10px;font-weight:600}'
    + '.vm-grande{display:flex;flex-direction:column;gap:10px}'
    + '.vm-botao{display:flex;align-items:center;gap:12px;width:100%;background:#17100d;border:1px solid rgba(255,255,255,.10);'
    + 'border-radius:14px;color:#f4efe9;font:inherit;font-size:15px;padding:15px 14px;text-align:left}'
    + '.vm-botao:active{background:#241a15}'
    + '.vm-botao b{font-weight:600} .vm-botao small{display:block;color:#9b9088;font-size:11.5px;margin-top:2px}'
    + '.vm-botao .ico{width:30px;text-align:center;font-size:18px;color:#ff6a00;flex:0 0 auto}'
    + '.vm-botao.cheio{background:#ff6a00;color:#0b0a09;border-color:#ff6a00;justify-content:center}'
    + '.vm-botao.cheio .ico{color:#0b0a09}'
    + '.vm-botao:disabled{opacity:.4}'
    + '.vm-linha{display:flex;gap:10px} .vm-linha>*{flex:1 1 0}'
    + '.vm-onda{position:relative;background:#0b0a09;border:1px solid rgba(255,255,255,.10);border-radius:14px;'
    + 'overflow:hidden;height:38vh;min-height:170px;touch-action:none}'
    + '#vm-cv{position:absolute;inset:0;display:block;width:100%;height:100%}'
    + '.vm-tempos{display:flex;justify-content:space-between;color:#9b9088;font-size:11px;margin:6px 2px 10px;font-variant-numeric:tabular-nums}'
    + '.vm-transporte{display:flex;align-items:center;gap:10px;flex:0 0 auto;padding:8px 12px 10px}'
    + '.vm-transporte button{flex:1 1 0;background:#17100d;border:1px solid rgba(255,255,255,.10);border-radius:14px;'
    + 'color:#f4efe9;font:inherit;font-size:17px;padding:14px 0}'
    + '.vm-transporte button.tocar{background:#ff6a00;border-color:#ff6a00;color:#0b0a09;font-weight:700;flex:1.6 1 0}'
    + '.vm-abas{display:flex;flex:0 0 auto;border-top:1px solid rgba(255,255,255,.10);background:#000;'
    + 'padding:6px 4px calc(6px + env(safe-area-inset-bottom))}'
    + '.vm-abas button{flex:1 1 0;background:none;border:0;color:#9b9088;font:inherit;font-size:10.5px;'
    + 'letter-spacing:.04em;padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:3px}'
    + '.vm-abas button .ico{font-size:17px;line-height:1}'
    + '.vm-abas button.ativa{color:#ff6a00}'
    + '.vm-folha{position:fixed;left:0;right:0;bottom:0;z-index:100000;background:#0b0a09;'
    + 'border-top:1px solid rgba(255,255,255,.12);border-radius:18px 18px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom));'
    + 'max-height:78vh;overflow-y:auto;transform:translateY(102%);transition:transform .22s ease}'
    + '.vm-folha.aberta{transform:translateY(0)}'
    + '.vm-folha h3{margin:0 0 4px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#ff6a00}'
    + '.vm-folha p{margin:0 0 12px;color:#9b9088;font-size:12px}'
    + '.vm-folha .vm-botao{margin-bottom:8px}'
    + '.vm-medida{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:13px}'
    + '.vm-medida b{font-variant-numeric:tabular-nums}'
    + '.vm-oculto{display:none!important}'
    + '#vm-f-eq{top:0;border-radius:0;max-height:100%;padding-top:calc(10px + env(safe-area-inset-top))}'
    + '#vm-f-eq .vm-eq-topo{display:flex;align-items:center;gap:10px;margin-bottom:8px}'
    + '#vm-f-eq .vm-eq-topo h3{margin:0;flex:1 1 auto}'
    + '#vm-f-eq .vm-eq-topo button{background:none;border:0;color:#f4efe9;font:inherit;font-size:22px;line-height:1}'
    + '#vm-eq-montar .vq{border:0;background:transparent;padding:0}'
    + '#vm-eq-montar .vq-tela{height:clamp(220px,34vh,340px)}'
    + '#vm-f-eq .vm-eq-pe{margin-top:8px}'
    + '#vm-f-eq .vq-rodape .vq-nome,#vm-f-eq .vq-rodape [data-acao="salvar"]{display:none}'
    + '.vm-recente{display:flex;align-items:center;gap:12px;width:100%;background:#17100d;border:1px solid rgba(255,255,255,.10);'
    + 'border-radius:14px;color:#f4efe9;font:inherit;font-size:14px;padding:13px 14px;text-align:left}'
    + '.vm-recente .ico{color:#ff6a00;font-size:17px}'
    + '.vm-recente small{display:block;color:#9b9088;font-size:11px}'
    + '.vm-limite{display:flex;align-items:center;gap:10px;margin:6px 0 12px;color:#9b9088;font-size:12.5px}'
    + '.vm-limite input{width:18px;height:18px;accent-color:#ff6a00}'
    + '#vm-corpo.modo-editor{overflow:hidden}'
    + '.vm-rapidas{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}'
    + '.vm-rapidas::-webkit-scrollbar{display:none}'
    + '.vm-rapidas button{flex:0 0 auto;background:#17100d;border:1px solid rgba(255,255,255,.10);border-radius:12px;'
    + 'color:#f4efe9;font:inherit;font-size:12px;padding:11px 13px;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:64px}'
    + '.vm-rapidas button .ico{font-size:16px;color:#ff6a00;line-height:1}'
    + '.vm-rapidas button:disabled{opacity:.35}'
    + '.vm-rapidas button:active{background:#241a15}'
    + '#vm-recente{display:flex;flex-direction:column;gap:8px}'
    + '.vm-vazio{color:#9b9088;font-size:12px}';

  var html = ''
    + '<div id="vm-topo"><h1>VULCÃO</h1><span class="nome" id="vm-nome">ÁUDIO</span>'
    + '<button id="vm-menu" aria-label="Mais">⋯</button></div>'
    + '<div id="vm-corpo">'

    // ---- início
    + '<section class="vm-tela ativa" id="vm-inicio">'
    + '<div class="vm-cartao"><h2>Começar</h2><div class="vm-grande">'
    + '<button class="vm-botao cheio" id="vm-abrir"><span class="ico">＋</span><span><b>Abrir um áudio</b></span></button>'
    + '<button class="vm-botao" id="vm-gravar"><span class="ico">●</span><span><b>Gravar pelo microfone</b><small>grava e abre no editor</small></span></button>'
    + '</div></div>'
    + '<div class="vm-cartao"><h2>Recentes</h2><div id="vm-recente"><span class="vm-vazio">Nenhum áudio aberto neste aparelho ainda.</span></div></div>'
    + '<div class="vm-cartao"><h2>Ferramentas</h2><div class="vm-grande">'
    + '<button class="vm-botao" id="vm-colecao"><span class="ico">✦</span><span><b>Coleção de efeitos</b><small>equalizador, ganho, fade e mais</small></span></button>'
    + '<a class="vm-botao" href="https://vulcao.org/dj/convidado" target="_blank" rel="noopener"><span class="ico">◎</span><span><b>Abrir o DJ-VULCÃO</b></span></a>'
    + '</div></div>'
    + '</section>'

    // ---- editor
    + '<section class="vm-tela" id="vm-editor">'
    + '<div class="vm-onda"><canvas id="vm-cv"></canvas></div>'
    + '<div class="vm-tempos"><span id="vm-t0">0:00,0</span><span id="vm-sel">sem seleção</span><span id="vm-t1">0:00,0</span></div>'
    + '<div class="vm-rapidas" id="vm-rapidas">'
    + '<button data-edit="cortar"><span class="ico">✂</span>Cortar</button>'
    + '<button data-edit="silencio"><span class="ico">▭</span>Silêncio</button>'
    + '<button data-edit="fadein"><span class="ico">◤</span>Fade in</button>'
    + '<button data-edit="fadeout"><span class="ico">◥</span>Fade out</button>'
    + '<button data-edit="mais3"><span class="ico">＋</span>+3 dB</button>'
    + '<button data-edit="menos3"><span class="ico">−</span>−3 dB</button>'
    + '<button data-edit="normalizar"><span class="ico">⇕</span>Normalizar</button>'
    + '<button data-edit="desfazer"><span class="ico">↺</span>Desfazer</button>'
    + '</div>'
    + '<div class="vm-cartao"><h2>Arquivo</h2><div class="vm-medida"><span>Duração</span><b id="vm-dur">—</b></div>'
    + '<div class="vm-medida"><span>Taxa</span><b id="vm-taxa">—</b></div>'
    + '<div class="vm-medida" style="border:0"><span>Canais</span><b id="vm-canais">—</b></div></div>'
    + '</section>'

    // ---- fim do corpo
    + '</div>'

    // ---- transporte (só no editor)
    + '<div class="vm-transporte vm-oculto" id="vm-transp">'
    + '<button id="vm-inicio" aria-label="Voltar ao início">⏮</button>'
    + '<button class="tocar" id="vm-play" aria-label="Tocar">▶</button>'
    + '<button id="vm-menos" aria-label="Diminuir zoom">−</button>'
    + '<button id="vm-mais" aria-label="Aumentar zoom">＋</button>'
    + '</div>'

    // ---- abas
    + '<nav class="vm-abas vm-oculto" id="vm-abas">'
    + '<button data-aba="editar"><span class="ico">✂</span>Editar</button>'
    + '<button data-aba="efeitos"><span class="ico">✦</span>Efeitos</button>'
    + '<button data-aba="medir"><span class="ico">◍</span>Medir</button>'
    + '<button data-aba="exportar"><span class="ico">↧</span>Exportar</button>'
    + '</nav>'

    // ---- folhas
    + '<div class="vm-folha" id="vm-f-editar"><h3>Editar</h3><p id="vm-dica-sel">Arraste na onda para marcar um trecho.</p>'
    + '<button class="vm-botao" data-edit="cortar"><span class="ico">✂</span><span><b>Cortar a seleção</b></span></button>'
    + '<button class="vm-botao" data-edit="silencio"><span class="ico">▭</span><span><b>Silenciar a seleção</b></span></button>'
    + '<div class="vm-linha"><button class="vm-botao" data-edit="fadein"><span class="ico">◤</span><span><b>Fade in</b></span></button>'
    + '<button class="vm-botao" data-edit="fadeout"><span class="ico">◥</span><span><b>Fade out</b></span></button></div>'
    + '<div class="vm-linha"><button class="vm-botao" data-edit="mais3"><span class="ico">＋</span><span><b>+3 dB</b></span></button>'
    + '<button class="vm-botao" data-edit="menos3"><span class="ico">−</span><span><b>−3 dB</b></span></button></div>'
    + '<button class="vm-botao" data-edit="normalizar"><span class="ico">⇕</span><span><b>Normalizar</b><small>pico em −1 dBFS</small></span></button>'
    + '<button class="vm-botao" data-edit="desfazer"><span class="ico">↺</span><span><b>Desfazer</b><small id="vm-undo-n">nada para desfazer</small></span></button>'
    + '</div>'

    + '<div class="vm-folha" id="vm-f-efeitos"><h3>Efeitos</h3><p>Equalizador, ganho, fade e o resto da Coleção.</p>'
    + '<button class="vm-botao" id="vm-fx-eq"><span class="ico">◍</span><span><b>Equalizador</b><small>8 faixas, curva desenhada no dedo</small></span></button>'
    + '<button class="vm-botao" id="vm-fx-colecao"><span class="ico">✦</span><span><b>Abrir a Coleção</b><small>roda no aparelho, sem enviar o arquivo</small></span></button>'
    + '<button class="vm-botao" data-edit="normalizar"><span class="ico">⇕</span><span><b>Normalizar</b></span></button>'
    + '<button class="vm-botao" data-edit="fadein"><span class="ico">◤</span><span><b>Fade in</b></span></button>'
    + '<button class="vm-botao" data-edit="fadeout"><span class="ico">◥</span><span><b>Fade out</b></span></button>'
    + '</div>'

    + '<div class="vm-folha" id="vm-f-medir"><h3>Medir</h3><p>O que o aparelho mediu do áudio aberto.</p><div id="vm-medidas"><span class="vm-vazio">Abra um áudio primeiro.</span></div>'
    + '<button class="vm-botao" id="vm-medir-agora"><span class="ico">◍</span><span><b>Medir agora</b></span></button></div>'

    + '<div class="vm-folha" id="vm-f-exportar"><h3>Exportar</h3><p id="vm-exp-dica">O arquivo não sai do seu aparelho.</p>'
    + '<button class="vm-botao" id="vm-exp-wav"><span class="ico">↧</span><span><b>Baixar em WAV</b><small id="vm-exp-tam">—</small></span></button>'
    + '<button class="vm-botao" id="vm-exp-mp3"><span class="ico">↧</span><span><b>Baixar em MP3</b><small id="vm-exp-mp3-tam">—</small></span></button>'
    + '<button class="vm-botao" id="vm-exp-ogg"><span class="ico">↧</span><span><b>Baixar em OGG</b><small id="vm-exp-ogg-tam">—</small></span></button>'
    + '<button class="vm-botao" id="vm-exp-a"><span class="ico">◐</span><span><b>Enviar para o deck A</b></span></button>'
    + '<button class="vm-botao" id="vm-exp-b"><span class="ico">◑</span><span><b>Enviar para o deck B</b></span></button>'
    + '</div>'
    + '<div class="vm-folha" id="vm-f-eq">'
    + '<div class="vm-eq-topo"><h3>Equalizador</h3><button id="vm-eq-fechar" aria-label="Fechar">×</button></div>'
    + '<div id="vm-eq-montar"></div>'
    + '<label class="vm-limite"><input type="checkbox" id="vm-eq-limite" checked> Limitar a −1 dBFS depois de aplicar</label>'
    + '<p class="vm-eq-pe" id="vm-eq-dica">Toque na grade para criar um ponto, arraste para mover. Aplique quando gostar da curva.</p>'
    + '<button class="vm-botao cheio" id="vm-eq-aplicar"><span class="ico">✓</span><span><b>Aplicar ao áudio</b></span></button>'
    + '<button class="vm-botao" id="vm-eq-zerar"><span class="ico">⌫</span><span><b>Zerar a curva</b></span></button>'
    + '</div>'
    + '<div class="vm-folha" id="vm-f-menu"><h3>Mais</h3>'
    + '<button class="vm-botao" data-menu="abrir"><span class="ico">＋</span><span><b>Abrir outro áudio</b></span></button>'
    + '<button class="vm-botao" data-menu="inicio"><span class="ico">⌂</span><span><b>Voltar ao início</b></span></button>'
    + '<button class="vm-botao" data-menu="eq"><span class="ico">◍</span><span><b>Equalizador</b></span></button>'
    + '<button class="vm-botao" data-menu="medir"><span class="ico">◑</span><span><b>Medir o áudio</b></span></button>'
    + '<button class="vm-botao" data-menu="exportar"><span class="ico">↧</span><span><b>Exportar</b></span></button>'
    + '<a class="vm-botao" href="https://vulcao.org/ferramentas/" target="_blank" rel="noopener"><span class="ico">◧</span><span><b>Ferramentas do Vulcão</b></span></a>'
    + '<a class="vm-botao" href="https://vulcao.org/dj/convidado" target="_blank" rel="noopener"><span class="ico">◎</span><span><b>DJ-VULCÃO</b></span></a>'
    + '</div>'
    + '<input type="file" id="vm-arquivo" accept="audio/*" hidden>';

  // ---- montagem -------------------------------------------------------
  var raiz = document.createElement('div');
  raiz.id = 'vm';
  raiz.innerHTML = html;
  var estilo = document.createElement('style');
  estilo.textContent = css;
  function montar() {
    if (document.getElementById('vm')) return;
    document.head.appendChild(estilo);
    document.body.appendChild(raiz);
    ligar();
    pintarRecentes();
    // o editor do wasm continua carregando por baixo; no celular ele não aparece
    var esconder = document.createElement('style');
    esconder.textContent = '#app-bar,#main-window,#window-container,#giro-dica,#splash-screen{display:none!important}';
    document.head.appendChild(esconder);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();

  // ---- desenho da onda ------------------------------------------------
  var cv, cx2, dpr = Math.min(3, window.devicePixelRatio || 1);

  function janela() {
    var d = duracao();
    if (!d) return { ini: 0, fim: 0 };
    var w = d / zoom;
    var ini = 0;
    if (posPlay > 0 && tocando) ini = Math.min(Math.max(0, posPlay - w * 0.15), Math.max(0, d - w));
    return { ini: ini, fim: Math.min(d, ini + w) };
  }

  function desenhar() {
    if (!cv) return;
    var r = cv.getBoundingClientRect();
    if (!r.width) return;
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    var w = cv.width, h = cv.height;
    cx2 = cv.getContext('2d');
    cx2.clearRect(0, 0, w, h);
    cx2.fillStyle = TEMA.papel;
    cx2.fillRect(0, 0, w, h);
    var meio = h / 2;

    // grade
    cx2.strokeStyle = 'rgba(255,255,255,.06)';
    cx2.lineWidth = 1;
    for (var g = 1; g < 4; g++) { cx2.beginPath(); cx2.moveTo(0, h * g / 4); cx2.lineTo(w, h * g / 4); cx2.stroke(); }
    cx2.strokeStyle = 'rgba(255,255,255,.14)';
    cx2.beginPath(); cx2.moveTo(0, meio); cx2.lineTo(w, meio); cx2.stroke();

    if (!canais) {
      cx2.fillStyle = TEMA.mut;
      cx2.font = (11 * dpr) + 'px system-ui,sans-serif';
      cx2.textAlign = 'center';
      cx2.fillText('abra um áudio para ver a onda', w / 2, meio - 6 * dpr);
      return;
    }
    var j = janela(), d = duracao();
    var n = canais[0].length;
    var i0 = Math.floor(j.ini * taxa), i1 = Math.min(n, Math.ceil(j.fim * taxa));
    var passos = Math.max(1, Math.floor(w));

    // seleção
    if (sel) {
      var xa = ((sel.a - j.ini) / (j.fim - j.ini || 1)) * w;
      var xb = ((sel.b - j.ini) / (j.fim - j.ini || 1)) * w;
      cx2.fillStyle = 'rgba(255,106,0,.16)';
      cx2.fillRect(xa, 0, Math.max(1, xb - xa), h);
      cx2.strokeStyle = TEMA.laranja;
      cx2.lineWidth = Math.max(1, dpr);
      [xa, xb].forEach(function (x) { cx2.beginPath(); cx2.moveTo(x, 0); cx2.lineTo(x, h); cx2.stroke(); });
    }

    // onda (pico por coluna, mistura dos canais)
    var nc = canais.length;
    cx2.fillStyle = TEMA.laranja;
    for (var x = 0; x < passos; x++) {
      var a = i0 + Math.floor((i1 - i0) * x / passos);
      var b = i0 + Math.floor((i1 - i0) * (x + 1) / passos);
      if (b <= a) b = a + 1;
      var max = 0, min = 0;
      for (var c = 0; c < nc; c++) {
        var ch = canais[c];
        for (var i = a; i < b; i += 1) {
          var v = ch[i] || 0;
          if (v > max) max = v; else if (v < min) min = v;
        }
      }
      var y1 = meio - max * (meio - 2 * dpr), y2 = meio - min * (meio - 2 * dpr);
      cx2.fillRect(x, y1, 1, Math.max(1, y2 - y1));
    }

    // cabeça de reprodução
    if (tocando || posPlay > 0) {
      var xp = ((posPlay - j.ini) / (j.fim - j.ini || 1)) * w;
      if (xp >= 0 && xp <= w) {
        cx2.fillStyle = '#fff';
        cx2.fillRect(xp, 0, Math.max(1, dpr), h);
      }
    }
  }

  // ---- estado da interface --------------------------------------------
  function tela(id) {
    ['vm-inicio', 'vm-editor'].forEach(function (t) {
      var el = $(t); if (el) el.classList.toggle('ativa', t === id);
    });
    var editor = id === 'vm-editor';
    var corpo = $('vm-corpo');
    if (corpo) corpo.classList.toggle('modo-editor', editor);
    $('vm-transp').classList.toggle('vm-oculto', !editor);
    $('vm-abas').classList.toggle('vm-oculto', !editor);
    $('vm-nome').textContent = editor ? (nome || 'Áudio') : 'ÁUDIO';
    if (editor) {
      ajustarOnda(); desenhar(); atualizarInfo();
      requestAnimationFrame(function () { ajustarOnda(); desenhar(); atualizarInfo(); });
      setTimeout(function () { ajustarOnda(); desenhar(); }, 260);
    }
  }

  /* a onda ocupa o que sobra da tela do editor */
  function ajustarOnda() {
    var corpo = $('vm-corpo'), onda = document.querySelector('.vm-onda');
    if (!corpo || !onda) return;
    var pai = onda.parentElement;
    var usado = 0;
    Array.prototype.forEach.call(corpo.children, function (c) {
      if (c === pai || c.offsetParent === null) return;
      usado += c.getBoundingClientRect().height;
    });
    Array.prototype.forEach.call(pai.children, function (c) {
      if (c !== onda && c.offsetParent !== null) usado += c.getBoundingClientRect().height;
    });
    var livre = corpo.clientHeight - usado - 42;
    onda.style.height = Math.max(150, Math.round(livre)) + 'px';
  }

  function atualizarInfo() {
    if (!canais) return;
    var d = duracao();
    $('vm-dur').textContent = fmt(d);
    $('vm-taxa').textContent = (taxa / 1000).toFixed(1).replace('.', ',') + ' kHz';
    $('vm-canais').textContent = canais.length === 1 ? 'mono' : 'estéreo';
    var j = janela();
    $('vm-t0').textContent = fmt(j.ini);
    $('vm-t1').textContent = fmt(j.fim);
    $('vm-sel').textContent = sel ? fmt(sel.b - sel.a) + ' marcado' : 'sem seleção';
    $('vm-undo-n').textContent = pilha.length ? pilha.length + ' passo(s)' : 'nada para desfazer';
    var temSel = !!(sel && sel.b > sel.a);
    Array.prototype.forEach.call(document.querySelectorAll('#vm-rapidas [data-edit]'), function (b) {
      var a = b.dataset.edit;
      b.disabled = !canais || (a !== 'desfazer' && a !== 'normalizar' && !temSel) || (a === 'desfazer' && !pilha.length);
    });
    $('vm-exp-tam').textContent = 'cerca de ' + (d * taxa * canais.length * 2 / 1048576).toFixed(1).replace('.', ',') + ' MB';
    var seg = Math.round(d);
    var t1 = $('vm-exp-mp3-tam'), t2 = $('vm-exp-ogg-tam');
    if (t1) t1.textContent = 'cerca de ' + Math.max(0.1, seg * 128 / 8 / 1024).toFixed(1).replace('.', ',') + ' MB · 128 kbps';
    if (t2) t2.textContent = 'cerca de ' + Math.max(0.1, seg * 112 / 8 / 1024).toFixed(1).replace('.', ',') + ' MB · qualidade 4';
  }

  function folha(id) {
    ['vm-f-editar', 'vm-f-efeitos', 'vm-f-medir', 'vm-f-exportar', 'vm-f-menu'].forEach(function (f) {
      var el = $(f); if (!el) return;
      el.classList.toggle('aberta', f === id);
    });
  }

  // ---- abrir / decodificar --------------------------------------------
  function abrirArquivo() { $('vm-arquivo').click(); }

  function carregarBuffer(ab, nomeArq) {
    audioCtx().decodeAudioData(ab.slice(0)).then(function (buf) {
      canais = [];
      for (var c = 0; c < buf.numberOfChannels; c++) canais.push(new Float32Array(buf.getChannelData(c)));
      taxa = buf.sampleRate;
      nome = nomeArq || 'áudio';
      pilha = []; sel = null; posPlay = 0; tocando = false; zoom = 1;
      salvarRecente(nome);
      guardarRecente(ab.slice(0), nome);
      pintarRecentes();
      tela('vm-editor');
      if (window.VULCAO_OFICINA) { try { window.VULCAO_OFICINA.definirBuffer(ab.slice(0), nome); } catch (e) {} }
      requestAnimationFrame(desenhar);
    }).catch(function (e) {
      alert('Não deu para abrir este áudio: ' + (e && e.message ? e.message : 'formato não suportado'));
    });
  }

  function salvarRecente(n) {
    try {
      var l = JSON.parse(localStorage.getItem('vulcao-mobile-recentes') || '[]');
      l = [n].concat(l.filter(function (x) { return x !== n; })).slice(0, 5);
      localStorage.setItem('vulcao-mobile-recentes', JSON.stringify(l));
    } catch (e) {}
  }

  // ---- recentes que abrem de verdade (IndexedDB) -----------------------
  var BANCO = 'vulcao-mobile', LOJA = 'recentes', db = null;

  function abrirBanco() {
    return new Promise(function (ok, falha) {
      if (db) { ok(db); return; }
      if (!window.indexedDB) { falha(new Error('sem IndexedDB')); return; }
      var pedido = indexedDB.open(BANCO, 1);
      pedido.onupgradeneeded = function () {
        var d = pedido.result;
        if (!d.objectStoreNames.contains(LOJA)) d.createObjectStore(LOJA, { keyPath: 'id' });
      };
      pedido.onsuccess = function () { db = pedido.result; ok(db); };
      pedido.onerror = function () { falha(pedido.error || new Error('IndexedDB')); };
    });
  }

  function guardarRecente(ab, n) {
    if (!ab || ab.byteLength > 60 * 1048576) return Promise.resolve();
    return abrirBanco().then(function (d) {
      return new Promise(function (ok) {
        var tx = d.transaction(LOJA, 'readwrite');
        var loja = tx.objectStore(LOJA);
        loja.put({ id: n + '|' + ab.byteLength, nome: n, bytes: ab.byteLength, quando: Date.now(), dados: ab });
        tx.oncomplete = function () { ok(); };
        tx.onerror = function () { ok(); };
      });
    }).catch(function () {});
  }

  function listarRecentes() {
    return abrirBanco().then(function (d) {
      return new Promise(function (ok) {
        var tx = d.transaction(LOJA, 'readonly');
        var pedido = tx.objectStore(LOJA).getAll();
        pedido.onsuccess = function () {
          var l = (pedido.result || []).sort(function (a, b) { return b.quando - a.quando; }).slice(0, 5);
          ok(l);
        };
        pedido.onerror = function () { ok([]); };
      });
    }).catch(function () { return []; });
  }

  function pintarRecentes() {
    var alvo = $('vm-recente');
    if (!alvo) return;
    listarRecentes().then(function (l) {
      if (!l.length) {
        alvo.innerHTML = '<span class="vm-vazio">Nenhum áudio aberto neste aparelho ainda.</span>';
        return;
      }
      alvo.innerHTML = '';
      l.forEach(function (item) {
        var b = document.createElement('button');
        b.className = 'vm-recente';
        b.innerHTML = '<span class="ico">♪</span><span>' + String(item.nome).replace(/[<>&]/g, '')
          + '<small>' + (item.bytes / 1048576).toFixed(1).replace('.', ',') + ' MB · '
          + new Date(item.quando).toLocaleDateString('pt-BR') + '</small></span>';
        b.addEventListener('click', function () {
          if (!item.dados) return;
          carregarBuffer(item.dados.slice(0), item.nome);
        });
        alvo.appendChild(b);
      });
    });
  }

  // ---- edição ---------------------------------------------------------
  function instantaneo() {
    pilha.push(canais.map(function (c) { return new Float32Array(c); }));
    if (pilha.length > 20) pilha.shift();
  }

  function faixaSel() {
    if (!canais) return null;
    if (sel && sel.b > sel.a) return sel;
    return null;
  }

  function editar(acao) {
    if (!canais) return;
    var s = faixaSel();
    if (!s && acao !== 'desfazer') { folha('vm-f-editar'); return; }
    if (acao === 'desfazer') {
      if (!pilha.length) return;
      canais = pilha.pop();
      sel = null; desenhar(); atualizarInfo();
      return;
    }
    var i0 = Math.floor(s.a * taxa), i1 = Math.min(canais[0].length, Math.ceil(s.b * taxa));
    instantaneo();
    canais = canais.map(function (ch) {
      if (acao === 'cortar' || acao === 'silencio') {
        for (var i = i0; i < i1; i++) ch[i] = 0;
      } else if (acao === 'fadein') {
        for (var i = i0; i < i1; i++) ch[i] *= (i - i0) / Math.max(1, i1 - i0);
      } else if (acao === 'fadeout') {
        for (var i = i0; i < i1; i++) ch[i] *= 1 - (i - i0) / Math.max(1, i1 - i0);
      } else if (acao === 'mais3' || acao === 'menos3') {
        var k = acao === 'mais3' ? Math.pow(10, 3 / 20) : Math.pow(10, -3 / 20);
        for (var i = i0; i < i1; i++) ch[i] = Math.max(-1, Math.min(1, ch[i] * k));
      } else if (acao === 'normalizar') {
        var pico = 0;
        for (var c = 0; c < canais.length; c++) {
          var cc = canais[c];
          for (var i = 0; i < cc.length; i++) { var v = Math.abs(cc[i]); if (v > pico) pico = v; }
        }
        var g = pico > 0 ? Math.pow(10, -1 / 20) / pico : 1;
        for (var i = 0; i < ch.length; i++) ch[i] = Math.max(-1, Math.min(1, ch[i] * g));
      }
      return ch;
    });
    if (acao === 'cortar') {
      canais = canais.map(function (ch) {
        var out = new Float32Array(ch.length - (i1 - i0));
        out.set(ch.subarray(0, i0), 0);
        out.set(ch.subarray(i1), i0);
        return out;
      });
      sel = null;
    }
    desenhar(); atualizarInfo();
  }

  // ---- tocar ----------------------------------------------------------
  function parar() {
    if (fonte) { try { fonte.stop(); } catch (e) {} fonte = null; }
    tocando = false; $('vm-play').textContent = '▶';
  }

  function tocar() {
    if (!canais) return;
    if (tocando) { parar(); return; }
    var ctx2 = audioCtx();
    if (ctx2.state === 'suspended') ctx2.resume();
    var n = canais[0].length;
    var buf = ctx2.createBuffer(canais.length, n, taxa);
    for (var c = 0; c < canais.length; c++) buf.copyToChannel(canais[c], c);
    fonte = ctx2.createBufferSource();
    fonte.buffer = buf;
    fonte.connect(ctx2.destination);
    var de = Math.min(posPlay, duracao() - 0.02);
    fonte.start(0, de);
    inicioPlay = ctx2.currentTime - de;
    tocando = true; $('vm-play').textContent = '❚❚';
    fonte.onended = function () { if (tocando) { tocando = false; posPlay = 0; $('vm-play').textContent = '▶'; desenhar(); } };
    (function laco() {
      if (!tocando) return;
      posPlay = Math.min(duracao(), ctx2.currentTime - inicioPlay);
      desenhar(); atualizarInfo();
      requestAnimationFrame(laco);
    })();
  }

  // ---- exportar -------------------------------------------------------
  function wavBlob() {
    var n = canais[0].length, nc = canais.length, bits = 16;
    var bytes = n * nc * bits / 8;
    var ab = new ArrayBuffer(44 + bytes), dv = new DataView(ab);
    function txt(off, s) { for (var i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); }
    txt(0, 'RIFF'); dv.setUint32(4, 36 + bytes, true); txt(8, 'WAVE'); txt(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, nc, true);
    dv.setUint32(24, taxa, true); dv.setUint32(28, taxa * nc * bits / 8, true);
    dv.setUint16(32, nc * bits / 8, true); dv.setUint16(34, bits, true);
    txt(36, 'data'); dv.setUint32(40, bytes, true);
    var off = 44;
    for (var i = 0; i < n; i++) {
      for (var c = 0; c < nc; c++) {
        var v = Math.max(-1, Math.min(1, canais[c][i]));
        dv.setInt16(off, v < 0 ? v * 0x8000 : v * 0x7fff, true);
        off += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  function baixarWav() {
    if (!canais) return;
    var b = wavBlob();
    var a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = (nome || 'audio').replace(/\.[^.]+$/, '') + '-vulcao.wav';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  // ---- MP3 / OGG com codificador embarcado -----------------------------
  var encCarregado = null;

  function carregarEncoder() {
    if (encCarregado) return encCarregado;
    encCarregado = new Promise(function (ok, falha) {
      if (window.WasmMediaEncoder) { ok(window.WasmMediaEncoder); return; }
      var sc = document.createElement('script');
      sc.src = 'enc/WasmMediaEncoder.min.js';
      sc.onload = function () { window.WasmMediaEncoder ? ok(window.WasmMediaEncoder) : falha(new Error('sem encoder')); };
      sc.onerror = function () { falha(new Error('o codificador não carregou')); };
      document.head.appendChild(sc);
    });
    return encCarregado;
  }

  function canaisPara2() {
    if (canais.length === 2) return canais;
    if (canais.length === 1) return [canais[0], canais[0]];
    var l = new Float32Array(canais[0].length), r = new Float32Array(canais[0].length);
    for (var i = 0; i < l.length; i++) {
      var s1 = 0, s2 = 0;
      for (var c = 0; c < canais.length; c++) { if (c % 2) s2 += canais[c][i]; else s1 += canais[c][i]; }
      l[i] = s1 / Math.ceil(canais.length / 2);
      r[i] = s2 / Math.floor(canais.length / 2 || 1);
    }
    return [l, r];
  }

  function exportar(formato) {
    if (!canais) return;
    var mime = formato === 'mp3' ? 'audio/mpeg' : 'audio/ogg';
    var botao = $(formato === 'mp3' ? 'vm-exp-mp3' : 'vm-exp-ogg');
    if (botao) botao.disabled = true;
    aviso('Codificando em ' + formato.toUpperCase() + '…');
    carregarEncoder().then(function (W) {
      return W.createEncoder(mime, 'enc/' + formato + '.wasm', function () {}).then(function (enc) {
        var par = canaisPara2();
        enc.configure({ channels: par.length, sampleRate: taxa, vbrQuality: 4 });
        var bloco = 1152 * 16, pedacos = [];
        for (var i = 0; i < par[0].length; i += bloco) {
          var ped = par.map(function (ch) { return ch.subarray(i, Math.min(ch.length, i + bloco)); });
          var out = enc.encode(ped);
          if (out && out.length) pedacos.push(out);
        }
        var fim = enc.finalize();
        if (fim && fim.length) pedacos.push(fim);
        var blob = new Blob(pedacos, { type: mime });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (nome || 'audio').replace(/\.[^.]+$/, '') + '-vulcao.' + formato;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
        aviso('Pronto: ' + (blob.size / 1048576).toFixed(1).replace('.', ',') + ' MB em ' + formato.toUpperCase() + '.');
      });
    }).catch(function (e) {
      aviso('Não deu para codificar: ' + (e && e.message ? e.message : 'erro'));
    }).then(function () { if (botao) botao.disabled = false; });
  }

  function enviarDeck(deck) {
    if (!canais) return;
    var b = wavBlob();
    var fr = new FileReader();
    fr.onload = function () {
      var dados = String(fr.result).split(',')[1] || '';
      try {
        var chave = 'dj-vulcao-deck/takes';
        var atual = JSON.parse(localStorage.getItem(chave) || '[]');
        atual.unshift({
          id: 'pending',
          nome: (nome || 'audio').replace(/\.[^.]+$/, '') + '-vulcao.wav',
          bytes: b.size,
          origem: 'vulcao-mobile',
          deck: deck,
          tipo: 'audio/wav',
          dados: dados
        });
        localStorage.setItem(chave, JSON.stringify(atual.slice(0, 8)));
        folha(null);
        aviso('Enviado para o deck ' + (deck === 0 ? 'A' : 'B') + '.');
      } catch (e) { aviso('Não deu para guardar: armazenamento cheio.'); }
    };
    fr.readAsDataURL(b);
  }

  function aviso(t) {
    var el = document.createElement('div');
    el.textContent = t;
    el.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:100001;'
      + 'background:#ff6a00;color:#0b0a09;font:600 13px system-ui,sans-serif;padding:12px 14px;border-radius:12px;text-align:center';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }

  // ---- gravar pelo microfone ------------------------------------------
  var gravador = null, pedacos = [], relogio = 0, gravando = false;

  function pararGravacao(salvar) {
    gravando = false;
    clearInterval(relogio);
    var el = $('vm-gravando');
    if (el) el.remove();
    if (!gravador) return;
    var g = gravador;
    gravador = null;
    g.onstop = function () {
      var tipo = (g.mimeType || 'audio/webm').split(';')[0];
      var blob = new Blob(pedacos, { type: tipo });
      pedacos = [];
      if (!salvar || !blob.size) return;
      blob.arrayBuffer().then(function (ab) {
        carregarBuffer(ab, 'gravacao-' + new Date().toISOString().slice(11, 19).replace(/:/g, '') + '.webm');
      });
    };
    try { g.stop(); } catch (e) {}
  }

  function gravar() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      aviso('Este navegador não deixa gravar pelo microfone.');
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .then(function (fluxo) {
        var tipo = '';
        ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].some(function (t) {
          if (window.MediaRecorder && MediaRecorder.isTypeSupported(t)) { tipo = t; return true; }
          return false;
        });
        gravador = new MediaRecorder(fluxo, tipo ? { mimeType: tipo } : undefined);
        pedacos = [];
        gravador.ondataavailable = function (e) { if (e.data && e.data.size) pedacos.push(e.data); };
        gravador.start();
        gravando = true;
        var t0 = Date.now();
        var caixa = document.createElement('div');
        caixa.id = 'vm-gravando';
        caixa.style.cssText = 'position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.94);display:flex;'
          + 'flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#f4efe9;'
          + 'font:14px system-ui,sans-serif;padding:24px;text-align:center';
        caixa.innerHTML = '<div style="font-size:12px;letter-spacing:.14em;color:#ff6a00">GRAVANDO</div>'
          + '<div id="vm-grav-t" style="font-size:44px;font-variant-numeric:tabular-nums">0:00,0</div>'
          + '<div style="color:#9b9088;font-size:12px">toque em parar para usar a gravação</div>'
          + '<button id="vm-grav-parar" style="background:#ff6a00;color:#0b0a09;border:0;border-radius:16px;'
          + 'font:700 16px system-ui,sans-serif;padding:18px 42px">Parar</button>'
          + '<button id="vm-grav-cancelar" style="background:none;border:0;color:#9b9088;font:14px system-ui,sans-serif">Cancelar</button>';
        document.body.appendChild(caixa);
        relogio = setInterval(function () {
          var t = (Date.now() - t0) / 1000;
          var el = $('vm-grav-t');
          if (el) el.textContent = Math.floor(t / 60) + ':' + (t % 60 < 10 ? '0' : '') + (t % 60).toFixed(1).replace('.', ',');
        }, 100);
        $('vm-grav-parar').addEventListener('click', function () { pararGravacao(true); });
        $('vm-grav-cancelar').addEventListener('click', function () { pararGravacao(false); });
        // solta o microfone quando terminar
        var encerrar = function () { fluxo.getTracks().forEach(function (t) { t.stop(); }); };
        var pararOriginal = gravador.onstop;
        gravador.addEventListener('stop', encerrar);
      })
      .catch(function (e) {
        var msg = (e && e.name === 'NotAllowedError') ? 'Permissão do microfone negada.' : 'Não deu para abrir o microfone.';
        aviso(msg);
      });
  }

  // ---- equalizador (sem wasm) -----------------------------------------
  var eqComp = null;

  function abrirEQ() {
    if (!canais) { abrirArquivo(); return; }
    folha(null);
    var f = $('vm-f-eq');
    f.classList.add('aberta');
    if (!eqComp) {
      if (!window.VULCAO_EQ) { aviso('O equalizador não carregou.'); return; }
      eqComp = window.VULCAO_EQ.criar({ alvo: $('vm-eq-montar') });
    }
    try { eqComp.espectro(canais, taxa); } catch (e) {}
    $('vm-eq-dica').textContent = canais && duracao() > 120
      ? 'Arquivo longo: aplicar a curva pode levar alguns segundos.'
      : 'Toque na grade para criar um ponto, arraste para mover. Aplique quando gostar da curva.';
  }

  function bandasDoEQ() {
    if (!eqComp || !eqComp.bandasAtivas) return [];
    return eqComp.bandasAtivas().filter(function (b) { return b && b.on !== false; });
  }

  function aplicarEQ() {
    if (!canais) return;
    var bandas = bandasDoEQ();
    if (!bandas.length) { aviso('Nenhuma faixa ligada: a curva está reta.'); return; }
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) { aviso('Este navegador não deixa processar o áudio aqui.'); return; }
    var n = canais[0].length, nc = canais.length;
    var oc;
    try { oc = new OAC(nc, n, taxa); } catch (e) { aviso('Áudio grande demais para o equalizador aqui.'); return; }
    var buf = oc.createBuffer(nc, n, taxa);
    for (var c = 0; c < nc; c++) buf.copyToChannel(canais[c], c);
    var src = oc.createBufferSource();
    src.buffer = buf;
    var ultimo = src;
    bandas.forEach(function (b) {
      var f = oc.createBiquadFilter();
      f.type = b.t;
      f.frequency.value = Math.max(10, Math.min(taxa / 2 - 1, b.f));
      f.Q.value = b.q;
      try { f.gain.value = b.g; } catch (e) {}
      ultimo.connect(f); ultimo = f;
    });
    ultimo.connect(oc.destination);
    src.start();
    aviso('Aplicando a curva…');
    oc.startRendering().then(function (out) {
      instantaneo();
      canais = [];
      for (var c2 = 0; c2 < out.numberOfChannels; c2++) canais.push(new Float32Array(out.getChannelData(c2)));
      var limitou = false;
      var limiteEl = $('vm-eq-limite');
      if (!limiteEl || limiteEl.checked) {
        // teto de -1 dBFS: a curva pode reforçar e estourar o sinal
        var alvo = Math.pow(10, -1 / 20);
        var pico = 0;
        for (var cl = 0; cl < canais.length; cl++) {
          var cc = canais[cl];
          for (var ii = 0; ii < cc.length; ii++) { var av = cc[ii] < 0 ? -cc[ii] : cc[ii]; if (av > pico) pico = av; }
        }
        if (pico > alvo) {
          var k = alvo / pico;
          for (var cl2 = 0; cl2 < canais.length; cl2++) {
            var cd = canais[cl2];
            for (var jj = 0; jj < cd.length; jj++) cd[jj] *= k;
          }
          limitou = true;
        }
      }
      sel = null;
      desenhar(); atualizarInfo();
      aviso(limitou ? 'Curva aplicada e limitada a −1 dBFS.' : 'Curva aplicada. Dá para desfazer na faixa de ferramentas.');
      $('vm-f-eq').classList.remove('aberta');
    }).catch(function () { aviso('Não deu para aplicar a curva neste arquivo.'); });
  }

  // ---- medir ----------------------------------------------------------
  function medir() {
    if (!canais) return;
    var pico = 0, soma = 0, n = 0, clipes = 0;
    for (var c = 0; c < canais.length; c++) {
      var ch = canais[c];
      for (var i = 0; i < ch.length; i += 1) {
        var v = ch[i], a = v < 0 ? -v : v;
        if (a > pico) pico = a;
        if (a >= 0.999) clipes++;
        soma += v * v; n++;
      }
    }
    var rms = Math.sqrt(soma / Math.max(1, n));
    var db = function (x) { return x > 0 ? (20 * Math.log10(x)).toFixed(1).replace('.', ',') : '−∞'; };
    var lufs = (20 * Math.log10(Math.max(1e-9, rms)) - 0.691).toFixed(1).replace('.', ',');
    var p = sel ? faixaSel() : null;
    var alvo = p ? 'da seleção' : 'do arquivo';
    $('vm-medidas').innerHTML = ''
      + linha('Duração ' + alvo, p ? fmt(p.b - p.a) : fmt(duracao()))
      + linha('Pico', db(pico) + ' dBFS')
      + linha('Loudness (aprox.)', lufs + ' LUFS')
      + linha('Clipes', String(clipes))
      + linha('Taxa', (taxa / 1000).toFixed(1).replace('.', ',') + ' kHz');
  }
  function linha(a, b) {
    return '<div class="vm-medida"><span>' + a + '</span><b>' + b + '</b></div>';
  }

  // ---- eventos --------------------------------------------------------
  function ligar() {
    cv = $('vm-cv');
    $('vm-abrir').addEventListener('click', abrirArquivo);
    $('vm-arquivo').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () { carregarBuffer(fr.result, f.name); };
      fr.readAsArrayBuffer(f);
    });
    $('vm-gravar').addEventListener('click', gravar);
    function abrirColecao() {
      if (window.VULCAO_OFICINA && !window.__VULCAO_SO_MOBILE) { window.VULCAO_OFICINA.abrir(); return; }
      if (!canais) { abrirArquivo(); return; }
      abrirEQ();
    }
    $('vm-colecao').addEventListener('click', abrirColecao);
    $('vm-fx-colecao').addEventListener('click', abrirColecao);
    $('vm-play').addEventListener('click', tocar);
    $('vm-inicio').addEventListener('click', function () { parar(); posPlay = 0; desenhar(); atualizarInfo(); });
    $('vm-mais').addEventListener('click', function () { zoom = Math.min(64, zoom * 2); desenhar(); atualizarInfo(); });
    $('vm-menos').addEventListener('click', function () { zoom = Math.max(1, zoom / 2); desenhar(); atualizarInfo(); });
    $('vm-menu').addEventListener('click', function () { folha('vm-f-menu'); });
    Array.prototype.forEach.call(document.querySelectorAll('#vm-f-menu [data-menu]'), function (b) {
      b.addEventListener('click', function () {
        var q = b.dataset.menu;
        folha(null);
        if (q === 'abrir') abrirArquivo();
        else if (q === 'inicio') { parar(); tela('vm-inicio'); }
        else if (q === 'eq') abrirEQ();
        else if (q === 'medir') { medir(); folha('vm-f-medir'); }
        else if (q === 'exportar') { atualizarInfo(); folha('vm-f-exportar'); }
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('#vm-abas button'), function (b) {
      b.addEventListener('click', function () {
        var aba = b.dataset.aba;
        Array.prototype.forEach.call(document.querySelectorAll('#vm-abas button'), function (o) { o.classList.toggle('ativa', o === b); });
        if (aba === 'medir') { medir(); folha('vm-f-medir'); }
        else if (aba === 'exportar') { atualizarInfo(); folha('vm-f-exportar'); }
        else folha('vm-f-' + aba);
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-edit]'), function (b) {
      b.addEventListener('click', function () { editar(b.dataset.edit); if (b.dataset.edit !== 'desfazer') folha(null); });
    });
    $('vm-fx-eq').addEventListener('click', abrirEQ);
    $('vm-eq-fechar').addEventListener('click', function () { $('vm-f-eq').classList.remove('aberta'); });
    $('vm-eq-aplicar').addEventListener('click', aplicarEQ);
    $('vm-eq-zerar').addEventListener('click', function () {
      if (!eqComp) return;
      eqComp.unidades[0].pontos.forEach(function (p) { p.g = 0; });
      eqComp.redesenhar();
      aviso('Curva zerada.');
    });
    $('vm-medir-agora').addEventListener('click', medir);
    $('vm-exp-wav').addEventListener('click', baixarWav);
    $('vm-exp-mp3').addEventListener('click', function () { exportar('mp3'); });
    $('vm-exp-ogg').addEventListener('click', function () { exportar('ogg'); });
    $('vm-exp-a').addEventListener('click', function () { enviarDeck(0); });
    $('vm-exp-b').addEventListener('click', function () { enviarDeck(1); });
    ['vm-f-editar', 'vm-f-efeitos', 'vm-f-medir', 'vm-f-exportar', 'vm-f-menu'].forEach(function (f) {
      $(f).addEventListener('click', function (e) { if (e.target === $(f)) folha(null); });
    });

    // seleção por arrasto na onda
    function posTempo(ev) {
      var r = cv.getBoundingClientRect();
      var x = Math.max(0, Math.min(r.width, (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left));
      var j = janela();
      return j.ini + (x / r.width) * (j.fim - j.ini);
    }
    function inicio(ev) {
      if (!canais) return;
      arrastando = true; sel = { a: posTempo(ev), b: posTempo(ev) };
      ev.preventDefault();
    }
    function mover(ev) {
      if (!arrastando) return;
      sel.b = posTempo(ev);
      if (sel.b < sel.a) { var t = sel.a; sel.a = sel.b; sel.b = t; }
      desenhar(); atualizarInfo();
      ev.preventDefault();
    }
    function fim(ev) {
      if (!arrastando) return;
      arrastando = false;
      if (sel && Math.abs(sel.b - sel.a) < 0.02) sel = null;
      desenhar(); atualizarInfo();
    }
    cv.addEventListener('mousedown', inicio);
    cv.addEventListener('mousemove', mover);
    window.addEventListener('mouseup', fim);
    // pinça: dois dedos mudam o zoom
    var pinca = null;
    cv.addEventListener('touchstart', function (ev) {
      if (ev.touches.length === 2) {
        arrastando = false;
        var dx = ev.touches[0].clientX - ev.touches[1].clientX;
        var dy = ev.touches[0].clientY - ev.touches[1].clientY;
        pinca = { d: Math.sqrt(dx * dx + dy * dy), z: zoom };
        ev.preventDefault();
      }
    }, { passive: false });
    cv.addEventListener('touchmove', function (ev) {
      if (pinca && ev.touches.length === 2) {
        var dx = ev.touches[0].clientX - ev.touches[1].clientX;
        var dy = ev.touches[0].clientY - ev.touches[1].clientY;
        var d = Math.sqrt(dx * dx + dy * dy);
        zoom = Math.max(1, Math.min(64, pinca.z * (d / (pinca.d || 1))));
        desenhar(); atualizarInfo();
        ev.preventDefault();
      }
    }, { passive: false });
    cv.addEventListener('touchend', function (ev) { if (ev.touches.length < 2) pinca = null; });
    cv.addEventListener('touchstart', inicio, { passive: false });
    cv.addEventListener('touchmove', mover, { passive: false });
    cv.addEventListener('touchend', fim);
    window.addEventListener('resize', function () { requestAnimationFrame(function () { ajustarOnda(); desenhar(); }); });
    window.addEventListener('orientationchange', function () { setTimeout(desenhar, 250); });
  }

  // ---- API para testes e para o resto da casa --------------------------
  window.VULCAO_MOBILE = {
    definirBuffer: function (ab, n) { carregarBuffer(ab, n); },
    tela: tela,
    folha: folha,
    get canais() { return canais; },
    get duracao() { return duracao(); },
    get selecao() { return sel; },
    selecionar: function (a, b) { sel = { a: a, b: b }; desenhar(); atualizarInfo(); },
    editar: editar,
    medir: medir,
    exportar: exportar,
    recentes: listarRecentes,
    zoom: function (z) { zoom = z; desenhar(); atualizarInfo(); }
  };
})();
