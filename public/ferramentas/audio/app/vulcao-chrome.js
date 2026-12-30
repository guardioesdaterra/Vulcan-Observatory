/* VULCÃO ÁUDIO — chrome AMOLED.
 *
 * O Wavacity desenha tudo num canvas: as cores do tema já vêm escuras, mas os
 * widgets nativos do wxWidgets (barra de menu, linha de status, campos
 * numéricos, menus suspensos e diálogos) pintam com cores de sistema
 * compiladas — cinza-claro e texto preto. Este script intercepta as chamadas
 * de pintura do canvas ANTES do app subir e troca essas cores claras pelas da
 * paleta do Vulcão, invertendo o texto junto para manter contraste.
 *
 * Só mexe nas cores de sistema conhecidas; tudo que o tema já pinta fica
 * intacto (inclusive a forma de onda laranja e os ícones).
 */
(function () {
  'use strict';
  var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (!P) return;

  // cinza de sistema -> AMOLED
  var MAP = {
    '233,233,235': '0,0,0',          // barra de menu, status, painéis
    '214,214,214': '23,16,13',       // bordas/faixas claras
    '160,160,160': '42,31,24',       // trilho de scrollbar
    '150,150,150': '63,48,41',       // bordas e texto desabilitado
    '182,182,182': '74,58,44',       // separadores de menu
    '186,185,242': '255,91,0',       // item de menu destacado
    '255,255,255': '11,10,9',         // fundo de campos, listas e diálogos
    '245,245,245': '11,10,9',
    '250,250,250': '11,10,9'
  };
  // cinza neutro médio = face de botão do wxWidgets (ex.: Silenciar/Solo/Efeitos)
  function cinzaBotao(rgb) {
    var l = lum(rgb);
    return l > 0.44 && l < 0.62 && sat(rgb) < 0.18;
  }
  // texto escuro sobre chrome claro -> texto claro
  var TEXT_MAP = {
    '0,0,0': '245,239,232',
    '150,150,150': '150,138,126'
  };

  function parse(style) {
    if (typeof style !== 'string') return null;
    var s = style.trim().toLowerCase();
    var m;
    if (s.charAt(0) === '#') {
      if (s.length === 4) {
        return [parseInt(s[1] + s[1], 16), parseInt(s[2] + s[2], 16), parseInt(s[3] + s[3], 16), 1];
      }
      if (s.length === 7) {
        return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16), 1];
      }
      return null;
    }
    m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/);
    if (!m) return null;
    return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  }

  function key(rgb) { return Math.round(rgb[0]) + ',' + Math.round(rgb[1]) + ',' + Math.round(rgb[2]); }

  function lum(rgb) { return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255; }
  function sat(rgb) {
    var mx = Math.max(rgb[0], rgb[1], rgb[2]), mn = Math.min(rgb[0], rgb[1], rgb[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }

  function remap(style, table) {
    var rgb = parse(style);
    if (!rgb || rgb[3] < 0.99) return null;
    var to = table[key(rgb)];
    if (!to) return null;
    return 'rgba(' + to + ',1)';
  }

  function wrap(name, tableFor) {
    var original = P[name];
    if (!original) return;
    P[name] = function () {
      var table = tableFor(arguments, this);
      if (!table) return original.apply(this, arguments);
      var current = this.fillStyle;
      var novo = remap(current, table);
      if (!novo) return original.apply(this, arguments);
      this.fillStyle = novo;
      try {
        return original.apply(this, arguments);
      } finally {
        this.fillStyle = current;
      }
    };
  }

  // preenchimentos: só áreas grandes viram fundo escuro (glifos pequenos ficam)
  // fundo claro de sistema (qualquer tom de cinza claro) -> AMOLED
  function fundoClaro(rgb) {
    if (rgb[3] < 0.99) {
      // tinta do tema em alfa parcial = face de botão
      if (rgb[0] > 225 && rgb[1] > 215 && rgb[2] > 200) return [30, 23, 18, 1];
      return null;
    }
    var l = lum(rgb);
    if (l > 0.52 && sat(rgb) < 0.35) return l > 0.8 ? [11, 10, 9, 1] : [23, 16, 13, 1];
    return null;
  }
  // cinza neutro médio = face de botão do wxWidgets (ex.: Silenciar/Solo/Efeitos)
  function cinzaBotao(rgb) {
    var l = lum(rgb);
    return l > 0.44 && l < 0.62 && sat(rgb) < 0.18;
  }
  // texto escuro sobre chrome claro -> texto claro
  function textoClaro(rgb) {
    if (rgb[3] < 0.99) {
      // texto em alfa parcial (nome de faixa, rótulos de régua): sobe o contraste
      var la = lum(rgb);
      if (la > 0.30) return [216, 209, 196, 1];
      return null;
    }
    var l = lum(rgb);
    if (l < 0.42) return [245, 239, 232, 1];
    if (l < 0.62 && sat(rgb) < 0.2) return [156, 143, 130, 1];
    return null;
  }

  // ---- texturas de papel: um padrão por região do app
  var TEXTURAS = { linho: null, fibra: null, kraft: null, arroz: null };
  var padroes = {};
  var construindo = false;
  var carregando = {};
  function textura(nome) {
    if (TEXTURAS[nome] !== null) return TEXTURAS[nome];
    if (!carregando[nome]) {
      carregando[nome] = true;
      var img = new Image();
      img.onload = function () { TEXTURAS[nome] = img; };
      img.src = 'images/papel-' + nome + '.png';
    }
    return null;
  }
  Object.keys(TEXTURAS).forEach(textura);

  function padrao(ctx, cor, nome) {
    var img = textura(nome);
    if (!img) return null;
    var k = cor + '|' + nome;
    if (padroes[k]) return padroes[k];
    var t = document.createElement('canvas');
    t.width = t.height = 128;
    var c = t.getContext('2d');
    construindo = true;
    c.fillStyle = cor;
    c.fillRect(0, 0, 128, 128);
    c.globalAlpha = 0.16;
    c.globalCompositeOperation = 'source-over';
    c.drawImage(img, 0, 0, 128, 128);
    c.globalAlpha = 0.10;
    c.globalCompositeOperation = 'overlay';
    c.drawImage(img, 0, 0, 128, 128);
    construindo = false;
    var p = ctx.createPattern(t, 'repeat');
    padroes[k] = p;
    return p;
  }

  function texturaDaRegiao(x, y, w, h) {
    var altura = (this.canvas && this.canvas.height) || 800;
    if (y > altura - 200) return 'arroz';          // rodapé e barra de status
    if (w > 500 && h < 130) return 'linho';        // faixas horizontais (barras)
    if (x < 250 && w < 280) return 'fibra';        // coluna de controle das faixas
    if (h > 150) return 'kraft';                   // área grande de faixas
    return 'fibra';
  }

  // último retângulo de caminho (para julgar preenchimentos sem coordenada)
  var ultimoRect = null;
  var beginPathOriginal = P.beginPath;
  P.beginPath = function () { ultimoRect = null; return beginPathOriginal.apply(this, arguments); };
  var rectOriginal = P.rect;
  if (rectOriginal) {
    P.rect = function (x, y, w, h) {
      ultimoRect = [x, y, w, h];
      return rectOriginal.apply(this, arguments);
    };
  }

  // níveis de preto: cada família de botão tem o seu
  var NIVEIS = {
    faixa: [26, 20, 15],     // botões do painel de faixa
    barra: [23, 18, 14],     // botões da barra de ferramentas
    rodape: [31, 25, 20],    // botões do rodapé / transporte
    dialogo: [36, 29, 23],   // botões de diálogo
    padrao: [42, 31, 24]
  };
  function nivelBotao(ctx, rect) {
    if (!rect) return NIVEIS.padrao;
    var h = (ctx.canvas && ctx.canvas.height) || 800;
    if (rect[0] < 250) return NIVEIS.faixa;
    if (rect[1] > h - 220) return NIVEIS.rodape;
    if (rect[1] < 140) return NIVEIS.barra;
    return NIVEIS.dialogo;
  }

  var fillRectOriginal = P.fillRect;
  P.fillRect = function (x, y, w, h) {
    if (construindo) return fillRectOriginal.apply(this, arguments);
    var atual = this.fillStyle;
    var rgb = parse(atual);
    var area = Math.abs(w * h);
    if (!rgb) return fillRectOriginal.apply(this, arguments);
    if (area < 250) return fillRectOriginal.apply(this, arguments);
    if (area > 1200 && cinzaBotao(rgb)) {
      var nb = nivelBotao(this, [x, y, w, h]);
      this.fillStyle = 'rgba(' + nb[0] + ',' + nb[1] + ',' + nb[2] + ',1)';
      try { return fillRectOriginal.apply(this, arguments); }
      finally { this.fillStyle = atual; }
    }
    if (area > 3000 && lum(rgb) < 0.30) {
      var nome = texturaDaRegiao.call(this, x, y, w, h);
      if (nome) {
        var pat = padrao(this, 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')', nome);
        if (pat) {
          this.fillStyle = pat;
          try { return fillRectOriginal.apply(this, arguments); }
          finally { this.fillStyle = atual; }
        }
      }
    }
    var novo = fundoClaro(rgb) || (MAP[key(rgb)] ? parse('rgba(' + MAP[key(rgb)] + ',1)') : null);
    if (!novo) return fillRectOriginal.apply(this, arguments);
    this.fillStyle = 'rgba(' + novo[0] + ',' + novo[1] + ',' + novo[2] + ',1)';
    try { return fillRectOriginal.apply(this, arguments); }
    finally { this.fillStyle = atual; }
  };

  var fillOriginal = P.fill;
  P.fill = function () {
    if (construindo) return fillOriginal.apply(this, arguments);
    var atual = this.fillStyle;
    var rgb = parse(atual);
    var novo = rgb && (fundoClaro(rgb) || (MAP[key(rgb)] ? parse('rgba(' + MAP[key(rgb)] + ',1)') : null));
    // face clara de botão (mesma cor do texto do tema) também escurece,
    // com um nível de preto por tipo/região de botão
    if (!novo && rgb && lum(rgb) > 0.75 && sat(rgb) < 0.22) novo = nivelBotao(this, ultimoRect);
    // face de botão cinza neutra (wxWidgets) com área de botão
    if (!novo && rgb && cinzaBotao(rgb) && ultimoRect && Math.abs(ultimoRect[2] * ultimoRect[3]) > 1200) {
      novo = nivelBotao(this, ultimoRect);
    }
    // face de botão semitransparente: cor de "tinta" do tema em alfa parcial
    if (!novo && rgb && rgb[3] < 0.99 && rgb[0] > 225 && rgb[1] > 215 && rgb[2] > 200) {
      novo = nivelBotao(this, ultimoRect);
    }
    if (!novo) return fillOriginal.apply(this, arguments);
    this.fillStyle = 'rgba(' + novo[0] + ',' + novo[1] + ',' + novo[2] + ',1)';
    try { return fillOriginal.apply(this, arguments); }
    finally { this.fillStyle = atual; }
  };

  // faces de botão em gradiente (wxWidgets): os stops claros viram preto AMOLED
  function escureceGradiente(g) {
    var add = g.addColorStop;
    g.addColorStop = function (pos, cor) {
      var rgb = parse(cor);
      if (rgb) {
        var l = lum(rgb), sa = sat(rgb);
        if (l > 0.62 && sa < 0.30) cor = 'rgba(30,23,18,1)';
        else if (l > 0.30 && sa < 0.22) cor = 'rgba(18,14,11,1)';
      }
      return add.call(g, pos, cor);
    };
    return g;
  }
  var clgOriginal = P.createLinearGradient;
  P.createLinearGradient = function () {
    return escureceGradiente(clgOriginal.apply(this, arguments));
  };
  var crgOriginal = P.createRadialGradient;
  P.createRadialGradient = function () {
    return escureceGradiente(crgOriginal.apply(this, arguments));
  };

  // botões desenhados como PADRÃO de bitmap (wxWidgets): escurece o bitmap
  var _bp = document.createElement('canvas');
  var _bpx = _bp.getContext('2d', { willReadFrequently: true });
  var _bdec = new WeakMap();
  var _bint = false;
  function bitmapClaro(img) {
    if (!img || !img.width || !img.height || img.width < 4 || img.height < 4 || img.width > 900 || img.height > 700) return false;
    if (_bdec.has(img)) return _bdec.get(img);
    var r = false;
    try {
      _bp.width = img.width; _bp.height = img.height;
      _bpx.clearRect(0, 0, img.width, img.height);
      _bint = true; _bpx.drawImage(img, 0, 0); _bint = false;
      var d = _bpx.getImageData(0, 0, img.width, img.height).data;
      var n = 0;
      for (var i = 0; i < d.length; i += 4) { if (d[i + 3] > 60) n++; }
      if (n > 40) {
        var claros = 0;
        for (var j = 0; j < d.length; j += 4) {
          if (d[j + 3] < 60) continue;
          var lj = (0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]) / 255;
          var mxj = Math.max(d[j], d[j + 1], d[j + 2]), mnj = Math.min(d[j], d[j + 1], d[j + 2]);
          if (lj > 0.42 && (mxj - mnj) < 26) claros++;
        }
        r = claros / n > 0.25;
      }
    } catch (e) { r = false; }
    _bdec.set(img, r);
    return r;
  }
  function bitmapAmoled(img, forcarFace) {
    var w = img.width, h = img.height;
    _bp.width = w; _bp.height = h;
    _bpx.clearRect(0, 0, w, h);
    _bint = true; _bpx.drawImage(img, 0, 0); _bint = false;
    var id = _bpx.getImageData(0, 0, w, h);
    var d = id.data;
    for (var i = 0; i < d.length; i += 4) {
      var a = d[i + 3];
      if (!a) continue;
      var l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      if (!forcarFace && a > 200 && l > 0.45) {
        // rótulo do botão: vira tinta clara do tema
        d[i] = 245; d[i + 1] = 239; d[i + 2] = 232;
      } else {
        // véu da face: vira preto AMOLED, mantendo o alfa
        d[i] = 22; d[i + 1] = 17; d[i + 2] = 14;
        d[i + 3] = Math.min(a, 230);
      }
    }
    _bpx.putImageData(id, 0, 0);
    var out = document.createElement('canvas');
    out.width = w; out.height = h;
    out.getContext('2d').drawImage(_bp, 0, 0);
    return out;
  }
  var cpOriginal = P.createPattern;
  P.createPattern = function (img, rep) {
    if (!_bint && bitmapClaro(img)) {
      try { return cpOriginal.call(this, bitmapAmoled(img), rep); } catch (e) {}
    }
    return cpOriginal.apply(this, arguments);
  };

  // botões desenhados como bitmap pronto (wxWidgets): escurece o bitmap
  var diOriginal = P.drawImage;
  P.drawImage = function (img) {
    if (!_bint && !construindo && bitmapClaro(img)) {
      var a = arguments;
      var src;
      try { src = bitmapAmoled(img, this.globalAlpha < 0.95); } catch (e) { src = null; }
      if (src) {
        if (a.length >= 9) return diOriginal.call(this, src, a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8]);
        if (a.length >= 5) return diOriginal.call(this, src, a[1], a[2], a[3], a[4]);
        return diOriginal.call(this, src, a[1], a[2]);
      }
    }
    return diOriginal.apply(this, arguments);
  };

  var fillTextOriginal = P.fillText;
  P.fillText = function () {
    var atual = this.fillStyle;
    var rgb = parse(atual);
    var novo = rgb && textoClaro(rgb);
    if (!novo) return fillTextOriginal.apply(this, arguments);
    var ga = this.globalAlpha;
    this.fillStyle = 'rgba(' + novo[0] + ',' + novo[1] + ',' + novo[2] + ',1)';
    this.globalAlpha = 1;
    try { return fillTextOriginal.apply(this, arguments); }
    finally { this.fillStyle = atual; this.globalAlpha = ga; }
  };

  var strokeOriginal = P.stroke;
  P.stroke = function () {
    var atual = this.strokeStyle;
    var novo = remap(atual, MAP);
    if (!novo) return strokeOriginal.apply(this, arguments);
    this.strokeStyle = novo;
    try { return strokeOriginal.apply(this, arguments); }
    finally { this.strokeStyle = atual; }
  };

  // retângulos de foco/traço claros em diálogos
  var strokeRectOriginal = P.strokeRect;
  if (strokeRectOriginal) {
    P.strokeRect = function () {
      var atual = this.strokeStyle;
      var novo = remap(atual, MAP);
      if (!novo) return strokeRectOriginal.apply(this, arguments);
      this.strokeStyle = novo;
      try { return strokeRectOriginal.apply(this, arguments); }
      finally { this.strokeStyle = atual; }
    };
  }
})();
