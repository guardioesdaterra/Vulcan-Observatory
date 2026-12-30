/* Plugin de exemplo do Vulcão Áudio (WAM-like, contrato simples).
 * Recebe as amostras do bloco, devolve as amostras processadas.
 * Roda no sandbox: sem DOM, sem rede, sem cookies. */
registrar({
  nome: 'Ganho com teto',
  params: [
    { k: 'db', rot: 'Ganho dB', min: -24, max: 24, step: 1, val: 6 },
    { k: 'teto', rot: 'Teto dB', min: -12, max: 0, step: 1, val: -1 }
  ],
  processar: function (canais, taxa, params) {
    var g = Math.pow(10, (params.db || 0) / 20);
    var teto = Math.pow(10, (params.teto || -1) / 20);
    for (var c = 0; c < canais.length; c++) {
      var x = canais[c];
      for (var i = 0; i < x.length; i++) {
        var v = x[i] * g;
        if (v > teto) v = teto;
        if (v < -teto) v = -teto;
        x[i] = v;
      }
    }
    return canais;
  }
});
