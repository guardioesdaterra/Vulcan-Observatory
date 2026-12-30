
## 5. Celular: equalizador sem wasm, menu de verdade e a folga do editor

- **Equalizador no celular, sem o wasm.** O componente `vulcao-eq.js` (o mesmo da Coleção e do
  plugin do DJ) agora abre numa folha de tela cheia no fluxo de aplicativo: curva, pontos, knobs,
  faixas e espectro do áudio aberto. O botão "Aplicar ao áudio" roda a curva com
  `OfflineAudioContext` + `BiquadFilterNode` e troca os canais, com passo de desfazer.
  Medido a 390x844 com um arquivo de 8,0 s: componente montado com 3 faixas, arraste subiu a faixa
  do meio para 885 Hz / +11,4 dB, aplicar fechou a folha e criou 1 passo de desfazer; medindo o
  resultado, pico foi de −0,2 para +4,1 dBFS e 2065 amostras passaram de escala, e desfazer voltou
  a pico −0,2 / 0 clipes. Ou seja: a curva entra de verdade, e uma curva com reforço pode estourar
  o sinal — falta um "limitar a −1 dBFS" depois de aplicar.
- **"⋯" virou menu**: abrir outro áudio, voltar ao início, equalizador, medir, exportar, Ferramentas
  e DJ-VULCÃO (antes era um `confirm`).
- **A folga do editor**: o corpo da tela do editor não estoura mais (950 de 950 px); a onda fica com
  652 px de altura a 390x844.
