/* Codificador FLAC sem dependências (preditor fixo + código de Rice).
   Gera um arquivo FLAC válido a partir de canais Float32 em [-1,1].
   Licença: mesma do projeto (GPL, como o Wavacity). */
(function (raiz) {
  'use strict';

  function Escritor() {
    this.bytes = [];
    this.acc = 0; this.n = 0;
  }
  Escritor.prototype.bit = function (v) {
    this.acc = (this.acc << 1) | (v & 1); this.n++;
    if (this.n === 8) { this.bytes.push(this.acc & 255); this.acc = 0; this.n = 0; }
  };
  Escritor.prototype.bits = function (v, q) {
    for (var i = q - 1; i >= 0; i--) this.bit((v >>> i) & 1);
  };
  Escritor.prototype.unario = function (q) {
    for (var i = 0; i < q; i++) this.bit(0);
    this.bit(1);
  };
  Escritor.prototype.alinha = function () { while (this.n) this.bit(0); };
  Escritor.prototype.dados = function () { this.alinha(); return this.bytes; };

  function crc8(bytes) {
    var c = 0;
    for (var i = 0; i < bytes.length; i++) {
      c ^= bytes[i];
      for (var b = 0; b < 8; b++) c = (c & 0x80) ? ((c << 1) ^ 0x07) & 255 : (c << 1) & 255;
    }
    return c;
  }
  function crc16(bytes) {
    var c = 0;
    for (var i = 0; i < bytes.length; i++) {
      c ^= bytes[i] << 8;
      for (var b = 0; b < 8; b++) c = (c & 0x8000) ? ((c << 1) ^ 0x8005) & 0xFFFF : (c << 1) & 0xFFFF;
    }
    return c;
  }

  function utf8Numero(n) {
    if (n < 0x80) return [n];
    if (n < 0x800) return [0xC0 | (n >> 6), 0x80 | (n & 63)];
    if (n < 0x10000) return [0xE0 | (n >> 12), 0x80 | ((n >> 6) & 63), 0x80 | (n & 63)];
    return [0xF0 | (n >> 18), 0x80 | ((n >> 12) & 63), 0x80 | ((n >> 6) & 63), 0x80 | (n & 63)];
  }

  function zig(v) { return v < 0 ? ((-v) << 1) - 1 : (v << 1); }

  function paramRice(res, de, ate) {
    var soma = 0;
    for (var i = de; i < ate; i++) soma += zig(res[i]);
    var media = soma / Math.max(1, ate - de);
    var k = 0;
    while (k < 14 && Math.pow(2, k) < media) k++;
    return k;
  }

  function custo(res, de, ate, k) {
    var bits = 0;
    for (var i = de; i < ate; i++) bits += (zig(res[i]) >>> k) + 1 + k;
    return bits;
  }

  function residuo(x, ordem, n) {
    var r = new Int32Array(n);
    for (var i = ordem; i < n; i++) {
      if (ordem === 0) r[i] = x[i];
      else if (ordem === 1) r[i] = x[i] - x[i - 1];
      else if (ordem === 2) r[i] = x[i] - 2 * x[i - 1] + x[i - 2];
      else r[i] = x[i] - 3 * x[i - 1] + 3 * x[i - 2] - x[i - 3];
    }
    return r;
  }

  function subquadro(w, amostras, n, bitsAmostra) {
    // escolhe a ordem do preditor fixo pelo custo real
    var melhor = null;
    for (var ordem = 0; ordem <= 2; ordem++) {
      if (n <= ordem) continue;
      var res = residuo(amostras, ordem, n);
      var k = paramRice(res, ordem, n);
      var custoBits = custo(res, ordem, n, k) + ordem * bitsAmostra;
      if (!melhor || custoBits < melhor.custo) melhor = { ordem: ordem, res: res, k: k, custo: custoBits };
    }
    if (!melhor) melhor = { ordem: 0, res: residuo(amostras, 0, n), k: 0, custo: 0 };
    w.bit(0);
    w.bits(8 + melhor.ordem, 6); // 0b001xxx = preditor fixo de ordem N
    w.bit(0);
    for (var i = 0; i < melhor.ordem; i++) w.bits(amostras[i] & ((1 << bitsAmostra) - 1), bitsAmostra);
    w.bits(0, 2); // método 0 = Rice de 4 bits
    w.bits(0, 4); // ordem de partição 0 = um bloco só
    w.bits(melhor.k, 4);
    for (var j = melhor.ordem; j < n; j++) {
      var z = zig(melhor.res[j]);
      w.unario(z >>> melhor.k);
      if (melhor.k) w.bits(z & ((1 << melhor.k) - 1), melhor.k);
    }
  }

  function paraInt(buf, bits) {
    var n = buf.length, out = new Int32Array(n), escala = bits === 16 ? 32767 : (bits === 8 ? 127 : 8388607);
    for (var i = 0; i < n; i++) {
      var v = Math.max(-1, Math.min(1, buf[i]));
      out[i] = Math.round(v * escala);
      if (out[i] > escala) out[i] = escala;
      if (out[i] < -escala - 1) out[i] = -escala - 1;
    }
    return out;
  }

  function codificar(canais, taxa, opcoes) {
    opcoes = opcoes || {};
    var bitsAmostra = opcoes.bits === 8 ? 8 : (opcoes.bits === 24 ? 24 : 16);
    var bloco = opcoes.bloco || 4096;
    var nch = canais.length;
    var n = canais[0].length;
    var ints = canais.map(function (c) { return paraInt(c, bitsAmostra); });

    var saida = [];
    function push(arr) { for (var i = 0; i < arr.length; i++) saida.push(arr[i]); }

    // "fLaC" + STREAMINFO
    push([0x66, 0x4C, 0x61, 0x43]);
    var si = new Escritor();
    var blocoMin = n < bloco ? n : bloco;
    si.bits(blocoMin, 16); si.bits(bloco, 16);
    si.bits(0, 24); si.bits(0, 24); // tamanhos de quadro: desconhecidos
    si.bits(taxa, 20); si.bits(nch - 1, 3); si.bits(bitsAmostra - 1, 5);
    si.bits(Math.floor(n / 0x100000000), 4); si.bits(n >>> 0, 32);
    for (var m = 0; m < 128; m++) si.bit(0); // MD5 zerado (16 bytes)
    var corpo = si.dados();
    push([0x80, 0x00, 0x00, 34]);
    push(corpo);

    var codTaxa = taxa === 44100 ? 9 : taxa === 48000 ? 10 : taxa === 32000 ? 6
      : taxa === 22050 ? 7 : taxa === 16000 ? 8 : taxa === 8000 ? 5 : 0;
    var codBits = bitsAmostra === 8 ? 1 : bitsAmostra === 16 ? 4 : bitsAmostra === 24 ? 6 : 0;
    var numero = 0;
    for (var ini = 0; ini < n; ini += bloco, numero++) {
      var fim = Math.min(n, ini + bloco);
      var qtd = fim - ini;
      var codBloco = qtd === bloco ? 12 : (qtd <= 256 ? (qtd === 192 ? 1 : (qtd % 256 === 0 ? 2 + Math.log2(qtd / 256) : 6)) : 7);
      var w = new Escritor();
      w.bits(0x3FFE, 14); w.bit(0); w.bit(0);
      w.bits(codBloco, 4); w.bits(codTaxa, 4); w.bits(nch - 1, 4); w.bits(codBits, 3); w.bit(0);
      var num = utf8Numero(numero);
      for (var u = 0; u < num.length; u++) w.bits(num[u], 8);
      if (codBloco === 6) w.bits(qtd - 1, 8);
      else if (codBloco === 7) w.bits(qtd - 1, 16);
      var cabecalho = w.dados();
      cabecalho.push(crc8(cabecalho));
      var corpoQuadro = new Escritor();
      for (var c = 0; c < nch; c++) subquadro(corpoQuadro, ints[c].subarray(ini, fim), qtd, bitsAmostra);
      var dadosQuadro = corpoQuadro.dados();
      var completo = cabecalho.concat(dadosQuadro);
      completo.push((crc16(completo) >> 8) & 255, crc16(completo) & 255);
      push(completo);
    }
    return new Uint8Array(saida);
  }

  raiz.VULCAO_FLAC = { codificar: codificar };
})(typeof window !== 'undefined' ? window : globalThis);
