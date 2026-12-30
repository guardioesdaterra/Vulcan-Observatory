# Editor de áudio do Vulcão — Oficina consertada + sliders

## 1. Oficina recebe o arquivo (defeito ao vivo, corrigido)

Causa: o Wavacity cria o `<input type="file">` **fora do DOM** e lê o arquivo com
`file.arrayBuffer()`. O gancho antigo escutava o evento `change` no `document`, que nunca chega
(o input não está na árvore), então `VULCAO_OFICINA.definirBuffer()` nunca era chamado.

Conserto (`vulcao-meter.js`): gancho em `Blob.prototype.arrayBuffer` — é por ali que todo áudio
aberto passa (botão "Abrir arquivo", Ctrl+O, arrastar, handoff do DJ). Quando o arquivo é de
áudio, decodifica uma cópia, mostra o cartão de medição e chama `definirBuffer`.

Provado ponta a ponta em Chromium, com o caminho real (clicar "Abrir arquivo", escolher o WAV):
- Oficina mostrou `teste.wav · 3.0 s · 44100 Hz`
- efeito Ganho +6 dB, "Ouvir resultado" → `resultado 517 KB · pico -4.7 dBFS · -8.6 LUFS`
- botões Baixar WAV / Abrir no editor / Enviar p/ deck A e B habilitados
- "Enviar p/ deck A" gravou em `dj-vulcao-deck/takes`:
  `{id:"pending", nome:"teste-vulcao.wav", bytes:529244, origem:"vulcao-editor", deck:0, tipo:"audio/wav"}`

## 2. Sliders sem borda branca

O CSS usava `var(--vo-o)`, que não existe (a variável é `--vo-orange`), então o slider caía no
visual padrão do Chrome. Agora o trilho e o polegar são laranja, com preenchimento até o valor,
sem aro branco (`vulcão-oficina.js` mantém `--vo-fill` a cada `input`).

O polegar dos sliders **desenhados pelo app** (ganho/pan das faixas) continua creme — medido em
(255, 213, 174). Ele é pintado dentro do app compilado; não dá para trocar pela casca. Entra no
próximo rebuild do wasm (mesma família dos botões Silenciar/Solo/Efeitos).

## 3. Host de plugins (ainda não no ar)

`wam-host/` é o projeto Pages separado (Mycelium): frame com COEP+CORP+CSP, `catalog.json` só com
os 4 plugins MIT (simpleEQ, delay, distorção, Microverb), cliente `vulcao-wam.js` no app.
A seção de plugins da Oficina está **desligada** até o host existir (`window.VULCAO_WAM_ATIVO`).

Reprodução medida do defeito do sandbox antigo: iframe de mesma origem com
`sandbox="allow-scripts"` numa página isolada pelo `coi-serviceworker` → **0 mensagens**;
o frame de outra origem com CORP → `pronto` recebido. Confirma o ERR_BLOCKED_BY_RESPONSE do writer.

## 4. Barras de rolagem do painel

A barra nativa (branca) do painel da Oficina virou laranja sobre o marrom do tema: `scrollbar-width:
thin` + `scrollbar-color` para Firefox e os pseudo-elementos `::-webkit-scrollbar*` para Chrome.
O transbordo horizontal era de 11 px, causado pelo `<input type="file">` nativo ("Escolher arquivo")
que não encolhia; com `width/max-width: 100%` + `box-sizing: border-box` e `overflow-x: hidden`
o painel ficou com transbordo 0. O botão do input de arquivo também saiu do branco do sistema.

## 5. Plugins de efeito ligados (30/12, host no ar)

`index.html` agora define `VULCAO_WAM_ATIVO = true` e `VULCAO_WAM_HOST = 'https://wam-vulcao.pages.dev'`.
A Oficina mostra a seção "Plugins de efeito (WAM)" com o catálogo do host (7 plugins: 4 MIT + 3 GPL-3.0
nossos). O plugin roda dentro do iframe isolado; a GUI aparece dentro do painel.

Provado com o caminho real: abrir arquivo → carregar o Vulcão EQ → "Ouvir resultado" →
`resultado 517 KB · pico -10.2 dBFS · -14.0 LUFS · normalizado +0.6 dB`.

Atenção para publicar o host: o Pages serve `/frame.html` com 308 para `/frame`, e a CSP só está
aplicada em `/frame.html`. O documento final (`/frame`, 200) fica SEM CSP, e o frame se recusa a
carregar plugin sem ela. É preciso uma regra `/frame` no `_headers` (ou `html_handling: none`).
