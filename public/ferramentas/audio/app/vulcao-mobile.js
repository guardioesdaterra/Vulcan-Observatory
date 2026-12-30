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
    + '.vm-abas button .ico{font-size:17px;line-height:1;display:flex;align-items:center;justify-content:center}'
    + '.vm-abas button .ico svg{width:19px;height:19px;display:block}'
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

    + '<div class="vm-folha vm-cheia" id="vm-f-efeitos">'
    + '<div class="vm-cab"><h3>Efeitos</h3><button id="vm-fx-fechar" aria-label="Fechar">✕</button></div>'
    + '<p class="vm-sub">Tudo roda no aparelho, com desfazer em cada passo.</p>'
    + '<button class="vm-fx largo" id="vm-fx-eq"><span class="ico">◍</span><span class="txt"><b>Equalizador</b>'
    + '<small>8 faixas, curva desenhada no dedo, limitador em −1 dBFS</small></span><span class="seta">›</span></button>'
    + '<div class="vm-grade" style="margin-top:10px">'
    + '<button class="vm-fx" data-edit="fadein"><span class="ico">◤</span><b>Fade in<small>sobe o volume na entrada da seleção</small></b></button>'
    + '<button class="vm-fx" data-edit="fadeout"><span class="ico">◥</span><b>Fade out<small>desce o volume na saída</small></b></button>'
    + '<button class="vm-fx verde" data-edit="mais3"><span class="ico">＋</span><b>Ganho +3 dB<small>na seleção ou na pista</small></b></button>'
    + '<button class="vm-fx verde" data-edit="menos3"><span class="ico">−</span><b>Ganho −3 dB<small>na seleção ou na pista</small></b></button>'
    + '<button class="vm-fx" data-edit="normalizar"><span class="ico">⇕</span><b>Normalizar<small>pico em −1 dBFS</small></b></button>'
    + '<button class="vm-fx" data-edit="silencio"><span class="ico">▭</span><b>Silenciar<small>zera a seleção</small></b></button>'
    + '</div>'
    + '<button class="vm-fx largo" id="vm-fx-colecao" style="margin-top:10px"><span class="ico">✦</span>'
    + '<span class="txt"><b>Coleção completa</b><small>todos os efeitos do editor do computador</small></span><span class="seta">›</span></button>'
    + '</div>'

    + '<div class="vm-folha" id="vm-f-medir"><h3>Medir</h3><p>O que o aparelho mediu do áudio aberto.</p><div id="vm-medidas"><span class="vm-vazio">Abra um áudio primeiro.</span></div>'
    + '<button class="vm-botao" id="vm-medir-agora"><span class="ico">◍</span><span><b>Medir agora</b></span></button></div>'

    + '<div class="vm-folha vm-cheia" id="vm-f-exportar">'
    + '<div class="vm-cab"><h3>Exportar</h3><button id="vm-exp-fechar" aria-label="Fechar">✕</button></div>'
    + '<p class="vm-sub" id="vm-exp-dica">O arquivo não sai do seu aparelho.</p>'
    + '<button class="vm-formato" id="vm-exp-wav"><span class="ico">W</span><span class="txt"><b>WAV</b>'
    + '<small id="vm-exp-tam">—</small></span><span class="seta">↧</span></button>'
    + '<button class="vm-formato" id="vm-exp-mp3"><span class="ico">3</span><span class="txt"><b>MP3</b>'
    + '<small id="vm-exp-mp3-tam">—</small></span><span class="seta">↧</span></button>'
    + '<button class="vm-formato" id="vm-exp-ogg"><span class="ico">O</span><span class="txt"><b>OGG Vorbis</b>'
    + '<small id="vm-exp-ogg-tam">—</small></span><span class="seta">↧</span></button>'
    + '<p class="vm-sub" style="margin:18px 0 8px">Enviar para o DJ-VULCÃO</p>'
    + '<div class="vm-decks">'
    + '<button id="vm-exp-a"><span class="ico">◐</span>Deck A</button>'
    + '<button class="b" id="vm-exp-b"><span class="ico">◑</span>Deck B</button>'
    + '</div>'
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
    if (window.__estiloEstudio) document.head.appendChild(window.__estiloEstudio);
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
    var raizEl = document.getElementById('vm');
    if (raizEl) raizEl.classList.toggle('modo-estudio', editor);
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
        var bloco = 1152, pedacos = [];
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
        marcarAcao('deck');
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
      marcarAcao('eq');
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


  // ======================================================================
  // ESTÚDIO: a tela do editor copiada da referência (3 pistas de verdade)
  // ======================================================================
  var CORES_PISTA = ['#ff6a00', '#3ddc84', '#ffc247', '#2ee6d6', '#c9a6ff', '#ff8ad4'];
  var NOMES_PISTA = ['Vocal Main', 'Background Music', 'SFX - Transition'];
  var faixas = [];
  var selecionada = 0;
  var ferramenta = 'snap';
  var laco = 0;

  var CSS_ESTUDIO = ''
    + '#vm-editor{padding:0;background:#000;display:flex;flex-direction:column;flex:1 1 auto;min-height:0}'
    + '#vm-editor .ed-topo{display:flex;align-items:center;padding:10px 14px 6px;background:#000}'
    + '#vm-editor .ed-topo button{background:none;border:0;color:#eaf1fa;font-size:19px;padding:4px 6px}'
    + '#vm-editor .ed-marca{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:8px;margin-right:26px}'
    + '#vm-editor .ed-logo{width:26px;height:26px;border-radius:8px;background:none;overflow:hidden;display:flex;align-items:center;justify-content:center}'
    + '#vm-editor .ed-logo img{width:26px;height:26px;display:block}'
    + '#vm-editor .ed-logo-v{width:26px;height:26px;border-radius:8px;background:linear-gradient(160deg,#ff6a00,#ff9b3d);'
    + 'display:flex;align-items:center;justify-content:center;color:#0b0a09;font-weight:800;font-size:14px}'
    + '#vm-editor .ed-nome{font-size:19px;font-weight:700;letter-spacing:-.02em;color:#f2f7fd}'
    + '#vm-editor .ed-arquivo{display:flex;align-items:center;gap:2px;padding:2px 10px 8px;background:#000;border-bottom:1px solid #1a1a1a}'
    + '#vm-editor .ed-nomearq{flex:1 1 auto;text-align:left;background:none;border:0;color:#e7eef7;font:inherit;font-size:14px;'
    + 'padding:6px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#vm-editor .ed-ic{background:none;border:0;color:#c8d6e6;font-size:16px;padding:6px 8px;line-height:1}'
    + '#vm-editor{position:relative}'
    + '#vm-editor .ed-regua{position:relative;height:26px;background:#0a0a0a;border-bottom:1px solid #1a1a1a;padding-left:96px}'
    + '#vm-editor .ed-agulha{position:absolute;width:1.5px;background:#fff;pointer-events:none;z-index:6;left:0;top:0}'
    + '#vm-editor #ed-regua-cv{display:block;width:100%;height:100%}'
    + '#vm-editor .ed-cabeca{position:absolute;top:0;bottom:0;width:2px;background:#fff;pointer-events:none;z-index:7}'
    + '#vm-editor .ed-cabeca::before{content:"";position:absolute;top:0;left:-6px;width:14px;height:10px;'
    + 'background:#fff;clip-path:polygon(0 0,100% 0,50% 100%)}'
    + '#vm-editor .ed-pistas{flex:1 1 auto;min-height:0;overflow-y:auto;background:#000;display:flex;flex-direction:column}'
    + '.ed-pista{border-bottom:1px solid #1a1a1a;flex:0 0 auto;height:clamp(112px, 35vw, 190px);overflow:hidden;display:flex;flex-direction:column}'
    + '.ed-cab{display:flex;align-items:center;gap:8px;padding:6px 8px;background:#0d0d0d;flex:0 0 30px;height:30px}'
    + '.ed-pista.sel .ed-cab{background:#1a1208;box-shadow:inset 3px 0 0 #ff6a00}'
    + '.ed-cab .ed-seta{width:26px;height:22px;border-radius:6px;border:0;display:flex;align-items:center;justify-content:center;font-size:11px}'
    + '.ed-cab .ed-onda{color:#9fb3c8;font-size:13px}'
    + '.ed-cab .ed-titulo{flex:1 1 auto;font-size:13.5px;color:#eef4fb;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ed-cab button.ed-acao{background:none;border:0;color:#c3d2e2;font-size:14px;padding:2px 4px;line-height:1}'
    + '.ed-corpo{position:relative;background:#050505;flex:1 1 auto;min-height:0}'
    + '.ed-corpo canvas{display:block;width:100%;height:100%}'
    + '.ed-pe{display:flex;align-items:center;gap:8px;padding:5px 10px 8px;background:#0a0a0a}'
    + '.ed-ms{display:flex;gap:4px}'
    + '.ed-ms button{width:24px;height:20px;border-radius:5px;border:1px solid #262626;background:#141414;color:#cfcfcf;font-size:10.5px;font-weight:600;padding:0}'
    + '.ed-ms button.mon{background:#ff6a00;border-color:#ff6a00;color:#0a0a0a}'
    + '.ed-ms button.sol{background:#3ddc84;border-color:#3ddc84;color:#04140a}'
    + '.ed-pan{position:relative;flex:1 1 auto;height:16px}'
    + '.ed-pan .trilho{position:absolute;left:0;right:0;top:7px;height:2px;background:#262626;border-radius:2px}'
    + '.ed-pan .pino{position:absolute;top:3px;width:10px;height:10px;border-radius:50%;background:#eaeaea;transform:translateX(-5px)}'
    + '.ed-db{width:52px;text-align:right;font-size:11px;color:#8f8f8f;font-variant-numeric:tabular-nums}'
    + '.ed-ferramentas{display:flex;gap:6px;padding:10px 8px;background:#000;border-top:1px solid #1a1a1a}'
    + '.ed-ferramentas button{flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:3px;background:#1a2433;'
    + 'border:1px solid #22303f;border-radius:10px;color:#dce8f4;font:inherit;font-size:9.5px;padding:7px 2px}'
    + '.ed-ferramentas button .ico{font-size:15px;line-height:1}'
    + '.ed-ferramentas button.ativa{background:#1b1207;border-color:#ff6a00;color:#ff6a00}'
    + '.ed-status{display:flex;align-items:center;gap:8px;padding:6px 12px;background:#000;font-size:11px;color:#9a9a9a}'
    + '.ed-status b{font-weight:500;font-variant-numeric:tabular-nums;color:#ededed}'
    + '.ed-status .fmt{margin-left:auto;color:#7d7d7d}'
    + '.ed-status canvas{width:74px;height:16px;display:block}'
    + '.ed-transporte{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px 10px;background:#000}'
    + '.ed-transporte button{flex:1 1 0;height:44px;border-radius:14px;border:1px solid #232323;background:#111111;color:#ededed;font-size:16px}'
    + '.ed-transporte button.rec{border:3px solid #ff6a00;border-radius:50%;color:#ff6a00;font-size:18px;flex:0 0 56px;height:56px}'
    + '.ed-transporte button.rec.gravando{background:#ff6a00;border-color:#ff6a00;color:#0a0a0a}'
    + '#vm-abas{background:#000;border-top:1px solid #1a1a1a}'
    + '#vm-abas button{color:#6f6f6f}'
    + '#vm-abas button.ativa{color:#ff6a00}'
    + '#vm-corpo.modo-editor{display:flex;flex-direction:column;overflow:hidden;padding:0}'
    + '#vm.modo-estudio #vm-topo{display:none}'
    + '.vm-cheia{top:0!important;overflow-y:auto;border-radius:0!important;max-height:100%!important;padding:calc(12px + env(safe-area-inset-top)) 16px calc(20px + env(safe-area-inset-bottom))!important;display:flex;flex-direction:column;background:#000}'
    + '.vm-cheia .vm-cab{display:flex;align-items:center;gap:12px;margin-bottom:4px}'
    + '.vm-cheia .vm-cab h3{margin:0;flex:1 1 auto;font-size:22px;letter-spacing:-.01em;text-transform:none;color:#f2f2f2;font-weight:700}'
    + '.vm-cheia .vm-cab button{background:#141414;border:1px solid #232323;border-radius:12px;width:36px;height:36px;color:#eaeaea;font-size:17px}'
    + '.vm-cheia .vm-sub{color:#8a8a8a;font-size:12.5px;margin:0 0 16px}'
    + '.vm-grade{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
    + '.vm-fx{background:#0d0d0d;border:1px solid #202020;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px;color:#eaeaea;font:inherit;text-align:left;min-height:104px}'
    + '.vm-fx .ico{width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:17px;background:#1a1207;color:#ff6a00}'
    + '.vm-fx.verde .ico{background:#0b1a11;color:#3ddc84}'
    + '.vm-fx b{font-size:14px;font-weight:600}'
    + '.vm-fx small{display:block;color:#7d7d7d;font-size:11px;margin-top:2px;line-height:1.25}'
    + '.vm-fx.largo{grid-column:1 / -1;flex-direction:row;align-items:center;gap:14px;min-height:0}'
    + '.vm-fx.largo .txt{flex:1 1 auto}'
    + '.vm-fx.largo .seta{color:#5a5a5a;font-size:18px}'
    + '.vm-fx:active{background:#141414}'
    + '.vm-formato{display:flex;align-items:center;gap:14px;background:#0d0d0d;border:1px solid #202020;border-radius:18px;padding:16px;color:#eaeaea;font:inherit;text-align:left;width:100%;margin-bottom:10px}'
    + '.vm-formato .ico{width:40px;height:40px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:#1a1207;color:#ff6a00;font-size:18px;font-weight:700}'
    + '.vm-formato .txt{flex:1 1 auto}'
    + '.vm-formato b{font-size:15px;font-weight:600;display:block}'
    + '.vm-formato small{color:#7d7d7d;font-size:11.5px}'
    + '.vm-formato .seta{color:#ff6a00;font-size:18px}'
    + '.vm-decks{display:flex;gap:10px;margin-top:6px}'
    + '.vm-decks button{flex:1 1 0;border-radius:16px;padding:16px 10px;font:inherit;font-size:13px;font-weight:600;border:1px solid #202020;background:#0d0d0d;color:#eaeaea;display:flex;flex-direction:column;align-items:center;gap:6px}'
    + '.vm-decks button .ico{font-size:18px;color:#ff6a00}'
    + '.vm-decks button.b .ico{color:#3ddc84}'
    + '.vm-canal{background:#0d0d0d;border:1px solid #202020;border-radius:18px;padding:14px;margin-bottom:10px}'
    + '.vm-canal .topo{display:flex;align-items:center;gap:9px;margin-bottom:10px}'
    + '.vm-canal .ponto{width:10px;height:10px;border-radius:3px}'
    + '.vm-canal .nome{flex:1 1 auto;font-size:14px;color:#eaeaea;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.vm-canal .db{font-size:12px;color:#9a9a9a;font-variant-numeric:tabular-nums}'
    + '.vm-canal .fader{position:relative;height:34px;display:flex;align-items:center}'
    + '.vm-canal .nivel{position:absolute;left:0;right:0;top:14px;height:6px;border-radius:3px;background:#1a1a1a;overflow:hidden}'
    + '.vm-canal .nivel i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3ddc84,#3ddc84 70%,#ffd23d 88%,#ff6a00);border-radius:3px;transition:width .08s linear}'
    + '.vm-canal input[type=range]{position:relative;z-index:2;-webkit-appearance:none;appearance:none;width:100%;height:34px;background:transparent}'
    + '.vm-canal input[type=range]::-webkit-slider-runnable-track{height:6px;background:transparent}'
    + '.vm-canal input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#f0f0f0;margin-top:-8px;box-shadow:0 2px 8px rgba(0,0,0,.6)}'
    + '.vm-canal .pe{display:flex;align-items:center;gap:8px;margin-top:8px}'
    + '.vm-canal .pe .rot{font-size:10.5px;color:#6f6f6f;letter-spacing:.06em}'
    + '.vm-canal .pe input[type=range]{height:22px}'
    + '.vm-canal .pe input[type=range]::-webkit-slider-runnable-track{height:3px;background:#242424;border-radius:2px}'
    + '.vm-canal .pe input[type=range]::-webkit-slider-thumb{width:14px;height:14px;margin-top:-6px;background:#3ddc84}'
    + '.vm-canal .ms{display:flex;gap:6px}'
    + '.vm-canal .ms button{width:30px;height:26px;border-radius:8px;border:1px solid #262626;background:#141414;color:#cfcfcf;font-size:11px;font-weight:700}'
    + '.vm-canal .ms button.mon{background:#ff6a00;border-color:#ff6a00;color:#0a0a0a}'
    + '.vm-canal .ms button.sol{background:#3ddc84;border-color:#3ddc84;color:#04140a}'
    + '.vm-canal.mudo{opacity:.55}'
    + '#vm.modo-estudio #vm-transp{display:none}'
    + '#vm.modo-estudio #vm-corpo{display:flex;flex-direction:column;overflow:hidden;padding:0}'
    + '.ed-cab{gap:0;padding:0}'
    + '.ed-cab .ed-seta{width:34px;height:30px;border-radius:0;border:0;font-size:11px;flex:0 0 auto}'
    + '.ed-cab .ed-ondaic{width:34px;height:30px;display:flex;align-items:center;justify-content:center;color:#8a8a8a;font-size:13px;border-left:1px solid #1a1a1a;flex:0 0 auto}'
    + '.ed-cab .ed-titulo{padding:0 8px}'
    + '.ed-cab button.ed-acao{width:34px;height:30px;border-left:1px solid #1a1a1a;display:flex;align-items:center;justify-content:center}'
    + '.ed-linha{display:flex;align-items:stretch;flex:1 1 auto;min-height:0}'
    + '.ed-lado{width:96px;flex:0 0 auto;background:#0a0a0a;border-right:1px solid #1a1a1a;padding:7px 8px 6px;display:flex;flex-direction:column;gap:6px;justify-content:center}'
    + '.ed-lado .ed-ms{display:flex;gap:4px}'
    + '.ed-lado .ed-ms button{width:26px;height:22px}'
    + '.ed-lado input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:14px;background:transparent}'
    + '.ed-lado input[type=range]::-webkit-slider-runnable-track{height:2px;background:#2a2a2a;border-radius:2px}'
    + '.ed-lado input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;border-radius:50%;background:#e6e6e6;margin-top:-4.5px}'
    + '.ed-lado .ed-db{width:auto;text-align:left;font-size:10.5px;color:#8f8f8f}'
    + '.ed-corpo{border-left:0}'
    + '.ed-maispista{flex:1 1 auto;margin:10px;background:#070707;border:1px dashed #242424;border-radius:12px;'
    + 'color:#7d7d7d;font:inherit;font-size:12.5px;padding:12px;min-height:64px}';

  var estiloEstudio = document.createElement('style');
  estiloEstudio.textContent = CSS_ESTUDIO;
  window.__estiloEstudio = estiloEstudio;
  document.head.appendChild(estiloEstudio);

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }

  function novaFaixa(i) {
    return { nome: NOMES_PISTA[i] || ('Pista ' + (i + 1)), cor: CORES_PISTA[i] || '#3b9dff', canais: null, ganho: 0, pan: 0, mute: false, solo: false };
  }

  function faixaAtual() { return faixas[selecionada] || null; }

  function montarEstudio() {
    var sec = $('vm-editor');
    if (!sec) return;
    sec.innerHTML = ''
      + '<div class="ed-topo"><button id="ed-menu" class="ed-menu" aria-label="Menu">' + IC.menu + '</button>'
      + '<div class="ed-marca"><span class="ed-logo"><img src="lobo.svg" alt="Vulcão"></span><span class="ed-nome">vulcão</span></div></div>'
      + '<div class="ed-arquivo"><button class="ed-nomearq" id="ed-arquivo-nome">Projeto do Vulcão <span class="ed-setaq">' + IC.baixo + '</span></button>'
      + '<button class="ed-ic" id="ed-compartilhar" aria-label="Exportar">' + IC.share + '</button>'
      + '<button class="ed-ic" id="ed-config" aria-label="Ajustes">' + IC.gear + '</button>'
      + '<button class="ed-ic ed-div" id="ed-desfazer" aria-label="Desfazer">' + IC.undo + '</button>'
      + '<button class="ed-ic" id="ed-refazer" aria-label="Refazer">' + IC.redo + '</button></div>'
      + '<div class="ed-regua"><canvas id="ed-regua-cv"></canvas><div class="ed-cabeca" id="ed-cabeca"></div></div>'
      + '<div class="ed-pistas" id="ed-pistas"></div>'
      + '<div class="ed-ferramentas" id="ed-ferramentas">'
      + '<button data-fer="cortar"><span class="ico">' + IC.fer.cortar + '</span>Cortar</button>'
      + '<button data-fer="dividir"><span class="ico">' + IC.fer.dividir + '</span>Dividir</button>'
      + '<button data-fer="aparar"><span class="ico">' + IC.fer.aparar + '</span>Aparar</button>'
      + '<button data-fer="copiar"><span class="ico">' + IC.fer.copiar + '</span>Copiar</button>'
      + '<button data-fer="colar"><span class="ico">' + IC.fer.colar + '</span>Colar</button>'
      + '<button data-fer="fx"><span class="ico">' + IC.fer.fx + '</span>FX</button>'
      + '<button data-fer="snap" class="ativa"><span class="ico">' + IC.fer.snap + '</span>Snap</button>'
      + '</div>'
      + '<div class="ed-status"><b id="ed-tempo">00:00.00 / 00:00.00</b><span class="fmt" id="ed-formato">44,1 kHz · 24-bit</span>'
      + '<canvas id="ed-medidor" width="148" height="32"></canvas></div>'
      + '<div class="ed-transporte">'
      + '<button id="ed-prev" aria-label="Início">' + IC.tr.inicio + '</button>'
      + '<button id="ed-play" aria-label="Tocar">' + IC.tr.tocar + '</button>'
      + '<button id="ed-rec" class="rec" aria-label="Gravar">' + IC.tr.rec + '</button>'
      + '<button id="ed-stop" aria-label="Parar">' + IC.tr.parar + '</button>'
      + '<button id="ed-loop" aria-label="Repetir">' + IC.tr.loop + '</button>'
      + '</div>'
      + '<div class="ed-agulha" id="ed-agulha"></div>';
    ligarEstudio();
    desenharPistas();
    atualizarEstudio();
  }

  function desenharPistas() {
    var alvo = $('ed-pistas');
    if (!alvo) return;
    alvo.innerHTML = '';
    faixas.forEach(function (f, i) {
      var bloco = h('div', 'ed-pista' + (i === selecionada ? ' sel' : ''));
      bloco.dataset.i = i;
      var cab = h('div', 'ed-cab');
      var seta = h('button', 'ed-seta');
      seta.style.background = f.cor;
      seta.style.color = '#0a0a0a';
      seta.innerHTML = IC.baixo;
      cab.appendChild(seta);
      var ond = h('span', 'ed-ondaic'); ond.innerHTML = XPI.medidor; cab.appendChild(ond);
      var t = h('span', 'ed-titulo', f.nome);
      cab.appendChild(t);
      var dup = h('button', 'ed-acao', ''); dup.innerHTML = IC.fer.copiar;
      dup.title = 'Duplicar a pista';
      dup.addEventListener('click', function (ev) { ev.stopPropagation(); duplicarFaixa(i); });
      cab.appendChild(dup);
      var x = h('button', 'ed-acao', ''); x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      x.title = 'Fechar a pista';
      x.addEventListener('click', function (ev) { ev.stopPropagation(); fecharFaixa(i); });
      cab.appendChild(x);
      cab.addEventListener('click', function () { selecionarFaixa(i); });
      bloco.appendChild(cab);

      var linha = h('div', 'ed-linha');
      var lado = h('div', 'ed-lado');
      var ms = h('div', 'ed-ms');
      var m = h('button', f.mute ? 'mon' : '', 'M');
      m.addEventListener('click', function (ev) { ev.stopPropagation(); f.mute = !f.mute; desenharPistas(); });
      var sbtn = h('button', f.solo ? 'sol' : '', 'S');
      sbtn.addEventListener('click', function (ev) { ev.stopPropagation(); f.solo = !f.solo; desenharPistas(); });
      ms.appendChild(m); ms.appendChild(sbtn);
      lado.appendChild(ms);
      var vol = document.createElement('input');
      vol.type = 'range'; vol.min = '-30'; vol.max = '12'; vol.step = '0.5'; vol.value = String(f.ganho);
      vol.addEventListener('input', function () {
        f.ganho = parseFloat(vol.value);
        db.textContent = (f.ganho > 0 ? '+' : '') + f.ganho.toFixed(1).replace('.', ',') + ' dB';
      });
      lado.appendChild(vol);
      var db = h('span', 'ed-db', (f.ganho > 0 ? '+' : '') + f.ganho.toFixed(1).replace('.', ',') + ' dB');
      lado.appendChild(db);
      linha.appendChild(lado);

      var corpo = h('div', 'ed-corpo');
      var cv = document.createElement('canvas');
      cv.dataset.i = i;
      corpo.appendChild(cv);
      linha.appendChild(corpo);
      bloco.appendChild(linha);
      alvo.appendChild(bloco);
    });
    var mais = h('button', 'ed-maispista', '＋ acrescentar pista');
    mais.addEventListener('click', function () {
      if (faixas.length >= 6) { aviso('Seis pistas é o limite aqui.'); return; }
      faixas.push(novaFaixa(faixas.length));
      selecionada = faixas.length - 1;
      canais = faixas[selecionada].canais;
      desenharPistas(); atualizarEstudio();
    });
    alvo.appendChild(mais);
    requestAnimationFrame(function () { desenharOndas(); desenharRegua(); });
  }

  function selecionarFaixa(i) {
    selecionada = i;
    canais = faixas[i] ? faixas[i].canais : null;
    desenharPistas();
    atualizarEstudio();
  }

  function duplicarFaixa(i) {
    if (faixas.length >= 6) return;
    var f = faixas[i];
    var nova = novaFaixa(faixas.length);
    nova.nome = f.nome + ' cópia';
    nova.canais = f.canais ? f.canais.map(function (c) { return new Float32Array(c); }) : null;
    faixas.splice(i + 1, 0, nova);
    selecionada = i + 1;
    canais = faixas[selecionada].canais;
    desenharPistas(); atualizarEstudio();
  }

  function fecharFaixa(i) {
    if (faixas.length <= 1) { aviso('Deixe pelo menos uma pista.'); return; }
    faixas.splice(i, 1);
    selecionada = Math.min(selecionada, faixas.length - 1);
    canais = faixas[selecionada].canais;
    desenharPistas(); atualizarEstudio();
  }

  function janelaTempo() {
    var d = duracaoTotal();
    if (!d) return { ini: 0, fim: 1 };
    var w = d / zoom;
    var ini = 0;
    if (zoom > 1) ini = Math.min(Math.max(0, posPlay - w * 0.35), Math.max(0, d - w));
    return { ini: ini, fim: ini + w };
  }

  function duracaoTotal() {
    var d = 0;
    faixas.forEach(function (f) { if (f.canais && f.canais[0]) d = Math.max(d, f.canais[0].length / taxa); });
    return d;
  }

  function pilula(x2, x, y, w, hh, cor) {
    x2.fillStyle = cor;
    var r = Math.min(hh / 2, w / 2);
    if (x2.roundRect) { x2.beginPath(); x2.roundRect(x - w / 2, y, w, hh, r); x2.fill(); }
    else x2.fillRect(x - w / 2, y, w, hh);
  }

  function desenharOndas() {
    var j = janelaTempo();
    Array.prototype.forEach.call(document.querySelectorAll('#ed-pistas canvas'), function (cv) {
      var i = Number(cv.dataset.i);
      var f = faixas[i];
      if (!f) return;
      var r = cv.getBoundingClientRect();
      if (!r.width) return;
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      var x2 = cv.getContext('2d'), w = cv.width, hh = cv.height, meio = hh / 2;
      x2.clearRect(0, 0, w, hh);
      x2.fillStyle = '#050505';
      x2.fillRect(0, 0, w, hh);
      x2.strokeStyle = 'rgba(255,255,255,.06)';
      x2.lineWidth = Math.max(1, dpr / 2);
      x2.beginPath(); x2.moveTo(0, meio); x2.lineTo(w, meio); x2.stroke();
      // grade vertical alinhada a regua
      var gdur = j.fim - j.ini || 1;
      var gp = gdur >= 20 ? [5, 10, 15, 30, 60, 120, 300] : [0.5, 1, 2, 5];
      var gps = gp[0];
      for (var gk = 0; gk < gp.length; gk++) { gps = gp[gk]; if (gdur / gps <= 9) break; }
      x2.fillStyle = 'rgba(255,255,255,.06)';
      for (var gt = Math.floor(j.ini / gps) * gps; gt <= j.fim + 1e-6; gt += gps) {
        var gx = ((gt - j.ini) / gdur) * w;
        if (gx >= 0 && gx <= w) x2.fillRect(Math.round(gx), 0, Math.max(1, Math.round(dpr / 2)), hh);
      }
      if (!f.canais) {
        x2.fillStyle = '#3a3a3a';
        x2.font = (10 * dpr) + 'px system-ui,sans-serif';
        x2.textAlign = 'center';
        x2.fillText('pista vazia · toque para abrir um áudio', w / 2, meio + 3 * dpr);
        return;
      }
      var n = f.canais[0].length;
      var i0 = Math.floor(j.ini * taxa), i1 = Math.min(n, Math.ceil(j.fim * taxa));
      var passos = Math.max(1, Math.floor(w));
      var cor = f.mute ? '#4a4a4a' : f.cor;

      // seleção (antes da onda, para a onda ficar por cima)
      var xa = 0, xb = 0, temSel = !!(sel && i === selecionada);
      if (temSel) {
        xa = ((sel.a - j.ini) / (j.fim - j.ini || 1)) * w;
        xb = ((sel.b - j.ini) / (j.fim - j.ini || 1)) * w;
        x2.fillStyle = 'rgba(255,255,255,.15)';
        x2.fillRect(xa, 0, Math.max(1, xb - xa), hh);
      }

      // onda: pico (translúcido) + miolo RMS (mais claro)
      var picos = new Float32Array(passos), mios = new Float32Array(passos);
      for (var x = 0; x < passos; x++) {
        var a = i0 + Math.floor((i1 - i0) * x / passos);
        var b = i0 + Math.floor((i1 - i0) * (x + 1) / passos);
        if (b <= a) b = a + 1;
        var max = 0, soma = 0, cont = 0;
        for (var c = 0; c < f.canais.length; c++) {
          var ch = f.canais[c];
          for (var k = a; k < b; k++) {
            var v = ch[k] || 0;
            var av = v < 0 ? -v : v;
            if (av > max) max = av;
            soma += v * v; cont++;
          }
        }
        picos[x] = max;
        mios[x] = Math.sqrt(soma / Math.max(1, cont));
      }
      var alt = meio - 2 * dpr;
      x2.fillStyle = cor;
      x2.globalAlpha = 0.55;
      for (var x3 = 0; x3 < passos; x3++) {
        var h2 = Math.max(0.6 * dpr, picos[x3] * alt);
        x2.fillRect(x3, meio - h2, 1, h2 * 2);
      }
      x2.globalAlpha = 1;
      x2.fillStyle = cor;
      for (var x4 = 0; x4 < passos; x4++) {
        var h3 = Math.max(0.5 * dpr, mios[x4] * alt);
        x2.fillRect(x4, meio - h3, 1, h3 * 2);
      }

      // alças em pílula nos quatro cantos da seleção
      if (temSel) {
        var corSel = '#ff8a33';
        var lw = 26 * dpr, lh = 7 * dpr;
        pilula(x2, xa, 3 * dpr, lw, lh, corSel);
        pilula(x2, xb, 3 * dpr, lw, lh, corSel);
        pilula(x2, xa, hh - 10 * dpr, lw, lh, corSel);
        pilula(x2, xb, hh - 10 * dpr, lw, lh, corSel);
        x2.strokeStyle = corSel;
        x2.lineWidth = Math.max(1, dpr);
        x2.beginPath(); x2.moveTo(xa, 0); x2.lineTo(xa, hh); x2.stroke();
        x2.beginPath(); x2.moveTo(xb, 0); x2.lineTo(xb, hh); x2.stroke();
      }

      // a cabeça de reprodução é a agulha branca única, desenhada por cima (DOM)
    });
  }

  function desenharRegua() {
    var cv = $('ed-regua-cv');
    if (!cv) return;
    var r = cv.getBoundingClientRect();

    if (!r.width) return;
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    var x2 = cv.getContext('2d'), w = cv.width, hh = cv.height;
    x2.clearRect(0, 0, w, hh);
    x2.fillStyle = '#0a0a0a';
    x2.fillRect(0, 0, w, hh);
    var j = janelaTempo();
    var dur = j.fim - j.ini || 1;
    var passos = dur >= 20 ? [5, 10, 15, 30, 60, 120, 300] : [0.5, 1, 2, 5];
    var passo = passos[0];
    for (var i = 0; i < passos.length; i++) { passo = passos[i]; if (dur / passo <= 9) break; }
    x2.fillStyle = '#b9b9b9';
    x2.font = (10 * dpr) + 'px system-ui,sans-serif';
    x2.textAlign = 'center';
    var t0 = Math.floor(j.ini / passo) * passo;
    for (var t = t0; t <= j.fim + 1e-6; t += passo) {
      var x = ((t - j.ini) / dur) * w;
      if (x < 0 || x > w) continue;
      x2.fillStyle = 'rgba(255,255,255,.35)';
      x2.fillRect(x - 0.5 * dpr, hh - 7 * dpr, dpr, 7 * dpr);
      x2.fillStyle = '#b9b9b9';
      var mm = Math.floor(t / 60), ss = Math.round(t % 60);
      var rot = mm + ':' + (ss < 10 ? '0' : '') + ss;
      var px = Math.min(w - 16 * dpr, Math.max(16 * dpr, x));
      x2.fillText(rot, px, hh - 10 * dpr);
      // marcas menores
      for (var k = 1; k < 5; k++) {
        var xm = x + (passo * k / 5 / dur) * w;
        if (xm > w) break;
        x2.fillStyle = 'rgba(255,255,255,.16)';
        x2.fillRect(xm - 0.5 * dpr, hh - 4 * dpr, dpr, 4 * dpr);
      }
    }
    var r2 = cv.getBoundingClientRect();
    var xpc = Math.max(0, Math.min(r2.width - 1, ((posPlay - j.ini) / dur) * r2.width));
    var cab = $('ed-cabeca');
    if (cab) cab.style.left = Math.round(96 + xpc) + 'px';
    var ag = $('ed-agulha');
    var sec = $('vm-editor');
    if (ag && sec) {
      var rr = sec.getBoundingClientRect();
      var regua = sec.querySelector('.ed-regua').getBoundingClientRect();
      var pistas = sec.querySelector('.ed-pistas').getBoundingClientRect();
      var ult = document.querySelectorAll('#ed-pistas .ed-pista');
      var fimY = pistas.bottom;
      if (ult.length) fimY = Math.min(fimY, ult[ult.length - 1].getBoundingClientRect().bottom);
      ag.style.left = Math.round(96 + xpc) + 'px';
      ag.style.top = Math.round(regua.top - rr.top) + 'px';
      ag.style.height = Math.round(fimY - regua.top) + 'px';
    }
  }

  function fmtTempo(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), s = t - m * 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s.toFixed(2);
  }

  function atualizarEstudio() {
    var d = duracaoTotal();
    var el = $('ed-tempo');
    if (el) el.textContent = fmtTempo(posPlay) + ' / ' + fmtTempo(d);
    var fm = $('ed-formato');
    if (fm) fm.textContent = (taxa / 1000).toFixed(1).replace('.', ',') + ' kHz · 24-bit';
    var arq = $('ed-arquivo-nome');
    if (arq) arq.textContent = (nome || 'Projeto do Vulcão') + ' ⌄';
    if ($('vm-nome')) $('vm-nome').textContent = nome || 'ÁUDIO';
  }

  function medidorNivel() {
    var cv = $('ed-medidor');
    if (!cv) return;
    var x2 = cv.getContext('2d'), w = cv.width, hh = cv.height;
    x2.clearRect(0, 0, w, hh);
    var n = 32, larg = w / n;
    var nivel = 0;
    if (tocando && faixas.length) {
      var f = faixas[selecionada];
      if (f && f.canais) {
        var p = Math.floor(posPlay * taxa);
        for (var i = 0; i < 64; i++) {
          var v = Math.abs(f.canais[0][p + i * 8] || 0);
          if (v > nivel) nivel = v;
        }
      }
    }
    var acesos = Math.round(nivel * n * 1.4);
    for (var k = 0; k < n; k++) {
      var cor = k > n * 0.85 ? '#ff4d3d' : (k > n * 0.6 ? '#ffd23d' : '#38d05a');
      x2.fillStyle = k < acesos ? cor : '#20303f';
      x2.fillRect(k * larg, 0, Math.max(1, larg - 1), hh);
    }
  }

  function mixar() {
    var d = duracaoTotal();
    if (!d) return null;
    var n = Math.round(d * taxa);
    var solista = faixas.some(function (f) { return f.solo; });
    var out = [new Float32Array(n), new Float32Array(n)];
    faixas.forEach(function (f) {
      if (!f.canais || f.mute || (solista && !f.solo)) return;
      var g = Math.pow(10, f.ganho / 20);
      var gl = g * (f.pan > 0 ? 1 - f.pan : 1), gr = g * (f.pan < 0 ? 1 + f.pan : 1);
      for (var c = 0; c < f.canais.length; c++) {
        var ch = f.canais[c];
        var alvo = (c === 0 || f.canais.length === 1) ? 0 : 1;
        for (var i = 0; i < ch.length && i < n; i++) {
          if (f.canais.length === 1) { out[0][i] += ch[i] * gl; out[1][i] += ch[i] * gr; }
          else out[alvo][i] += ch[i] * (alvo === 0 ? gl : gr);
        }
      }
    });
    return out;
  }

  function desenhar() { desenharOndas(); desenharRegua(); medidorNivel(); }

  function parar() {
    if (fonte) { try { fonte.stop(); } catch (e) {} fonte = null; }
    if (fontes && fontes.length) { fontes.forEach(function (f) { try { f.stop(); } catch (e) {} }); }
    fontes = [];
    tocando = false;
    var b = $('ed-play'); if (b) b.textContent = '▶';
  }

  var fontes = [];

  function tocar() {
    if (!faixas.length || !duracaoTotal()) return;
    if (tocando) { parar(); return; }
    var ctx2 = audioCtx();
    if (ctx2.state === 'suspended') ctx2.resume();
    var d = duracaoTotal();
    var n = Math.round(d * taxa);
    var solista = faixas.some(function (f) { return f.solo; });
    fontes = [];
    var comecou = false;
    faixas.forEach(function (f) {
      if (!f.canais || f.mute || (solista && !f.solo)) return;
      var buf = ctx2.createBuffer(f.canais.length, n, taxa);
      for (var c = 0; c < f.canais.length; c++) {
        var ch = f.canais[c];
        var dest = buf.getChannelData(c);
        dest.set(ch.subarray(0, Math.min(ch.length, n)));
      }
      var src = ctx2.createBufferSource();
      src.buffer = buf;
      var g = ctx2.createGain();
      g.gain.value = Math.pow(10, f.ganho / 20);
      var p = null;
      if (ctx2.createStereoPanner) { p = ctx2.createStereoPanner(); p.pan.value = f.pan; src.connect(g); g.connect(p); p.connect(ctx2.destination); }
      else { src.connect(g); g.connect(ctx2.destination); }
      var de = Math.min(posPlay, d - 0.02);
      src.start(0, de);
      comecou = true;
      fontes.push(src);
    });
    if (!comecou) { aviso('Todas as pistas estão mudas.'); return; }
    inicioPlay = ctx2.currentTime - posPlay;
    tocando = true;
    var b = $('ed-play'); if (b) b.textContent = '❚❚';
    (function laco2() {
      if (!tocando) return;
      posPlay = Math.min(duracaoTotal(), ctx2.currentTime - inicioPlay);
      desenhar(); atualizarEstudio();
      if (posPlay >= duracaoTotal() - 0.02) {
        if (laco) { posPlay = 0; parar(); tocar(); return; }
        parar(); posPlay = 0; desenhar(); atualizarEstudio(); return;
      }
      requestAnimationFrame(laco2);
    })();
  }

  function carregarBuffer(ab, nomeArq) {
    audioCtx().decodeAudioData(ab.slice(0)).then(function (buf) {
      var cs = [];
      for (var c = 0; c < buf.numberOfChannels; c++) cs.push(new Float32Array(buf.getChannelData(c)));
      taxa = buf.sampleRate;
      nome = nomeArq || 'áudio';
      if (!faixas.length) { faixas = [novaFaixa(0), novaFaixa(1), novaFaixa(2)]; selecionada = 0; }
      faixas[selecionada].canais = cs;
      faixas[selecionada].nome = nome.replace(/\.[^.]+$/, '');
      canais = cs;
      pilha = []; sel = null; posPlay = 0; tocando = false; zoom = 1;
      salvarRecente(nome);
      guardarRecente(ab.slice(0), nome);
      pintarRecentes();
      tela('vm-editor');
      if (window.VULCAO_OFICINA) { try { window.VULCAO_OFICINA.definirBuffer(ab.slice(0), nome); } catch (e) {} }
      desenharPistas();
      requestAnimationFrame(function () { desenhar(); atualizarEstudio(); });
    }).catch(function (e) {
      alert('Não deu para abrir este áudio: ' + (e && e.message ? e.message : 'formato não suportado'));
    });
  }

  function editar(acao) {
    var f = faixaAtual();
    if (!f || !f.canais) return;
    var s = faixaSel();
    if (acao === 'desfazer') {
      if (!pilha.length) return;
      f.canais = pilha.pop();
      canais = f.canais; sel = null; desenhar(); atualizarEstudio();
      return;
    }
    if (!s) { folha('vm-f-editar'); return; }
    var i0 = Math.floor(s.a * taxa), i1 = Math.min(f.canais[0].length, Math.ceil(s.b * taxa));
    instantaneo();
    f.canais = f.canais.map(function (ch) {
      if (acao === 'cortar' || acao === 'silencio') { for (var i = i0; i < i1; i++) ch[i] = 0; }
      else if (acao === 'fadein') { for (var i = i0; i < i1; i++) ch[i] *= (i - i0) / Math.max(1, i1 - i0); }
      else if (acao === 'fadeout') { for (var i = i0; i < i1; i++) ch[i] *= 1 - (i - i0) / Math.max(1, i1 - i0); }
      else if (acao === 'mais3' || acao === 'menos3') {
        var k = acao === 'mais3' ? Math.pow(10, 3 / 20) : Math.pow(10, -3 / 20);
        for (var i = i0; i < i1; i++) ch[i] = Math.max(-1, Math.min(1, ch[i] * k));
      } else if (acao === 'normalizar') {
        var pico = 0;
        for (var c = 0; c < f.canais.length; c++) {
          var cc = f.canais[c];
          for (var i = 0; i < cc.length; i++) { var v = Math.abs(cc[i]); if (v > pico) pico = v; }
        }
        var g = pico > 0 ? Math.pow(10, -1 / 20) / pico : 1;
        for (var i = 0; i < ch.length; i++) ch[i] = Math.max(-1, Math.min(1, ch[i] * g));
      }
      return ch;
    });
    if (acao === 'cortar' || acao === 'aparar') {
      f.canais = f.canais.map(function (ch) {
        var out = new Float32Array(ch.length - (i1 - i0));
        out.set(ch.subarray(0, i0), 0);
        out.set(ch.subarray(i1), i0);
        return out;
      });
      sel = null;
    }
    canais = f.canais;
    marcarAcao(acao);
    desenhar(); atualizarEstudio();
  }

  function dividir() {
    var f = faixaAtual(), s = faixaSel();
    if (!f || !f.canais || !s) { aviso('Marque um trecho para dividir.'); return; }
    var i0 = Math.floor(s.a * taxa);
    var esq = f.canais.map(function (c) { return new Float32Array(c.subarray(0, i0)); });
    var dir = f.canais.map(function (c) { return new Float32Array(c.subarray(i0)); });
    instantaneo();
    f.canais = esq;
    if (faixas.length < 6) {
      var nova = novaFaixa(faixas.length);
      nova.nome = f.nome + ' (2)';
      nova.canais = dir;
      faixas.splice(selecionada + 1, 0, nova);
    }
    canais = f.canais; sel = null;
    desenharPistas(); desenhar(); atualizarEstudio();
    aviso('Pista dividida em duas.');
  }

  var areaTransferencia = null;
  function copiar() {
    var f = faixaAtual(), s = faixaSel();
    if (!f || !f.canais) return;
    var i0 = s ? Math.floor(s.a * taxa) : 0;
    var i1 = s ? Math.ceil(s.b * taxa) : f.canais[0].length;
    areaTransferencia = f.canais.map(function (c) { return new Float32Array(c.subarray(i0, i1)); });
    aviso('Trecho copiado (' + fmtTempo((i1 - i0) / taxa) + ').');
  }

  function colar() {
    var f = faixaAtual();
    if (!areaTransferencia || !f) { aviso('Copie um trecho primeiro.'); return; }
    instantaneo();
    var pos = Math.floor((sel ? sel.a : posPlay) * taxa);
    var novo = areaTransferencia[0].length;
    f.canais = f.canais.map(function (ch, c) {
      var out = new Float32Array(ch.length + novo);
      out.set(ch.subarray(0, pos), 0);
      out.set(areaTransferencia[c] || areaTransferencia[0], pos);
      out.set(ch.subarray(pos), pos + novo);
      return out;
    });
    canais = f.canais;
    desenharPistas(); desenhar(); atualizarEstudio();
    aviso('Colado.');
  }

  function instantaneo() {
    var f = faixaAtual();
    if (!f || !f.canais) return;
    pilha.push(f.canais.map(function (c) { return new Float32Array(c); }));
    if (pilha.length > 20) pilha.shift();
  }

  function faixaSel() { return (sel && sel.b > sel.a) ? sel : null; }

  var lacoMixer = 0;

  function montarMixer() {
    var velha = $('vm-f-mix');
    if (velha) velha.remove();
    var f = document.createElement('div');
    f.className = 'vm-folha vm-cheia';
    f.id = 'vm-f-mix';
    var html = '<div class="vm-cab"><h3>Mixer</h3><button id="vm-mix-fechar" aria-label="Fechar">✕</button></div>'
      + '<p class="vm-sub">Volume, panorâmica e os botões M e S de cada pista.</p>';
    faixas.forEach(function (fa, i) {
      html += '<div class="vm-canal' + (fa.mute ? ' mudo' : '') + '" data-canal="' + i + '">'
        + '<div class="topo"><span class="ponto" style="background:' + fa.cor + '"></span>'
        + '<span class="nome">' + mxNomeCurto(fa.nome).replace(/[<>&]/g, '') + '</span>'
        + '<span class="db" id="mx-db-' + i + '">' + (fa.ganho > 0 ? '+' : '') + fa.ganho.toFixed(1).replace('.', ',') + ' dB</span></div>'
        + '<div class="fader"><div class="nivel"><i id="mx-nv-' + i + '"></i></div>'
        + '<input type="range" min="-30" max="12" step="0.5" value="' + fa.ganho + '" data-mx="g" data-i="' + i + '"></div>'
        + '<div class="pe"><span class="rot">PAN</span>'
        + '<input type="range" min="-1" max="1" step="0.05" value="' + fa.pan + '" data-mx="p" data-i="' + i + '">'
        + '<span class="rot" id="mx-pan-' + i + '">' + (fa.pan === 0 ? 'C' : (fa.pan < 0 ? 'L' + Math.round(-fa.pan * 100) : 'R' + Math.round(fa.pan * 100))) + '</span>'
        + '<span class="ms"><button data-mx-m="' + i + '" class="' + (fa.mute ? 'mon' : '') + '">M</button>'
        + '<button data-mx-s="' + i + '" class="' + (fa.solo ? 'sol' : '') + '">S</button></span></div></div>';
    });
    f.innerHTML = html;
    document.getElementById('vm').appendChild(f);

    Array.prototype.forEach.call(f.querySelectorAll('input[data-mx]'), function (inp) {
      inp.addEventListener('input', function () {
        var i = Number(inp.dataset.i);
        if (inp.dataset.mx === 'g') {
          faixas[i].ganho = parseFloat(inp.value);
          var d = $('mx-db-' + i);
          if (d) d.textContent = (faixas[i].ganho > 0 ? '+' : '') + faixas[i].ganho.toFixed(1).replace('.', ',') + ' dB';
        } else {
          faixas[i].pan = parseFloat(inp.value);
          var p = $('mx-pan-' + i);
          if (p) p.textContent = faixas[i].pan === 0 ? 'C' : (faixas[i].pan < 0 ? 'L' + Math.round(-faixas[i].pan * 100) : 'R' + Math.round(faixas[i].pan * 100));
        }
        desenharPistas();
      });
    });
    Array.prototype.forEach.call(f.querySelectorAll('[data-mx-m]'), function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.dataset.mxM);
        faixas[i].mute = !faixas[i].mute;
        b.classList.toggle('mon', faixas[i].mute);
        var c = f.querySelector('[data-canal="' + i + '"]');
        if (c) c.classList.toggle('mudo', faixas[i].mute);
        desenharPistas();
      });
    });
    Array.prototype.forEach.call(f.querySelectorAll('[data-mx-s]'), function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.dataset.mxS);
        faixas[i].solo = !faixas[i].solo;
        b.classList.toggle('sol', faixas[i].solo);
        desenharPistas();
      });
    });
    var fechar = f.querySelector('#vm-mix-fechar');
    if (fechar) fechar.addEventListener('click', function () { f.classList.remove('aberta'); });
    // medidores andando
    clearInterval(lacoMixer);
    lacoMixer = setInterval(function () {
      if (!f.classList.contains('aberta')) { clearInterval(lacoMixer); return; }
      faixas.forEach(function (fa, i) {
        var el = document.getElementById('mx-nv-' + i);
        if (!el) return;
        var nivel = 0;
        if (tocando && fa.canais && !fa.mute) {
          var p = Math.floor(posPlay * taxa);
          for (var k = 0; k < 32; k++) {
            var v = Math.abs(fa.canais[0][p + k * 32] || 0);
            if (v > nivel) nivel = v;
          }
        }
        el.style.width = Math.min(100, Math.round(nivel * 110)) + '%';
      });
    }, 90);
    return f;
  }

  function ligarEstudio() {
    var sec = $('vm-editor');
    if (!sec) return;
    $('ed-menu').addEventListener('click', function () { folha('vm-f-menu'); });
    // abas: Editor · Effects · Mixer · Export
    var abas = $('vm-abas');
    if (abas) {
      abas.innerHTML = '<button data-aba="editor" class="ativa"><span class="ico">' + ICO_ABA.editor + '</span>Editor</button>'
        + '<button data-aba="efeitos"><span class="ico">✦</span>Efeitos</button>'
        + '<button data-aba="mixer"><span class="ico">' + ICO_ABA.mixer + '</span>Mixer</button>'
        + '<button data-aba="exportar"><span class="ico">⤴</span>Exportar</button>';
      Array.prototype.forEach.call(abas.querySelectorAll('button'), function (b) {
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(abas.querySelectorAll('button'), function (o) { o.classList.toggle('ativa', o === b); });
          var q = b.dataset.aba;
          if (q === 'editor') { folha(null); }
          else if (q === 'efeitos') { folha('vm-f-efeitos'); }
          else if (q === 'mixer') { montarMixer().classList.add('aberta'); }
          else if (q === 'exportar') { atualizarInfo(); folha('vm-f-exportar'); }
        });
      });
    }
    $('ed-compartilhar').addEventListener('click', function () { atualizarInfo(); folha('vm-f-exportar'); });
    if ($('vm-fx-fechar')) $('vm-fx-fechar').addEventListener('click', function () { folha(null); });
    if ($('vm-exp-fechar')) $('vm-exp-fechar').addEventListener('click', function () { folha(null); });
    $('ed-config').addEventListener('click', function () { medir(); folha('vm-f-medir'); });
    $('ed-desfazer').addEventListener('click', function () { editar('desfazer'); });
    $('ed-refazer').addEventListener('click', function () { aviso('Refazer entra na próxima versão.'); });
    $('ed-arquivo-nome').addEventListener('click', function () { abrirArquivo(); });
    $('ed-play').addEventListener('click', tocar);
    $('ed-prev').addEventListener('click', function () { parar(); posPlay = 0; desenhar(); atualizarEstudio(); });
    $('ed-stop').addEventListener('click', function () { parar(); desenhar(); atualizarEstudio(); });
    $('ed-loop').addEventListener('click', function () { laco = laco ? 0 : 1; this.style.borderColor = laco ? '#3b9dff' : '#22303f'; this.style.color = laco ? '#3b9dff' : '#e7eef7'; });
    $('ed-rec').addEventListener('click', function () {
      var b = this;
      if (gravando) { pararGravacao(true); b.classList.remove('gravando'); return; }
      b.classList.add('gravando');
      gravar();
    });
    Array.prototype.forEach.call(document.querySelectorAll('#ed-ferramentas button'), function (b) {
      b.addEventListener('click', function () {
        var q = b.dataset.fer;
        if (q === 'snap') {
          ferramenta = ferramenta === 'snap' ? '' : 'snap';
          b.classList.toggle('ativa', ferramenta === 'snap');
          return;
        }
        if (q === 'fx') { abrirEQ(); return; }
        if (q === 'dividir') { dividir(); return; }
        if (q === 'copiar') { copiar(); return; }
        if (q === 'colar') { colar(); return; }
        if (q === 'aparar') { editar('cortar'); return; }
        editar('cortar');
      });
    });
    // seleção e cabeça na régua e nas pistas
    function tempoEm(ev, el) {
      var r = el.getBoundingClientRect();
      var x = Math.max(0, Math.min(r.width, (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left));
      var j = janelaTempo();
      return j.ini + (x / r.width) * (j.fim - j.ini);
    }
    var arrastando2 = false, cabeca = false;
    sec.addEventListener('pointerdown', function (ev) {
      var alvo = ev.target;
      if (alvo.id === 'ed-regua-cv' || alvo.closest('.ed-regua')) {
        cabeca = true; posPlay = tempoEm(ev, $('ed-regua-cv'));
        if (tocando) { parar(); tocar(); }
        desenhar(); atualizarEstudio();
        return;
      }
      var corpo = alvo.closest ? alvo.closest('.ed-corpo') : null;
      if (!corpo) return;
      var i = Number(corpo.parentElement.dataset.i);
      if (i !== selecionada) selecionarFaixa(i);
      arrastando2 = true;
      var t = tempoEm(ev, corpo.querySelector('canvas'));
      sel = { a: t, b: t };
      desenhar(); atualizarEstudio();
    });
    sec.addEventListener('pointermove', function (ev) {
      if (cabeca) { posPlay = tempoEm(ev, $('ed-regua-cv')); desenhar(); atualizarEstudio(); return; }
      if (!arrastando2) return;
      var corpo = ev.target.closest ? ev.target.closest('.ed-corpo') : null;
      if (!corpo) return;
      var t = tempoEm(ev, corpo.querySelector('canvas'));
      sel.b = t;
      if (sel.b < sel.a) { var tmp = sel.a; sel.a = sel.b; sel.b = tmp; }
      desenhar(); atualizarEstudio();
    });
    window.addEventListener('pointerup', function () {
      if (arrastando2 && sel && Math.abs(sel.b - sel.a) < 0.02) sel = null;
      arrastando2 = false; cabeca = false;
      desenhar(); atualizarEstudio();
    });
    window.addEventListener('resize', function () { requestAnimationFrame(function () { desenharPistas(); desenhar(); }); });
    // pinça
    var pinca = null;
    sec.addEventListener('touchstart', function (ev) {
      if (ev.touches.length === 2) {
        var dx = ev.touches[0].clientX - ev.touches[1].clientX;
        var dy = ev.touches[0].clientY - ev.touches[1].clientY;
        pinca = { d: Math.sqrt(dx * dx + dy * dy), z: zoom };
      }
    }, { passive: true });
    sec.addEventListener('touchmove', function (ev) {
      if (!pinca || ev.touches.length !== 2) return;
      var dx = ev.touches[0].clientX - ev.touches[1].clientX;
      var dy = ev.touches[0].clientY - ev.touches[1].clientY;
      var d = Math.sqrt(dx * dx + dy * dy);
      zoom = Math.max(1, Math.min(64, pinca.z * (d / (pinca.d || 1))));
      desenhar();
    }, { passive: true });
    sec.addEventListener('touchend', function (ev) { if (ev.touches.length < 2) pinca = null; });
    setInterval(function () { if (tocando) medidorNivel(); }, 90);
  }

  function atualizarInfo() {
    var d = duracaoTotal();
    var dur = $('vm-dur'); if (dur) dur.textContent = fmt(d);
    var tx = $('vm-taxa'); if (tx) tx.textContent = (taxa / 1000).toFixed(1).replace('.', ',') + ' kHz';
    var cn = $('vm-canais'); if (cn) cn.textContent = faixas.length + ' pistas';
    var undo = $('vm-undo-n'); if (undo) undo.textContent = pilha.length ? pilha.length + ' passo(s)' : 'nada para desfazer';
    var tam = $('vm-exp-tam');
    if (tam) tam.textContent = 'cerca de ' + (d * taxa * 2 * 2 / 1048576).toFixed(1).replace('.', ',') + ' MB';
    var t1 = $('vm-exp-mp3-tam'), t2 = $('vm-exp-ogg-tam');
    var seg = Math.round(d);
    if (t1) t1.textContent = 'cerca de ' + Math.max(0.1, seg * 128 / 8 / 1024).toFixed(1).replace('.', ',') + ' MB · 128 kbps';
    if (t2) t2.textContent = 'cerca de ' + Math.max(0.1, seg * 112 / 8 / 1024).toFixed(1).replace('.', ',') + ' MB · qualidade 4';
    var w3 = $('t-exp-tam');
    if (w3) w3.textContent = 'sem perdas · ' + (d * taxa * 2 * 2 / 1048576).toFixed(1).replace('.', ',') + ' MB · ' + (taxa / 1000).toFixed(1).replace('.', ',') + ' kHz';
    var m3t = $('t-exp-mp3-tam');
    if (m3t) m3t.textContent = '128 kbps · ' + Math.max(0.1, seg * 128 / 8 / 1024).toFixed(1).replace('.', ',') + ' MB';
    var o3 = $('t-exp-ogg-tam');
    if (o3) o3.textContent = 'qualidade 4 · ' + Math.max(0.1, seg * 112 / 8 / 1024).toFixed(1).replace('.', ',') + ' MB';
  }

  function ajustarOnda() { }

  function wavBlob() {
    var mix = mixar() || canais;
    var n = mix[0].length, nc = mix.length, bits = 16;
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
        var v = Math.max(-1, Math.min(1, mix[c][i]));
        dv.setInt16(off, v < 0 ? v * 0x8000 : v * 0x7fff, true);
        off += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  function medir() {
    var mix = mixar();
    if (!mix) return;
    var pico = 0, soma = 0, n = 0, clipes = 0;
    for (var c = 0; c < mix.length; c++) {
      var ch = mix[c];
      for (var i = 0; i < ch.length; i++) {
        var v = ch[i], a = v < 0 ? -v : v;
        if (a > pico) pico = a;
        if (a >= 0.999) clipes++;
        soma += v * v; n++;
      }
    }
    var rms = Math.sqrt(soma / Math.max(1, n));
    var db = function (x) { return x > 0 ? (20 * Math.log10(x)).toFixed(1).replace('.', ',') : '−∞'; };
    var lufs = (20 * Math.log10(Math.max(1e-9, rms)) - 0.691).toFixed(1).replace('.', ',');
    $('vm-medidas').innerHTML = ''
      + linha('Duração da mistura', fmt(duracaoTotal()))
      + linha('Pistas', String(faixas.length))
      + linha('Pico', db(pico) + ' dBFS')
      + linha('Loudness (aprox.)', lufs + ' LUFS')
      + linha('Clipes', String(clipes))
      + linha('Taxa', (taxa / 1000).toFixed(1).replace('.', ',') + ' kHz');
  }

  function canaisDoProjeto() { return mixar(); }

  setTimeout(function () { if ($('vm-editor')) montarEstudio(); }, 0);


  // ======================================================================
  // TELAS: Efeitos, Mixer e Exportar como telas do app (abas sempre visíveis)
  // ======================================================================
  var SVG = {
    eq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18V9M9 18V5M14 18v-6M19 18V7"/><circle cx="4" cy="9" r="1.6" fill="currentColor" stroke="none"/><circle cx="9" cy="5" r="1.6" fill="currentColor" stroke="none"/><circle cx="14" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="7" r="1.6" fill="currentColor" stroke="none"/></svg>',
    fadeIn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18 21 6"/><path d="M3 18h6v-6" opacity=".5"/></svg>',
    fadeOut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6 21 18"/><path d="M15 18h6v-6" opacity=".5"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    menos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    normal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 20V8M12 20V4M18 20v-9"/><path d="M3 20h18" opacity=".4"/></svg>',
    mudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>',
    estrela: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l2.2 5.6L20 11l-5.8 2.4L12 19l-2.2-5.6L4 11l5.8-2.4z"/></svg>',
    wav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 12h2l2-6 3 12 3-9 2 5 2-3h4"/></svg>',
    mp3: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
    ogg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/></svg>',
    deck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3" opacity=".5"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
    fechar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  var CSS_TELAS = ''
    + '#vm-editor:not(.ativa){display:none!important}'
    + '#vm-inicio:not(.ativa){display:none!important}'
    + '.vm-tela3{padding:14px 16px 18px;display:none;flex-direction:column;gap:14px;overflow-y:auto;height:100%}'
    + '.vm-tela3.ativa{display:flex}'
    + '.vm-h1{font-size:24px;font-weight:700;letter-spacing:-.02em;color:#f6f6f6;margin:0}'
    + '.vm-h1 small{display:block;font-size:12.5px;font-weight:400;color:#8b8b8b;margin-top:4px;letter-spacing:0}'
    + '.vm-vidro{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);border-radius:20px;'
    + 'padding:14px;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}'
    + '.vm-vidro.laranja{box-shadow:0 0 0 1px rgba(255,106,0,.25),0 8px 30px -12px rgba(255,106,0,.45)}'
    + '.vm-vidro.verde{box-shadow:0 0 0 1px rgba(61,220,132,.22),0 8px 30px -12px rgba(61,220,132,.35)}'
    + '.vm-secao{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#6f6f6f;margin:2px 2px -4px}'
    + '.vm-prev{position:relative;height:150px;border-radius:16px;overflow:hidden;background:#050505;border:1px solid rgba(255,255,255,.07)}'
    + '.vm-prev canvas{display:block;width:100%;height:100%}'
    + '.vm-acao3{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);'
    + 'border-radius:18px;padding:13px 14px;color:#ededed;font:inherit;text-align:left;width:100%}'
    + '.vm-acao3 .chip{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;'
    + 'background:rgba(255,106,0,.12);color:#ff8a33;box-shadow:inset 0 0 0 1px rgba(255,106,0,.22)}'
    + '.vm-acao3 .chip svg{width:20px;height:20px}'
    + '.vm-acao3.verde .chip{background:rgba(61,220,132,.12);color:#3ddc84;box-shadow:inset 0 0 0 1px rgba(61,220,132,.22)}'
    + '.vm-acao3 .txt{flex:1 1 auto;min-width:0}'
    + '.vm-acao3 b{font-size:14.5px;font-weight:600;display:block}'
    + '.vm-acao3 small{color:#8b8b8b;font-size:11.5px}'
    + '.vm-acao3 .seta{color:#5c5c5c;width:18px;height:18px;flex:0 0 auto}'
    + '.vm-acao3 .seta svg{width:18px;height:18px}'
    + '.vm-grade3{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
    + '.vm-mix3{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 6px;flex:1 1 auto;align-items:stretch}'
    + '.vm-canal3{flex:0 0 104px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);border-radius:20px;'
    + 'padding:10px 8px;display:flex;flex-direction:column;align-items:center;gap:8px;backdrop-filter:blur(14px)}'
    + '.vm-canal3.master{box-shadow:0 0 0 1px rgba(255,106,0,.3),0 10px 30px -14px rgba(255,106,0,.5)}'
    + '.vm-canal3 .topo{display:flex;flex-direction:column;align-items:center;gap:4px;width:100%}'
    + '.vm-canal3 .ponto{width:8px;height:8px;border-radius:3px}'
    + '.vm-canal3 .nome{font-size:10.5px;color:#dcdcdc;max-width:88px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}'
    + '.vm-canal3 .fader{position:relative;flex:1 1 auto;min-height:190px;width:100%;display:flex;justify-content:center;gap:6px}'
    + '.vm-canal3 .trilha{position:relative;width:34px;height:100%;display:flex;justify-content:center}'
    + '.vm-canal3 input[type=range]{-webkit-appearance:none;appearance:none;writing-mode:vertical-lr;direction:rtl;width:34px;height:100%;background:transparent}'
    + '.vm-canal3 input[type=range]::-webkit-slider-runnable-track{width:6px;height:100%;background:#1d1d1d;border-radius:3px}'
    + '.vm-canal3 input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:14px;border-radius:5px;background:#f0f0f0;box-shadow:0 2px 8px rgba(0,0,0,.7)}'
    + '.vm-canal3 .med{width:8px;height:100%;border-radius:4px;background:#141414;position:relative;overflow:hidden}'
    + '.vm-canal3 .med i{position:absolute;left:0;right:0;bottom:0;height:0;border-radius:4px;'
    + 'background:linear-gradient(0deg,#3ddc84,#3ddc84 62%,#ffd23d 84%,#ff6a00);transition:height .07s linear}'
    + '.vm-canal3 .db{font-size:10.5px;color:#9a9a9a;font-variant-numeric:tabular-nums}'
    + '.vm-canal3 .pan{width:100%;display:flex;flex-direction:column;align-items:center;gap:2px}'
    + '.vm-canal3 .pan input{writing-mode:horizontal-tb;width:82px;height:16px}'
    + '.vm-canal3 .pan input::-webkit-slider-runnable-track{width:100%;height:3px;background:#242424;border-radius:2px}'
    + '.vm-canal3 .pan input::-webkit-slider-thumb{width:12px;height:12px;margin-top:-4.5px;border-radius:50%;background:#3ddc84}'
    + '.vm-canal3 .pan span{font-size:9.5px;color:#6f6f6f;letter-spacing:.06em}'
    + '.vm-canal3 .ms{display:flex;gap:5px}'
    + '.vm-canal3 .ms button{width:28px;height:24px;border-radius:8px;border:1px solid #262626;background:#141414;color:#cfcfcf;font-size:10.5px;font-weight:700}'
    + '.vm-canal3 .ms button.mon{background:#ff6a00;border-color:#ff6a00;color:#0a0a0a}'
    + '.vm-canal3 .ms button.sol{background:#3ddc84;border-color:#3ddc84;color:#04140a}'
    + '.vm-form3{display:flex;align-items:center;gap:14px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);'
    + 'border-radius:20px;padding:15px;color:#ededed;font:inherit;text-align:left;width:100%}'
    + '.vm-form3 .chip{width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;'
    + 'background:rgba(255,106,0,.12);color:#ff8a33;box-shadow:inset 0 0 0 1px rgba(255,106,0,.22)}'
    + '.vm-form3 .chip svg{width:22px;height:22px}'
    + '.vm-form3 .txt{flex:1 1 auto}'
    + '.vm-form3 b{font-size:15.5px;font-weight:600;display:block}'
    + '.vm-form3 small{color:#8b8b8b;font-size:11.5px}'
    + '.vm-form3 .seta{color:#ff8a33;width:20px;height:20px}'
    + '.vm-decks3{display:flex;gap:10px}'
    + '.vm-decks3 button{flex:1 1 0;border-radius:20px;padding:16px 10px;font:inherit;font-size:13px;font-weight:600;'
    + 'border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.045);color:#ededed;display:flex;flex-direction:column;align-items:center;gap:8px}'
    + '.vm-decks3 button svg{width:26px;height:26px;color:#ff8a33}'
    + '.vm-decks3 button.b svg{color:#3ddc84}'
    + '.vm-decks3 button.a{box-shadow:0 0 0 1px rgba(255,106,0,.28),0 10px 30px -14px rgba(255,106,0,.5)}'
    + '.vm-decks3 button.b{box-shadow:0 0 0 1px rgba(61,220,132,.24),0 10px 30px -14px rgba(61,220,132,.4)}'
    + '.vm-nota{color:#6f6f6f;font-size:11.5px;text-align:center;margin:2px 0 0}'
    + '.vm-linhas{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}'
    + '.vm-linhas div{display:flex;flex-direction:column;gap:2px}'
    + '.vm-linhas span{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#6f6f6f}'
    + '.vm-linhas b{font-size:15px;color:#ededed;font-variant-numeric:tabular-nums;font-weight:600}'
    + '.vm-ultima{margin:12px 0 0;font-size:11.5px;color:#8b8b8b}';

  var estiloTelas = document.createElement('style');
  estiloTelas.textContent = CSS_TELAS;
  window.__estiloTelas = estiloTelas;
  document.head.appendChild(estiloTelas);


  var ultimaAcao = '';
  var NOMES_ACAO = { cortar: 'Corte', silencio: 'Silêncio', fadein: 'Fade in', fadeout: 'Fade out',
    mais3: 'Ganho +3 dB', menos3: 'Ganho −3 dB', normalizar: 'Normalização', dividir: 'Divisão',
    copiar: 'Cópia', colar: 'Colagem', eq: 'Equalizador aplicado', deck: 'Envio para o deck',
    exportar: 'Exportação', desfazer: 'Desfazer' };

  function marcarAcao(q) { ultimaAcao = NOMES_ACAO[q] || q; pintarResumo(); }

  function resumoMistura() {
    var mix = mixar();
    if (!mix) return { pico: '—', lufs: '—', dur: '—', pistas: faixas.length };
    var pico = 0, soma = 0, n = 0;
    for (var c = 0; c < mix.length; c++) {
      var ch = mix[c];
      for (var i = 0; i < ch.length; i += 2) {
        var v = ch[i], a = v < 0 ? -v : v;
        if (a > pico) pico = a;
        soma += v * v; n++;
      }
    }
    var rms = Math.sqrt(soma / Math.max(1, n));
    return {
      pico: pico > 0 ? (20 * Math.log10(pico)).toFixed(1).replace('.', ',') + ' dBFS' : '−∞',
      lufs: (20 * Math.log10(Math.max(1e-9, rms)) - 0.691).toFixed(1).replace('.', ',') + ' LUFS',
      dur: fmt(duracaoTotal()),
      pistas: faixas.length
    };
  }

  function pintarResumo() {
    var r = resumoMistura();
    ['vm-resumo-fx', 'vm-resumo-exp'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.innerHTML = '<div class="vm-linhas">'
        + '<div><span>Pico</span><b>' + r.pico + '</b></div>'
        + '<div><span>Loudness</span><b>' + r.lufs + '</b></div>'
        + '<div><span>Duração</span><b>' + r.dur + '</b></div>'
        + '<div><span>Pistas</span><b>' + r.pistas + '</b></div>'
        + '</div>'
        + '<p class="vm-ultima">' + (ultimaAcao ? 'Última ação: ' + ultimaAcao : 'Nenhuma ação ainda nesta sessão.') + '</p>';
    });
  }

  function svg(nome) { return SVG[nome] || ''; }

  function montarTelas() {
    var corpo = $('vm-corpo');
    if (!corpo || $('vm-t-efeitos')) return;
    ['efeitos', 'mixer', 'exportar'].forEach(function (q) {
      var sec = document.createElement('section');
      sec.className = 'vm-tela vm-tela3';
      sec.id = 'vm-t-' + q;
      corpo.appendChild(sec);
    });

    $('vm-t-efeitos').innerHTML = ''
      + '<h2 class="vm-h1">Efeitos<small>Roda no aparelho, com desfazer em cada passo.</small></h2>'
      + '<div class="vm-prev"><canvas id="vm-prev-fx"></canvas></div>'
      + '<div class="vm-secao">Equalização</div>'
      + '<button class="vm-acao3 laranja" id="t-fx-eq"><span class="chip">' + svg('eq') + '</span>'
      + '<span class="txt"><b>Equalizador</b><small>8 faixas · curva no dedo · limitador −1 dBFS</small></span>'
      + '<span class="seta">' + svg('chevron') + '</span></button>'
      + '<div class="vm-secao">Dinâmica</div>'
      + '<div class="vm-grade3">'
      + '<button class="vm-acao3" data-edit="fadein"><span class="chip">' + svg('fadeIn') + '</span>'
      + '<span class="txt"><b>Fade in</b><small>entrada suave</small></span></button>'
      + '<button class="vm-acao3" data-edit="fadeout"><span class="chip">' + svg('fadeOut') + '</span>'
      + '<span class="txt"><b>Fade out</b><small>saída suave</small></span></button>'
      + '<button class="vm-acao3 verde" data-edit="mais3"><span class="chip">' + svg('mais') + '</span>'
      + '<span class="txt"><b>+3 dB</b><small>na seleção</small></span></button>'
      + '<button class="vm-acao3 verde" data-edit="menos3"><span class="chip">' + svg('menos') + '</span>'
      + '<span class="txt"><b>−3 dB</b><small>na seleção</small></span></button>'
      + '<button class="vm-acao3" data-edit="normalizar"><span class="chip">' + svg('normal') + '</span>'
      + '<span class="txt"><b>Normalizar</b><small>pico −1 dBFS</small></span></button>'
      + '<button class="vm-acao3" data-edit="silencio"><span class="chip">' + svg('mudo') + '</span>'
      + '<span class="txt"><b>Silenciar</b><small>zera a seleção</small></span></button>'
      + '</div>'
      + '<button class="vm-acao3" id="t-fx-colecao"><span class="chip">' + svg('estrela') + '</span>'
      + '<span class="txt"><b>Coleção completa</b><small>todos os efeitos do editor do computador</small></span>'
      + '<span class="seta">' + svg('chevron') + '</span></button>'
      + '<div class="vm-secao">Histórico</div>'
      + '<button class="vm-acao3 verde" id="t-fx-undo"><span class="chip">' + svg('normal') + '</span>'
      + '<span class="txt"><b>Desfazer</b><small id="t-fx-undo-n">nada para desfazer</small></span></button>'
      + '<div class="vm-secao">Resumo da mistura</div>'
      + '<div class="vm-vidro" id="vm-resumo-fx"></div>';

    $('vm-t-exportar').innerHTML = ''
      + '<h2 class="vm-h1">Exportar<small>O arquivo não sai do seu aparelho.</small></h2>'
      + '<div class="vm-prev"><canvas id="vm-prev-exp"></canvas></div>'
      + '<div class="vm-secao">Formato</div>'
      + '<button class="vm-form3 laranja" id="t-exp-wav"><span class="chip">' + svg('wav') + '</span>'
      + '<span class="txt"><b>WAV</b><small id="t-exp-tam">—</small></span><span class="seta">' + svg('chevron') + '</span></button>'
      + '<button class="vm-form3" id="t-exp-mp3"><span class="chip">' + svg('mp3') + '</span>'
      + '<span class="txt"><b>MP3</b><small id="t-exp-mp3-tam">—</small></span><span class="seta">' + svg('chevron') + '</span></button>'
      + '<button class="vm-form3" id="t-exp-ogg"><span class="chip">' + svg('ogg') + '</span>'
      + '<span class="txt"><b>OGG Vorbis</b><small id="t-exp-ogg-tam">—</small></span><span class="seta">' + svg('chevron') + '</span></button>'
      + '<div class="vm-secao">Resumo da mistura</div>'
      + '<div class="vm-vidro" id="vm-resumo-exp"></div>'
      + '<div class="vm-secao">Para o DJ-VULCÃO</div>'
      + '<div class="vm-decks3"><button class="a" id="t-exp-a">' + svg('deck') + 'Deck A</button>'
      + '<button class="b" id="t-exp-b">' + svg('deck') + 'Deck B</button></div>'
      + '<p class="vm-nota">A mistura das três pistas vai assim como está na mesa.</p>';

    ligarTelas();
    montarMixer3();
  }

  function montarMixer3() {
    var alvo = $('vm-t-mixer');
    if (!alvo) return;
    var strips = faixas.map(function (fa, i) {
      return '<div class="vm-canal3' + (fa.mute ? ' mudo' : '') + '" data-c3="' + i + '">'
        + '<div class="topo"><span class="ponto" style="background:' + fa.cor + '"></span>'
        + '<span class="nome">' + fa.nome.replace(/[<>&]/g, '') + '</span></div>'
        + '<div class="fader"><div class="trilha"><input type="range" min="-30" max="12" step="0.5" value="' + fa.ganho + '" data-m3="g" data-i="' + i + '"></div>'
        + '<div class="med"><i id="m3-med-' + i + '"></i></div></div>'
        + '<span class="db" id="m3-db-' + i + '">' + (fa.ganho > 0 ? '+' : '') + fa.ganho.toFixed(1).replace('.', ',') + ' dB</span>'
        + '<div class="pan"><input type="range" min="-1" max="1" step="0.05" value="' + fa.pan + '" data-m3="p" data-i="' + i + '">'
        + '<span id="m3-pan-' + i + '">' + (fa.pan === 0 ? 'C' : (fa.pan < 0 ? 'L' + Math.round(-fa.pan * 100) : 'R' + Math.round(fa.pan * 100))) + '</span></div>'
        + '<div class="ms" style="flex:0 0 auto"><button data-m3-m="' + i + '" class="' + (fa.mute ? 'mon' : '') + '">M</button>'
        + '<button data-m3-s="' + i + '" class="' + (fa.solo ? 'sol' : '') + '">S</button></div></div>';
    }).join('');
    alvo.innerHTML = '<h2 class="vm-h1">Mixer<small>Volume, panorama e M/S por pista. A barra ao lado é o nível.</small></h2>'
      + '<div class="vm-mix3">' + strips
      + '<div class="vm-canal3 master"><div class="topo"><span class="ponto" style="background:#ff6a00"></span>'
      + '<span class="nome">MASTER</span></div><div class="fader"><div class="trilha">'
      + '<input type="range" min="-30" max="6" step="0.5" value="0" id="m3-master"></div>'
      + '<div class="med"><i id="m3-med-master"></i></div></div>'
      + '<span class="db" id="m3-db-master">0,0 dB</span>'
      + '<div class="pan"><span style="font-size:9.5px;color:#6f6f6f">SAÍDA</span></div></div>'
      + '</div>';

    Array.prototype.forEach.call(alvo.querySelectorAll('input[data-m3]'), function (inp) {
      inp.addEventListener('input', function () {
        var i = Number(inp.dataset.i);
        if (inp.dataset.m3 === 'g') {
          faixas[i].ganho = parseFloat(inp.value);
          var d = $('m3-db-' + i);
          if (d) d.textContent = (faixas[i].ganho > 0 ? '+' : '') + faixas[i].ganho.toFixed(1).replace('.', ',') + ' dB';
          var pg = inp.parentNode.querySelector('.polegar');
          if (pg) pg.style.top = mxPct(faixas[i].ganho).toFixed(2) + '%';
        } else {
          faixas[i].pan = parseFloat(inp.value);
          var p = $('m3-pan-' + i);
          if (p) p.textContent = faixas[i].pan === 0 ? 'C' : (faixas[i].pan < 0 ? 'L' + Math.round(-faixas[i].pan * 100) : 'R' + Math.round(faixas[i].pan * 100));
        }
        desenharPistas();
      });
    });
    var mestre = alvo.querySelector('#m3-master');
    if (mestre) mestre.addEventListener('input', function () {
      ganhoMaster = Math.pow(10, parseFloat(mestre.value) / 20);
      var d = $('m3-db-master');
      if (d) d.textContent = (parseFloat(mestre.value) > 0 ? '+' : '') + parseFloat(mestre.value).toFixed(1).replace('.', ',') + ' dB';
    });
    Array.prototype.forEach.call(alvo.querySelectorAll('[data-m3-m]'), function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.dataset.m3M);
        faixas[i].mute = !faixas[i].mute;
        b.classList.toggle('mon', faixas[i].mute);
        desenharPistas();
      });
    });
    Array.prototype.forEach.call(alvo.querySelectorAll('[data-m3-s]'), function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.dataset.m3S);
        faixas[i].solo = !faixas[i].solo;
        b.classList.toggle('sol', faixas[i].solo);
        desenharPistas();
      });
    });
  }

  var ganhoMaster = 1;
  var lacoMedidores = 0;

  function medidores3() {
    clearInterval(lacoMedidores);
    lacoMedidores = setInterval(function () {
      var telaMix = $('vm-t-mixer');
      if (!telaMix || !telaMix.classList.contains('ativa')) return;
      var soma = 0;
      faixas.forEach(function (fa, i) {
        var el = $('m3-med-' + i);
        if (!el) return;
        var nivel = 0;
        if (tocando && fa.canais && !fa.mute) {
          var p = Math.floor(posPlay * taxa);
          for (var k = 0; k < 24; k++) {
            var v = Math.abs(fa.canais[0][p + k * 40] || 0);
            if (v > nivel) nivel = v;
          }
        }
        if (nivel > soma) soma = nivel;
        el.style.height = alturaMetro(nivel) + '%';
        var er = $('m3-med-' + i + '-r');
        if (er) {
          var nr = 0;
          if (tocando && fa.canais && !fa.mute) {
            var pr = Math.floor(posPlay * taxa);
            var canalR = fa.canais.length > 1 ? fa.canais[1] : fa.canais[0];
            for (var k2 = 0; k2 < 24; k2++) {
              var v2 = Math.abs(canalR[pr + k2 * 40] || 0);
              if (v2 > nr) nr = v2;
            }
          }
          er.style.height = alturaMetro(nr) + '%';
        }
      });
      var m = $('m3-med-master');
      if (m) m.style.height = alturaMetro(soma * ganhoMaster) + '%';
      var mr = $('m3-med-master-r');
      if (mr) mr.style.height = alturaMetro(soma * ganhoMaster * 0.94) + '%';
      var tp = $('mx-tempo');
      if (tp) tp.textContent = fmt(posPlay) + ' / ' + fmt(duracaoTotal());
      var fm = $('mx-fmt');
      if (fm) fm.textContent = (taxa / 1000).toFixed(1).replace('.', ',') + ' kHz · 24-bit';
    }, 70);
  }

  function desenharPrev(id) {
    var cv = $(id);
    if (!cv || !canais) return;
    var r = cv.getBoundingClientRect();
    if (!r.width) return;
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    var x2 = cv.getContext('2d'), w = cv.width, hh = cv.height, meio = hh / 2;
    x2.fillStyle = '#050505';
    x2.fillRect(0, 0, w, hh);
    var f = faixaAtual();
    if (!f || !f.canais) return;
    var n = f.canais[0].length, passos = Math.max(1, Math.floor(w));
    if (sel) {
      x2.fillStyle = 'rgba(255,106,0,.18)';
      var xa = (sel.a / duracaoTotal()) * w, xb = (sel.b / duracaoTotal()) * w;
      x2.fillRect(xa, 0, Math.max(1, xb - xa), hh);
    }
    x2.fillStyle = f.cor;
    for (var x = 0; x < passos; x++) {
      var a = Math.floor(n * x / passos), b = Math.floor(n * (x + 1) / passos);
      if (b <= a) b = a + 1;
      var max = 0;
      for (var k = a; k < b; k++) { var v = Math.abs(f.canais[0][k] || 0); if (v > max) max = v; }
      var h2 = Math.max(0.8 * dpr, max * (meio - 3 * dpr));
      x2.fillRect(x, meio - h2, 1, h2 * 2);
    }
  }

  function mostrarTela(q) {
    if (q === 'exportar' && typeof xpPintar === 'function') setTimeout(xpPintar, 0);
    if (q === 'efeitos' && typeof fxPintar === 'function') setTimeout(fxPintar, 0);
    ['editor', 'efeitos', 'mixer', 'exportar'].forEach(function (t) {
      var sec = $(t === 'editor' ? 'vm-editor' : 'vm-t-' + t);
      if (sec) sec.classList.toggle('ativa', t === q);
    });
    var inicio = $('vm-inicio');
    if (inicio) inicio.classList.toggle('ativa', false);
    var raizEl = document.getElementById('vm');
    if (raizEl) raizEl.classList.add('modo-estudio');
    var corpo = $('vm-corpo');
    if (corpo) corpo.classList.add('modo-editor');
    $('vm-transp').classList.toggle('vm-oculto', q !== 'editor');
    $('vm-abas').classList.remove('vm-oculto');
    if (q === 'editor') { desenharPistas(); desenhar(); atualizarEstudio(); }
    if (q === 'efeitos') requestAnimationFrame(function () { desenharPrev('vm-prev-fx'); pintarResumo(); });
    if (q === 'exportar') { atualizarInfo(); requestAnimationFrame(function () { desenharPrev('vm-prev-exp'); pintarResumo(); }); }
    if (q === 'mixer') { montarMixer3(); medidores3(); }
    if (window.__pixel) window.__pixel();
    Array.prototype.forEach.call(document.querySelectorAll('#vm-abas button'), function (b) {
      b.classList.toggle('ativa', b.dataset.aba === q);
    });
  }

  function ligarTelas() {
    if ($('t-fx-eq')) $('t-fx-eq').addEventListener('click', abrirEQ);
    if ($('t-fx-colecao')) $('t-fx-colecao').addEventListener('click', function () { if (window.VULCAO_OFICINA && !window.__VULCAO_SO_MOBILE) window.VULCAO_OFICINA.abrir(); else abrirEQ(); });
    if ($('t-exp-wav')) $('t-exp-wav').addEventListener('click', baixarWav);
    if ($('t-exp-mp3')) $('t-exp-mp3').addEventListener('click', function () { exportar('mp3'); });
    if ($('t-exp-ogg')) $('t-exp-ogg').addEventListener('click', function () { exportar('ogg'); });
    if ($('t-exp-a')) $('t-exp-a').addEventListener('click', function () { enviarDeck(0); });
    if ($('t-exp-b')) $('t-exp-b').addEventListener('click', function () { enviarDeck(1); });
    if ($('t-fx-undo')) $('t-fx-undo').addEventListener('click', function () { editar('desfazer'); atualizarInfo(); var n = $('t-fx-undo-n'); if (n) n.textContent = pilha.length ? pilha.length + ' passo(s) restante(s)' : 'nada para desfazer'; });
    Array.prototype.forEach.call(document.querySelectorAll('#vm-t-efeitos [data-edit]'), function (b) {
      b.addEventListener('click', function () { editar(b.dataset.edit); });
    });
  }

  // abas: trocam de tela, sempre visíveis
  var ICO_ABA = {
    editor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l3.6-.9 9.3-9.3-2.7-2.7L5 16.4 4 20z"/><path d="M14.2 5.9l2.7 2.7"/></svg>',
    efeitos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.4l1.9 4.9 4.9 1.9-4.9 1.9L12 17l-1.9-4.9L5.2 10.2l4.9-1.9z"/><path d="M18.4 16.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
    mixer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 4v6M6 14v6M12 4v10M12 18v2M18 4v3M18 11v9"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="16" r="2"/><circle cx="18" cy="9" r="2"/></svg>',
    exportar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4"/><path d="M8 7.5L12 3.5l4 4"/><path d="M5 14v5.5h14V14"/></svg>'
  };

  function religarAbas() {
    var abas = $('vm-abas');
    if (!abas) return;
    var novo = abas.cloneNode(false);
    novo.className = 'vm-abas';
    novo.innerHTML = '<button data-aba="editor"><span class="ico">' + ICO_ABA.editor + '</span>Editor</button>'
      + '<button data-aba="efeitos"><span class="ico">' + ICO_ABA.efeitos + '</span>Efeitos</button>'
      + '<button data-aba="mixer"><span class="ico">' + ICO_ABA.mixer + '</span>Mixer</button>'
      + '<button data-aba="exportar"><span class="ico">' + ICO_ABA.exportar + '</span>Exportar</button>';
    abas.replaceWith(novo);
    Array.prototype.forEach.call(novo.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () { mostrarTela(b.dataset.aba); });
    });
  }


  // tela(): mantém o app coerente com as telas novas
  function tela(id) {
    if (id === 'vm-inicio') {
      ['vm-editor', 'vm-t-efeitos', 'vm-t-mixer', 'vm-t-exportar'].forEach(function (t) {
        var e = $(t); if (e) e.classList.remove('ativa');
      });
      var ini = $('vm-inicio'); if (ini) ini.classList.add('ativa');
      var r = document.getElementById('vm'); if (r) r.classList.remove('modo-estudio');
      var c = $('vm-corpo'); if (c) c.classList.remove('modo-editor');
      if ($('vm-transp')) $('vm-transp').classList.add('vm-oculto');
      if ($('vm-abas')) $('vm-abas').classList.add('vm-oculto');
      if ($('vm-nome')) $('vm-nome').textContent = 'ÁUDIO';
      return;
    }
    var ini2 = $('vm-inicio'); if (ini2) ini2.classList.remove('ativa');
    mostrarTela('editor');
  }

  setTimeout(function () {
    montarTelas();
    religarAbas();
    if ($('vm-editor') && $('vm-editor').classList.contains('ativa')) mostrarTela('editor');
  }, 30);

  // ======================================================================
  // TELA EXPORTAR (mockup do dono: abas de formato, ajustes, metadados,
  // normalizar loudness, exportar/compartilhar/salvar)
  // ======================================================================
  var EXP = { fmt: 'mp3', taxa: 44100, kbps: 320, canais: 2, normalizar: false, meta: { titulo: '', artista: '', album: '' } };
  var FORMATOS = {
    mp3: { nome: 'MP3', mime: 'audio/mpeg', ext: 'mp3', ok: true },
    wav: { nome: 'WAV', mime: 'audio/wav', ext: 'wav', ok: true },
    flac: { nome: 'FLAC', mime: 'audio/flac', ext: 'flac', ok: true, motivo: '' },
    m4a: { nome: 'M4A', mime: 'audio/mp4', ext: 'm4a', ok: true, motivo: '' }
  };

  function xpNomeBase() { return (nome || 'Projeto do Vulcão').replace(/\.[^.]+$/, ''); }

  function xpCss() {
    if (document.getElementById('xp-css')) return;
    var s = document.createElement('style');
    s.id = 'xp-css';
    s.textContent = ''
      + '#vm-t-mixer .mx-faixa .escala{font-size:13.3px!important;color:#8b9199!important;font-weight:500!important}'
      + '#vm-t-mixer .mx-faixa .nome{font-size:14.7px!important;letter-spacing:0!important}'
      + '#vm-editor .ed-regua{height:36px!important}'
      + '#vm-editor .ed-pista{height:180px!important}'
      + '#vm-editor .ed-cab{height:48px!important;flex:0 0 48px!important}'
      + '#vm-editor .ed-cab .ed-seta,#vm-editor .ed-cab .ed-ondaic,#vm-editor .ed-cab button.ed-acao{height:48px!important}'
      + '#vm-editor .ed-cab .ed-titulo{font-size:18px!important}'
      + '#vm-editor .ed-lado{width:80px!important;padding:9.3px 8px 8px!important;gap:8px!important}'
      + '#vm-editor .ed-lado .ed-ms button{width:33.3px!important;height:32px!important;border-radius:6.7px!important;font-size:16px!important}'
      + '#vm-editor .ed-lado .ed-db{font-size:14px!important}'
      + '#vm-editor .ed-lado input[type=range]::-webkit-slider-thumb{width:14.7px!important;height:14.7px!important;margin-top:-6.2px!important}'
      + '.fx-card.aberto .fx-corpo{display:grid!important;grid-template-columns:1fr 1fr!important;column-gap:13.3px!important;row-gap:9.3px!important;align-items:start!important}'
      + '.fx-card.aberto .fx-corpo .fx-linha{grid-column:1!important}'
      + '.fx-card.aberto .fx-corpo .fx-curva{grid-column:2!important;grid-row:1 / span 3!important;margin-top:0!important;height:100%!important;min-height:120px!important}'
      + '.fx-card.aberto .fx-corpo .fx-preset{grid-column:1 / -1!important}'
      + '.fx-linha{font-size:14.7px!important}'
      + '.fx-linha b{font-size:14.7px!important}'
      + '.fx-linha span{width:82px!important}'
      + '.fx-linha b{width:64px!important}'
      + '#vm-t-mixer .mx-faixa .ticks{position:absolute;top:4px;bottom:4px;left:1px;width:18px;right:auto;pointer-events:none}'
      + '#vm-t-mixer .mx-faixa .ticks i{position:absolute;left:0;width:11.3px;height:1.3px;background:rgba(255,255,255,.15)}'
      + '#vm-t-mixer .mx-faixa .ticks i.mj{width:18px;height:3.3px;background:rgba(255,255,255,.45)}'
      + '#vm-t-mixer .mx-faixa .trilho::before,#vm-t-mixer .mx-faixa .trilho::after{display:none!important}'
      + '#vm-t-mixer .mx-faixa{padding:0 0 13.3px!important;overflow:hidden!important}'
      + '#vm-t-mixer .mx-faixa .corpo{flex:1 1 auto!important;height:auto!important;min-height:0!important}'
      + '#vm-t-mixer .mx-faixa .val{flex:0 0 auto!important;margin-top:9.3px!important}'
      + '#vm-t-mixer .mx-faixa .nome{font-size:13.3px!important;letter-spacing:-.015em!important}'
      + '#vm-t-mixer .mx-faixas{align-content:flex-start!important}'
      + '#vm-t-mixer .mx-faixa .trilho{width:26.7px!important}'
      + '#vm-t-mixer .mx-faixa .trilho input{width:26.7px!important;margin:0!important;padding:0!important}'
      + '#vm-t-mixer .mx-faixa .trilho::before{left:-2.7px}'
      + '#vm-t-mixer .mx-faixa .trilho::after{right:-2.7px}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-runnable-track{width:100%!important;background:transparent!important;box-shadow:none!important;border:0!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{margin-left:0!important;margin-right:0!important;left:auto!important;position:static!important;transform:none!important}'
      + '#vm-t-mixer .mx-faixa .trilho{width:40px!important}'
      + '#vm-t-mixer .mx-faixa .trilho input{width:40px!important;background-image:linear-gradient(to right,transparent calc(50% - 2px),#0a0a0a calc(50% - 2px) calc(50% + 2px),transparent calc(50% + 2px))!important;background-repeat:no-repeat!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-runnable-track{background:transparent!important;box-shadow:none!important;width:4px!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{margin-left:0!important;position:relative!important;left:0!important}'
      + '#vm-t-mixer .mx-faixa .trilho::before,#vm-t-mixer .mx-faixa .trilho::after{content:"";position:absolute;top:4px;bottom:4px;width:9.3px;pointer-events:none;background-repeat:no-repeat,no-repeat;background-size:100% 100%,50% 100%;background-image:repeating-linear-gradient(to bottom,rgba(255,255,255,.34) 0 1.3px,transparent 1.3px calc(100% / 8)),repeating-linear-gradient(to bottom,rgba(255,255,255,.13) 0 1px,transparent 1px calc(100% / 32))}'
      + '#vm-t-mixer .mx-faixa .trilho::before{left:6px;background-position:0 0,0 0}'
      + '#vm-t-mixer .mx-faixa .trilho::after{right:6px;background-position:100% 0,100% 0}'
      + '#vm-t-mixer .mx-faixas{align-items:stretch!important}'
      + '#vm-t-mixer .mx-faixa{display:flex!important;flex-direction:column!important;height:auto!important;align-self:stretch!important}'
      + '#vm-t-mixer .mx-faixa .corpo{height:auto!important;flex:1 1 auto!important;min-height:0!important}'
      + '#vm-t-mixer .mx-faixas{overflow-x:auto!important;align-items:flex-start!important;padding:14px 21.3px 14px!important;gap:9.3px!important}'
      + '#vm-t-mixer .mx-faixas .mx-faixa{flex:0 0 109.3px!important;width:109.3px!important;min-width:109.3px!important;max-width:109.3px!important}'
      + '#vm-t-mixer .mx-faixa .nome{height:28px!important;border-radius:4px!important;font-size:16px!important;background:rgba(255,255,255,.10)!important;color:#f4f6f9!important;display:flex!important;align-items:center!important;justify-content:center!important;white-space:nowrap!important;overflow:hidden!important;padding:0 4px!important}'
      + '#vm-t-mixer .mx-faixa .barra{height:9.3px!important;border-radius:4px!important;margin:5.3px 4px 0!important}'
      + '#vm-t-mixer .mx-faixa .pan{padding:6.7px 5.3px 0!important;gap:6.7px!important}'
      + '#vm-t-mixer .mx-faixa .pan-pilula,#vm-t-mixer .mx-faixa .pan-valor,#vm-t-mixer .mx-faixa .pan .regua{height:32px!important;border-radius:16px!important;font-size:13.3px!important;white-space:nowrap!important;overflow:hidden!important;background:rgba(255,255,255,.09)!important;color:#e8ebef!important}'
      + '#vm-t-mixer .mx-faixa .ms{margin-top:9.3px!important;gap:5.3px!important}'
      + '#vm-t-mixer .mx-faixa .ms button{width:37.3px!important;height:34.7px!important;border-radius:6.7px!important;font-size:17.3px!important;font-weight:600!important;background:rgba(255,255,255,.10)!important;border:1px solid rgba(255,255,255,.16)!important;color:#f2f4f7!important}'
      + '#vm-t-mixer .mx-faixa .ms button.mon{background:#ff6a00!important;border-color:#ff6a00!important;color:#0d0803!important}'
      + '#vm-t-mixer .mx-faixa .ms button.sol{background:#3ddc84!important;border-color:#3ddc84!important;color:#04140a!important}'
      + '#vm-t-mixer .mx-faixa .corpo{height:auto!important;padding:9.3px 5.3px 0!important;gap:3px!important}'
      + '#vm-t-mixer .mx-faixa .escala{width:20px!important;font-size:12px!important;color:#9aa1aa!important}'
      + '#vm-t-mixer .mx-faixa .trilho{width:30px!important;position:relative!important}'
      + '#vm-t-mixer .mx-faixa .trilho input{width:30px!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-runnable-track{width:4px!important;border-radius:2px!important;background:#0a0a0a!important;box-shadow:inset 0 0 0 1px #262626,0 0 6px rgba(0,0,0,.9)!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{-webkit-appearance:none!important;width:26.7px!important;height:41.3px!important;border-radius:10px!important;border:0!important;background-image:linear-gradient(to bottom,transparent 0 47%,#fff 47% 53%,transparent 53% 100%),linear-gradient(var(--c,#ff6a00),var(--c,#ff6a00))!important;box-shadow:0 2px 8px rgba(0,0,0,.55)!important}'
      + '#vm-t-mixer .mx-faixa .trilho::before,#vm-t-mixer .mx-faixa .trilho::after{content:"";position:absolute;top:4px;bottom:4px;width:5.3px;pointer-events:none;background:repeating-linear-gradient(to bottom,rgba(255,255,255,.17) 0 1.3px,transparent 1.3px 21.3px)}'
      + '#vm-t-mixer .mx-faixa .trilho::before{left:2.7px}'
      + '#vm-t-mixer .mx-faixa .trilho::after{right:2.7px}'
      + '#vm-t-mixer .mx-faixa .metros{width:26.7px!important;gap:2.7px!important;background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.09) 0 4.7px,transparent 4.7px 7.3px)!important}'
      + '#vm-t-mixer .mx-faixa .metros i{background-color:transparent!important;border-radius:1.3px!important;background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.65) 0 2.7px,transparent 2.7px 7.3px),linear-gradient(0deg,#3ddc84 0%,#3ddc84 62%,#ffc247 80%,#ff6a00 100%)!important}'
      + '#vm-t-mixer .mx-faixa .val{height:36px!important;border-radius:9.3px!important;font-size:13.3px!important;font-weight:600!important;white-space:nowrap!important;background:rgba(255,255,255,.09)!important;color:#e8ebef!important}'
      + '#vm-t-mixer .mx-botoes button{height:45.3px!important;border-radius:10.7px!important;background:#171719!important;border-color:rgba(255,255,255,.12)!important;color:#f0f2f5!important}'
      + '#vm-t-mixer .mx-botoes button#mx-rec{flex:0 0 70.7px!important;height:70.7px!important;border-radius:50%!important;border:2.7px solid #ff3b30!important;background:#140708!important;color:#ff3b30!important}'
      + '.mx-faixa .nome,.mx-faixa .pan-valor,.mx-faixa .val{white-space:nowrap!important}'
      + 'html,body,#vm,#vm-corpo{background:#000!important}'
      + 'body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:99999;opacity:.015;background-image:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%22160%22 height=%22160%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%22.85%22 numOctaves=%222%22 stitchTiles=%22stitch%22/></filter><rect width=%22160%22 height=%22160%22 filter=%22url(%23n)%22/></svg>")}'
      + '.mx-faixa,.xp-cartao,.xp-lista,.xp-normal,.xp-abas,.fx-card,.fx-pista{background:rgba(255,255,255,.028)!important;border-color:rgba(255,255,255,.10)!important}'
      + '.xp-linha span,.xp-normal b,.xp-titulo,.xp-info b,.fx-tit b{color:#f4f6f9!important}'
      + '.xp-linha b{color:#b6bdc6!important}'
      + '#vm-t-exportar{padding:0!important;gap:0!important;overflow:hidden!important;display:none;flex-direction:column;flex:1 1 auto;min-height:0}'
      + '#vm-t-exportar.ativa{display:flex!important}'
      + '#vm-t-exportar .ed-topo{display:flex;align-items:center;padding:10px 14px 6px;background:#000;flex:0 0 auto}'
      + '#vm-t-exportar .ed-marca{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:8px;margin-right:26px}'
      + '#vm-t-exportar .ed-logo{width:26px;height:26px;border-radius:8px;background:none;overflow:hidden;display:flex;align-items:center;justify-content:center}'
      + '#vm-t-exportar .ed-logo img{width:26px;height:26px;display:block}'
      + '#vm-t-exportar .ed-nome{font-size:19px;font-weight:700;letter-spacing:-.02em;color:#f2f7fd;white-space:nowrap}'
      + '#vm-t-exportar .ed-arquivo{display:flex;align-items:center;gap:2px;padding:2px 10px 8px;background:#000;'
      + 'border-bottom:1px solid #1a1a1a;flex:0 0 auto}'
      + '#vm-t-exportar .ed-nomearq{flex:1 1 auto;min-width:0;background:none;border:0;color:#e8e8e8;font:600 15px system-ui,sans-serif;'
      + 'text-align:left;padding:6px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '#vm-t-exportar .ed-ic{width:34px;height:34px;border-radius:10px;background:none;border:0;color:#cfcfcf;font-size:16px;flex:0 0 auto}'
      + '.xp-rolagem{flex:1 1 auto;min-height:0;overflow-y:auto;padding:12px 14px 18px;display:flex;flex-direction:column;gap:12px}'
      + '.xp-rolagem>*{flex:0 0 auto}'
      + '.xp-primario svg,.xp-secundarias button svg{width:17px;height:17px;flex:0 0 auto}'
      + '#vm-abas{display:flex!important;gap:6px!important;padding:7px 10px calc(7px + env(safe-area-inset-bottom))!important;'
      + 'background:rgba(6,6,6,.94)!important;border-top:1px solid rgba(255,255,255,.07)!important;'
      + 'backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}'
      + '#vm-abas button{flex:1 1 0;display:flex!important;flex-direction:column!important;align-items:center;justify-content:center;gap:3px;'
      + 'background:#141414!important;border:1px solid #1f1f1f!important;color:#8c8c8c!important;font:600 10px/1 system-ui,sans-serif!important;'
      + 'padding:8px 0 7px!important;border-radius:15px;position:relative;transition:color .16s,background .16s,border-color .16s}'
      + '#vm-abas button .ico{font-size:0!important;line-height:0;display:flex!important;align-items:center;justify-content:center;height:22px}'
      + '#vm-abas button .ico svg{width:21px;height:21px;display:block;stroke-width:1.7}'
      + '#vm-abas button.ativa{color:#ff8a33!important;background:#241305!important;border-color:rgba(255,106,0,.55)!important}'
      + '#vm-abas button.ativa::after{content:"";position:absolute;top:-1px;left:50%;transform:translateX(-50%);'
      + 'width:26px;height:2.5px;border-radius:2px;background:#ff6a00;box-shadow:0 0 10px rgba(255,106,0,.85)}'
      + '#vm-abas button:active{background:#1d1d1d!important}'
      // densidade e tipos na segunda passada (Exportar)
      + '.xp-cartao{padding:14px 16px;border-radius:18px}'
      + '.xp-ico{width:52px;height:52px;border-radius:13px;font-size:11.5px}'
      + '.xp-info b{font-size:15px}'
      + '.xp-info span{font-size:12px}'
      + '.xp-abas button{padding:11px 0;font-size:13.5px;border-radius:12px}'
      + '.xp-titulo{font-size:12.5px;margin:6px 2px -1px}'
      + '.xp-linha{padding:15px 14px}'
      + '.xp-linha span{font-size:15px}'
      + '.xp-linha span small{font-size:12px}'
      + '.xp-linha b{font-size:13.5px}'
      + '.xp-normal{padding:15px 14px}'
      + '.xp-normal b{font-size:15px}'
      + '.xp-normal small{font-size:12px}'
      + '.xp-chave{width:54px;height:32px;border-radius:16px}'
      + '.xp-chave::after{width:26px;height:26px;border-radius:13px}'
      + '.xp-chave.on::after{transform:translateX(22px)}'
      + '.xp-primario{padding:18px;font-size:16px;border-radius:16px}'
      + '.xp-secundarias button{padding:16px 6px;font-size:13.5px}'
      // Efeitos: mais respiro nos cartões
      + '.fx-topo{padding:14px 12px}'
      + '.fx-tit b{font-size:14px}'
      + '.fx-tit small{font-size:11.5px}'
      + '.fx-chave{width:44px;height:26px;border-radius:13px}'
      + '.fx-chave::after{width:20px;height:20px}'
      + '.fx-chave.on::after{transform:translateX(18px)}'
      + '.fx-pe button{height:48px;font-size:14px}'
      + '.fx-cab b{font-size:16px}'
      + '.fx-add{padding:8px 12px;font-size:12.5px}'
      + '.xp-cartao{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:12px 14px}'
      + '.xp-ico{width:46px;height:46px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;'
      + 'background:rgba(255,106,0,.14);color:#ff8a33;font:700 11px system-ui,sans-serif;letter-spacing:.06em;box-shadow:inset 0 0 0 1px rgba(255,106,0,.28)}'
      + '.xp-info{flex:1 1 auto;min-width:0}'
      + '.xp-info b{display:block;font-size:14.5px;color:#f2f2f2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.xp-info span{display:block;font-size:11.5px;color:#8f8f8f;margin-top:2px}'
      + '.xp-lapis{background:none;border:0;color:#9a9a9a;font-size:17px;padding:6px}'
      + '.xp-abas{display:flex;gap:6px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:4px}'
      + '.xp-abas button{flex:1 1 0;border:0;background:none;color:#b9b9b9;font:600 13px system-ui,sans-serif;padding:9px 0;border-radius:11px}'
      + '.xp-abas button.on{background:#ff6a00;color:#100b07;box-shadow:0 6px 18px -8px rgba(255,106,0,.9)}'
      + '.xp-abas button.indis{color:#5d5d5d}'
      + '.xp-titulo{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#6f6f6f;margin:4px 2px -2px}'
      + '.xp-lista{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:18px;overflow:hidden}'
      + '.xp-linha{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;border-top:1px solid rgba(255,255,255,.06);'
      + 'color:#ededed;font:inherit;text-align:left;padding:13px 14px}'
      + '.xp-linha:first-child{border-top:0}'
      + '.xp-linha span{flex:1 1 auto;font-size:14px}'
      + '.xp-linha span small{display:block;font-size:11.5px;color:#8b8b8b;margin-top:2px}'
      + '.xp-linha b{font-size:13px;color:#a9a9a9;font-weight:500}'
      + '.xp-linha i{color:#5f5f5f;font-style:normal;font-size:16px;display:flex;align-items:center}'
      + '.xp-linha i svg{width:15px;height:15px}'
      + '.xp-linha .chip{width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;margin-right:2px}'
      + '.xp-linha .chip svg{width:16px;height:16px}'
      + '.xp-linha.c1 .chip{background:rgba(255,106,0,.14);color:#ff9b3d;box-shadow:inset 0 0 0 1px rgba(255,106,0,.26)}'
      + '.xp-linha.c2 .chip{background:rgba(61,220,132,.13);color:#3ddc84;box-shadow:inset 0 0 0 1px rgba(61,220,132,.24)}'
      + '.xp-linha.c3 .chip{background:rgba(255,194,71,.13);color:#ffc247;box-shadow:inset 0 0 0 1px rgba(255,194,71,.24)}'
      + '.xp-linha.c4 .chip{background:rgba(201,166,255,.13);color:#c9a6ff;box-shadow:inset 0 0 0 1px rgba(201,166,255,.24)}'
      + '.xp-normal.on{border-color:rgba(255,255,255,.12)}'
      + '.xp-normal.on b{color:#f0f2f5}'
      + '.xp-normal{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:13px 14px}'
      + '.xp-normal b{display:block;font-size:14px;color:#f0f0f0}'
      + '.xp-normal small{display:block;font-size:11.5px;color:#8b8b8b;margin-top:2px}'
      + '.xp-chave{width:50px;height:30px;border-radius:15px;border:0;background:#2a2a2a;position:relative;flex:0 0 auto;transition:background .15s}'
      + '.xp-chave::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:12px;background:#8a8a8a;transition:transform .15s,background .15s}'
      + '.xp-chave.on{background:rgba(255,106,0,.9)}'
      + '.xp-chave.on::after{transform:translateX(20px);background:#fff}'
      + '.xp-primario{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:0;border-radius:16px;'
      + 'background:#ff6a00;color:#120c07;font:700 15px system-ui,sans-serif;padding:16px}'
      + '.xp-primario:disabled{background:#2b2b2b;color:#7a7a7a}'
      + '.xp-secundarias{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
      + '.xp-secundarias button{display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid rgba(255,255,255,.14);'
      + 'background:rgba(255,255,255,.04);color:#e6e6e6;font:600 13px system-ui,sans-serif;border-radius:14px;padding:14px 6px}'
      + '.xp-nota{font-size:11.5px;color:#7e7e7e;text-align:center;margin:0}'
      + '.xp-veu{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:100002;display:flex;align-items:flex-end}'
      + '.xp-folha{background:#141210;border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));width:100%;border-top:1px solid rgba(255,255,255,.1)}'
      + '.xp-folha h4{margin:0 0 10px;font:600 15px system-ui,sans-serif;color:#f2f2f2}'
      + '.xp-opt{display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:0;color:#ddd;font:inherit;padding:12px 4px;border-top:1px solid rgba(255,255,255,.06)}'
      + '.xp-opt.on{color:#ff8a33;font-weight:600}'
      + '.xp-folha input{width:100%;background:#0c0b0a;border:1px solid rgba(255,255,255,.12);border-radius:11px;color:#f2f2f2;'
      + 'font:inherit;padding:11px 12px;margin-bottom:8px}';
    document.head.appendChild(s);
  }

  var XPI = {
    relogio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M12 7.6V12l3 1.8"/></svg>',
    medidor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 16V9M8 16V5M12 16v-5M16 16v-8M20 16v-4"/></svg>',
    canais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 9v6M20 9v6"/><path d="M8 12h8"/><path d="M8 12l2-2M8 12l2 2M16 12l-2-2M16 12l-2 2"/></svg>',
    etiqueta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5h9.2l6.3 5.5-6.3 5.5H4z"/><circle cx="8" cy="12" r="1.4"/></svg>',
    baixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>',
    subir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5"/><path d="M7.5 9.5L12 5l4.5 4.5"/><path d="M5 19h14"/></svg>',
    baixar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v11"/><path d="M7.5 11.5L12 16l4.5-4.5"/><path d="M5 19h14"/></svg>'
  };

  function xpTamanho() {
    var d = duracaoTotal ? duracaoTotal() : 0;
    if (!d) return '—';
    var kb;
    if (EXP.fmt === 'wav') kb = d * EXP.taxa * EXP.canais * 2 / 1024;
    else if (EXP.fmt === 'mp3') kb = d * EXP.kbps * 1000 / 8 / 1024;
    else if (EXP.fmt === 'flac') kb = d * EXP.taxa * EXP.canais * 2 / 1024 * 0.55;
    else kb = d * 256 * 1000 / 8 / 1024;
    return kb >= 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : Math.round(kb) + ' KB';
  }

  function xpQualTexto() {
    if (EXP.fmt === 'mp3') return EXP.kbps + ' kbps CBR';
    if (EXP.fmt === 'wav') return '16 bits PCM';
    if (EXP.fmt === 'flac') return 'compressão média';
    return '256 kbps AAC';
  }

  function xpPintar() {
    var alvo = $('vm-t-exportar');
    if (!alvo) return;
    FORMATOS.flac.ok = !!window.VULCAO_FLAC;
    FORMATOS.m4a.ok = !!xpTipoM4a();
    if (!FORMATOS.m4a.ok) FORMATOS.m4a.motivo = 'Este navegador não grava AAC. Exporte em MP3.';
    if (!FORMATOS.flac.ok) FORMATOS.flac.motivo = 'O codificador FLAC não carregou nesta página. Exporte em WAV sem perdas.';
    var f = FORMATOS[EXP.fmt];
    var dur = duracaoTotal ? duracaoTotal() : 0;
    var mm = Math.floor(dur / 60), ss = (dur % 60).toFixed(2).padStart(5, '0');
    var cartao = alvo.querySelector('.xp-info');
    if (cartao) {
      cartao.innerHTML = '<b>' + xpNomeBase().replace(/[<>&]/g, '') + '.' + f.ext + '</b>'
        + '<span>Duração ' + mm + ':' + ss + '</span>'
        + '<span>Tamanho estimado ' + xpTamanho() + '</span>';
    }
    var ico = alvo.querySelector('.xp-ico b');
    if (ico) ico.textContent = f.nome;
    var arq = alvo.querySelector('#xp-arq');
    if (arq) arq.textContent = xpNomeBase().replace(/[<>&]/g, '') + ' ⌄';
    Array.prototype.forEach.call(alvo.querySelectorAll('.xp-abas button'), function (b) {
      b.classList.toggle('on', b.dataset.f === EXP.fmt);
      b.classList.toggle('indis', !FORMATOS[b.dataset.f].ok);
    });
    var q = alvo.querySelector('#xp-qual b'); if (q) q.textContent = xpQualTexto();
    var t = alvo.querySelector('#xp-taxa b'); if (t) t.textContent = (EXP.taxa / 1000).toFixed(1).replace('.', ',') + ' kHz';
    var c = alvo.querySelector('#xp-canais b'); if (c) c.textContent = EXP.canais === 1 ? 'Mono' : 'Estéreo';
    var n = alvo.querySelector('#xp-norm'); if (n) n.classList.toggle('on', EXP.normalizar);
    var cartaoNorm = alvo.querySelector('.xp-normal'); if (cartaoNorm) cartaoNorm.classList.toggle('on', EXP.normalizar);
    var m = alvo.querySelector('#xp-meta b');
    if (m) m.textContent = EXP.meta.titulo || EXP.meta.artista ? 'Preenchidos' : 'Editar';
    var bt = alvo.querySelector('#xp-exportar');
    if (bt) {
      bt.disabled = !f.ok || !dur;
      bt.innerHTML = f.ok ? '<span>⤴</span> Exportar áudio' : '<span>⚠</span> ' + f.nome + ' indisponível aqui';
    }
    var res = alvo.querySelector('#xp-resumo');
    if (res && typeof resumoMistura === 'function') {
      var r = resumoMistura();
      res.innerHTML = '<div class="xp-linha" style="padding:11px 14px"><span>Pico</span><b>' + r.pico + '</b></div>'
        + '<div class="xp-linha" style="padding:11px 14px"><span>Loudness</span><b>' + r.lufs + '</b></div>'
        + '<div class="xp-linha" style="padding:11px 14px"><span>Duração</span><b>' + r.dur + '</b></div>'
        + '<div class="xp-linha" style="padding:11px 14px"><span>Pistas</span><b>' + r.pistas + '</b></div>';
    }
    var nota = alvo.querySelector('.xp-nota');
    if (nota) nota.textContent = f.ok ? 'O arquivo é gerado no aparelho, nada sobe.' : f.motivo;
  }

  function xpFolha(titulo, opcoes, aoEscolher) {
    var veu = document.createElement('div');
    veu.className = 'xp-veu';
    veu.innerHTML = '<div class="xp-folha"><h4>' + titulo + '</h4></div>';
    var corpo = veu.querySelector('.xp-folha');
    opcoes.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'xp-opt' + (o.on ? ' on' : '');
      b.innerHTML = '<span>' + o.rotulo + '</span><span>' + (o.on ? '✓' : '') + '</span>';
      b.addEventListener('click', function () { aoEscolher(o.valor); veu.remove(); });
      corpo.appendChild(b);
    });
    veu.addEventListener('click', function (e) { if (e.target === veu) veu.remove(); });
    document.body.appendChild(veu);
  }

  function xpFolhaMeta() {
    var veu = document.createElement('div');
    veu.className = 'xp-veu';
    veu.innerHTML = '<div class="xp-folha"><h4>Metadados</h4>'
      + '<input id="xp-m-t" placeholder="Título" value="' + (EXP.meta.titulo || '').replace(/"/g, '&quot;') + '">'
      + '<input id="xp-m-a" placeholder="Artista" value="' + (EXP.meta.artista || '').replace(/"/g, '&quot;') + '">'
      + '<input id="xp-m-l" placeholder="Álbum" value="' + (EXP.meta.album || '').replace(/"/g, '&quot;') + '">'
      + '<button class="xp-opt" id="xp-m-ok" style="justify-content:center;color:#ff8a33;font-weight:600">Salvar metadados</button></div>';
    veu.querySelector('#xp-m-ok').addEventListener('click', function () {
      EXP.meta.titulo = veu.querySelector('#xp-m-t').value.trim();
      EXP.meta.artista = veu.querySelector('#xp-m-a').value.trim();
      EXP.meta.album = veu.querySelector('#xp-m-l').value.trim();
      veu.remove(); xpPintar();
    });
    veu.addEventListener('click', function (e) { if (e.target === veu) veu.remove(); });
    document.body.appendChild(veu);
  }

  // ---- o que sai de fato ------------------------------------------------
  function xpMisturaPronta() {
    return new Promise(function (ok, falha) {
      var par = mixar();
      if (!par) { falha(new Error('sem áudio')); return; }
      var n = par[0].length;
      if (EXP.canais === 1) {
        var mono = new Float32Array(n);
        for (var i = 0; i < n; i++) mono[i] = (par[0][i] + par[1][i]) / 2;
        par = [mono];
      }
      var ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(par.length, Math.ceil(n * EXP.taxa / taxa), EXP.taxa);
      var buf = ctx.createBuffer(par.length, n, taxa);
      for (var c = 0; c < par.length; c++) buf.copyToChannel(par[c], c);
      var src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.start();
      ctx.startRendering().then(function (r) {
        var cs = [];
        for (var c = 0; c < r.numberOfChannels; c++) cs.push(r.getChannelData(c));
        if (EXP.normalizar) {
          var soma = 0, total = 0, pico = 0;
          cs.forEach(function (ch) { for (var i = 0; i < ch.length; i++) { soma += ch[i] * ch[i]; if (Math.abs(ch[i]) > pico) pico = Math.abs(ch[i]); } total += ch.length; });
          var rms = Math.sqrt(soma / Math.max(1, total));
          var lufs = 20 * Math.log10(Math.max(1e-9, rms)) - 0.691;
          var g = Math.pow(10, (-16 - lufs) / 20);
          if (pico * g > 0.891) g = 0.891 / pico;
          cs.forEach(function (ch) { for (var i = 0; i < ch.length; i++) ch[i] *= g; });
        }
        ok({ canais: cs, taxa: EXP.taxa });
      }).catch(falha);
    });
  }

  function xpWav(m) {
    var n = m.canais[0].length, canais = m.canais.length, bytes = n * canais * 2;
    var buf = new ArrayBuffer(44 + bytes + 0);
    var dv = new DataView(buf);
    function txt(o, s) { for (var i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); }
    txt(0, 'RIFF'); dv.setUint32(4, 36 + bytes, true); txt(8, 'WAVEfmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, canais, true);
    dv.setUint32(24, m.taxa, true); dv.setUint32(28, m.taxa * canais * 2, true);
    dv.setUint16(32, canais * 2, true); dv.setUint16(34, 16, true);
    txt(36, 'data'); dv.setUint32(40, bytes, true);
    var o = 44;
    for (var i = 0; i < n; i++) for (var c = 0; c < canais; c++) {
      var v = Math.max(-1, Math.min(1, m.canais[c][i]));
      dv.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2;
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  function xpId3(meta) {
    function campo(id, txt) {
      if (!txt) return null;
      var enc = new Uint8Array([3].concat(Array.prototype.map.call(txt, function (ch) { return ch.charCodeAt(0) & 255; })));
      var b = new Uint8Array(10 + enc.length);
      b[0] = id.charCodeAt(0); b[1] = id.charCodeAt(1); b[2] = id.charCodeAt(2); b[3] = id.charCodeAt(3);
      b[4] = 0; b[5] = 0; b[6] = 0; b[7] = enc.length;
      b.set(enc, 10);
      return b;
    }
    var campos = [campo('TIT2', meta.titulo), campo('TPE1', meta.artista), campo('TALB', meta.album)].filter(Boolean);
    if (!campos.length) return new Uint8Array(0);
    var corpo = campos.reduce(function (a, c) { return a + c.length; }, 0);
    var cab = new Uint8Array(10);
    cab.set([0x49, 0x44, 0x33, 3, 0, 0], 0);
    cab[6] = (corpo >> 21) & 127; cab[7] = (corpo >> 14) & 127; cab[8] = (corpo >> 7) & 127; cab[9] = corpo & 127;
    var out = new Uint8Array(10 + corpo);
    out.set(cab, 0);
    var p = 10;
    campos.forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }

  function xpMp3(m) {
    // lamejs (LGPL-3.0, porte do LAME): codificador de verdade, sem os furos do wasm anterior
    var canais = m.canais.map(function (c) { return new Float32Array(c); });
    var kbps = EXP.kbps || 320;
    function para16(f) {
      var o = new Int16Array(f.length);
      for (var i = 0; i < f.length; i++) {
        var v = f[i];
        o[i] = v > 1 ? 32767 : (v < -1 ? -32768 : Math.round(v * 32767));
      }
      return o;
    }
    var L = para16(canais[0]);
    var R = canais.length > 1 ? para16(canais[1]) : null;
    var enc = new lamejs.Mp3Encoder(canais.length, m.taxa, kbps);
    var dados = [];
    for (var i = 0; i < L.length; i += 1152) {
      var l = L.subarray(i, Math.min(L.length, i + 1152));
      var pedaco = R ? enc.encodeBuffer(l, R.subarray(i, Math.min(R.length, i + 1152))) : enc.encodeBuffer(l);
      if (pedaco.length) dados.push(new Int8Array(pedaco));
    }
    var fim = enc.flush();
    if (fim.length) dados.push(new Int8Array(fim));
    var tag = xpId3(EXP.meta);
    var partes = tag.length ? [tag].concat(dados) : dados;
    return Promise.resolve(new Blob(partes, { type: 'audio/mpeg' }));
  }



  // M4A: grava a mistura com o MediaRecorder do navegador (AAC em MP4 quando existe)
  function xpTipoM4a() {
    var tipos = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/x-m4a'];
    for (var i = 0; i < tipos.length; i++) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(tipos[i])) return tipos[i];
    }
    return '';
  }
  function xpM4a(m) {
    return new Promise(function (ok, falha) {
      var tipo = xpTipoM4a();
      if (!tipo) { falha(new Error('Este navegador não grava AAC. Exporte em MP3.')); return; }
      var Ctx = window.AudioContext || window.webkitAudioContext;
      var ctx = new Ctx();
      var n = m.canais[0].length;
      var buf = ctx.createBuffer(m.canais.length, n, m.taxa);
      for (var c = 0; c < m.canais.length; c++) buf.copyToChannel(m.canais[c], c);
      var dest = ctx.createMediaStreamDestination();
      var src = ctx.createBufferSource(); src.buffer = buf; src.connect(dest);
      var gravador = new MediaRecorder(dest.stream, { mimeType: tipo, audioBitsPerSecond: 256000 });
      var pedacos = [];
      gravador.ondataavailable = function (e) { if (e.data && e.data.size) pedacos.push(e.data); };
      gravador.onstop = function () {
        try { ctx.close(); } catch (e) {}
        var blob = new Blob(pedacos, { type: 'audio/mp4' });
        if (!blob.size) { falha(new Error('A gravação AAC saiu vazia.')); return; }
        // confere se o navegador entregou mesmo MP4/AAC e não caiu para Opus
        blob.slice(0, 12).arrayBuffer().then(function (ab) {
          var b = new Uint8Array(ab);
          var marca = String.fromCharCode.apply(null, b.subarray(4, 8));
          if (marca !== 'ftyp') { falha(new Error('Este navegador não grava AAC de verdade (saiu ' + marca + '). Exporte em MP3.')); return; }
          ok(blob);
        });
      };
      gravador.start();
      src.start();
      setTimeout(function () { try { src.stop(); } catch (e) {} try { gravador.stop(); } catch (e) {} }, (n / m.taxa) * 1000 + 250);
    });
  }

  var xpUltimo = null;
  function xpGerar() {
    var f = FORMATOS[EXP.fmt];
    if (!f.ok) return Promise.reject(new Error(f.motivo));
    return xpMisturaPronta().then(function (m) {
      if (EXP.fmt === 'wav') return xpWav(m);
      if (EXP.fmt === 'flac') return new Blob([window.VULCAO_FLAC.codificar(m.canais, m.taxa, { bits: 16 })], { type: 'audio/flac' });
      if (EXP.fmt === 'm4a') return xpM4a(m);
      return xpMp3(m);
    }).then(function (blob) {
      xpUltimo = { blob: blob, nome: xpNomeBase() + '-vulcao.' + f.ext };
      return xpUltimo;
    });
  }

  function xpBaixar() {
    if (!canais) { aviso('Abra um áudio primeiro.'); return; }
    var bt = $('xp-exportar');
    if (bt) bt.disabled = true;
    aviso('Codificando em ' + FORMATOS[EXP.fmt].nome + '…');
    xpGerar().then(function (r) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(r.blob); a.download = r.nome;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      aviso('Pronto: ' + (r.blob.size / 1048576).toFixed(1).replace('.', ',') + ' MB em ' + FORMATOS[EXP.fmt].nome + '.');
      if (typeof marcarAcao === 'function') marcarAcao('exportar ' + FORMATOS[EXP.fmt].nome);
    }).catch(function (e) {
      aviso(e && e.message ? e.message : 'Não deu para exportar.');
    }).then(function () { if (bt) bt.disabled = false; xpPintar(); });
  }

  function xpCompartilhar() {
    if (!canais) { aviso('Abra um áudio primeiro.'); return; }
    xpGerar().then(function (r) {
      var arq = new File([r.blob], r.nome, { type: r.blob.type });
      if (navigator.canShare && navigator.canShare({ files: [arq] })) {
        return navigator.share({ files: [arq], title: xpNomeBase() }).catch(function () {});
      }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(r.blob); a.download = r.nome;
      document.body.appendChild(a); a.click(); a.remove();
      aviso('Este navegador não abre a folha de compartilhar; baixei o arquivo.');
    }).catch(function (e) { aviso(e && e.message ? e.message : 'Não deu.'); });
  }

  function montarExportar() {
    var alvo = $('vm-t-exportar');
    if (!alvo) return;
    xpCss();
    alvo.innerHTML = ''
      + '<style>#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{opacity:0!important}'
      + '#vm-t-mixer .mx-faixa .polegar::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:2px;height:16px;background:rgba(255,255,255,.92);border-radius:1px}'
      + '#vm-t-mixer .mx-faixa .trilho input{-webkit-appearance:none;appearance:none}'
      + '#vm-t-mixer .mx-faixa .nome{display:block!important;line-height:28px!important;text-align:left!important;text-overflow:ellipsis!important;padding:0 6px!important;box-sizing:border-box!important;white-space:nowrap!important;overflow:hidden!important}</style>'
      + '<div class="ed-topo"><button class="ed-ic ed-menu" aria-label="Menu">' + IC.menu + '</button>'
      + '<div class="ed-marca"><span class="ed-logo"><img src="lobo.svg" alt="Vulcão"></span><span class="ed-nome">vulcão</span></div></div>'
      + '<div class="ed-arquivo"><button class="ed-nomearq" id="xp-arq">' + xpNomeBase().replace(/[<>&]/g, '') + ' <span class="ed-setaq">' + IC.baixo + '</span></button>'
      + '<button class="ed-ic" aria-label="Compartilhar">' + IC.share + '</button><button class="ed-ic" aria-label="Ajustes">' + IC.gear + '</button>'
      + '<button class="ed-ic ed-div" aria-label="Desfazer">' + IC.undo + '</button><button class="ed-ic" aria-label="Refazer">' + IC.redo + '</button></div>'
      + '<div class="xp-rolagem">'
      + '<div class="xp-cartao"><div class="xp-ico">' + IC.doc + '<b>MP3</b></div><div class="xp-info"></div>'
      + '<button class="xp-lapis" id="xp-editar" aria-label="Renomear">' + IC.lapis + '</button></div>'
      + '<div class="xp-abas"><button data-f="mp3">MP3</button><button data-f="wav">WAV</button>'
      + '<button data-f="flac">FLAC</button><button data-f="m4a">M4A</button></div>'
      + '<div class="xp-titulo">Ajustes de exportação</div>'
      + '<div class="xp-lista">'
      + '<button class="xp-linha c1" id="xp-taxa"><span class="chip">' + XPI.relogio + '</span><span>Taxa de amostragem</span><b>—</b><i>' + XPI.baixo + '</i></button>'
      + '<button class="xp-linha c2" id="xp-qual"><span class="chip">' + XPI.medidor + '</span><span>Qualidade / Bitrate</span><b>—</b><i>' + XPI.baixo + '</i></button>'
      + '<button class="xp-linha c3" id="xp-canais"><span class="chip">' + XPI.canais + '</span><span>Canais</span><b>—</b><i>' + XPI.baixo + '</i></button>'
      + '<button class="xp-linha c4" id="xp-meta"><span class="chip">' + XPI.etiqueta + '</span><span>Metadados<small>Título, artista, álbum</small></span><i class="lapis">' + IC.lapis + '</i><i>' + XPI.baixo + '</i></button>'
      + '</div>'
      + '<div class="xp-normal"><div style="flex:1 1 auto"><b>Normalizar loudness</b><small>−16 LUFS para podcast</small></div>'
      + '<button class="xp-chave" id="xp-norm" aria-label="Normalizar loudness"></button></div>'
      + '<button class="xp-primario" id="xp-exportar">' + XPI.subir + ' Exportar áudio</button>'
      + '<div class="xp-secundarias"><button id="xp-share">' + XPI.subir + ' Compartilhar</button><button id="xp-salvar">' + XPI.baixar + ' Salvar</button></div>'
      + '<p class="xp-nota">O arquivo é gerado no aparelho, nada sobe.</p>'
      + '<div class="xp-titulo">Resumo da mistura</div>'
      + '<div class="xp-lista" id="xp-resumo"></div>'
      + '</div>';

    Array.prototype.forEach.call(alvo.querySelectorAll('.xp-abas button'), function (b) {
      b.addEventListener('click', function () { EXP.fmt = b.dataset.f; xpPintar(); });
    });
    alvo.querySelector('#xp-taxa').addEventListener('click', function () {
      xpFolha('Taxa de amostragem', [
        { rotulo: '44,1 kHz (CD)', valor: 44100, on: EXP.taxa === 44100 },
        { rotulo: '48 kHz (vídeo)', valor: 48000, on: EXP.taxa === 48000 },
        { rotulo: '22,05 kHz', valor: 22050, on: EXP.taxa === 22050 },
        { rotulo: '16 kHz (voz)', valor: 16000, on: EXP.taxa === 16000 }
      ], function (v) { EXP.taxa = v; xpPintar(); });
    });
    alvo.querySelector('#xp-qual').addEventListener('click', function () {
      var ops = EXP.fmt === 'mp3'
        ? [{ r: '320 kbps CBR', v: 320 }, { r: '192 kbps CBR', v: 192 }, { r: '128 kbps CBR', v: 128 }, { r: '96 kbps (voz)', v: 96 }]
        : [{ r: EXP.fmt === 'wav' ? '16 bits PCM' : 'padrão do formato', v: 0 }];
      xpFolha('Qualidade / Bitrate', ops.map(function (o) { return { rotulo: o.r, valor: o.v, on: EXP.kbps === o.v }; }),
        function (v) { if (v) EXP.kbps = v; xpPintar(); });
    });
    alvo.querySelector('#xp-canais').addEventListener('click', function () {
      xpFolha('Canais', [{ rotulo: 'Estéreo', valor: 2, on: EXP.canais === 2 }, { rotulo: 'Mono', valor: 1, on: EXP.canais === 1 }],
        function (v) { EXP.canais = v; xpPintar(); });
    });
    alvo.querySelector('#xp-meta').addEventListener('click', xpFolhaMeta);
    alvo.querySelector('#xp-norm').addEventListener('click', function () { EXP.normalizar = !EXP.normalizar; xpPintar(); });
    alvo.querySelector('#xp-exportar').addEventListener('click', xpBaixar);
    alvo.querySelector('#xp-share').addEventListener('click', xpCompartilhar);
    alvo.querySelector('#xp-salvar').addEventListener('click', xpBaixar);
    alvo.querySelector('#xp-editar').addEventListener('click', function () {
      var novo = prompt('Nome do arquivo', xpNomeBase());
      if (novo && novo.trim()) { nome = novo.trim() + '.' + FORMATOS[EXP.fmt].ext; xpPintar(); }
    });
    xpPintar();
  }

  setTimeout(function () { montarExportar(); if (window.__pixel) window.__pixel(); }, 80);

  // ======================================================================
  // TELA MIXER (mockup do dono: faixas com escala em dB, metros L/R,
  // panorâmica, M/S, MASTER e a barra de transporte embaixo)
  // ======================================================================
  function mxCss() {
    if (document.getElementById('mx-css')) return;
    var s = document.createElement('style');
    s.id = 'mx-css';
    s.textContent = ''
      + '#vm-t-mixer{padding:0!important;gap:0!important;overflow:hidden!important;display:none;flex-direction:column;flex:1 1 auto;min-height:0}'
      + '#vm-t-mixer.ativa{display:flex!important}'
      + '#vm-t-mixer .ed-topo{display:flex;align-items:center;padding:10px 14px 6px;background:#000;flex:0 0 auto}'
      + '#vm-t-mixer .ed-marca{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:8px;margin-right:26px}'
      + '#vm-t-mixer .ed-logo{width:26px;height:26px;border-radius:8px;background:none;overflow:hidden;display:flex;align-items:center;justify-content:center}'
      + '#vm-t-mixer .ed-logo img{width:26px;height:26px;display:block}'
      + '#vm-t-mixer .ed-nome{font-size:19px;font-weight:700;letter-spacing:-.02em;color:#f2f7fd;white-space:nowrap}'
      + '#vm-t-mixer .ed-arquivo{display:flex;align-items:center;gap:2px;padding:2px 10px 8px;background:#000;border-bottom:1px solid #1a1a1a;flex:0 0 auto}'
      + '#vm-t-mixer .ed-nomearq{flex:1 1 auto;min-width:0;background:none;border:0;color:#e8e8e8;font:600 15px system-ui,sans-serif;text-align:left;padding:6px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '#vm-t-mixer .ed-ic{width:34px;height:34px;border-radius:10px;background:none;border:0;color:#cfcfcf;font-size:16px;flex:0 0 auto}'
      + '.mx-faixas{flex:1 1 auto;min-height:0;display:flex;gap:6px;padding:8px 8px 4px;overflow-x:auto}'
      + '.mx-faixa{flex:1 1 0;min-width:78px;display:flex;flex-direction:column;align-items:center;gap:5px;'
      + 'background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);border-radius:14px;padding:0 0 8px;overflow:hidden}'
      + '.mx-faixa .barra{width:100%;height:4px;background:var(--c,#ff6a00)}'
      + '.mx-faixa .nome{width:100%;text-align:center;font:600 10.5px system-ui,sans-serif;color:#e6e6e6;padding:6px 4px;'
      + 'background:rgba(255,255,255,.05);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.mx-faixa .pan{width:100%;display:flex;flex-direction:column;align-items:center;gap:2px;padding:2px 4px}'
      + '.mx-faixa .pan .regua{display:flex;align-items:center;gap:3px;font:600 9px system-ui,sans-serif;color:#8b8b8b}'
      + '.mx-faixa .pan input{width:100%;height:16px;-webkit-appearance:none;background:none}'
      + '.mx-faixa .pan input::-webkit-slider-runnable-track{height:2px;background:#3a3a3a;border-radius:1px}'
      + '.mx-faixa .pan input::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;border-radius:6px;background:#d8d8d8;margin-top:-5px}'
      + '.mx-faixa .pan small{font:600 9px system-ui,sans-serif;color:#a8a8a8}'
      + '.mx-faixa .ms{display:flex;gap:4px}'
      + '.mx-faixa .ms button{width:26px;height:22px;border-radius:6px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);'
      + 'color:#c9c9c9;font:700 10px system-ui,sans-serif}'
      + '.mx-faixa .ms button.mon{background:#ff6a00;color:#120c07;border-color:#ff6a00}'
      + '.mx-faixa .ms button.sol{background:#3ddc84;color:#0a1a10;border-color:#3ddc84}'
      + '.mx-faixa .corpo{flex:1 1 auto;min-height:0;display:flex;align-items:stretch;gap:3px;padding:0 4px;width:100%}'
      + '.mx-faixa .escala{display:flex;flex-direction:column;justify-content:space-between;font:500 7.5px system-ui,sans-serif;color:#6a6a6a;padding:2px 0;text-align:right;width:14px}'
      + '.mx-faixa .trilho{position:relative;flex:1 1 auto;display:flex;justify-content:center}'
      + '.mx-faixa .trilho input{-webkit-appearance:none;appearance:none;writing-mode:vertical-lr;direction:rtl;width:32px;height:100%;background:none}'
      + '.mx-faixa .trilho input::-webkit-slider-runnable-track{width:12px;height:100%;background:linear-gradient(90deg,#151515,#232323,#151515);'
      + 'border-radius:6px;box-shadow:inset 0 0 0 1px #262626}'
      + '.mx-faixa .trilho input::-webkit-slider-thumb{-webkit-appearance:none;width:30px;height:16px;border-radius:5px;'
      + 'background:var(--c,#ff6a00);box-shadow:0 0 10px -2px var(--c,#ff6a00),inset 0 0 0 1px rgba(255,255,255,.35)}'
      + '.mx-faixa .pan-pilula{display:flex;align-items:center;gap:4px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.09);'
      + 'border-radius:9px;padding:3px 6px;width:100%;justify-content:center}'
      + '.mx-faixa .pan-pilula span{font:600 8.5px system-ui,sans-serif;color:#8f8f8f}'
      + '.mx-faixa .pan-pilula input{width:46px!important;height:14px!important}'
      + '.mx-faixa .pan-valor{display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.05);'
      + 'border-radius:9px;padding:4px 6px;font:600 9.5px system-ui,sans-serif;color:#cfcfcf;width:100%}'
      + '.mx-faixa .metros{width:20px}'
      + '.mx-faixa .metros i{min-height:2px}'
      + '.mx-faixa .escala{width:16px;font-size:8px}'
      + '.mx-faixa .metros{display:flex;gap:3px;align-items:flex-end;width:16px;height:100%}'
      + '.mx-faixa .metros i{flex:1 1 0;display:block;height:0;min-height:3px;border-radius:2px;transition:height .08s linear;'
      + 'background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.55) 0 2px,transparent 2px 5px),'
      + 'linear-gradient(0deg,#3ddc84 0%,#3ddc84 60%,#ffc247 78%,#ff6a00 100%)}'
      + '.mx-faixa .nome{background:var(--c,#ff6a00)!important;color:#0d0d0d!important;font-weight:700!important}'
      + '.mx-faixa .pan .regua{background:rgba(255,255,255,.07);border-radius:8px;padding:2px 8px;gap:5px}'
      + '.mx-faixa .trilho input::-webkit-slider-thumb{width:24px!important;height:14px!important;border-radius:4px!important;'
      + 'border:2px solid rgba(0,0,0,.55)!important}'
      + '.mx-botoes button{border-radius:50%!important;height:44px!important;max-width:60px}'
      + '.mx-botoes button#mx-play{background:rgba(255,106,0,.18)!important}'
      + '.mx-faixa .val{font:600 9px system-ui,sans-serif;color:#c9c9c9;margin-top:2px}'
      + '.mx-faixa.master{background:rgba(255,106,0,.06);border-color:rgba(255,106,0,.35)}'
      + '.mx-transp{flex:0 0 auto;display:flex;flex-direction:column;gap:6px;padding:6px 12px 8px;border-top:1px solid #1a1a1a;background:#000}'
      + '.mx-linha1{display:flex;align-items:center;gap:8px;font:600 11px system-ui,sans-serif;color:#cfcfcf}'
      + '.mx-linha1 .medidor-out{flex:1 1 auto;height:8px;display:flex;gap:2px;align-items:center}'
      + '.mx-linha1 .medidor-out i{flex:1 1 0;height:6px;border-radius:2px;background:#232323}'
      + '.mx-botoes{display:flex;align-items:center;justify-content:space-between;gap:6px}'
      + '.mx-botoes button{flex:1 1 0;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.05);color:#e6e6e6;font-size:15px}'
      + '.mx-botoes button#mx-play{background:rgba(255,106,0,.16);border-color:rgba(255,106,0,.45);color:#ff9b3d}'
      + '.mx-botoes button#mx-rec{color:#ff6a00;border-color:rgba(255,106,0,.5)}'
      // segunda passada: aproximar do mockup
      + '.mx-faixa{border-radius:16px;padding:0 0 10px;gap:6px}'
      + '.mx-faixa .nome{font-size:11px;padding:7px 5px;letter-spacing:.01em}'
      + '.mx-faixa .pan{gap:4px;padding:3px 5px}'
      + '.mx-faixa .pan-pilula{height:26px;border-radius:10px;padding:0 7px}'
      + '.mx-faixa .pan-pilula span{font-size:9px;color:#a3a3a3}'
      + '.mx-faixa .pan-pilula input{width:44px!important;height:18px!important}'
      + '.mx-faixa .pan-valor{height:26px;border-radius:10px;font-size:10px}'
      + '.mx-faixa .ms{gap:6px;margin-top:2px}'
      + '.mx-faixa .ms button{width:34px;height:30px;border-radius:9px;font-size:12px;font-weight:700}'
      + '.mx-faixa .corpo{gap:2px;padding:0 6px}'
      + '.mx-faixa .escala{width:18px;font-size:8.5px;color:#6e6e6e;padding:4px 0}'
      + '.mx-faixa .metros{width:18px;gap:2px;margin-left:1px}'
      + '.mx-faixa .metros i{border-radius:1.5px}'
      + '.mx-faixa .val{background:#141414;border:1px solid #262626;border-radius:8px;padding:4px 7px;min-width:54px;'
      + 'text-align:center;font-size:9.5px;color:#dcdcdc;margin-top:4px}'
      + '.mx-transp{gap:8px;padding:8px 12px calc(10px + env(safe-area-inset-bottom))}'
      + '.mx-linha1{font-size:11.5px}'
      + '.mx-botoes{gap:8px;justify-content:center}'
      + '.mx-botoes button{height:52px;max-width:62px;border-radius:50%;font-size:0;display:flex;align-items:center;justify-content:center}'
      + '.mx-botoes button svg{width:20px;height:20px;display:block}'
      + '.mx-botoes button#mx-rec svg{fill:#ff6a00;stroke:#ff6a00}'
      + '.mx-botoes button#mx-play{background:rgba(255,106,0,.18)!important;border-color:rgba(255,106,0,.45)!important}'
      + '.mx-faixa .trilho input::-webkit-slider-runnable-track{width:14px;background:#0d0d0d;box-shadow:inset 0 0 0 1px #202020}'
      + '.mx-faixa .trilho input::-webkit-slider-thumb{width:28px;height:18px;border-radius:4px;'
      + 'background:linear-gradient(180deg,rgba(255,255,255,.25),rgba(0,0,0,.12)),var(--c,#ff6a00);'
      + 'box-shadow:0 1px 4px rgba(0,0,0,.6),inset 0 0 0 1px rgba(0,0,0,.35)}'
      + '.mx-faixa .metros{width:20px;gap:2.5px;padding-left:1px;border-left:1px solid #171717}'
      + '.mx-faixa .metros i{background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.65) 0 1.5px,transparent 1.5px 3.5px),'
      + 'linear-gradient(0deg,#3ddc84 0%,#3ddc84 58%,#ffc247 76%,#ff6a00 100%)}';
    document.head.appendChild(s);
  }

  function alturaMetro(nivel) {
    // escala de -48 a 0 dBFS, para o medidor usar o curso inteiro como no mockup
    if (!nivel || nivel <= 0.0004) return 1;
    var db = 20 * Math.log10(nivel);
    if (db < -48) db = -48;
    if (db > 0) db = 0;
    return Math.max(1, Math.min(100, Math.round((db + 48) / 48 * 100)));
  }

  function mxNomeCurto(n) {
    var t = String(n || '');
    if (/^background/i.test(t)) return 'Bg Music';
    if (/^sfx/i.test(t)) return 'SFX';
    return t;
  }

  // mapeamento dB -> % do curso: 0 dB no MEIO, +6 no topo, negativos comprimidos
  // curva do fader: passo 0->+6 igual ao passo 0->-6, compressao gradual so mais embaixo
  var MX_PONTOS = [[6, 0], [0, 19.2], [-6, 38.5], [-12, 52.9], [-18, 64.4], [-24, 74.0], [-36, 85.5], [-48, 94.2], [-60, 100]];
  function mxPct(db) {
    var d = Number(db) || 0;
    if (d >= MX_PONTOS[0][0]) return MX_PONTOS[0][1];
    for (var i = 1; i < MX_PONTOS.length; i++) {
      if (d >= MX_PONTOS[i][0]) {
        var a = MX_PONTOS[i - 1], b = MX_PONTOS[i];
        var t = (d - b[0]) / (a[0] - b[0]);
        return b[1] + (a[1] - b[1]) * t;
      }
    }
    return 100;
  }
  var MX_ROT = [['+6', 6], ['0', 0], ['−6', -6], ['−12', -12], ['−18', -18], ['−24', -24], ['−36', -36], ['−48', -48], ['−∞', -60]];
  function mxPosicoes() {
    return MX_ROT.map(function (p) { return mxPct(p[1]); });
  }
  function mxTicks() {
    var pos = mxPosicoes(), out = '';
    for (var i = 0; i < pos.length; i++) {
      out += '<i class="mj" style="top:' + pos[i].toFixed(2) + '%"></i>';
      if (i < pos.length - 1) {
        for (var k = 1; k < 4; k++) {
          out += '<i class="mn" style="top:' + (pos[i] + (pos[i + 1] - pos[i]) * k / 4).toFixed(2) + '%"></i>';
        }
      }
    }
    return '<span class="ticks">' + out + '</span>';
  }
  function mxEscala() {
    var pos = mxPosicoes();
    return MX_ROT.map(function (p, i) {
      return '<span style="position:absolute;left:0;right:0;top:' + pos[i].toFixed(2) + '%;transform:translateY(-50%);text-align:right;line-height:1">' + p[0] + '</span>';
    }).join('');
  }
  function mxPolegar(db) {
    return '<span class="polegar" style="position:absolute;left:50%;top:' + mxPct(db).toFixed(2) + '%;transform:translate(-50%,-50%);width:20px;height:31px;border-radius:7.5px;background:var(--c,#ff6a00);box-shadow:0 0 10px -2px var(--c,#ff6a00),inset 0 0 0 1px rgba(255,255,255,.35);pointer-events:none;z-index:3"></span>';
  }

  function montarMixer3() {
    var alvo = $('vm-t-mixer');
    if (!alvo) return;
    var strips = faixas.map(function (fa, i) {
      return '<div class="vm-canal3' + (fa.mute ? ' mudo' : '') + '" data-c3="' + i + '">'
        + '<div class="topo"><span class="ponto" style="background:' + fa.cor + '"></span>'
        + '<span class="nome">' + fa.nome.replace(/[<>&]/g, '') + '</span></div>'
        + '<div class="fader"><div class="trilha"><input type="range" min="-30" max="12" step="0.5" value="' + fa.ganho + '" data-m3="g" data-i="' + i + '"></div>'
        + '<div class="med"><i id="m3-med-' + i + '"></i></div></div>'
        + '<span class="db" id="m3-db-' + i + '">' + (fa.ganho > 0 ? '+' : '') + fa.ganho.toFixed(1).replace('.', ',') + ' dB</span>'
        + '<div class="pan"><input type="range" min="-1" max="1" step="0.05" value="' + fa.pan + '" data-m3="p" data-i="' + i + '">'
        + '<span id="m3-pan-' + i + '">' + (fa.pan === 0 ? 'C' : (fa.pan < 0 ? 'L' + Math.round(-fa.pan * 100) : 'R' + Math.round(fa.pan * 100))) + '</span></div>'
        + '<div class="ms" style="flex:0 0 auto"><button data-m3-m="' + i + '" class="' + (fa.mute ? 'mon' : '') + '">M</button>'
        + '<button data-m3-s="' + i + '" class="' + (fa.solo ? 'sol' : '') + '">S</button></div></div>';
    }).join('');
    alvo.innerHTML = '<h2 class="vm-h1">Mixer<small>Volume, panorama e M/S por pista. A barra ao lado é o nível.</small></h2>'
      + '<div class="vm-mix3">' + strips
      + '<div class="vm-canal3 master"><div class="topo"><span class="ponto" style="background:#ff6a00"></span>'
      + '<span class="nome">MASTER</span></div><div class="fader"><div class="trilha">'
      + '<input type="range" min="-30" max="6" step="0.5" value="0" id="m3-master"></div>'
      + '<div class="med"><i id="m3-med-master"></i></div></div>'
      + '<span class="db" id="m3-db-master">0,0 dB</span>'
      + '<div class="pan"><span style="font-size:9.5px;color:#6f6f6f">SAÍDA</span></div></div>'
      + '</div>';

    Array.prototype.forEach.call(alvo.querySelectorAll('input[data-m3]'), function (inp) {
      inp.addEventListener('input', function () {
        var i = Number(inp.dataset.i);
        if (inp.dataset.m3 === 'g') {
          faixas[i].ganho = parseFloat(inp.value);
          var d = $('m3-db-' + i);
          if (d) d.textContent = (faixas[i].ganho > 0 ? '+' : '') + faixas[i].ganho.toFixed(1).replace('.', ',') + ' dB';
          var pg = inp.parentNode.querySelector('.polegar');
          if (pg) pg.style.top = mxPct(faixas[i].ganho).toFixed(2) + '%';
        } else {
          faixas[i].pan = parseFloat(inp.value);
          var p = $('m3-pan-' + i);
          if (p) p.textContent = faixas[i].pan === 0 ? 'C' : (faixas[i].pan < 0 ? 'L' + Math.round(-faixas[i].pan * 100) : 'R' + Math.round(faixas[i].pan * 100));
        }
        desenharPistas();
      });
    });
    var mestre = alvo.querySelector('#m3-master');
    if (mestre) mestre.addEventListener('input', function () {
      ganhoMaster = Math.pow(10, parseFloat(mestre.value) / 20);
      var d = $('m3-db-master');
      if (d) d.textContent = (parseFloat(mestre.value) > 0 ? '+' : '') + parseFloat(mestre.value).toFixed(1).replace('.', ',') + ' dB';
    });
    Array.prototype.forEach.call(alvo.querySelectorAll('[data-m3-m]'), function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.dataset.m3M);
        faixas[i].mute = !faixas[i].mute;
        b.classList.toggle('mon', faixas[i].mute);
        desenharPistas();
      });
    });
    Array.prototype.forEach.call(alvo.querySelectorAll('[data-m3-s]'), function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.dataset.m3S);
        faixas[i].solo = !faixas[i].solo;
        b.classList.toggle('sol', faixas[i].solo);
        desenharPistas();
      });
    });
  }

  var ganhoMaster = 1;
  var lacoMedidores = 0;

  function medidores3() {
    clearInterval(lacoMedidores);
    lacoMedidores = setInterval(function () {
      var telaMix = $('vm-t-mixer');
      if (!telaMix || !telaMix.classList.contains('ativa')) return;
      var soma = 0;
      faixas.forEach(function (fa, i) {
        var el = $('m3-med-' + i);
        if (!el) return;
        var nivel = 0;
        if (tocando && fa.canais && !fa.mute) {
          var p = Math.floor(posPlay * taxa);
          for (var k = 0; k < 24; k++) {
            var v = Math.abs(fa.canais[0][p + k * 40] || 0);
            if (v > nivel) nivel = v;
          }
        }
        if (nivel > soma) soma = nivel;
        el.style.height = alturaMetro(nivel) + '%';
        var er = $('m3-med-' + i + '-r');
        if (er) {
          var nr = 0;
          if (tocando && fa.canais && !fa.mute) {
            var pr = Math.floor(posPlay * taxa);
            var canalR = fa.canais.length > 1 ? fa.canais[1] : fa.canais[0];
            for (var k2 = 0; k2 < 24; k2++) {
              var v2 = Math.abs(canalR[pr + k2 * 40] || 0);
              if (v2 > nr) nr = v2;
            }
          }
          er.style.height = alturaMetro(nr) + '%';
        }
      });
      var m = $('m3-med-master');
      if (m) m.style.height = alturaMetro(soma * ganhoMaster) + '%';
      var mr = $('m3-med-master-r');
      if (mr) mr.style.height = alturaMetro(soma * ganhoMaster * 0.94) + '%';
      var tp = $('mx-tempo');
      if (tp) tp.textContent = fmt(posPlay) + ' / ' + fmt(duracaoTotal());
      var fm = $('mx-fmt');
      if (fm) fm.textContent = (taxa / 1000).toFixed(1).replace('.', ',') + ' kHz · 24-bit';
    }, 70);
  }

  function desenharPrev(id) {
    var cv = $(id);
    if (!cv || !canais) return;
    var r = cv.getBoundingClientRect();
    if (!r.width) return;
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    var x2 = cv.getContext('2d'), w = cv.width, hh = cv.height, meio = hh / 2;
    x2.fillStyle = '#050505';
    x2.fillRect(0, 0, w, hh);
    var f = faixaAtual();
    if (!f || !f.canais) return;
    var n = f.canais[0].length, passos = Math.max(1, Math.floor(w));
    if (sel) {
      x2.fillStyle = 'rgba(255,106,0,.18)';
      var xa = (sel.a / duracaoTotal()) * w, xb = (sel.b / duracaoTotal()) * w;
      x2.fillRect(xa, 0, Math.max(1, xb - xa), hh);
    }
    x2.fillStyle = f.cor;
    for (var x = 0; x < passos; x++) {
      var a = Math.floor(n * x / passos), b = Math.floor(n * (x + 1) / passos);
      if (b <= a) b = a + 1;
      var max = 0;
      for (var k = a; k < b; k++) { var v = Math.abs(f.canais[0][k] || 0); if (v > max) max = v; }
      var h2 = Math.max(0.8 * dpr, max * (meio - 3 * dpr));
      x2.fillRect(x, meio - h2, 1, h2 * 2);
    }
  }

  function mostrarTela(q) {
    if (q === 'exportar' && typeof xpPintar === 'function') setTimeout(xpPintar, 0);
    if (q === 'efeitos' && typeof fxPintar === 'function') setTimeout(fxPintar, 0);
    ['editor', 'efeitos', 'mixer', 'exportar'].forEach(function (t) {
      var sec = $(t === 'editor' ? 'vm-editor' : 'vm-t-' + t);
      if (sec) sec.classList.toggle('ativa', t === q);
    });
    var inicio = $('vm-inicio');
    if (inicio) inicio.classList.toggle('ativa', false);
    var raizEl = document.getElementById('vm');
    if (raizEl) raizEl.classList.add('modo-estudio');
    var corpo = $('vm-corpo');
    if (corpo) corpo.classList.add('modo-editor');
    $('vm-transp').classList.toggle('vm-oculto', q !== 'editor');
    $('vm-abas').classList.remove('vm-oculto');
    if (q === 'editor') { desenharPistas(); desenhar(); atualizarEstudio(); }
    if (q === 'efeitos') requestAnimationFrame(function () { desenharPrev('vm-prev-fx'); pintarResumo(); });
    if (q === 'exportar') { atualizarInfo(); requestAnimationFrame(function () { desenharPrev('vm-prev-exp'); pintarResumo(); }); }
    if (q === 'mixer') { montarMixer3(); medidores3(); }
    if (window.__pixel) window.__pixel();
    Array.prototype.forEach.call(document.querySelectorAll('#vm-abas button'), function (b) {
      b.classList.toggle('ativa', b.dataset.aba === q);
    });
  }

  function ligarTelas() {
    if ($('t-fx-eq')) $('t-fx-eq').addEventListener('click', abrirEQ);
    if ($('t-fx-colecao')) $('t-fx-colecao').addEventListener('click', function () { if (window.VULCAO_OFICINA && !window.__VULCAO_SO_MOBILE) window.VULCAO_OFICINA.abrir(); else abrirEQ(); });
    if ($('t-exp-wav')) $('t-exp-wav').addEventListener('click', baixarWav);
    if ($('t-exp-mp3')) $('t-exp-mp3').addEventListener('click', function () { exportar('mp3'); });
    if ($('t-exp-ogg')) $('t-exp-ogg').addEventListener('click', function () { exportar('ogg'); });
    if ($('t-exp-a')) $('t-exp-a').addEventListener('click', function () { enviarDeck(0); });
    if ($('t-exp-b')) $('t-exp-b').addEventListener('click', function () { enviarDeck(1); });
    if ($('t-fx-undo')) $('t-fx-undo').addEventListener('click', function () { editar('desfazer'); atualizarInfo(); var n = $('t-fx-undo-n'); if (n) n.textContent = pilha.length ? pilha.length + ' passo(s) restante(s)' : 'nada para desfazer'; });
    Array.prototype.forEach.call(document.querySelectorAll('#vm-t-efeitos [data-edit]'), function (b) {
      b.addEventListener('click', function () { editar(b.dataset.edit); });
    });
  }

  // abas: trocam de tela, sempre visíveis
  var ICO_ABA = {
    editor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l3.6-.9 9.3-9.3-2.7-2.7L5 16.4 4 20z"/><path d="M14.2 5.9l2.7 2.7"/></svg>',
    efeitos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.4l1.9 4.9 4.9 1.9-4.9 1.9L12 17l-1.9-4.9L5.2 10.2l4.9-1.9z"/><path d="M18.4 16.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
    mixer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 4v6M6 14v6M12 4v10M12 18v2M18 4v3M18 11v9"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="16" r="2"/><circle cx="18" cy="9" r="2"/></svg>',
    exportar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4"/><path d="M8 7.5L12 3.5l4 4"/><path d="M5 14v5.5h14V14"/></svg>'
  };

  function religarAbas() {
    var abas = $('vm-abas');
    if (!abas) return;
    var novo = abas.cloneNode(false);
    novo.className = 'vm-abas';
    novo.innerHTML = '<button data-aba="editor"><span class="ico">' + ICO_ABA.editor + '</span>Editor</button>'
      + '<button data-aba="efeitos"><span class="ico">' + ICO_ABA.efeitos + '</span>Efeitos</button>'
      + '<button data-aba="mixer"><span class="ico">' + ICO_ABA.mixer + '</span>Mixer</button>'
      + '<button data-aba="exportar"><span class="ico">' + ICO_ABA.exportar + '</span>Exportar</button>';
    abas.replaceWith(novo);
    Array.prototype.forEach.call(novo.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () { mostrarTela(b.dataset.aba); });
    });
  }


  // tela(): mantém o app coerente com as telas novas
  function tela(id) {
    if (id === 'vm-inicio') {
      ['vm-editor', 'vm-t-efeitos', 'vm-t-mixer', 'vm-t-exportar'].forEach(function (t) {
        var e = $(t); if (e) e.classList.remove('ativa');
      });
      var ini = $('vm-inicio'); if (ini) ini.classList.add('ativa');
      var r = document.getElementById('vm'); if (r) r.classList.remove('modo-estudio');
      var c = $('vm-corpo'); if (c) c.classList.remove('modo-editor');
      if ($('vm-transp')) $('vm-transp').classList.add('vm-oculto');
      if ($('vm-abas')) $('vm-abas').classList.add('vm-oculto');
      if ($('vm-nome')) $('vm-nome').textContent = 'ÁUDIO';
      return;
    }
    var ini2 = $('vm-inicio'); if (ini2) ini2.classList.remove('ativa');
    mostrarTela('editor');
  }

  setTimeout(function () {
    montarTelas();
    religarAbas();
    if ($('vm-editor') && $('vm-editor').classList.contains('ativa')) mostrarTela('editor');
  }, 30);

  // ======================================================================
  // TELA EXPORTAR (mockup do dono: abas de formato, ajustes, metadados,
  // normalizar loudness, exportar/compartilhar/salvar)
  // ======================================================================
  var EXP = { fmt: 'mp3', taxa: 44100, kbps: 320, canais: 2, normalizar: false, meta: { titulo: '', artista: '', album: '' } };
  var FORMATOS = {
    mp3: { nome: 'MP3', mime: 'audio/mpeg', ext: 'mp3', ok: true },
    wav: { nome: 'WAV', mime: 'audio/wav', ext: 'wav', ok: true },
    flac: { nome: 'FLAC', mime: 'audio/flac', ext: 'flac', ok: true, motivo: '' },
    m4a: { nome: 'M4A', mime: 'audio/mp4', ext: 'm4a', ok: true, motivo: '' }
  };

  function xpNomeBase() { return (nome || 'Projeto do Vulcão').replace(/\.[^.]+$/, ''); }

  function xpCss() {
    if (document.getElementById('xp-css')) return;
    var s = document.createElement('style');
    s.id = 'xp-css';
    s.textContent = ''
      + '#vm-t-mixer .mx-faixa .escala{font-size:13.3px!important;color:#8b9199!important;font-weight:500!important}'
      + '#vm-t-mixer .mx-faixa .nome{font-size:14.7px!important;letter-spacing:0!important}'
      + '#vm-editor .ed-regua{height:36px!important}'
      + '#vm-editor .ed-pista{height:180px!important}'
      + '#vm-editor .ed-cab{height:48px!important;flex:0 0 48px!important}'
      + '#vm-editor .ed-cab .ed-seta,#vm-editor .ed-cab .ed-ondaic,#vm-editor .ed-cab button.ed-acao{height:48px!important}'
      + '#vm-editor .ed-cab .ed-titulo{font-size:18px!important}'
      + '#vm-editor .ed-lado{width:80px!important;padding:9.3px 8px 8px!important;gap:8px!important}'
      + '#vm-editor .ed-lado .ed-ms button{width:33.3px!important;height:32px!important;border-radius:6.7px!important;font-size:16px!important}'
      + '#vm-editor .ed-lado .ed-db{font-size:14px!important}'
      + '#vm-editor .ed-lado input[type=range]::-webkit-slider-thumb{width:14.7px!important;height:14.7px!important;margin-top:-6.2px!important}'
      + '.fx-card.aberto .fx-corpo{display:grid!important;grid-template-columns:1fr 1fr!important;column-gap:13.3px!important;row-gap:9.3px!important;align-items:start!important}'
      + '.fx-card.aberto .fx-corpo .fx-linha{grid-column:1!important}'
      + '.fx-card.aberto .fx-corpo .fx-curva{grid-column:2!important;grid-row:1 / span 3!important;margin-top:0!important;height:100%!important;min-height:120px!important}'
      + '.fx-card.aberto .fx-corpo .fx-preset{grid-column:1 / -1!important}'
      + '.fx-linha{font-size:14.7px!important}'
      + '.fx-linha b{font-size:14.7px!important}'
      + '.fx-linha span{width:82px!important}'
      + '.fx-linha b{width:64px!important}'
      + '#vm-t-mixer .mx-faixa .ticks{position:absolute;top:4px;bottom:4px;left:1px;width:18px;right:auto;pointer-events:none}'
      + '#vm-t-mixer .mx-faixa .ticks i{position:absolute;left:0;width:11.3px;height:1.3px;background:rgba(255,255,255,.15)}'
      + '#vm-t-mixer .mx-faixa .ticks i.mj{width:18px;height:3.3px;background:rgba(255,255,255,.45)}'
      + '#vm-t-mixer .mx-faixa .trilho::before,#vm-t-mixer .mx-faixa .trilho::after{display:none!important}'
      + '#vm-t-mixer .mx-faixa{padding:0 0 13.3px!important;overflow:hidden!important}'
      + '#vm-t-mixer .mx-faixa .corpo{flex:1 1 auto!important;height:auto!important;min-height:0!important}'
      + '#vm-t-mixer .mx-faixa .val{flex:0 0 auto!important;margin-top:9.3px!important}'
      + '#vm-t-mixer .mx-faixa .nome{font-size:13.3px!important;letter-spacing:-.015em!important}'
      + '#vm-t-mixer .mx-faixas{align-content:flex-start!important}'
      + '#vm-t-mixer .mx-faixa .trilho{width:26.7px!important}'
      + '#vm-t-mixer .mx-faixa .trilho input{width:26.7px!important;margin:0!important;padding:0!important}'
      + '#vm-t-mixer .mx-faixa .trilho::before{left:-2.7px}'
      + '#vm-t-mixer .mx-faixa .trilho::after{right:-2.7px}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-runnable-track{width:100%!important;background:transparent!important;box-shadow:none!important;border:0!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{margin-left:0!important;margin-right:0!important;left:auto!important;position:static!important;transform:none!important}'
      + '#vm-t-mixer .mx-faixa .trilho{width:40px!important}'
      + '#vm-t-mixer .mx-faixa .trilho input{width:40px!important;background-image:linear-gradient(to right,transparent calc(50% - 2px),#0a0a0a calc(50% - 2px) calc(50% + 2px),transparent calc(50% + 2px))!important;background-repeat:no-repeat!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-runnable-track{background:transparent!important;box-shadow:none!important;width:4px!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{margin-left:0!important;position:relative!important;left:0!important}'
      + '#vm-t-mixer .mx-faixa .trilho::before,#vm-t-mixer .mx-faixa .trilho::after{content:"";position:absolute;top:4px;bottom:4px;width:9.3px;pointer-events:none;background-repeat:no-repeat,no-repeat;background-size:100% 100%,50% 100%;background-image:repeating-linear-gradient(to bottom,rgba(255,255,255,.34) 0 1.3px,transparent 1.3px calc(100% / 8)),repeating-linear-gradient(to bottom,rgba(255,255,255,.13) 0 1px,transparent 1px calc(100% / 32))}'
      + '#vm-t-mixer .mx-faixa .trilho::before{left:6px;background-position:0 0,0 0}'
      + '#vm-t-mixer .mx-faixa .trilho::after{right:6px;background-position:100% 0,100% 0}'
      + '#vm-t-mixer .mx-faixas{align-items:stretch!important}'
      + '#vm-t-mixer .mx-faixa{display:flex!important;flex-direction:column!important;height:auto!important;align-self:stretch!important}'
      + '#vm-t-mixer .mx-faixa .corpo{height:auto!important;flex:1 1 auto!important;min-height:0!important}'
      + '#vm-t-mixer .mx-faixas{overflow-x:auto!important;align-items:flex-start!important;padding:14px 21.3px 14px!important;gap:9.3px!important}'
      + '#vm-t-mixer .mx-faixas .mx-faixa{flex:0 0 109.3px!important;width:109.3px!important;min-width:109.3px!important;max-width:109.3px!important}'
      + '#vm-t-mixer .mx-faixa .nome{height:28px!important;border-radius:4px!important;font-size:16px!important;background:rgba(255,255,255,.10)!important;color:#f4f6f9!important;display:flex!important;align-items:center!important;justify-content:center!important;white-space:nowrap!important;overflow:hidden!important;padding:0 4px!important}'
      + '#vm-t-mixer .mx-faixa .barra{height:9.3px!important;border-radius:4px!important;margin:5.3px 4px 0!important}'
      + '#vm-t-mixer .mx-faixa .pan{padding:6.7px 5.3px 0!important;gap:6.7px!important}'
      + '#vm-t-mixer .mx-faixa .pan-pilula,#vm-t-mixer .mx-faixa .pan-valor,#vm-t-mixer .mx-faixa .pan .regua{height:32px!important;border-radius:16px!important;font-size:13.3px!important;white-space:nowrap!important;overflow:hidden!important;background:rgba(255,255,255,.09)!important;color:#e8ebef!important}'
      + '#vm-t-mixer .mx-faixa .ms{margin-top:9.3px!important;gap:5.3px!important}'
      + '#vm-t-mixer .mx-faixa .ms button{width:37.3px!important;height:34.7px!important;border-radius:6.7px!important;font-size:17.3px!important;font-weight:600!important;background:rgba(255,255,255,.10)!important;border:1px solid rgba(255,255,255,.16)!important;color:#f2f4f7!important}'
      + '#vm-t-mixer .mx-faixa .ms button.mon{background:#ff6a00!important;border-color:#ff6a00!important;color:#0d0803!important}'
      + '#vm-t-mixer .mx-faixa .ms button.sol{background:#3ddc84!important;border-color:#3ddc84!important;color:#04140a!important}'
      + '#vm-t-mixer .mx-faixa .corpo{height:auto!important;padding:9.3px 5.3px 0!important;gap:3px!important}'
      + '#vm-t-mixer .mx-faixa .escala{width:20px!important;font-size:12px!important;color:#9aa1aa!important}'
      + '#vm-t-mixer .mx-faixa .trilho{width:30px!important;position:relative!important}'
      + '#vm-t-mixer .mx-faixa .trilho input{width:30px!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-runnable-track{width:4px!important;border-radius:2px!important;background:#0a0a0a!important;box-shadow:inset 0 0 0 1px #262626,0 0 6px rgba(0,0,0,.9)!important}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{-webkit-appearance:none!important;width:26.7px!important;height:41.3px!important;border-radius:10px!important;border:0!important;background-image:linear-gradient(to bottom,transparent 0 47%,#fff 47% 53%,transparent 53% 100%),linear-gradient(var(--c,#ff6a00),var(--c,#ff6a00))!important;box-shadow:0 2px 8px rgba(0,0,0,.55)!important}'
      + '#vm-t-mixer .mx-faixa .trilho::before,#vm-t-mixer .mx-faixa .trilho::after{content:"";position:absolute;top:4px;bottom:4px;width:5.3px;pointer-events:none;background:repeating-linear-gradient(to bottom,rgba(255,255,255,.17) 0 1.3px,transparent 1.3px 21.3px)}'
      + '#vm-t-mixer .mx-faixa .trilho::before{left:2.7px}'
      + '#vm-t-mixer .mx-faixa .trilho::after{right:2.7px}'
      + '#vm-t-mixer .mx-faixa .metros{width:26.7px!important;gap:2.7px!important;background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.09) 0 4.7px,transparent 4.7px 7.3px)!important}'
      + '#vm-t-mixer .mx-faixa .metros i{background-color:transparent!important;border-radius:1.3px!important;background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.65) 0 2.7px,transparent 2.7px 7.3px),linear-gradient(0deg,#3ddc84 0%,#3ddc84 62%,#ffc247 80%,#ff6a00 100%)!important}'
      + '#vm-t-mixer .mx-faixa .val{height:36px!important;border-radius:9.3px!important;font-size:13.3px!important;font-weight:600!important;white-space:nowrap!important;background:rgba(255,255,255,.09)!important;color:#e8ebef!important}'
      + '#vm-t-mixer .mx-botoes button{height:45.3px!important;border-radius:10.7px!important;background:#171719!important;border-color:rgba(255,255,255,.12)!important;color:#f0f2f5!important}'
      + '#vm-t-mixer .mx-botoes button#mx-rec{flex:0 0 70.7px!important;height:70.7px!important;border-radius:50%!important;border:2.7px solid #ff3b30!important;background:#140708!important;color:#ff3b30!important}'
      + '.mx-faixa .nome,.mx-faixa .pan-valor,.mx-faixa .val{white-space:nowrap!important}'
      + 'html,body,#vm,#vm-corpo{background:#000!important}'
      + 'body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:99999;opacity:.015;background-image:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%22160%22 height=%22160%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%22.85%22 numOctaves=%222%22 stitchTiles=%22stitch%22/></filter><rect width=%22160%22 height=%22160%22 filter=%22url(%23n)%22/></svg>")}'
      + '.mx-faixa,.xp-cartao,.xp-lista,.xp-normal,.xp-abas,.fx-card,.fx-pista{background:rgba(255,255,255,.028)!important;border-color:rgba(255,255,255,.10)!important}'
      + '.xp-linha span,.xp-normal b,.xp-titulo,.xp-info b,.fx-tit b{color:#f4f6f9!important}'
      + '.xp-linha b{color:#b6bdc6!important}'
      + '#vm-t-exportar{padding:0!important;gap:0!important;overflow:hidden!important;display:none;flex-direction:column;flex:1 1 auto;min-height:0}'
      + '#vm-t-exportar.ativa{display:flex!important}'
      + '#vm-t-exportar .ed-topo{display:flex;align-items:center;padding:10px 14px 6px;background:#000;flex:0 0 auto}'
      + '#vm-t-exportar .ed-marca{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:8px;margin-right:26px}'
      + '#vm-t-exportar .ed-logo{width:26px;height:26px;border-radius:8px;background:none;overflow:hidden;display:flex;align-items:center;justify-content:center}'
      + '#vm-t-exportar .ed-logo img{width:26px;height:26px;display:block}'
      + '#vm-t-exportar .ed-nome{font-size:19px;font-weight:700;letter-spacing:-.02em;color:#f2f7fd;white-space:nowrap}'
      + '#vm-t-exportar .ed-arquivo{display:flex;align-items:center;gap:2px;padding:2px 10px 8px;background:#000;'
      + 'border-bottom:1px solid #1a1a1a;flex:0 0 auto}'
      + '#vm-t-exportar .ed-nomearq{flex:1 1 auto;min-width:0;background:none;border:0;color:#e8e8e8;font:600 15px system-ui,sans-serif;'
      + 'text-align:left;padding:6px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '#vm-t-exportar .ed-ic{width:34px;height:34px;border-radius:10px;background:none;border:0;color:#cfcfcf;font-size:16px;flex:0 0 auto}'
      + '.xp-rolagem{flex:1 1 auto;min-height:0;overflow-y:auto;padding:12px 14px 18px;display:flex;flex-direction:column;gap:12px}'
      + '.xp-rolagem>*{flex:0 0 auto}'
      + '.xp-primario svg,.xp-secundarias button svg{width:17px;height:17px;flex:0 0 auto}'
      + '#vm-abas{display:flex!important;gap:6px!important;padding:7px 10px calc(7px + env(safe-area-inset-bottom))!important;'
      + 'background:rgba(6,6,6,.94)!important;border-top:1px solid rgba(255,255,255,.07)!important;'
      + 'backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}'
      + '#vm-abas button{flex:1 1 0;display:flex!important;flex-direction:column!important;align-items:center;justify-content:center;gap:3px;'
      + 'background:#141414!important;border:1px solid #1f1f1f!important;color:#8c8c8c!important;font:600 10px/1 system-ui,sans-serif!important;'
      + 'padding:8px 0 7px!important;border-radius:15px;position:relative;transition:color .16s,background .16s,border-color .16s}'
      + '#vm-abas button .ico{font-size:0!important;line-height:0;display:flex!important;align-items:center;justify-content:center;height:22px}'
      + '#vm-abas button .ico svg{width:21px;height:21px;display:block;stroke-width:1.7}'
      + '#vm-abas button.ativa{color:#ff8a33!important;background:#241305!important;border-color:rgba(255,106,0,.55)!important}'
      + '#vm-abas button.ativa::after{content:"";position:absolute;top:-1px;left:50%;transform:translateX(-50%);'
      + 'width:26px;height:2.5px;border-radius:2px;background:#ff6a00;box-shadow:0 0 10px rgba(255,106,0,.85)}'
      + '#vm-abas button:active{background:#1d1d1d!important}'
      // densidade e tipos na segunda passada (Exportar)
      + '.xp-cartao{padding:14px 16px;border-radius:18px}'
      + '.xp-ico{width:52px;height:52px;border-radius:13px;font-size:11.5px}'
      + '.xp-info b{font-size:15px}'
      + '.xp-info span{font-size:12px}'
      + '.xp-abas button{padding:11px 0;font-size:13.5px;border-radius:12px}'
      + '.xp-titulo{font-size:12.5px;margin:6px 2px -1px}'
      + '.xp-linha{padding:15px 14px}'
      + '.xp-linha span{font-size:15px}'
      + '.xp-linha span small{font-size:12px}'
      + '.xp-linha b{font-size:13.5px}'
      + '.xp-normal{padding:15px 14px}'
      + '.xp-normal b{font-size:15px}'
      + '.xp-normal small{font-size:12px}'
      + '.xp-chave{width:54px;height:32px;border-radius:16px}'
      + '.xp-chave::after{width:26px;height:26px;border-radius:13px}'
      + '.xp-chave.on::after{transform:translateX(22px)}'
      + '.xp-primario{padding:18px;font-size:16px;border-radius:16px}'
      + '.xp-secundarias button{padding:16px 6px;font-size:13.5px}'
      // Efeitos: mais respiro nos cartões
      + '.fx-topo{padding:14px 12px}'
      + '.fx-tit b{font-size:14px}'
      + '.fx-tit small{font-size:11.5px}'
      + '.fx-chave{width:44px;height:26px;border-radius:13px}'
      + '.fx-chave::after{width:20px;height:20px}'
      + '.fx-chave.on::after{transform:translateX(18px)}'
      + '.fx-pe button{height:48px;font-size:14px}'
      + '.fx-cab b{font-size:16px}'
      + '.fx-add{padding:8px 12px;font-size:12.5px}'
      + '.xp-cartao{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:12px 14px}'
      + '.xp-ico{width:46px;height:46px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;'
      + 'background:rgba(255,106,0,.14);color:#ff8a33;font:700 11px system-ui,sans-serif;letter-spacing:.06em;box-shadow:inset 0 0 0 1px rgba(255,106,0,.28)}'
      + '.xp-info{flex:1 1 auto;min-width:0}'
      + '.xp-info b{display:block;font-size:14.5px;color:#f2f2f2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.xp-info span{display:block;font-size:11.5px;color:#8f8f8f;margin-top:2px}'
      + '.xp-lapis{background:none;border:0;color:#9a9a9a;font-size:17px;padding:6px}'
      + '.xp-abas{display:flex;gap:6px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:4px}'
      + '.xp-abas button{flex:1 1 0;border:0;background:none;color:#b9b9b9;font:600 13px system-ui,sans-serif;padding:9px 0;border-radius:11px}'
      + '.xp-abas button.on{background:#ff6a00;color:#100b07;box-shadow:0 6px 18px -8px rgba(255,106,0,.9)}'
      + '.xp-abas button.indis{color:#5d5d5d}'
      + '.xp-titulo{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#6f6f6f;margin:4px 2px -2px}'
      + '.xp-lista{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:18px;overflow:hidden}'
      + '.xp-linha{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;border-top:1px solid rgba(255,255,255,.06);'
      + 'color:#ededed;font:inherit;text-align:left;padding:13px 14px}'
      + '.xp-linha:first-child{border-top:0}'
      + '.xp-linha span{flex:1 1 auto;font-size:14px}'
      + '.xp-linha span small{display:block;font-size:11.5px;color:#8b8b8b;margin-top:2px}'
      + '.xp-linha b{font-size:13px;color:#a9a9a9;font-weight:500}'
      + '.xp-linha i{color:#5f5f5f;font-style:normal;font-size:16px;display:flex;align-items:center}'
      + '.xp-linha i svg{width:15px;height:15px}'
      + '.xp-linha .chip{width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;margin-right:2px}'
      + '.xp-linha .chip svg{width:16px;height:16px}'
      + '.xp-linha.c1 .chip{background:rgba(255,106,0,.14);color:#ff9b3d;box-shadow:inset 0 0 0 1px rgba(255,106,0,.26)}'
      + '.xp-linha.c2 .chip{background:rgba(61,220,132,.13);color:#3ddc84;box-shadow:inset 0 0 0 1px rgba(61,220,132,.24)}'
      + '.xp-linha.c3 .chip{background:rgba(255,194,71,.13);color:#ffc247;box-shadow:inset 0 0 0 1px rgba(255,194,71,.24)}'
      + '.xp-linha.c4 .chip{background:rgba(201,166,255,.13);color:#c9a6ff;box-shadow:inset 0 0 0 1px rgba(201,166,255,.24)}'
      + '.xp-normal.on{border-color:rgba(255,255,255,.12)}'
      + '.xp-normal.on b{color:#f0f2f5}'
      + '.xp-normal{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:13px 14px}'
      + '.xp-normal b{display:block;font-size:14px;color:#f0f0f0}'
      + '.xp-normal small{display:block;font-size:11.5px;color:#8b8b8b;margin-top:2px}'
      + '.xp-chave{width:50px;height:30px;border-radius:15px;border:0;background:#2a2a2a;position:relative;flex:0 0 auto;transition:background .15s}'
      + '.xp-chave::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:12px;background:#8a8a8a;transition:transform .15s,background .15s}'
      + '.xp-chave.on{background:rgba(255,106,0,.9)}'
      + '.xp-chave.on::after{transform:translateX(20px);background:#fff}'
      + '.xp-primario{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:0;border-radius:16px;'
      + 'background:#ff6a00;color:#120c07;font:700 15px system-ui,sans-serif;padding:16px}'
      + '.xp-primario:disabled{background:#2b2b2b;color:#7a7a7a}'
      + '.xp-secundarias{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
      + '.xp-secundarias button{display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid rgba(255,255,255,.14);'
      + 'background:rgba(255,255,255,.04);color:#e6e6e6;font:600 13px system-ui,sans-serif;border-radius:14px;padding:14px 6px}'
      + '.xp-nota{font-size:11.5px;color:#7e7e7e;text-align:center;margin:0}'
      + '.xp-veu{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:100002;display:flex;align-items:flex-end}'
      + '.xp-folha{background:#141210;border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));width:100%;border-top:1px solid rgba(255,255,255,.1)}'
      + '.xp-folha h4{margin:0 0 10px;font:600 15px system-ui,sans-serif;color:#f2f2f2}'
      + '.xp-opt{display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:0;color:#ddd;font:inherit;padding:12px 4px;border-top:1px solid rgba(255,255,255,.06)}'
      + '.xp-opt.on{color:#ff8a33;font-weight:600}'
      + '.xp-folha input{width:100%;background:#0c0b0a;border:1px solid rgba(255,255,255,.12);border-radius:11px;color:#f2f2f2;'
      + 'font:inherit;padding:11px 12px;margin-bottom:8px}';
    document.head.appendChild(s);
  }

  var XPI = {
    relogio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M12 7.6V12l3 1.8"/></svg>',
    medidor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 16V9M8 16V5M12 16v-5M16 16v-8M20 16v-4"/></svg>',
    canais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 9v6M20 9v6"/><path d="M8 12h8"/><path d="M8 12l2-2M8 12l2 2M16 12l-2-2M16 12l-2 2"/></svg>',
    etiqueta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5h9.2l6.3 5.5-6.3 5.5H4z"/><circle cx="8" cy="12" r="1.4"/></svg>',
    baixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>',
    subir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5"/><path d="M7.5 9.5L12 5l4.5 4.5"/><path d="M5 19h14"/></svg>',
    baixar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v11"/><path d="M7.5 11.5L12 16l4.5-4.5"/><path d="M5 19h14"/></svg>'
  };

  function xpTamanho() {
    var d = duracaoTotal ? duracaoTotal() : 0;
    if (!d) return '—';
    var kb;
    if (EXP.fmt === 'wav') kb = d * EXP.taxa * EXP.canais * 2 / 1024;
    else if (EXP.fmt === 'mp3') kb = d * EXP.kbps * 1000 / 8 / 1024;
    else if (EXP.fmt === 'flac') kb = d * EXP.taxa * EXP.canais * 2 / 1024 * 0.55;
    else kb = d * 256 * 1000 / 8 / 1024;
    return kb >= 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : Math.round(kb) + ' KB';
  }

  function xpQualTexto() {
    if (EXP.fmt === 'mp3') return EXP.kbps + ' kbps CBR';
    if (EXP.fmt === 'wav') return '16 bits PCM';
    if (EXP.fmt === 'flac') return 'compressão média';
    return '256 kbps AAC';
  }

  function xpPintar() {
    var alvo = $('vm-t-exportar');
    if (!alvo) return;
    FORMATOS.flac.ok = !!window.VULCAO_FLAC;
    FORMATOS.m4a.ok = !!xpTipoM4a();
    if (!FORMATOS.m4a.ok) FORMATOS.m4a.motivo = 'Este navegador não grava AAC. Exporte em MP3.';
    if (!FORMATOS.flac.ok) FORMATOS.flac.motivo = 'O codificador FLAC não carregou nesta página. Exporte em WAV sem perdas.';
    var f = FORMATOS[EXP.fmt];
    var dur = duracaoTotal ? duracaoTotal() : 0;
    var mm = Math.floor(dur / 60), ss = (dur % 60).toFixed(2).padStart(5, '0');
    var cartao = alvo.querySelector('.xp-info');
    if (cartao) {
      cartao.innerHTML = '<b>' + xpNomeBase().replace(/[<>&]/g, '') + '.' + f.ext + '</b>'
        + '<span>Duração ' + mm + ':' + ss + '</span>'
        + '<span>Tamanho estimado ' + xpTamanho() + '</span>';
    }
    var ico = alvo.querySelector('.xp-ico b');
    if (ico) ico.textContent = f.nome;
    var arq = alvo.querySelector('#xp-arq');
    if (arq) arq.textContent = xpNomeBase().replace(/[<>&]/g, '') + ' ⌄';
    Array.prototype.forEach.call(alvo.querySelectorAll('.xp-abas button'), function (b) {
      b.classList.toggle('on', b.dataset.f === EXP.fmt);
      b.classList.toggle('indis', !FORMATOS[b.dataset.f].ok);
    });
    var q = alvo.querySelector('#xp-qual b'); if (q) q.textContent = xpQualTexto();
    var t = alvo.querySelector('#xp-taxa b'); if (t) t.textContent = (EXP.taxa / 1000).toFixed(1).replace('.', ',') + ' kHz';
    var c = alvo.querySelector('#xp-canais b'); if (c) c.textContent = EXP.canais === 1 ? 'Mono' : 'Estéreo';
    var n = alvo.querySelector('#xp-norm'); if (n) n.classList.toggle('on', EXP.normalizar);
    var cartaoNorm = alvo.querySelector('.xp-normal'); if (cartaoNorm) cartaoNorm.classList.toggle('on', EXP.normalizar);
    var m = alvo.querySelector('#xp-meta b');
    if (m) m.textContent = EXP.meta.titulo || EXP.meta.artista ? 'Preenchidos' : 'Editar';
    var bt = alvo.querySelector('#xp-exportar');
    if (bt) {
      bt.disabled = !f.ok || !dur;
      bt.innerHTML = f.ok ? '<span>⤴</span> Exportar áudio' : '<span>⚠</span> ' + f.nome + ' indisponível aqui';
    }
    var res = alvo.querySelector('#xp-resumo');
    if (res && typeof resumoMistura === 'function') {
      var r = resumoMistura();
      res.innerHTML = '<div class="xp-linha" style="padding:11px 14px"><span>Pico</span><b>' + r.pico + '</b></div>'
        + '<div class="xp-linha" style="padding:11px 14px"><span>Loudness</span><b>' + r.lufs + '</b></div>'
        + '<div class="xp-linha" style="padding:11px 14px"><span>Duração</span><b>' + r.dur + '</b></div>'
        + '<div class="xp-linha" style="padding:11px 14px"><span>Pistas</span><b>' + r.pistas + '</b></div>';
    }
    var nota = alvo.querySelector('.xp-nota');
    if (nota) nota.textContent = f.ok ? 'O arquivo é gerado no aparelho, nada sobe.' : f.motivo;
  }

  function xpFolha(titulo, opcoes, aoEscolher) {
    var veu = document.createElement('div');
    veu.className = 'xp-veu';
    veu.innerHTML = '<div class="xp-folha"><h4>' + titulo + '</h4></div>';
    var corpo = veu.querySelector('.xp-folha');
    opcoes.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'xp-opt' + (o.on ? ' on' : '');
      b.innerHTML = '<span>' + o.rotulo + '</span><span>' + (o.on ? '✓' : '') + '</span>';
      b.addEventListener('click', function () { aoEscolher(o.valor); veu.remove(); });
      corpo.appendChild(b);
    });
    veu.addEventListener('click', function (e) { if (e.target === veu) veu.remove(); });
    document.body.appendChild(veu);
  }

  function xpFolhaMeta() {
    var veu = document.createElement('div');
    veu.className = 'xp-veu';
    veu.innerHTML = '<div class="xp-folha"><h4>Metadados</h4>'
      + '<input id="xp-m-t" placeholder="Título" value="' + (EXP.meta.titulo || '').replace(/"/g, '&quot;') + '">'
      + '<input id="xp-m-a" placeholder="Artista" value="' + (EXP.meta.artista || '').replace(/"/g, '&quot;') + '">'
      + '<input id="xp-m-l" placeholder="Álbum" value="' + (EXP.meta.album || '').replace(/"/g, '&quot;') + '">'
      + '<button class="xp-opt" id="xp-m-ok" style="justify-content:center;color:#ff8a33;font-weight:600">Salvar metadados</button></div>';
    veu.querySelector('#xp-m-ok').addEventListener('click', function () {
      EXP.meta.titulo = veu.querySelector('#xp-m-t').value.trim();
      EXP.meta.artista = veu.querySelector('#xp-m-a').value.trim();
      EXP.meta.album = veu.querySelector('#xp-m-l').value.trim();
      veu.remove(); xpPintar();
    });
    veu.addEventListener('click', function (e) { if (e.target === veu) veu.remove(); });
    document.body.appendChild(veu);
  }

  // ---- o que sai de fato ------------------------------------------------
  function xpMisturaPronta() {
    return new Promise(function (ok, falha) {
      var par = mixar();
      if (!par) { falha(new Error('sem áudio')); return; }
      var n = par[0].length;
      if (EXP.canais === 1) {
        var mono = new Float32Array(n);
        for (var i = 0; i < n; i++) mono[i] = (par[0][i] + par[1][i]) / 2;
        par = [mono];
      }
      var ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(par.length, Math.ceil(n * EXP.taxa / taxa), EXP.taxa);
      var buf = ctx.createBuffer(par.length, n, taxa);
      for (var c = 0; c < par.length; c++) buf.copyToChannel(par[c], c);
      var src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.start();
      ctx.startRendering().then(function (r) {
        var cs = [];
        for (var c = 0; c < r.numberOfChannels; c++) cs.push(r.getChannelData(c));
        if (EXP.normalizar) {
          var soma = 0, total = 0, pico = 0;
          cs.forEach(function (ch) { for (var i = 0; i < ch.length; i++) { soma += ch[i] * ch[i]; if (Math.abs(ch[i]) > pico) pico = Math.abs(ch[i]); } total += ch.length; });
          var rms = Math.sqrt(soma / Math.max(1, total));
          var lufs = 20 * Math.log10(Math.max(1e-9, rms)) - 0.691;
          var g = Math.pow(10, (-16 - lufs) / 20);
          if (pico * g > 0.891) g = 0.891 / pico;
          cs.forEach(function (ch) { for (var i = 0; i < ch.length; i++) ch[i] *= g; });
        }
        ok({ canais: cs, taxa: EXP.taxa });
      }).catch(falha);
    });
  }

  function xpWav(m) {
    var n = m.canais[0].length, canais = m.canais.length, bytes = n * canais * 2;
    var buf = new ArrayBuffer(44 + bytes + 0);
    var dv = new DataView(buf);
    function txt(o, s) { for (var i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); }
    txt(0, 'RIFF'); dv.setUint32(4, 36 + bytes, true); txt(8, 'WAVEfmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, canais, true);
    dv.setUint32(24, m.taxa, true); dv.setUint32(28, m.taxa * canais * 2, true);
    dv.setUint16(32, canais * 2, true); dv.setUint16(34, 16, true);
    txt(36, 'data'); dv.setUint32(40, bytes, true);
    var o = 44;
    for (var i = 0; i < n; i++) for (var c = 0; c < canais; c++) {
      var v = Math.max(-1, Math.min(1, m.canais[c][i]));
      dv.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2;
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  function xpId3(meta) {
    function campo(id, txt) {
      if (!txt) return null;
      var enc = new Uint8Array([3].concat(Array.prototype.map.call(txt, function (ch) { return ch.charCodeAt(0) & 255; })));
      var b = new Uint8Array(10 + enc.length);
      b[0] = id.charCodeAt(0); b[1] = id.charCodeAt(1); b[2] = id.charCodeAt(2); b[3] = id.charCodeAt(3);
      b[4] = 0; b[5] = 0; b[6] = 0; b[7] = enc.length;
      b.set(enc, 10);
      return b;
    }
    var campos = [campo('TIT2', meta.titulo), campo('TPE1', meta.artista), campo('TALB', meta.album)].filter(Boolean);
    if (!campos.length) return new Uint8Array(0);
    var corpo = campos.reduce(function (a, c) { return a + c.length; }, 0);
    var cab = new Uint8Array(10);
    cab.set([0x49, 0x44, 0x33, 3, 0, 0], 0);
    cab[6] = (corpo >> 21) & 127; cab[7] = (corpo >> 14) & 127; cab[8] = (corpo >> 7) & 127; cab[9] = corpo & 127;
    var out = new Uint8Array(10 + corpo);
    out.set(cab, 0);
    var p = 10;
    campos.forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }

  function xpMp3(m) {
    // lamejs (LGPL-3.0, porte do LAME): codificador de verdade, sem os furos do wasm anterior
    var canais = m.canais.map(function (c) { return new Float32Array(c); });
    var kbps = EXP.kbps || 320;
    function para16(f) {
      var o = new Int16Array(f.length);
      for (var i = 0; i < f.length; i++) {
        var v = f[i];
        o[i] = v > 1 ? 32767 : (v < -1 ? -32768 : Math.round(v * 32767));
      }
      return o;
    }
    var L = para16(canais[0]);
    var R = canais.length > 1 ? para16(canais[1]) : null;
    var enc = new lamejs.Mp3Encoder(canais.length, m.taxa, kbps);
    var dados = [];
    for (var i = 0; i < L.length; i += 1152) {
      var l = L.subarray(i, Math.min(L.length, i + 1152));
      var pedaco = R ? enc.encodeBuffer(l, R.subarray(i, Math.min(R.length, i + 1152))) : enc.encodeBuffer(l);
      if (pedaco.length) dados.push(new Int8Array(pedaco));
    }
    var fim = enc.flush();
    if (fim.length) dados.push(new Int8Array(fim));
    var tag = xpId3(EXP.meta);
    var partes = tag.length ? [tag].concat(dados) : dados;
    return Promise.resolve(new Blob(partes, { type: 'audio/mpeg' }));
  }



  // M4A: grava a mistura com o MediaRecorder do navegador (AAC em MP4 quando existe)
  function xpTipoM4a() {
    var tipos = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/x-m4a'];
    for (var i = 0; i < tipos.length; i++) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(tipos[i])) return tipos[i];
    }
    return '';
  }
  function xpM4a(m) {
    return new Promise(function (ok, falha) {
      var tipo = xpTipoM4a();
      if (!tipo) { falha(new Error('Este navegador não grava AAC. Exporte em MP3.')); return; }
      var Ctx = window.AudioContext || window.webkitAudioContext;
      var ctx = new Ctx();
      var n = m.canais[0].length;
      var buf = ctx.createBuffer(m.canais.length, n, m.taxa);
      for (var c = 0; c < m.canais.length; c++) buf.copyToChannel(m.canais[c], c);
      var dest = ctx.createMediaStreamDestination();
      var src = ctx.createBufferSource(); src.buffer = buf; src.connect(dest);
      var gravador = new MediaRecorder(dest.stream, { mimeType: tipo, audioBitsPerSecond: 256000 });
      var pedacos = [];
      gravador.ondataavailable = function (e) { if (e.data && e.data.size) pedacos.push(e.data); };
      gravador.onstop = function () {
        try { ctx.close(); } catch (e) {}
        var blob = new Blob(pedacos, { type: 'audio/mp4' });
        if (!blob.size) { falha(new Error('A gravação AAC saiu vazia.')); return; }
        // confere se o navegador entregou mesmo MP4/AAC e não caiu para Opus
        blob.slice(0, 12).arrayBuffer().then(function (ab) {
          var b = new Uint8Array(ab);
          var marca = String.fromCharCode.apply(null, b.subarray(4, 8));
          if (marca !== 'ftyp') { falha(new Error('Este navegador não grava AAC de verdade (saiu ' + marca + '). Exporte em MP3.')); return; }
          ok(blob);
        });
      };
      gravador.start();
      src.start();
      setTimeout(function () { try { src.stop(); } catch (e) {} try { gravador.stop(); } catch (e) {} }, (n / m.taxa) * 1000 + 250);
    });
  }

  var xpUltimo = null;
  function xpGerar() {
    var f = FORMATOS[EXP.fmt];
    if (!f.ok) return Promise.reject(new Error(f.motivo));
    return xpMisturaPronta().then(function (m) {
      if (EXP.fmt === 'wav') return xpWav(m);
      if (EXP.fmt === 'flac') return new Blob([window.VULCAO_FLAC.codificar(m.canais, m.taxa, { bits: 16 })], { type: 'audio/flac' });
      if (EXP.fmt === 'm4a') return xpM4a(m);
      return xpMp3(m);
    }).then(function (blob) {
      xpUltimo = { blob: blob, nome: xpNomeBase() + '-vulcao.' + f.ext };
      return xpUltimo;
    });
  }

  function xpBaixar() {
    if (!canais) { aviso('Abra um áudio primeiro.'); return; }
    var bt = $('xp-exportar');
    if (bt) bt.disabled = true;
    aviso('Codificando em ' + FORMATOS[EXP.fmt].nome + '…');
    xpGerar().then(function (r) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(r.blob); a.download = r.nome;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      aviso('Pronto: ' + (r.blob.size / 1048576).toFixed(1).replace('.', ',') + ' MB em ' + FORMATOS[EXP.fmt].nome + '.');
      if (typeof marcarAcao === 'function') marcarAcao('exportar ' + FORMATOS[EXP.fmt].nome);
    }).catch(function (e) {
      aviso(e && e.message ? e.message : 'Não deu para exportar.');
    }).then(function () { if (bt) bt.disabled = false; xpPintar(); });
  }

  function xpCompartilhar() {
    if (!canais) { aviso('Abra um áudio primeiro.'); return; }
    xpGerar().then(function (r) {
      var arq = new File([r.blob], r.nome, { type: r.blob.type });
      if (navigator.canShare && navigator.canShare({ files: [arq] })) {
        return navigator.share({ files: [arq], title: xpNomeBase() }).catch(function () {});
      }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(r.blob); a.download = r.nome;
      document.body.appendChild(a); a.click(); a.remove();
      aviso('Este navegador não abre a folha de compartilhar; baixei o arquivo.');
    }).catch(function (e) { aviso(e && e.message ? e.message : 'Não deu.'); });
  }

  function montarExportar() {
    var alvo = $('vm-t-exportar');
    if (!alvo) return;
    xpCss();
    alvo.innerHTML = ''
      + '<style>#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{opacity:0!important}'
      + '#vm-t-mixer .mx-faixa .polegar::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:2px;height:16px;background:rgba(255,255,255,.92);border-radius:1px}'
      + '#vm-t-mixer .mx-faixa .trilho input{-webkit-appearance:none;appearance:none}'
      + '#vm-t-mixer .mx-faixa .nome{display:block!important;line-height:28px!important;text-align:left!important;text-overflow:ellipsis!important;padding:0 6px!important;box-sizing:border-box!important;white-space:nowrap!important;overflow:hidden!important}</style>'
      + '<div class="ed-topo"><button class="ed-ic ed-menu" aria-label="Menu">' + IC.menu + '</button>'
      + '<div class="ed-marca"><span class="ed-logo"><img src="lobo.svg" alt="Vulcão"></span><span class="ed-nome">vulcão</span></div></div>'
      + '<div class="ed-arquivo"><button class="ed-nomearq" id="xp-arq">' + xpNomeBase().replace(/[<>&]/g, '') + ' <span class="ed-setaq">' + IC.baixo + '</span></button>'
      + '<button class="ed-ic" aria-label="Compartilhar">' + IC.share + '</button><button class="ed-ic" aria-label="Ajustes">' + IC.gear + '</button>'
      + '<button class="ed-ic ed-div" aria-label="Desfazer">' + IC.undo + '</button><button class="ed-ic" aria-label="Refazer">' + IC.redo + '</button></div>'
      + '<div class="xp-rolagem">'
      + '<div class="xp-cartao"><div class="xp-ico">' + IC.doc + '<b>MP3</b></div><div class="xp-info"></div>'
      + '<button class="xp-lapis" id="xp-editar" aria-label="Renomear">' + IC.lapis + '</button></div>'
      + '<div class="xp-abas"><button data-f="mp3">MP3</button><button data-f="wav">WAV</button>'
      + '<button data-f="flac">FLAC</button><button data-f="m4a">M4A</button></div>'
      + '<div class="xp-titulo">Ajustes de exportação</div>'
      + '<div class="xp-lista">'
      + '<button class="xp-linha c1" id="xp-taxa"><span class="chip">' + XPI.relogio + '</span><span>Taxa de amostragem</span><b>—</b><i>' + XPI.baixo + '</i></button>'
      + '<button class="xp-linha c2" id="xp-qual"><span class="chip">' + XPI.medidor + '</span><span>Qualidade / Bitrate</span><b>—</b><i>' + XPI.baixo + '</i></button>'
      + '<button class="xp-linha c3" id="xp-canais"><span class="chip">' + XPI.canais + '</span><span>Canais</span><b>—</b><i>' + XPI.baixo + '</i></button>'
      + '<button class="xp-linha c4" id="xp-meta"><span class="chip">' + XPI.etiqueta + '</span><span>Metadados<small>Título, artista, álbum</small></span><i class="lapis">' + IC.lapis + '</i><i>' + XPI.baixo + '</i></button>'
      + '</div>'
      + '<div class="xp-normal"><div style="flex:1 1 auto"><b>Normalizar loudness</b><small>−16 LUFS para podcast</small></div>'
      + '<button class="xp-chave" id="xp-norm" aria-label="Normalizar loudness"></button></div>'
      + '<button class="xp-primario" id="xp-exportar">' + XPI.subir + ' Exportar áudio</button>'
      + '<div class="xp-secundarias"><button id="xp-share">' + XPI.subir + ' Compartilhar</button><button id="xp-salvar">' + XPI.baixar + ' Salvar</button></div>'
      + '<p class="xp-nota">O arquivo é gerado no aparelho, nada sobe.</p>'
      + '<div class="xp-titulo">Resumo da mistura</div>'
      + '<div class="xp-lista" id="xp-resumo"></div>'
      + '</div>';

    Array.prototype.forEach.call(alvo.querySelectorAll('.xp-abas button'), function (b) {
      b.addEventListener('click', function () { EXP.fmt = b.dataset.f; xpPintar(); });
    });
    alvo.querySelector('#xp-taxa').addEventListener('click', function () {
      xpFolha('Taxa de amostragem', [
        { rotulo: '44,1 kHz (CD)', valor: 44100, on: EXP.taxa === 44100 },
        { rotulo: '48 kHz (vídeo)', valor: 48000, on: EXP.taxa === 48000 },
        { rotulo: '22,05 kHz', valor: 22050, on: EXP.taxa === 22050 },
        { rotulo: '16 kHz (voz)', valor: 16000, on: EXP.taxa === 16000 }
      ], function (v) { EXP.taxa = v; xpPintar(); });
    });
    alvo.querySelector('#xp-qual').addEventListener('click', function () {
      var ops = EXP.fmt === 'mp3'
        ? [{ r: '320 kbps CBR', v: 320 }, { r: '192 kbps CBR', v: 192 }, { r: '128 kbps CBR', v: 128 }, { r: '96 kbps (voz)', v: 96 }]
        : [{ r: EXP.fmt === 'wav' ? '16 bits PCM' : 'padrão do formato', v: 0 }];
      xpFolha('Qualidade / Bitrate', ops.map(function (o) { return { rotulo: o.r, valor: o.v, on: EXP.kbps === o.v }; }),
        function (v) { if (v) EXP.kbps = v; xpPintar(); });
    });
    alvo.querySelector('#xp-canais').addEventListener('click', function () {
      xpFolha('Canais', [{ rotulo: 'Estéreo', valor: 2, on: EXP.canais === 2 }, { rotulo: 'Mono', valor: 1, on: EXP.canais === 1 }],
        function (v) { EXP.canais = v; xpPintar(); });
    });
    alvo.querySelector('#xp-meta').addEventListener('click', xpFolhaMeta);
    alvo.querySelector('#xp-norm').addEventListener('click', function () { EXP.normalizar = !EXP.normalizar; xpPintar(); });
    alvo.querySelector('#xp-exportar').addEventListener('click', xpBaixar);
    alvo.querySelector('#xp-share').addEventListener('click', xpCompartilhar);
    alvo.querySelector('#xp-salvar').addEventListener('click', xpBaixar);
    alvo.querySelector('#xp-editar').addEventListener('click', function () {
      var novo = prompt('Nome do arquivo', xpNomeBase());
      if (novo && novo.trim()) { nome = novo.trim() + '.' + FORMATOS[EXP.fmt].ext; xpPintar(); }
    });
    xpPintar();
  }

  setTimeout(function () { montarExportar(); if (window.__pixel) window.__pixel(); }, 80);

  // ======================================================================
  // TELA MIXER (mockup do dono: faixas com escala em dB, metros L/R,
  // panorâmica, M/S, MASTER e a barra de transporte embaixo)
  // ======================================================================
  function mxCss() {
    if (document.getElementById('mx-css')) return;
    var s = document.createElement('style');
    s.id = 'mx-css';
    s.textContent = ''
      + '#vm-t-mixer{padding:0!important;gap:0!important;overflow:hidden!important;display:none;flex-direction:column;flex:1 1 auto;min-height:0}'
      + '#vm-t-mixer.ativa{display:flex!important}'
      + '#vm-t-mixer .ed-topo{display:flex;align-items:center;padding:10px 14px 6px;background:#000;flex:0 0 auto}'
      + '#vm-t-mixer .ed-marca{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:8px;margin-right:26px}'
      + '#vm-t-mixer .ed-logo{width:26px;height:26px;border-radius:8px;background:none;overflow:hidden;display:flex;align-items:center;justify-content:center}'
      + '#vm-t-mixer .ed-logo img{width:26px;height:26px;display:block}'
      + '#vm-t-mixer .ed-nome{font-size:19px;font-weight:700;letter-spacing:-.02em;color:#f2f7fd;white-space:nowrap}'
      + '#vm-t-mixer .ed-arquivo{display:flex;align-items:center;gap:2px;padding:2px 10px 8px;background:#000;border-bottom:1px solid #1a1a1a;flex:0 0 auto}'
      + '#vm-t-mixer .ed-nomearq{flex:1 1 auto;min-width:0;background:none;border:0;color:#e8e8e8;font:600 15px system-ui,sans-serif;text-align:left;padding:6px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '#vm-t-mixer .ed-ic{width:34px;height:34px;border-radius:10px;background:none;border:0;color:#cfcfcf;font-size:16px;flex:0 0 auto}'
      + '.mx-faixas{flex:1 1 auto;min-height:0;display:flex;gap:6px;padding:8px 8px 4px;overflow-x:auto}'
      + '.mx-faixa{flex:1 1 0;min-width:78px;display:flex;flex-direction:column;align-items:center;gap:5px;'
      + 'background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);border-radius:14px;padding:0 0 8px;overflow:hidden}'
      + '.mx-faixa .barra{width:100%;height:4px;background:var(--c,#ff6a00)}'
      + '.mx-faixa .nome{width:100%;text-align:center;font:600 10.5px system-ui,sans-serif;color:#e6e6e6;padding:6px 4px;'
      + 'background:rgba(255,255,255,.05);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.mx-faixa .pan{width:100%;display:flex;flex-direction:column;align-items:center;gap:2px;padding:2px 4px}'
      + '.mx-faixa .pan .regua{display:flex;align-items:center;gap:3px;font:600 9px system-ui,sans-serif;color:#8b8b8b}'
      + '.mx-faixa .pan input{width:100%;height:16px;-webkit-appearance:none;background:none}'
      + '.mx-faixa .pan input::-webkit-slider-runnable-track{height:2px;background:#3a3a3a;border-radius:1px}'
      + '.mx-faixa .pan input::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;border-radius:6px;background:#d8d8d8;margin-top:-5px}'
      + '.mx-faixa .pan small{font:600 9px system-ui,sans-serif;color:#a8a8a8}'
      + '.mx-faixa .ms{display:flex;gap:4px}'
      + '.mx-faixa .ms button{width:26px;height:22px;border-radius:6px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);'
      + 'color:#c9c9c9;font:700 10px system-ui,sans-serif}'
      + '.mx-faixa .ms button.mon{background:#ff6a00;color:#120c07;border-color:#ff6a00}'
      + '.mx-faixa .ms button.sol{background:#3ddc84;color:#0a1a10;border-color:#3ddc84}'
      + '.mx-faixa .corpo{flex:1 1 auto;min-height:0;display:flex;align-items:stretch;gap:3px;padding:0 4px;width:100%}'
      + '.mx-faixa .escala{display:flex;flex-direction:column;justify-content:space-between;font:500 7.5px system-ui,sans-serif;color:#6a6a6a;padding:2px 0;text-align:right;width:14px}'
      + '.mx-faixa .trilho{position:relative;flex:1 1 auto;display:flex;justify-content:center}'
      + '.mx-faixa .trilho input{-webkit-appearance:none;appearance:none;writing-mode:vertical-lr;direction:rtl;width:32px;height:100%;background:none}'
      + '.mx-faixa .trilho input::-webkit-slider-runnable-track{width:12px;height:100%;background:linear-gradient(90deg,#151515,#232323,#151515);'
      + 'border-radius:6px;box-shadow:inset 0 0 0 1px #262626}'
      + '.mx-faixa .trilho input::-webkit-slider-thumb{-webkit-appearance:none;width:30px;height:16px;border-radius:5px;'
      + 'background:var(--c,#ff6a00);box-shadow:0 0 10px -2px var(--c,#ff6a00),inset 0 0 0 1px rgba(255,255,255,.35)}'
      + '.mx-faixa .pan-pilula{display:flex;align-items:center;gap:4px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.09);'
      + 'border-radius:9px;padding:3px 6px;width:100%;justify-content:center}'
      + '.mx-faixa .pan-pilula span{font:600 8.5px system-ui,sans-serif;color:#8f8f8f}'
      + '.mx-faixa .pan-pilula input{width:46px!important;height:14px!important}'
      + '.mx-faixa .pan-valor{display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.05);'
      + 'border-radius:9px;padding:4px 6px;font:600 9.5px system-ui,sans-serif;color:#cfcfcf;width:100%}'
      + '.mx-faixa .metros{width:20px}'
      + '.mx-faixa .metros i{min-height:2px}'
      + '.mx-faixa .escala{width:16px;font-size:8px}'
      + '.mx-faixa .metros{display:flex;gap:3px;align-items:flex-end;width:16px;height:100%}'
      + '.mx-faixa .metros i{flex:1 1 0;display:block;height:0;min-height:3px;border-radius:2px;transition:height .08s linear;'
      + 'background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.55) 0 2px,transparent 2px 5px),'
      + 'linear-gradient(0deg,#3ddc84 0%,#3ddc84 60%,#ffc247 78%,#ff6a00 100%)}'
      + '.mx-faixa .nome{background:var(--c,#ff6a00)!important;color:#0d0d0d!important;font-weight:700!important}'
      + '.mx-faixa .pan .regua{background:rgba(255,255,255,.07);border-radius:8px;padding:2px 8px;gap:5px}'
      + '.mx-faixa .trilho input::-webkit-slider-thumb{width:24px!important;height:14px!important;border-radius:4px!important;'
      + 'border:2px solid rgba(0,0,0,.55)!important}'
      + '.mx-botoes button{border-radius:50%!important;height:44px!important;max-width:60px}'
      + '.mx-botoes button#mx-play{background:rgba(255,106,0,.18)!important}'
      + '.mx-faixa .val{font:600 9px system-ui,sans-serif;color:#c9c9c9;margin-top:2px}'
      + '.mx-faixa.master{background:rgba(255,106,0,.06);border-color:rgba(255,106,0,.35)}'
      + '.mx-transp{flex:0 0 auto;display:flex;flex-direction:column;gap:6px;padding:6px 12px 8px;border-top:1px solid #1a1a1a;background:#000}'
      + '.mx-linha1{display:flex;align-items:center;gap:8px;font:600 11px system-ui,sans-serif;color:#cfcfcf}'
      + '.mx-linha1 .medidor-out{flex:1 1 auto;height:8px;display:flex;gap:2px;align-items:center}'
      + '.mx-linha1 .medidor-out i{flex:1 1 0;height:6px;border-radius:2px;background:#232323}'
      + '.mx-botoes{display:flex;align-items:center;justify-content:space-between;gap:6px}'
      + '.mx-botoes button{flex:1 1 0;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.05);color:#e6e6e6;font-size:15px}'
      + '.mx-botoes button#mx-play{background:rgba(255,106,0,.16);border-color:rgba(255,106,0,.45);color:#ff9b3d}'
      + '.mx-botoes button#mx-rec{color:#ff6a00;border-color:rgba(255,106,0,.5)}'
      // segunda passada: aproximar do mockup
      + '.mx-faixa{border-radius:16px;padding:0 0 10px;gap:6px}'
      + '.mx-faixa .nome{font-size:11px;padding:7px 5px;letter-spacing:.01em}'
      + '.mx-faixa .pan{gap:4px;padding:3px 5px}'
      + '.mx-faixa .pan-pilula{height:26px;border-radius:10px;padding:0 7px}'
      + '.mx-faixa .pan-pilula span{font-size:9px;color:#a3a3a3}'
      + '.mx-faixa .pan-pilula input{width:44px!important;height:18px!important}'
      + '.mx-faixa .pan-valor{height:26px;border-radius:10px;font-size:10px}'
      + '.mx-faixa .ms{gap:6px;margin-top:2px}'
      + '.mx-faixa .ms button{width:34px;height:30px;border-radius:9px;font-size:12px;font-weight:700}'
      + '.mx-faixa .corpo{gap:2px;padding:0 6px}'
      + '.mx-faixa .escala{width:18px;font-size:8.5px;color:#6e6e6e;padding:4px 0}'
      + '.mx-faixa .metros{width:18px;gap:2px;margin-left:1px}'
      + '.mx-faixa .metros i{border-radius:1.5px}'
      + '.mx-faixa .val{background:#141414;border:1px solid #262626;border-radius:8px;padding:4px 7px;min-width:54px;'
      + 'text-align:center;font-size:9.5px;color:#dcdcdc;margin-top:4px}'
      + '.mx-transp{gap:8px;padding:8px 12px calc(10px + env(safe-area-inset-bottom))}'
      + '.mx-linha1{font-size:11.5px}'
      + '.mx-botoes{gap:8px;justify-content:center}'
      + '.mx-botoes button{height:52px;max-width:62px;border-radius:50%;font-size:0;display:flex;align-items:center;justify-content:center}'
      + '.mx-botoes button svg{width:20px;height:20px;display:block}'
      + '.mx-botoes button#mx-rec svg{fill:#ff6a00;stroke:#ff6a00}'
      + '.mx-botoes button#mx-play{background:rgba(255,106,0,.18)!important;border-color:rgba(255,106,0,.45)!important}'
      + '.mx-faixa .trilho input::-webkit-slider-runnable-track{width:14px;background:#0d0d0d;box-shadow:inset 0 0 0 1px #202020}'
      + '.mx-faixa .trilho input::-webkit-slider-thumb{width:28px;height:18px;border-radius:4px;'
      + 'background:linear-gradient(180deg,rgba(255,255,255,.25),rgba(0,0,0,.12)),var(--c,#ff6a00);'
      + 'box-shadow:0 1px 4px rgba(0,0,0,.6),inset 0 0 0 1px rgba(0,0,0,.35)}'
      + '.mx-faixa .metros{width:20px;gap:2.5px;padding-left:1px;border-left:1px solid #171717}'
      + '.mx-faixa .metros i{background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.65) 0 1.5px,transparent 1.5px 3.5px),'
      + 'linear-gradient(0deg,#3ddc84 0%,#3ddc84 58%,#ffc247 76%,#ff6a00 100%)}';
    document.head.appendChild(s);
  }

  function alturaMetro(nivel) {
    // escala de -48 a 0 dBFS, para o medidor usar o curso inteiro como no mockup
    if (!nivel || nivel <= 0.0004) return 1;
    var db = 20 * Math.log10(nivel);
    if (db < -48) db = -48;
    if (db > 0) db = 0;
    return Math.max(1, Math.min(100, Math.round((db + 48) / 48 * 100)));
  }

  function mxNomeCurto(n) {
    var t = String(n || '');
    if (/^background/i.test(t)) return 'Bg Music';
    if (/^sfx/i.test(t)) return 'SFX';
    return t;
  }

  // curva do fader: passo 0->+6 igual ao passo 0->-6, compressao gradual so mais embaixo
  var MX_PONTOS = [[6, 0], [0, 19.2], [-6, 38.5], [-12, 52.9], [-18, 64.4], [-24, 74.0], [-36, 85.5], [-48, 94.2], [-60, 100]];
  function mxPct(db) {
    var d = Number(db) || 0;
    if (d >= MX_PONTOS[0][0]) return MX_PONTOS[0][1];
    for (var i = 1; i < MX_PONTOS.length; i++) {
      if (d >= MX_PONTOS[i][0]) {
        var a = MX_PONTOS[i - 1], b = MX_PONTOS[i];
        var t = (d - b[0]) / (a[0] - b[0]);
        return b[1] + (a[1] - b[1]) * t;
      }
    }
    return 100;
  }
  var MX_ROT = [['+6', 6], ['0', 0], ['−6', -6], ['−12', -12], ['−18', -18], ['−24', -24], ['−36', -36], ['−48', -48], ['−∞', -60]];
  function mxPosicoes() {
    return MX_ROT.map(function (p) { return mxPct(p[1]); });
  }
  function mxTicks() {
    var pos = mxPosicoes(), out = '';
    for (var i = 0; i < pos.length; i++) {
      out += '<i class="mj" style="top:' + pos[i].toFixed(2) + '%"></i>';
      if (i < pos.length - 1) {
        for (var k = 1; k < 4; k++) {
          out += '<i class="mn" style="top:' + (pos[i] + (pos[i + 1] - pos[i]) * k / 4).toFixed(2) + '%"></i>';
        }
      }
    }
    return '<span class="ticks">' + out + '</span>';
  }
  function mxEscala() {
    var pos = mxPosicoes();
    return MX_ROT.map(function (p, i) {
      return '<span style="position:absolute;left:0;right:0;top:' + pos[i].toFixed(2) + '%;transform:translateY(-50%);text-align:right;line-height:1">' + p[0] + '</span>';
    }).join('');
  }
  function mxPolegar(db) {
    return '<span class="polegar" style="position:absolute;left:50%;top:' + mxPct(db).toFixed(2) + '%;transform:translate(-50%,-50%);width:20px;height:31px;border-radius:7.5px;background:var(--c,#ff6a00);box-shadow:0 0 10px -2px var(--c,#ff6a00),inset 0 0 0 1px rgba(255,255,255,.35);pointer-events:none;z-index:3"></span>';
  }

  function montarMixer3() {
    var alvo = $('vm-t-mixer');
    if (!alvo) return;
    mxCss();
    var strips = faixas.map(function (fa, i) {
      return '<div class="mx-faixa" data-c3="' + i + '" style="--c:' + fa.cor + ';display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden">'
        + '<span class="barra" style="flex:0 0 auto"></span>'
        + '<span class="nome" style="flex:0 0 auto;height:28px;line-height:28px;min-height:28px;text-align:left;padding:0 6px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;box-sizing:border-box">' + mxNomeCurto(fa.nome).replace(/[<>&]/g, '') + '</span>'
        + '<div class="pan" style="flex:0 0 auto"><div class="pan-pilula"><span>L</span><span>‹</span>'
        + '<input type="range" min="-1" max="1" step="0.05" value="' + fa.pan + '" data-m3="p" data-i="' + i + '">'
        + '<span>›</span><span>R</span></div>'
        + '<div class="pan-valor" id="m3-pan-' + i + '">' + (fa.pan === 0 ? 'Pan: C' : 'Pan: ' + (fa.pan < 0 ? 'L' : 'R') + Math.round(Math.abs(fa.pan) * 100)) + '</div></div>'
        + '<div class="ms" style="flex:0 0 auto"><button data-m3-m="' + i + '" class="' + (fa.mute ? 'mon' : '') + '">M</button>'
        + '<button data-m3-s="' + i + '" class="' + (fa.solo ? 'sol' : '') + '">S</button></div>'
        + '<div class="corpo" style="flex:1 1 auto;min-height:112px;height:auto"><div class="escala" style="position:relative;display:block;width:20px;flex:0 0 20px;height:100%">' + mxEscala() + '</div>'
        + '<div class="trilho" style="height:100%;min-height:0">' + mxTicks() + '<input type="range" min="-48" max="6" step="0.5" value="' + fa.ganho + '" data-m3="g" data-i="' + i + '">' + mxPolegar(fa.ganho) + '</div>'
        + '<div class="metros"><i id="m3-med-' + i + '"></i><i id="m3-med-' + i + '-r"></i></div></div>'
        + '<span class="val" id="m3-db-' + i + '" style="flex:0 0 auto;align-self:stretch">' + (fa.ganho > 0 ? '+' : '') + fa.ganho.toFixed(1).replace('.', ',') + ' dB</span>'
        + '</div>';
    }).join('');

    var master = '<div class="mx-faixa master" style="--c:#ff6a00;display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden">'
      + '<span class="barra" style="flex:0 0 auto"></span><span class="nome" style="flex:0 0 auto;height:28px;line-height:28px;min-height:28px;text-align:left;padding:0 6px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;box-sizing:border-box">MASTER</span>'
      + '<div class="pan" style="flex:0 0 auto"><div class="pan-pilula"><span>L</span><span>‹</span><span>•</span><span>›</span><span>R</span></div>'
      + '<div class="pan-valor" style="color:#7d7d7d">saída</div></div>'
      + '<div class="ms" style="flex:0 0 auto"><button data-m3-m="master" class="' + (mxMaster.mute ? 'mon' : '') + '">M</button>'
      + '<button data-m3-s="master" class="' + (mxMaster.solo ? 'sol' : '') + '">S</button></div>'
      + '<div class="corpo" style="flex:1 1 auto;min-height:112px;height:auto"><div class="escala" style="position:relative;display:block;width:20px;flex:0 0 20px;height:100%">' + mxEscala() + '</div>'
      + '<div class="trilho" style="height:100%;min-height:0">' + mxTicks() + '<input type="range" min="-48" max="6" step="0.5" value="' + mxMaster.ganho + '" id="m3-master">' + mxPolegar(mxMaster.ganho) + '</div>'
      + '<div class="metros"><i id="m3-med-master"></i><i id="m3-med-master-r"></i></div></div>'
      + '<span class="val" id="m3-db-master" style="flex:0 0 auto;align-self:stretch">' + (mxMaster.ganho > 0 ? '+' : '') + mxMaster.ganho.toFixed(1).replace('.', ',') + ' dB</span>'
      + '</div>';

    alvo.innerHTML = ''
      + '<style>#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{opacity:0!important}'
      + '#vm-t-mixer .mx-faixa .polegar::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:2px;height:16px;background:rgba(255,255,255,.92);border-radius:1px}'
      + '#vm-t-mixer .mx-faixa .trilho input{-webkit-appearance:none;appearance:none}'
      + '#vm-t-mixer .mx-faixa .nome{display:block!important;line-height:28px!important;text-align:left!important;text-overflow:ellipsis!important;padding:0 6px!important;box-sizing:border-box!important;white-space:nowrap!important;overflow:hidden!important}</style>'
      + '<div class="ed-topo"><button class="ed-ic ed-menu" aria-label="Menu">' + IC.menu + '</button>'
      + '<div class="ed-marca"><span class="ed-logo"><img src="lobo.svg" alt="Vulcão"></span><span class="ed-nome">vulcão</span></div></div>'
      + '<div class="ed-arquivo"><button class="ed-nomearq">' + (nome || 'Projeto do Vulcão').replace(/\.[^.]+$/, '').replace(/[<>&]/g, '') + ' <span class="ed-setaq">' + IC.baixo + '</span></button>'
      + '<button class="ed-ic" aria-label="Compartilhar">' + IC.share + '</button><button class="ed-ic" aria-label="Ajustes">' + IC.gear + '</button>'
      + '<button class="ed-ic ed-div" aria-label="Desfazer">' + IC.undo + '</button><button class="ed-ic" aria-label="Refazer">' + IC.redo + '</button></div>'
      + '<div class="mx-faixas" style="align-items:stretch;min-height:0">' + strips + master + '</div>'
      + '<div class="mx-transp">'
      + '<div class="mx-linha1"><span id="mx-tempo">00:00.00 / 00:00.00</span>'
      + '<span style="color:#6f6f6f" id="mx-fmt">44,1 kHz · 24-bit</span>'
      + '<span class="medidor-out"><i></i><i></i></span></div>'
      + '<div class="mx-botoes">'
      + '<button id="mx-inicio" aria-label="Início"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM20 5l-11 7 11 7z"/></svg></button>'
      + '<button id="mx-play" aria-label="Tocar"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l12 7-12 7z"/></svg></button>'
      + '<button id="mx-rec" aria-label="Gravar"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="7"/></svg></button>'
      + '<button id="mx-stop" aria-label="Parar"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg></button>'
      + '<button id="mx-loop" aria-label="Repetir"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 16"/><path d="M4 20v-4h4"/></svg></button>'
      + '</div>'
      + '</div>';

    Array.prototype.forEach.call(alvo.querySelectorAll('input[data-m3]'), function (inp) {
      inp.addEventListener('input', function () {
        var i = Number(inp.dataset.i);
        if (inp.dataset.m3 === 'g') {
          faixas[i].ganho = parseFloat(inp.value);
          var d = $('m3-db-' + i);
          if (d) d.textContent = (faixas[i].ganho > 0 ? '+' : '') + faixas[i].ganho.toFixed(1).replace('.', ',') + ' dB';
          var pg = inp.parentNode.querySelector('.polegar');
          if (pg) pg.style.top = mxPct(faixas[i].ganho).toFixed(2) + '%';
        } else {
          faixas[i].pan = parseFloat(inp.value);
          var p = $('m3-pan-' + i);
          if (p) p.textContent = faixas[i].pan === 0 ? 'Pan: C' : 'Pan: ' + (faixas[i].pan < 0 ? 'L' : 'R') + Math.round(Math.abs(faixas[i].pan) * 100);
        }
        desenharPistas();
      });
    });
    if ($('m3-master')) $('m3-master').addEventListener('input', function () {
      mxMaster.ganho = parseFloat(this.value);
      var d = $('m3-db-master');
      if (d) d.textContent = (mxMaster.ganho > 0 ? '+' : '') + mxMaster.ganho.toFixed(1).replace('.', ',') + ' dB';
      var pgm = this.parentNode.querySelector('.polegar');
      if (pgm) pgm.style.top = mxPct(mxMaster.ganho).toFixed(2) + '%';
    });
    Array.prototype.forEach.call(alvo.querySelectorAll('[data-m3-m]'), function (b) {
      b.addEventListener('click', function () {
        var i = b.dataset.m3M;
        if (i === 'master') { mxMaster.mute = !mxMaster.mute; b.classList.toggle('mon', mxMaster.mute); return; }
        faixas[Number(i)].mute = !faixas[Number(i)].mute;
        b.classList.toggle('mon', faixas[Number(i)].mute);
        desenharPistas();
      });
    });
    Array.prototype.forEach.call(alvo.querySelectorAll('[data-m3-s]'), function (b) {
      b.addEventListener('click', function () {
        var i = b.dataset.m3S;
        if (i === 'master') { mxMaster.solo = !mxMaster.solo; b.classList.toggle('sol', mxMaster.solo); return; }
        faixas[Number(i)].solo = !faixas[Number(i)].solo;
        b.classList.toggle('sol', faixas[Number(i)].solo);
        desenharPistas();
      });
    });
    mxAlturas();
    if (!window.__mxAlturasOn) {
      window.__mxAlturasOn = 1;
      window.addEventListener('resize', function () { setTimeout(mxAlturas, 60); });
    }
    if ($('mx-play')) $('mx-play').addEventListener('click', function () { if (tocando) pausar(); else tocar(); });
    if ($('mx-stop')) $('mx-stop').addEventListener('click', function () { parar(); posPlay = 0; desenhar(); });
    if ($('mx-inicio')) $('mx-inicio').addEventListener('click', function () { parar(); posPlay = 0; desenhar(); });
    if ($('mx-loop')) $('mx-loop').addEventListener('click', function () { repetir = !repetir; this.style.color = repetir ? '#ff9b3d' : ''; });
    if ($('mx-rec')) $('mx-rec').addEventListener('click', function () { gravar(); });
  }

  function mxAlturas() {
    Array.prototype.forEach.call(document.querySelectorAll('#vm-t-mixer .mx-faixa'), function (f) {
      var co = f.querySelector('.corpo');
      if (!co) return;
      var h = Math.round(co.getBoundingClientRect().height);
      if (!h) return;
      Array.prototype.forEach.call(co.querySelectorAll('.escala,.trilho'), function (e) {
        e.style.height = h + 'px';
      });
    });
  }

  var mxMaster = { ganho: 0, mute: false, solo: false };
  setTimeout(function () { montarMixer3(); if (window.__pixel) window.__pixel(); }, 120);

  // ======================================================================
  // TELA EFEITOS (mockup do dono: cadeia de efeitos por pista, com chaves,
  // sliders, curva do compressor, pré-ouvir e aplicar na pista)
  // ======================================================================
  var FX = {
    nr: { on: true, red: 12, sens: 6 },
    comp: { on: true, thr: -18, ratio: 4, atk: 15, preset: 'Vocal suave' },
    eq: { on: false },
    ordem: ['nr', 'comp', 'eq'],
    aberto: { nr: false, comp: true, eq: false }
  };

  function fxCss() {
    if (document.getElementById('fx-css')) return;
    var s = document.createElement('style');
    s.id = 'fx-css';
    s.textContent = ''
      + '#vm-t-efeitos{padding:0!important;gap:0!important;overflow:hidden!important;display:none;flex-direction:column;flex:1 1 auto;min-height:0}'
      + '#vm-t-efeitos.ativa{display:flex!important}'
      + '#vm-t-efeitos .ed-topo{display:flex;align-items:center;padding:10px 14px 6px;background:#000;flex:0 0 auto}'
      + '#vm-t-efeitos .ed-marca{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:8px;margin-right:26px}'
      + '#vm-t-efeitos .ed-logo{width:26px;height:26px;border-radius:8px;background:none;overflow:hidden;display:flex;align-items:center;justify-content:center}'
      + '#vm-t-efeitos .ed-logo img{width:26px;height:26px;display:block}'
      + '#vm-t-efeitos .ed-nome{font-size:19px;font-weight:700;letter-spacing:-.02em;color:#f2f7fd;white-space:nowrap}'
      + '#vm-t-efeitos .ed-arquivo{display:flex;align-items:center;gap:2px;padding:2px 10px 8px;background:#000;border-bottom:1px solid #1a1a1a;flex:0 0 auto}'
      + '#vm-t-efeitos .ed-nomearq{flex:1 1 auto;min-width:0;background:none;border:0;color:#e8e8e8;font:600 15px system-ui,sans-serif;text-align:left;padding:6px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '#vm-t-efeitos .ed-ic{width:34px;height:34px;border-radius:10px;background:none;border:0;color:#cfcfcf;font-size:16px;flex:0 0 auto}'
      + '.fx-rolagem{flex:1 1 auto;min-height:0;overflow-y:auto;padding:12px 14px 14px;display:flex;flex-direction:column;gap:10px}'
      + '.fx-rolagem>*{flex:0 0 auto}'
      + '.fx-pista{display:flex;align-items:center;gap:12px;background:#101010;border:1px solid #1e1e1e;border-radius:18px;padding:12px 14px}'
      + '.fx-onda{width:34px;height:34px;border-radius:10px;background:rgba(255,106,0,.12);color:#ff9b3d;display:flex;align-items:center;justify-content:center;flex:0 0 auto}'
      + '.fx-onda svg{width:20px;height:20px}'
      + '.fx-pinfo{flex:1 1 auto;min-width:0}'
      + '.fx-pinfo b{display:block;font-size:14.5px;color:#f2f2f2}'
      + '.fx-pinfo small{display:block;font-size:11.5px;color:#8b8b8b;margin-top:3px}'
      + '.fx-selchip{display:inline-flex;align-items:center;gap:6px;background:rgba(255,106,0,.14);color:#ff9b3d;border:1px solid rgba(255,106,0,.3);'
      + 'border-radius:9px;padding:4px 8px;font:600 10.5px system-ui,sans-serif;margin-top:5px}'
      + '.fx-cab{display:flex;align-items:center;gap:10px;margin-top:4px}'
      + '.fx-cab b{flex:1 1 auto;font-size:15px;color:#f0f0f0}'
      + '.fx-add{display:inline-flex;align-items:center;gap:6px;background:none;border:1px solid rgba(255,106,0,.45);color:#ff9b3d;'
      + 'border-radius:11px;padding:7px 11px;font:600 12px system-ui,sans-serif}'
      + '.fx-card{background:#0e0e0e;border:1px solid #1d1d1d;border-radius:18px;overflow:hidden;transition:border-color .15s,background .15s}'
      + '.fx-card.on{border-color:rgba(255,106,0,.4);background:#120d09}'
      + '.fx-card.arrastando{opacity:.6;border-color:#ff6a00}'
      + '.fx-topo{display:flex;align-items:center;gap:9px;padding:12px 12px}'
      + '.fx-alca{color:#4d4d4d;font-size:15px;letter-spacing:-2px;cursor:grab;touch-action:none;padding:2px 2px 2px 0}'
      + '.fx-chave{width:40px;height:24px;border-radius:12px;border:0;background:#2a2a2a;position:relative;flex:0 0 auto;transition:background .15s}'
      + '.fx-chave::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:9px;background:#8a8a8a;transition:transform .15s,background .15s}'
      + '.fx-chave.on{background:rgba(255,106,0,.9)}'
      + '.fx-chave.on::after{transform:translateX(16px);background:#fff}'
      + '.fx-ico{width:26px;height:26px;display:flex;align-items:center;justify-content:center;color:#c9c9c9;flex:0 0 auto}'
      + '.fx-ico svg{width:19px;height:19px}'
      + '.fx-tit{flex:1 1 auto;min-width:0}'
      + '.fx-tit b{display:block;font-size:13.5px;color:#f0f0f0}'
      + '.fx-tit small{display:block;font-size:11px;color:#8b8b8b;margin-top:2px}'
      + '.fx-seta{color:#5c5c5c;display:flex;align-items:center;transition:transform .18s}'
      + '.fx-seta svg{width:16px;height:16px}'
      + '.fx-card.aberto .fx-seta{transform:rotate(90deg)}'
      + '.fx-corpo{display:none;padding:2px 12px 12px;gap:9px;flex-direction:column}'
      + '.fx-card.aberto .fx-corpo{display:flex}'
      + '.fx-linha{display:flex;align-items:center;gap:10px;font:600 11.5px system-ui,sans-serif;color:#a8a8a8}'
      + '.fx-linha span{width:70px;flex:0 0 auto}'
      + '.fx-linha b{width:52px;flex:0 0 auto;text-align:right;color:#ff9b3d;font-size:11.5px}'
      + '.fx-linha input[type=range]{flex:1 1 auto;height:18px;-webkit-appearance:none;background:none}'
      + '.fx-linha input[type=range]::-webkit-slider-runnable-track{height:3px;background:#2a2a2a;border-radius:2px}'
      + '.fx-linha input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:7px;background:#ff6a00;margin-top:-6px}'
      + '.fx-curva{margin-top:2px;background:#080808;border:1px solid #1c1c1c;border-radius:12px;height:104px}'
      + '.fx-resumo{margin-top:auto;background:#0e0e0e;border:1px solid #1d1d1d;border-radius:18px;padding:12px 14px;display:flex;flex-direction:column;gap:8px}'
      + '.fx-resumo h4{margin:0;font:600 12px system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#6f6f6f}'
      + '.fx-resumo .lin{display:flex;align-items:center;gap:8px;font:500 12.5px system-ui,sans-serif;color:#b8b8b8}'
      + '.fx-resumo .lin b{margin-left:auto;color:#e8e8e8;font-weight:600}'
      + '.fx-resumo .pontos{display:flex;gap:4px}'
      + '.fx-resumo .pontos i{width:7px;height:7px;border-radius:4px;background:#2a2a2a}'
      + '.fx-resumo .pontos i.on{background:#ff6a00;box-shadow:0 0 6px rgba(255,106,0,.8)}'
      + '.fx-curva canvas{display:block;width:100%;height:100%}'
      + '.fx-preset{display:inline-flex;align-items:center;gap:7px;align-self:flex-start;background:#1a1a1a;border:1px solid #262626;'
      + 'border-radius:9px;padding:5px 9px;font:600 11px system-ui,sans-serif;color:#c9c9c9}'
      + '.fx-pe{flex:0 0 auto;display:flex;gap:10px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #1a1a1a;background:#000}'
      + '.fx-pe button{flex:1 1 0;height:44px;border-radius:13px;font:700 13.5px system-ui,sans-serif;border:1px solid #262626;background:#141414;color:#e6e6e6;display:flex;align-items:center;justify-content:center;gap:7px}'
      + '.fx-pe button#fx-aplicar{flex:1.3 1 0;background:#ff6a00;border-color:#ff6a00;color:#120c07}'
      + '.fx-pe button svg{width:16px;height:16px}';
    document.head.appendChild(s);
  }


  // ---- redução de ruído por subtração espectral (código próprio) ----------
  function fft(re, im, inverso) {
    var n = re.length, i, j, k, m, t, ur, ui, vr, vi, wr, wi, tr, ti;
    for (i = 1, j = 0; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (m = 2; m <= n; m <<= 1) {
      var ang = (inverso ? 2 : -2) * Math.PI / m;
      wr = Math.cos(ang); wi = Math.sin(ang);
      for (i = 0; i < n; i += m) {
        ur = 1; ui = 0;
        for (k = 0; k < m / 2; k++) {
          var a1 = i + k, a2 = i + k + m / 2;
          vr = re[a2] * ur - im[a2] * ui;
          vi = re[a2] * ui + im[a2] * ur;
          re[a2] = re[a1] - vr; im[a2] = im[a1] - vi;
          re[a1] += vr; im[a1] += vi;
          tr = ur * wr - ui * wi; ui = ur * wi + ui * wr; ur = tr;
        }
      }
    }
    if (inverso) for (i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }

  function reduzirRuido(canais, taxa, reducaoDb, sensibilidade) {
    var N = 1024, H = 512;
    var janela = new Float32Array(N);
    for (var i = 0; i < N; i++) janela[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    // piso de ruído estimado por bin: mínimo entre quadros (percentil baixo)
    var alfa = Math.min(4, Math.max(0.5, reducaoDb / 10));      // sobresubtração
    var piso = Math.pow(10, -(20 + sensibilidade * 2) / 20);    // quanto do sinal fica no mínimo
    return canais.map(function (entrada) {
      var n = entrada.length;
      var quadros = Math.ceil(n / H) + 1;
      var ruido = new Float32Array(N / 2 + 1);
      var re = new Float32Array(N), im = new Float32Array(N);
      // primeira passada: estimar o piso por bin
      var espectros = [];
      for (var q = 0; q < quadros; q++) {
        var ini = q * H;
        for (var k = 0; k < N; k++) {
          var v = entrada[ini + k] || 0;
          re[k] = v * janela[k]; im[k] = 0;
        }
        fft(re, im, false);
        var mag = new Float32Array(N / 2 + 1);
        for (var b = 0; b <= N / 2; b++) mag[b] = Math.sqrt(re[b] * re[b] + im[b] * im[b]);
        espectros.push(mag);
      }
      // mediana por bin: o mínimo entre quadros fica perto de zero com ruído aleatório e não
      // serve de piso; a mediana dá o nível típico do ruído em cada frequência
      var coluna = new Float32Array(espectros.length);
      for (var b2 = 0; b2 <= N / 2; b2++) {
        for (var q2 = 0; q2 < espectros.length; q2++) coluna[q2] = espectros[q2][b2];
        var ord = Array.prototype.slice.call(coluna).sort(function (x, y) { return x - y; });
        ruido[b2] = ord[Math.floor(ord.length * 0.3)];
      }
      // segunda passada: subtrair e recompor
      var saida = new Float32Array(n + N);
      var peso = new Float32Array(n + N);
      for (var q3 = 0; q3 < quadros; q3++) {
        var ini3 = q3 * H;
        for (var k3 = 0; k3 < N; k3++) {
          var v3 = entrada[ini3 + k3] || 0;
          re[k3] = v3 * janela[k3]; im[k3] = 0;
        }
        fft(re, im, false);
        for (var b3 = 0; b3 <= N / 2; b3++) {
          var m3 = Math.sqrt(re[b3] * re[b3] + im[b3] * im[b3]);
          if (!m3) continue;
          var limpo = m3 - alfa * ruido[b3];
          if (limpo < piso * m3) limpo = piso * m3;
          var ganho = limpo / m3;
          re[b3] *= ganho; im[b3] *= ganho;
          if (b3 > 0 && b3 < N / 2) { re[N - b3] *= ganho; im[N - b3] *= ganho; }
        }
        fft(re, im, true);
        for (var k4 = 0; k4 < N; k4++) {
          saida[ini3 + k4] += re[k4] * janela[k4];
          peso[ini3 + k4] += janela[k4] * janela[k4];
        }
      }
      var fim = new Float32Array(n);
      for (var z = 0; z < n; z++) fim[z] = peso[z] > 1e-6 ? saida[z] / peso[z] : entrada[z];
      return fim;
    });
  }

  function fxCurva() {
    var cv = document.getElementById('fx-curva-cv');
    if (!cv) return;
    var w = cv.width = cv.clientWidth * 2, h = cv.height = cv.clientHeight * 2;
    var c = cv.getContext('2d');
    c.clearRect(0, 0, w, h);
    c.strokeStyle = '#1e1e1e'; c.lineWidth = 1;
    for (var i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, h * i / 4); c.lineTo(w, h * i / 4); c.stroke(); }
    var lim = Math.pow(10, FX.comp.thr / 20);
    var pts = 90;
    c.beginPath();
    for (var k = 0; k <= pts; k++) {
      var x = k / pts, ent = x;
      var sai = ent <= lim ? ent : lim + (ent - lim) / FX.comp.ratio;
      var px = x * w, py = h - Math.min(1, sai) * h;
      if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.strokeStyle = '#3ddc84'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(255,106,0,.55)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(0, h); c.lineTo(w, 0); c.stroke();
  }

  function fxPintar() {
    var alvo = $('vm-t-efeitos');
    if (!alvo) return;
    Array.prototype.forEach.call(alvo.querySelectorAll('.fx-card'), function (card) {
      var q = card.dataset.fx;
      if (!q || !FX[q]) return;
      card.classList.toggle('on', !!FX[q].on);
      card.classList.toggle('aberto', !!FX.aberto[q]);
      var ch = card.querySelector('.fx-chave');
      if (ch) ch.classList.toggle('on', !!FX[q].on);
    });
    var nr = alvo.querySelector('#fx-nr-res');
    if (nr) nr.textContent = 'Redução −' + FX.nr.red + ' dB · Sensibilidade ' + FX.nr.sens.toFixed(1).replace('.', ',');
    var cp = alvo.querySelector('#fx-comp-res');
    if (cp) cp.textContent = FX.comp.on ? FX.comp.ratio + ':1 · limiar ' + FX.comp.thr + ' dB' : 'Desligado';
    var eqr = alvo.querySelector('#fx-eq-res');
    if (eqr) eqr.textContent = FX.eq.on ? 'Curva aplicada à pista' : 'Abre a curva de 8 faixas';
    var nomeP = faixas[selecionada] ? faixas[selecionada].nome : '—';
    var pn = alvo.querySelector('#fx-pista-nome'); if (pn) pn.textContent = nomeP;
    var arqFx = alvo.querySelector('.ed-nomearq');
    if (arqFx) arqFx.textContent = (nome || 'Projeto do Vulcão').replace(/\.[^.]+$/, '').replace(/[<>&]/g, '') + ' ⌄';
    var lig = 0;
    ['nr', 'comp', 'eq'].forEach(function (q) { if (FX[q].on) lig++; });
    var nl = alvo.querySelector('#fx-nlig'); if (nl) nl.textContent = lig + ' de 3';
    var pts = alvo.querySelectorAll('#fx-pontos i');
    if (pts.length === 3) {
      var ordem = ['nr', 'comp', 'eq'];
      for (var pi = 0; pi < 3; pi++) pts[pi].classList.toggle('on', !!FX[ordem[pi]].on);
    }
    if (typeof resumoMistura === 'function') {
      var rr = resumoMistura();
      var p1 = alvo.querySelector('#fx-pico'); if (p1) p1.textContent = rr.pico;
      var p2 = alvo.querySelector('#fx-lufs'); if (p2) p2.textContent = rr.lufs;
      var p3 = alvo.querySelector('#fx-dur'); if (p3) p3.textContent = rr.dur;
    }
    var ps = alvo.querySelector('#fx-pista-sub');
    if (ps) ps.textContent = 'Pista ' + (selecionada + 1) + ' · ' + fmt(duracaoTotal());
    fxCurva();
  }

  function fxAplicarCadeia() {
    var fa = faixas[selecionada];
    if (!fa || !fa.canais) { aviso('Selecione uma pista com áudio.'); return; }
    aviso('Aplicando a cadeia…');
    var canais = fa.canais.map(function (ch) { return new Float32Array(ch); });
    // 1) redução de ruído: porta por janelas de 20 ms
    if (FX.nr.on) {
      aviso('Reduzindo ruído…');
      canais = reduzirRuido(canais, taxa, Math.abs(FX.nr.red), FX.nr.sens);
    }
    var terminar = function (saida) {
      for (var c = 0; c < Math.min(saida.length, fa.canais.length); c++) fa.canais[c] = saida[c];
      if (fa === faixas[selecionada]) canais = fa.canais;
      desenharPistas(); atualizarEstudio && atualizarEstudio();
      marcarAcao('cadeia de efeitos');
      aviso('Cadeia aplicada em ' + fa.nome + '.');
    };
    if (!FX.comp.on) { terminar(canais); return; }
    var ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(canais.length, canais[0].length, taxa);
    var buf = ctx.createBuffer(canais.length, canais[0].length, taxa);
    canais.forEach(function (ch, i) { buf.copyToChannel(ch, i); });
    var src = ctx.createBufferSource(); src.buffer = buf;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = FX.comp.thr;
    comp.ratio.value = FX.comp.ratio;
    comp.attack.value = FX.comp.atk / 1000;
    comp.release.value = 0.25;
    comp.knee.value = 6;
    var lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -1; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.1; lim.knee.value = 0;
    src.connect(comp); comp.connect(lim); lim.connect(ctx.destination);
    src.start();
    ctx.startRendering().then(function (r) {
      var cs = [];
      for (var c = 0; c < r.numberOfChannels; c++) cs.push(new Float32Array(r.getChannelData(c)));
      terminar(cs);
    }).catch(function () { terminar(canais); });
  }

  function fxPreOuvir() {
    var fa = faixas[selecionada];
    if (!fa || !fa.canais) { aviso('Selecione uma pista com áudio.'); return; }
    parar();
    var ctx = audioCtx();
    var buf = ctx.createBuffer(fa.canais.length, fa.canais[0].length, taxa);
    fa.canais.forEach(function (ch, i) { buf.copyToChannel(ch, i); });
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = FX.comp.on ? FX.comp.thr : 0;
    comp.ratio.value = FX.comp.on ? FX.comp.ratio : 1;
    comp.attack.value = FX.comp.atk / 1000;
    src.connect(comp); comp.connect(ctx.destination);
    src.start();
    aviso('Pré-ouvindo ' + fa.nome + (FX.comp.on ? ' com o compressor' : ' sem efeitos') + '.');
  }

  function montarEfeitos() {
    var alvo = $('vm-t-efeitos');
    if (!alvo) return;
    fxCss();
    function card(q, icone, titulo, sub, corpo) {
      return '<div class="fx-card" data-fx="' + q + '">'
        + '<div class="fx-topo"><span class="fx-alca" data-alca="' + q + '">⋮⋮</span>'
        + '<button class="fx-chave" data-chave="' + q + '" aria-label="Ligar ' + titulo + '"></button>'
        + '<span class="fx-ico">' + icone + '</span>'
        + '<span class="fx-tit"><b>' + titulo + '</b><small id="fx-' + q + '-res">' + sub + '</small></span>'
        + '<span class="fx-seta">' + XPI.baixo.replace('M6 9.5l6 6 6-6', 'M9 6l6 6-6 6') + '</span></div>'
        + '<div class="fx-corpo">' + corpo + '</div></div>';
    }
    var iconeNR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 14v-4M8 17V7M12 19V5M16 17V7M20 14v-4"/></svg>';
    var iconeComp = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 18h5l4-12h7"/><path d="M4 18h16" opacity=".35"/></svg>';
    var iconeEQ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 9h14M5 15h14"/><circle cx="9" cy="9" r="2.2"/><circle cx="15" cy="15" r="2.2"/></svg>';

    alvo.innerHTML = ''
      + '<style>#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{opacity:0!important}'
      + '#vm-t-mixer .mx-faixa .polegar::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:2px;height:16px;background:rgba(255,255,255,.92);border-radius:1px}'
      + '#vm-t-mixer .mx-faixa .trilho input{-webkit-appearance:none;appearance:none}'
      + '#vm-t-mixer .mx-faixa .nome{display:block!important;line-height:28px!important;text-align:left!important;text-overflow:ellipsis!important;padding:0 6px!important;box-sizing:border-box!important;white-space:nowrap!important;overflow:hidden!important}</style>'
      + '<div class="ed-topo"><button class="ed-ic ed-menu" aria-label="Menu">' + IC.menu + '</button>'
      + '<div class="ed-marca"><span class="ed-logo"><img src="lobo.svg" alt="Vulcão"></span><span class="ed-nome">vulcão</span></div></div>'
      + '<div class="ed-arquivo"><button class="ed-nomearq">' + (nome || 'Projeto do Vulcão').replace(/\.[^.]+$/, '') + ' <span class="ed-setaq">' + IC.baixo + '</span></button>'
      + '<button class="ed-ic" aria-label="Compartilhar">' + IC.share + '</button><button class="ed-ic" aria-label="Ajustes">' + IC.gear + '</button>'
      + '<button class="ed-ic ed-div" aria-label="Desfazer">' + IC.undo + '</button><button class="ed-ic" aria-label="Refazer">' + IC.redo + '</button></div>'
      + '<div class="fx-rolagem">'
      + '<div class="fx-pista"><span class="fx-onda"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 12h2l2-5 3 10 3-8 2 4h4"/></svg></span>'
      + '<div class="fx-pinfo"><b id="fx-pista-nome">—</b><span class="fx-selchip" id="fx-pista-sub">—</span></div></div>'
      + '<div class="fx-cab"><b>Cadeia ativa</b><button class="fx-add" id="fx-add">+ Adicionar efeito</button></div>'
      + card('nr', iconeNR, 'Redução de ruído', 'Redução −12 dB · Sensibilidade 6,0',
        '<div class="fx-linha"><span>Redução</span><input type="range" min="0" max="40" step="1" value="12" data-fx-nr="red"><b id="fx-nr-red">−12 dB</b></div>'
        + '<div class="fx-linha"><span>Sensibilidade</span><input type="range" min="0" max="10" step="0.5" value="6" data-fx-nr="sens"><b id="fx-nr-sens">6,0</b></div>')
      + card('comp', iconeComp, 'Compressor', '4:1 · limiar −18 dB',
        '<div class="fx-linha"><span>Limiar</span><input type="range" min="-48" max="0" step="1" value="-18" data-fx-comp="thr"><b id="fx-comp-thr">−18 dB</b></div>'
        + '<div class="fx-linha"><span>Proporção</span><input type="range" min="1" max="20" step="0.5" value="4" data-fx-comp="ratio"><b id="fx-comp-ratio">4:1</b></div>'
        + '<div class="fx-linha"><span>Ataque</span><input type="range" min="1" max="100" step="1" value="15" data-fx-comp="atk"><b id="fx-comp-atk">15 ms</b></div>'
        + '<div class="fx-curva"><canvas id="fx-curva-cv"></canvas></div>'
        + '<span class="fx-preset">Predefinição: ' + FX.comp.preset + '</span>')
      + card('eq', iconeEQ, 'Equalizador gráfico', 'Abre a curva de 8 faixas', '')
      + '<button class="fx-card" id="fx-mais" style="display:flex;align-items:center;justify-content:center;padding:14px;color:#9a9a9a;font:600 13px system-ui,sans-serif;background:#0b0b0b">+ Adicionar efeito</button>'
      + '<div class="fx-resumo"><h4>Resumo da cadeia</h4>'
      + '<div class="lin"><span>Efeitos ligados</span><span class="pontos" id="fx-pontos"><i></i><i></i><i></i></span><b id="fx-nlig">0 de 3</b></div>'
      + '<div class="lin"><span>Pico da mistura</span><b id="fx-pico">—</b></div>'
      + '<div class="lin"><span>Loudness</span><b id="fx-lufs">—</b></div>'
      + '<div class="lin"><span>Duração</span><b id="fx-dur">—</b></div>'
      + '</div>'
      + '</div>'
      + '<div class="fx-pe"><button id="fx-prev"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l12 7-12 7z"/></svg> Pré-ouvir</button>'
      + '<button id="fx-aplicar">Aplicar na pista</button></div>';

    Array.prototype.forEach.call(alvo.querySelectorAll('[data-chave]'), function (b) {
      b.addEventListener('click', function () { var q = b.dataset.chave; FX[q].on = !FX[q].on; fxPintar(); });
    });
    Array.prototype.forEach.call(alvo.querySelectorAll('.fx-topo'), function (t) {
      t.addEventListener('click', function (e) {
        if (e.target.closest('[data-chave]') || e.target.closest('[data-alca]')) return;
        var q = t.parentElement.dataset.fx;
        if (q === 'eq') { abrirEQ(); return; }
        FX.aberto[q] = !FX.aberto[q]; fxPintar();
      });
    });
    Array.prototype.forEach.call(alvo.querySelectorAll('input[data-fx-nr]'), function (inp) {
      inp.addEventListener('input', function () {
        var v = parseFloat(inp.value);
        if (inp.dataset.fxNr === 'red') { FX.nr.red = v; var e = $('fx-nr-red'); if (e) e.textContent = '−' + v + ' dB'; }
        else { FX.nr.sens = v; var e2 = $('fx-nr-sens'); if (e2) e2.textContent = v.toFixed(1).replace('.', ','); }
        fxPintar();
      });
    });
    Array.prototype.forEach.call(alvo.querySelectorAll('input[data-fx-comp]'), function (inp) {
      inp.addEventListener('input', function () {
        var v = parseFloat(inp.value), q = inp.dataset.fxComp;
        FX.comp[q] = v;
        if (q === 'thr') { var e = $('fx-comp-thr'); if (e) e.textContent = '−' + Math.abs(v) + ' dB'; }
        if (q === 'ratio') { var e2 = $('fx-comp-ratio'); if (e2) e2.textContent = v + ':1'; }
        if (q === 'atk') { var e3 = $('fx-comp-atk'); if (e3) e3.textContent = v + ' ms'; }
        fxPintar();
      });
    });
    if ($('fx-aplicar')) $('fx-aplicar').addEventListener('click', fxAplicarCadeia);
    if ($('fx-prev')) $('fx-prev').addEventListener('click', fxPreOuvir);
    if ($('fx-add')) $('fx-add').addEventListener('click', function () { if ($('vm-fx-colecao')) $('vm-fx-colecao').click(); });
    if ($('fx-mais')) $('fx-mais').addEventListener('click', function () { if ($('vm-fx-colecao')) $('vm-fx-colecao').click(); });

    // arrastar a alça para reordenar a cadeia
    var arrastando = null;
    Array.prototype.forEach.call(alvo.querySelectorAll('[data-alca]'), function (a) {
      a.addEventListener('pointerdown', function (ev) {
        arrastando = a.closest('.fx-card');
        if (arrastando) arrastando.classList.add('arrastando');
        a.setPointerCapture(ev.pointerId);
      });
      a.addEventListener('pointermove', function (ev) {
        if (!arrastando) return;
        var sob = document.elementFromPoint(ev.clientX, ev.clientY);
        var alvoCard = sob && sob.closest ? sob.closest('.fx-card') : null;
        if (alvoCard && alvoCard !== arrastando && alvoCard.dataset.fx) {
          var pai = arrastando.parentElement;
          var irmaos = Array.prototype.slice.call(pai.querySelectorAll('.fx-card'));
          var i1 = irmaos.indexOf(arrastando), i2 = irmaos.indexOf(alvoCard);
          if (i1 >= 0 && i2 >= 0) {
            pai.insertBefore(arrastando, i1 < i2 ? alvoCard.nextSibling : alvoCard);
            FX.ordem = Array.prototype.map.call(pai.querySelectorAll('.fx-card[data-fx]'), function (c) { return c.dataset.fx; });
          }
        }
      });
      a.addEventListener('pointerup', function () {
        if (arrastando) arrastando.classList.remove('arrastando');
        arrastando = null;
      });
    });
    fxPintar();
  }

  setTimeout(function () { montarEfeitos(); if (window.__pixel) window.__pixel(); }, 140);


  // ---- ícones de linha (o mockup não usa glifos de fonte) ---------------
  var IC = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3.5 7h17M3.5 12h17M3.5 17h17"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15.5V4"/><path d="M8.2 7.6L12 3.8l3.8 3.8"/><path d="M5.4 12.4v7.4h13.2v-7.4"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 3.2v2.3M12 18.5v2.3M4.5 12H2.2M21.8 12h-2.3M6.7 6.7 5.1 5.1M18.9 18.9l-1.6-1.6M17.3 6.7l1.6-1.6M5.1 18.9l1.6-1.6"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8.8 5.6 4.6 9.8l4.2 4.2"/><path d="M4.6 9.8h9.1a5.7 5.7 0 0 1 0 11.4h-3.4"/></svg>',
    redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15.2 5.6l4.2 4.2-4.2 4.2"/><path d="M19.4 9.8h-9.1a5.7 5.7 0 0 0 0 11.4h3.4"/></svg>',
    baixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg>',
    lapis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l.9-4.2L15.6 5a2.1 2.1 0 0 1 3 0l.4.4a2.1 2.1 0 0 1 0 3L8.2 19.1z"/></svg>',
    doc: '<svg viewBox="0 0 40 44" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><path d="M5.5 3.5h21l8 8v29h-29z"/><path d="M26.5 3.5v8h8"/><path d="M13.5 25.5v-2.5M17.5 27v-6M21.5 28v-8M25.5 26.5v-5"/></svg>',
    fer: {
      cortar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.4" cy="18" r="2.6"/><circle cx="17.6" cy="18" r="2.6"/><path d="M8.2 16.1 18 4.6M15.8 16.1 6 4.6"/></svg>',
      dividir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 12v-4M7.5 12V6.5M11 12v-6M14.5 12V6.5M18 12v-4"/><path d="M2.5 16h19"/></svg>',
      aparar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5v9a5 5 0 0 0 5 5h9"/><path d="M12 5v9a4 4 0 0 0 4 4h4"/></svg>',
      copiar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="3.5" width="11" height="14" rx="2"/><path d="M15.5 20.5h-9a2 2 0 0 1-2-2v-11"/></svg>',
      colar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5" width="13" height="15.5" rx="2"/><path d="M9.5 5V3.5h5V5"/></svg>',
      fx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6l1.7 4.6 4.6 1.7-4.6 1.7L12 16.2l-1.7-4.6L5.7 9.9l4.6-1.7z"/><path d="M18 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
      snap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8.5h16M4 12h16M4 15.5h16M8.5 4v16M12 4v16M15.5 4v16"/></svg>'
    },
    tr: {
      inicio: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2.2v14H6zM19.5 5.4v13.2L9.8 12z"/></svg>',
      tocar: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.5 4.6 20 12 7.5 19.4z"/></svg>',
      pausa: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="4.8" width="3.4" height="14.4" rx="1"/><rect x="13.6" y="4.8" width="3.4" height="14.4" rx="1"/></svg>',
      rec: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="6.4"/></svg>',
      parar: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2.2"/></svg>',
      loop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3l2.2 2.1"/><path d="M19.5 5.2v3.9h-3.9"/><path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3l-2.2-2.1"/><path d="M4.5 18.8v-3.9h3.9"/></svg>'
    }
  };


  // ---- passe pixel perfect: medidas tiradas do mockup do dono -----------
  function pixelCss() {
    var velho = document.getElementById('vm-pixel');
    var s = document.createElement('style');
    s.id = 'vm-pixel';
    s.textContent = ''
      + '/* ===== passe pixel perfect (menos a cor), medidas do mockup 390 ===== */'
      + '.ed-topo{height:60px!important;padding:0 21.3px!important;gap:2px!important}'
      + '.ed-topo>button{width:37.3px!important;height:37.3px!important;padding:0!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:0!important;color:#e9eff7!important;background:none!important;border:0!important}'
      + '.ed-topo>button svg{width:28px!important;height:28px!important}'
      + '.ed-marca{gap:12px!important;margin-right:29.3px!important}'
      + '.ed-logo,.ed-logo img{width:36px!important;height:36px!important}'
      + '.ed-nome{font-size:26.7px!important;font-weight:700!important;letter-spacing:-.025em!important}'
      + '.ed-arquivo{height:54.7px!important;padding:0 5.3px 0 21.3px!important;gap:0!important;border-bottom:1px solid #17171a!important}'
      + '.ed-nomearq{font-size:20px!important;font-weight:600!important;padding:0!important;color:#e9edf3!important;display:flex!important;align-items:center!important;gap:8px!important}'
      + '.ed-setaq{display:inline-flex!important;width:20px;height:20px;color:#8f959e}'
      + '.ed-setaq svg{width:20px;height:20px}'
      + '.ed-ic{width:53.3px!important;height:54.7px!important;padding:0!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:0!important;color:#ccd5e0!important;background:none!important;border:0!important;border-radius:0!important}'
      + '.ed-ic svg{width:28px!important;height:28px!important}'
      + '.ed-ic.ed-div{box-shadow:-1px 0 0 #1d1d21}'
      + '#vm-abas{height:77.3px!important;padding:0 5.3px!important;gap:0!important;background:rgba(9,9,10,.97)!important;border-top:1px solid rgba(255,255,255,.09)!important}'
      + '#vm-abas button{flex:1 1 0!important;height:100%!important;padding:8px 0 0!important;gap:5.3px!important;background:none!important;border:0!important;border-radius:0!important;color:#8a9099!important;font:500 15.3px/1 system-ui,sans-serif!important}'
      + '#vm-abas button .ico{height:29.3px!important;font-size:0!important;line-height:0!important}'
      + '#vm-abas button .ico svg{width:29.3px!important;height:29.3px!important;stroke-width:1.55!important}'
      + '#vm-abas button.ativa{color:#ff8a33!important;background:none!important;border:0!important}'
      + '#vm-abas button.ativa::after{display:none!important}'
      + '#vm-abas button:active{background:rgba(255,255,255,.05)!important}'
      + '#vm-t-exportar .xp-rolagem{padding:18.7px 21.3px 24px!important;gap:0!important}'
      + '.xp-cartao{border-radius:16px!important;padding:16px 18.7px!important;min-height:117.3px!important;gap:17.3px!important}'
      + '.xp-ico{width:58.7px!important;height:64px!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:#cfd5dd!important;position:relative;display:flex!important;align-items:flex-end!important;justify-content:center!important;padding-bottom:6.7px!important}'
      + '.xp-ico svg{position:absolute;inset:0;width:58.7px;height:64px}'
      + '.xp-ico b{position:relative;font:700 13.3px system-ui,sans-serif;letter-spacing:.02em;color:#cfd5dd}'
      + '.xp-info b{font-size:20px!important;font-weight:700!important}'
      + '.xp-info span{font-size:16.7px!important;margin-top:1px!important;color:#8e949c!important}'
      + '.xp-lapis{color:#a9b0b9!important;padding:5.3px!important}'
      + '.xp-lapis svg{width:25.3px;height:25.3px}'
      + '.xp-abas{margin-top:18.7px!important;height:48px!important;padding:4px!important;border-radius:10px!important;gap:0!important}'
      + '.xp-abas button{font-size:20px!important;font-weight:600!important;border-radius:8px!important;padding:0!important;position:relative!important}'
      + '.xp-abas button+button::before{content:""!important;position:absolute;left:0;top:50%;transform:translateY(-50%);width:1px;height:25.3px;background:rgba(255,255,255,.13)}'
      + '.xp-abas button.on::before,.xp-abas button.on+button::before{display:none!important}'
      + '.xp-titulo{font-size:20px!important;font-weight:600!important;letter-spacing:0!important;text-transform:none!important;color:#f0f2f5!important;margin:40px 0 17.3px!important}'
      + '.xp-lista{border-radius:16px!important}'
      + '.xp-linha{height:77.3px!important;padding:0 21.3px!important;gap:0!important;border-top:1px solid rgba(255,255,255,.07)!important}'
      + '.xp-linha span{font-size:20px!important;font-weight:500!important}'
      + '.xp-linha span small{font-size:16.7px!important;font-weight:400!important;margin-top:2px!important;color:#8b9098!important}'
      + '.xp-linha b{font-size:20px!important;font-weight:400!important;color:#a7adb6!important;margin-right:12px!important}'
      + '.xp-linha i{color:#8b9199!important}'
      + '.xp-linha i svg{width:24px!important;height:24px!important}'
      + '.xp-linha i.lapis{margin-right:8px!important}'
      + '.xp-linha i.lapis svg{width:25.3px!important;height:25.3px!important}'
      + '.xp-linha .chip{display:none!important}'
      + '.xp-normal{margin-top:20px!important;height:77.3px!important;border-radius:12px!important;padding:0 21.3px!important}'
      + '.xp-normal b{font-size:20px!important;font-weight:600!important}'
      + '.xp-normal small{font-size:16.7px!important;margin-top:2px!important;color:#8b9098!important}'
      + '.xp-chave{width:64px!important;height:37.3px!important;border-radius:14px!important}'
      + '.xp-chave::after{width:29.3px!important;height:29.3px!important;border-radius:11px!important;top:4px!important;left:4px!important}'
      + '.xp-chave.on::after{transform:translateX(26.7px)!important}'
      + '.xp-primario{margin-top:29.3px!important;height:53.3px!important;padding:0!important;border-radius:10px!important;font-size:20px!important;font-weight:600!important;gap:10.7px!important}'
      + '.xp-primario svg{width:26.7px!important;height:26.7px!important}'
      + '.xp-secundarias{margin-top:14.7px!important;gap:14.7px!important}'
      + '.xp-secundarias button{height:48px!important;border-radius:10px!important;font-size:18.7px!important;font-weight:600!important;padding:0!important;gap:9.3px!important}'
      + '.xp-secundarias button svg{width:22.7px!important;height:22.7px!important}'
      + '.xp-nota{margin:16px 0 0!important;font-size:15.3px!important;color:#7c828a!important}'
      + '.mx-faixas{padding:18.7px 21.3px 13.3px!important;gap:13.3px!important}'
      + '.mx-faixa{border-radius:16px!important;padding:0 0 13.3px!important;gap:0!important;min-width:0!important}'
      + '.mx-faixa .barra{height:9.3px!important;border-radius:4px!important;margin:5.3px 5.3px 0!important}'
      + '.mx-faixa .nome{font-size:16px!important;font-weight:600!important;color:#e9edf3!important;background:rgba(255,255,255,.07)!important;border-radius:8px!important;margin:8px 6.7px 0!important;padding:8px 4px!important}'
      + '.mx-faixa .pan{padding:8px 6.7px 0!important;gap:6.7px!important}'
      + '.mx-faixa .pan .regua{border-radius:16px!important;padding:0 6.7px!important;height:32px!important;background:rgba(255,255,255,.06)!important;font-size:13.3px!important}'
      + '.mx-faixa .pan-pilula{border-radius:16px!important;height:32px!important;padding:0 6.7px!important}'
      + '.mx-faixa .pan-valor{border-radius:16px!important;height:32px!important;font-size:14px!important}'
      + '.mx-faixa .ms{margin-top:9.3px!important;gap:6.7px!important}'
      + '.mx-faixa .ms button{width:37.3px!important;height:36px!important;border-radius:8px!important;font-size:16px!important}'
      + '.mx-faixa .corpo{padding:10.7px 6.7px 0!important;gap:2px!important}'
      + '.mx-faixa .escala{width:20px!important;font-size:12px!important;color:#7c838c!important}'
      + '.mx-faixa .metros{width:21.3px!important;gap:4px!important}'
      + '.mx-faixa .val{font-size:14.7px!important;height:32px!important;display:flex!important;align-items:center!important;justify-content:center!important;background:rgba(255,255,255,.06)!important;border-radius:8px!important;margin:10.7px 6.7px 0!important}'
      + '.mx-transp{padding:13.3px 21.3px 10.7px!important;gap:10.7px!important}'
      + '.mx-linha1{font-size:16.7px!important}'
      + '.mx-botoes{gap:13.3px!important}'
      + '.mx-botoes button{height:45.3px!important;border-radius:17px!important;flex:1 1 0!important;max-width:none!important}'
      + '.mx-botoes button svg{width:25.3px;height:25.3px}'
      + '.mx-botoes button#mx-rec{flex:0 0 70.7px!important;height:70.7px!important;border-radius:50%!important}'
      + '.fx-rolagem{padding:18.7px 21.3px 18.7px!important;gap:14.7px!important}'
      + '.fx-pista{border-radius:16px!important;padding:16px 18.7px!important}'
      + '.fx-pinfo b{font-size:20px!important}'
      + '.fx-cab{margin-top:8px!important}'
      + '.fx-cab b{font-size:22.7px!important;font-weight:700!important}'
      + '.fx-add{border-radius:13.3px!important;padding:9.3px 16px!important;font-size:17.3px!important}'
      + '.fx-card{border-radius:16px!important}'
      + '.fx-topo{padding:16px 16px!important}'
      + '.fx-tit b{font-size:20px!important}'
      + '.fx-tit small{font-size:16.7px!important}'
      + '.fx-chave{width:64px!important;height:37.3px!important;border-radius:14px!important}'
      + '.fx-chave::after{width:29.3px!important;height:29.3px!important;border-radius:11px!important}'
      + '.fx-chave.on::after{transform:translateX(26.7px)!important}'
      + '.fx-pe{padding:13.3px 21.3px calc(13.3px + env(safe-area-inset-bottom))!important;gap:14.7px!important}'
      + '.fx-pe button{height:46.7px!important;border-radius:10px!important;font-size:18.7px!important}'
      + '.ed-regua{height:36px!important}'
      + '.ed-pista{height:173.3px!important}'
      + '.ed-cab{height:48px!important;flex:0 0 48px!important}'
      + '.ed-cab .ed-seta{width:45.3px!important;height:48px!important}'
      + '.ed-cab .ed-seta svg{width:21.3px;height:21.3px}'
      + '.ed-cab .ed-ondaic{width:45.3px!important;height:48px!important}'
      + '.ed-cab .ed-ondaic svg{width:25.3px;height:25.3px}'
      + '.ed-cab .ed-titulo{font-size:18px!important;font-weight:600!important;color:#eef2f7!important}'
      + '.ed-cab button.ed-acao{width:45.3px!important;height:48px!important}'
      + '.ed-cab button.ed-acao svg{width:22.7px;height:22.7px}'
      + '.ed-lado{width:80px!important;padding:8px 8px 6.7px!important;gap:8px!important}'
      + '.ed-lado .ed-ms button{width:33.3px!important;height:33.3px!important;border-radius:7px!important;font-size:14.7px!important}'
      + '.ed-lado .ed-db{font-size:14px!important;color:#8b9199!important}'
      + '.ed-ferramentas{padding:13.3px 20px!important;gap:8px!important}'
      + '.ed-ferramentas button{height:61.3px!important;border-radius:7px!important;font-size:13.3px!important;gap:5.3px!important;background:#1b1b1e!important;border:0!important;color:#dfe4ea!important}'
      + '.ed-ferramentas button .ico{height:29.3px!important;font-size:0!important;display:flex!important;align-items:center!important;justify-content:center!important}'
      + '.ed-ferramentas button .ico svg{width:29.3px!important;height:29.3px!important;stroke-width:1.6!important}'
      + '.ed-ferramentas button.ativa{background:#2b1a0c!important;color:#ff8a33!important;box-shadow:inset 0 0 0 1.5px rgba(255,106,0,.65)!important}'
      + '.ed-status{padding:9.3px 21.3px!important;font-size:17.3px!important;gap:16px!important}'
      + '.ed-status b{font-size:20px!important;font-weight:700!important;color:#f0f2f5!important}'
      + '.ed-status .fmt{color:#8b9199!important}'
      + '.ed-transporte{padding:10.7px 21.3px 13.3px!important;gap:13.3px!important}'
      + '.ed-transporte button{height:45.3px!important;border-radius:17px!important;flex:1 1 0!important;font-size:0!important;display:flex!important;align-items:center!important;justify-content:center!important}'
      + '.ed-transporte button svg{width:25.3px!important;height:25.3px!important}'
      + '.ed-transporte button.rec{flex:0 0 70.7px!important;height:70.7px!important;border:2.5px solid #ff3b30!important;border-radius:50%!important;background:#140708!important}'
      + '.ed-transporte button.rec svg{width:24px!important;height:24px!important;color:#ff3b30!important}';

      // ---- raios e fader medidos no mockup (telas15) ----
      + '.xp-cartao{border-radius:13.3px!important}'
      + '.xp-lista{border-radius:13.3px!important}'
      + '.xp-normal{border-radius:13.3px!important}'
      + '.xp-abas{border-radius:13.3px!important}'
      + '.xp-abas button{border-radius:10.7px!important}'
      + '.xp-primario{border-radius:8px!important}'
      + '.xp-secundarias button{border-radius:8px!important}'
      + '.fx-card{border-radius:13.3px!important}'
      + '.fx-pista{border-radius:13.3px!important}'
      + '.fx-pe button{border-radius:8px!important}'
      + '.fx-add{border-radius:8px!important}'
      + '.mx-faixa{border-radius:13.3px!important}'
      + '.mx-faixa .nome{border-radius:10.7px!important}'
      + '.mx-faixa .pan-pilula,.mx-faixa .pan-valor,.mx-faixa .val{border-radius:16px!important}'
      + '.mx-faixa .ms button{border-radius:5.3px!important;width:40px!important;height:29px!important;font-size:14px!important}'
      + '.mx-botoes button{border-radius:10.7px!important}'
      + '.mx-botoes button#mx-rec{border-radius:50%!important}'
      + '.ed-transporte button{border-radius:10.7px!important}'
      + '.ed-transporte button.rec{border-radius:50%!important}'
      + '.ed-ferramentas button{border-radius:9.3px!important}'
      + '.ed-lado .ed-ms button{border-radius:5.3px!important;width:33px!important;height:29px!important;font-size:14px!important}'
      + '.ed-cab .ed-seta{border-radius:0!important}'
      + '#vm-abas button{border-radius:0!important}'
      // fader: canaleta fina e escura, polegar colorido com o traco branco
      + '.mx-faixa .trilho{width:24px!important}'
      + '.mx-faixa .trilho input{width:24px!important}'
      + '.mx-faixa .trilho input::-webkit-slider-runnable-track{width:3px!important;border-radius:1.5px!important;background:#1b1b1b!important;box-shadow:none!important}'
      + '.mx-faixa .trilho input::-webkit-slider-thumb{-webkit-appearance:none!important;width:20px!important;height:32px!important;border-radius:5.3px!important;border:0!important;'
      + 'background-image:linear-gradient(to bottom,transparent 0 46%,#fff 46% 54%,transparent 54% 100%),linear-gradient(var(--c,#ff6a00),var(--c,#ff6a00))!important;'
      + 'box-shadow:0 1px 6px rgba(0,0,0,.55)!important}'
      // medidor do rodape segmentado como o mockup
      + '.mx-linha1 .medidor-out{gap:3px!important;height:13.3px!important}'
      + '.mx-linha1 .medidor-out i{height:13.3px!important;border-radius:1.3px!important;background:repeating-linear-gradient(90deg,#3ddc84 0 3px,#0f1a13 3px 5px)!important}'

      // ---- telas15: geometria medida na referencia 1:1 do dono (pt) ----
      + '.mx-faixa .nome{height:28px!important;border-radius:4px!important;font-size:16px!important;font-weight:600!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important}'
      + '.mx-faixa .barra{height:9.3px!important;border-radius:4px!important;margin:5.3px 4px 0!important}'
      + '.mx-faixa .pan{padding:6.7px 5.3px 0!important;gap:6.7px!important}'
      + '.mx-faixa .pan-pilula,.mx-faixa .pan-valor{height:32px!important;border-radius:16px!important;font-size:14px!important}'
      + '.mx-faixa .pan .regua{height:32px!important;border-radius:16px!important;font-size:13.3px!important}'
      + '.mx-faixa .ms{margin-top:9.3px!important;gap:5.3px!important}'
      + '.mx-faixa .ms button{width:37.3px!important;height:34.7px!important;border-radius:6.7px!important;font-size:17.3px!important;font-weight:600!important}'
      + '.mx-faixa .corpo{padding:9.3px 5.3px 0!important;gap:3px!important}'
      + '.mx-faixa .escala{width:20px!important;font-size:12px!important;color:#8b9199!important}'
      + '.mx-faixa .trilho{width:30px!important;position:relative!important}'
      + '.mx-faixa .trilho input{width:30px!important}'
      + '.mx-faixa .trilho input::-webkit-slider-runnable-track{width:4px!important;border-radius:2px!important;background:#131313!important;box-shadow:inset 0 0 0 1px #1e1e1e!important}'
      + '.mx-faixa .trilho input::-webkit-slider-thumb{-webkit-appearance:none!important;width:26.7px!important;height:41.3px!important;border-radius:10px!important;border:0!important;'
      + 'background-image:linear-gradient(to bottom,transparent 0 47%,#fff 47% 53%,transparent 53% 100%),linear-gradient(var(--c,#ff6a00),var(--c,#ff6a00))!important;'
      + 'box-shadow:0 2px 8px rgba(0,0,0,.55)!important}'
      + '.mx-faixa .trilho::before,.mx-faixa .trilho::after{content:"";position:absolute;top:4px;bottom:4px;width:5.3px;pointer-events:none;'
      + 'background:repeating-linear-gradient(to bottom,rgba(255,255,255,.17) 0 1.3px,transparent 1.3px 21.3px)}'
      + '.mx-faixa .trilho::before{left:2.7px}'
      + '.mx-faixa .trilho::after{right:2.7px}'
      + '.mx-faixa .metros{width:26.7px!important;gap:4px!important}'
      + '.mx-faixa .metros i{border-radius:1.3px!important;background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.65) 0 2.7px,transparent 2.7px 7.3px),linear-gradient(0deg,#3ddc84 0%,#3ddc84 62%,#ffc247 80%,#ff6a00 100%)!important}'
      + '.mx-faixa .val{height:36px!important;border-radius:9.3px!important;font-size:15px!important;font-weight:600!important}'

      // ---- AMOLED com textura + contraste (pedido do dono) ----
      + 'html,body,#vm,#vm-corpo{background:#000!important}'
      + 'body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:99999;opacity:.015;'
      + 'background-image:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%22160%22 height=%22160%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%22.85%22 numOctaves=%222%22 stitchTiles=%22stitch%22/></filter><rect width=%22160%22 height=%22160%22 filter=%22url(%23n)%22/></svg>")}'
      + '.mx-faixa,.xp-cartao,.xp-lista,.xp-normal,.xp-abas,.fx-card,.fx-pista{background:rgba(255,255,255,.028)!important;border-color:rgba(255,255,255,.10)!important;'
      + 'box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 1px 2px rgba(0,0,0,.6)!important}'
      + '.mx-faixa .nome{background:rgba(255,255,255,.10)!important;color:#f4f6f9!important}'
      + '.mx-faixa .pan-pilula,.mx-faixa .pan-valor,.mx-faixa .val,.mx-faixa .pan .regua{background:rgba(255,255,255,.09)!important;color:#e8ebef!important}'
      + '.mx-faixa .ms button{background:rgba(255,255,255,.10)!important;border:1px solid rgba(255,255,255,.16)!important;color:#f2f4f7!important}'
      + '.mx-faixa .escala{color:#9aa1aa!important}'
      + '.mx-faixa .trilho input::-webkit-slider-runnable-track{background:#0a0a0a!important;box-shadow:inset 0 0 0 1px #262626,0 0 6px rgba(0,0,0,.9)!important}'
      + '.xp-linha span,.xp-normal b,.xp-titulo,.xp-info b{color:#f4f6f9!important}'
      + '.xp-linha b{color:#b6bdc6!important}'
      + '.xp-secundarias button{background:rgba(255,255,255,.07)!important;border-color:rgba(255,255,255,.16)!important;color:#f0f2f5!important}'
      + '.ed-ferramentas button{background:#171719!important;color:#eef1f5!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.05)!important}'
      + '.ed-transporte button,.mx-botoes button{background:#171719!important;border-color:rgba(255,255,255,.12)!important;color:#f0f2f5!important}'
      + '.fx-tit b{color:#f4f6f9!important}'
      + '.fx-card{background:#0c0c0d!important}'
      + '.fx-card.on{background:#140d08!important;border-color:rgba(255,106,0,.55)!important}'

      // ---- colunas fixas de 82pt com rolagem lateral (nao espremer) ----
      + '.mx-faixas{overflow-x:auto!important;overflow-y:hidden!important;gap:9.3px!important;-webkit-overflow-scrolling:touch}'
      + '.mx-faixa{flex:0 0 109.3px!important;min-width:109.3px!important}'
      + '.mx-faixa .nome,.mx-faixa .pan-valor,.mx-faixa .val{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}'
      + '.mx-faixa .val{font-size:13.3px!important;letter-spacing:-.01em}'
      + '.mx-faixa .pan-pilula input{min-width:0!important}'
      + '.mx-faixa .metros i{min-height:6px!important;background-color:#161616!important}'

      + '.mx-faixas{align-items:flex-start!important;padding-bottom:14px!important}'
      + '.mx-faixa{flex:0 0 109.3px!important;width:109.3px!important;min-width:109.3px!important;max-width:109.3px!important}'
      + '.mx-faixa .corpo{height:auto!important;min-height:0!important;flex:1 1 auto!important}'
      + '.mx-faixa .metros{background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.09) 0 4.7px,transparent 4.7px 7.3px)!important;background-color:transparent!important}'
      + '.mx-faixa .metros i{background-color:transparent!important;min-height:0!important}'

      + '#vm-t-mixer .mx-faixas{overflow-x:auto!important;align-items:flex-start!important;padding:14px 21.3px 14px!important;gap:9.3px!important}'
      + '#vm-t-mixer .mx-faixas .mx-faixa{flex:0 0 109.3px!important;width:109.3px!important;min-width:109.3px!important;max-width:109.3px!important}'
      + '#vm-t-mixer .mx-faixa .val{white-space:nowrap!important;font-size:13.3px!important}'
      + '#vm-t-mixer .mx-faixa .pan-valor{white-space:nowrap!important;font-size:13.3px!important}'

      // ---- caber na altura: corpo flexiona, caixa de dB nunca sai ----
      + '#vm-t-mixer .mx-faixas{align-items:stretch!important;align-content:stretch!important}'
      + '#vm-t-mixer .mx-faixa{height:100%!important;align-self:stretch!important;overflow:hidden!important}'
      + '#vm-t-mixer .mx-faixa .corpo{flex:1 1 auto!important;height:auto!important;min-height:0!important}'
      + '#vm-t-mixer .mx-faixa .val{flex:0 0 auto!important;margin-top:9.3px!important}'
      + '#vm-t-mixer .mx-faixa .escala{position:relative!important;display:block!important;width:20px!important;flex:0 0 20px!important}'
      + '#vm-t-mixer .mx-faixa .escala span{position:absolute!important;left:0!important;right:0!important;transform:translateY(-50%)!important;text-align:right!important;line-height:1!important;padding-right:1px}'
      + '#vm-t-mixer .mx-faixa .trilho input::-webkit-slider-thumb{opacity:0!important}'
      + '#vm-t-mixer .mx-faixa .polegar{position:absolute!important;left:50%!important;transform:translate(-50%,-50%)!important;width:20px!important;height:31px!important;border-radius:7.5px!important;background:var(--c,#ff6a00)!important;box-shadow:0 0 10px -2px var(--c,#ff6a00),inset 0 0 0 1px rgba(255,255,255,.35)!important;pointer-events:none!important;z-index:3}'
      + '#vm-t-mixer .mx-faixa .polegar::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:2px;height:16px;background:rgba(255,255,255,.92);border-radius:1px}'
    document.head.appendChild(s);
    if (velho) velho.remove();
    window.__pixel = pixelCss;
  }
  pixelCss();

  // ---- API para testes e para o resto da casa --------------------------
  window.VULCAO_MOBILE = {
    definirBuffer: function (ab, n) { carregarBuffer(ab, n); },
    carregarEm: function (i, ab, n) {
      return new Promise(function (ok) {
        audioCtx().decodeAudioData(ab.slice(0)).then(function (buf) {
          if (!faixas.length) { faixas = [novaFaixa(0), novaFaixa(1), novaFaixa(2)]; }
          var cs = [];
          for (var c = 0; c < buf.numberOfChannels; c++) cs.push(new Float32Array(buf.getChannelData(c)));
          taxa = buf.sampleRate;
          faixas[i].canais = cs;
          if (n) faixas[i].nome = n.replace(/\.[^.]+$/, '');
          selecionada = i; canais = cs;
          desenharPistas(); requestAnimationFrame(function () { desenhar(); atualizarEstudio(); });
          ok(true);
        });
      });
    },
    faixas: function () { return faixas.map(function (f) { return { nome: f.nome, cor: f.cor, temAudio: !!f.canais }; }); },
    selecionarFaixa: selecionarFaixa,
    ferramenta: function (q) { var b = document.querySelector('#ed-ferramentas [data-fer="' + q + '"]'); if (b) b.click(); },
    tela: tela,
    folha: folha,
    get canais() { return canais; },
    get duracao() { return duracao(); },
    get selecao() { return sel; },
    selecionar: function (a, b) { if (faixas.length) selecionada = 0; sel = { a: a, b: b }; desenhar(); atualizarInfo(); atualizarEstudio(); },
    posicao: function (t) { posPlay = t; desenhar(); atualizarInfo(); atualizarEstudio(); },
    editar: editar,
    medir: medir,
    exportar: exportar,
    recentes: listarRecentes,
    zoom: function (z) { zoom = z; desenhar(); atualizarInfo(); },
    debugMp3: function () {
      return xpMisturaPronta().then(function (m) {
        var ch = m.canais[0], n = ch.length, mn = 1e9, mx = -1e9, nan = 0, soma = 0;
        for (var i = 0; i < n; i++) {
          var v = ch[i];
          if (v !== v) { nan++; continue; }
          if (v < mn) mn = v;
          if (v > mx) mx = v;
          soma += v * v;
        }
        return carregarEncoder().then(function (W) {
          return W.createEncoder('audio/mpeg', 'enc/mp3.wasm', function () {});
        }).then(function (enc) {
          enc.configure({ channels: m.canais.length, sampleRate: m.taxa, vbrQuality: 4 });
          var pedacos = [];
          for (var i2 = 0; i2 < n; i2 += 1152) {
            var fim = Math.min(n, i2 + 1152);
            var a2 = enc.encode(m.canais.map(function (c) { return c.subarray(i2, fim); }));
            if (a2 && a2.length) pedacos.push(a2);
          }
          var f = enc.finalize();
          if (f && f.length) pedacos.push(f);
          var blob = new Blob(pedacos, { type: 'audio/mpeg' });
          return blob.arrayBuffer().then(function (ab) {
            var u = new Uint8Array(ab), str = '';
            for (var k = 0; k < u.length; k++) str += String.fromCharCode(u[k]);
            var pb = new Uint8Array(ch.buffer.slice(ch.byteOffset, ch.byteOffset + ch.byteLength)), ps = '';
            for (var z = 0; z < pb.length; z += 8192) ps += String.fromCharCode.apply(null, pb.subarray(z, z + 8192));
            return { amostras: n, canais: m.canais.length, taxa: m.taxa, min: mn, max: mx, nan: nan,
              rms: Math.sqrt(soma / n), bytes: blob.size, b64: btoa(str), pcm: btoa(ps) };
          });
        });
      });
    }
  };
})();
