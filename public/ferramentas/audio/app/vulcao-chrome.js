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
    if (rgb[3] < 0.99) return null;
    var l = lum(rgb);
    if (l > 0.52 && sat(rgb) < 0.35) return l > 0.8 ? [11, 10, 9, 1] : [23, 16, 13, 1];
    return null;
  }
  // texto escuro sobre chrome claro -> texto claro
  function textoClaro(rgb) {
    if (rgb[3] < 0.99) return null;
    var l = lum(rgb);
    if (l < 0.42) return [245, 239, 232, 1];
    if (l < 0.62 && sat(rgb) < 0.2) return [156, 143, 130, 1];
    return null;
  }

  var fillRectOriginal = P.fillRect;
  P.fillRect = function (x, y, w, h) {
    var atual = this.fillStyle;
    var rgb = parse(atual);
    var area = Math.abs(w * h);
    if (!rgb || area < 250) return fillRectOriginal.apply(this, arguments);
    var novo = fundoClaro(rgb) || (MAP[key(rgb)] ? parse('rgba(' + MAP[key(rgb)] + ',1)') : null);
    if (!novo) return fillRectOriginal.apply(this, arguments);
    this.fillStyle = 'rgba(' + novo[0] + ',' + novo[1] + ',' + novo[2] + ',1)';
    try { return fillRectOriginal.apply(this, arguments); }
    finally { this.fillStyle = atual; }
  };

  var fillOriginal = P.fill;
  P.fill = function () {
    var atual = this.fillStyle;
    var rgb = parse(atual);
    var novo = rgb && (fundoClaro(rgb) || (MAP[key(rgb)] ? parse('rgba(' + MAP[key(rgb)] + ',1)') : null));
    if (!novo) return fillOriginal.apply(this, arguments);
    this.fillStyle = 'rgba(' + novo[0] + ',' + novo[1] + ',' + novo[2] + ',1)';
    try { return fillOriginal.apply(this, arguments); }
    finally { this.fillStyle = atual; }
  };

  var fillTextOriginal = P.fillText;
  P.fillText = function () {
    var atual = this.fillStyle;
    var rgb = parse(atual);
    var novo = rgb && textoClaro(rgb);
    if (!novo) return fillTextOriginal.apply(this, arguments);
    this.fillStyle = 'rgba(' + novo[0] + ',' + novo[1] + ',' + novo[2] + ',1)';
    try { return fillTextOriginal.apply(this, arguments); }
    finally { this.fillStyle = atual; }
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
