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

## 6. Coleção, EQ visual, menu de contexto e telas (30/12, tarde)

**Nome.** O painel virou "Coleção": botão da barra "Coleção", cabeçalho "Coleção de efeitos",
item do menu e avisos. Só o nome mudou — categorias, busca e cadeias salvas não foram pedidas.

**EQ visual.** O "EQ 3 bandas" nativo agora desenha a curva de resposta de verdade
(`getFrequencyResponse` dos três filtros), com eixo logarítmico (100 Hz / 1 kHz / 10 kHz), escala
de ±18 dB e cada faixa marcada com o Hz e o ganho. Frequências fixas do EQ nativo: graves
140 Hz (lowshelf, Q 0,7), médios 1 kHz (peaking, Q 1,0), agudos 8 kHz (highshelf, Q 0,7) — as
mesmas do plugin Vulcão EQ.

**GUI do plugin.** O painel passou a 340 px e a área do plugin virou uma caixa com rolagem nos dois
eixos (56vh): os seis controles do Vulcão EQ aparecem inteiros, sem corte à direita.

**Menu de contexto.** O app já tem o menu dele (Cortar, Copiar, Dividir clipe…) desenhado dentro do
canvas. O nosso abre com **Shift+clique direito**, com clique direito **fora** da área do app
(barra, rodapé) e pelo botão **⋯** da barra. Itens: Abrir arquivo · Coleção de efeitos ·
Enviar arquivo aberto → deck A/B · Enviar resultado → deck A/B (desabilitado até haver resultado) ·
Lado a lado: DJ na metade direita · Telas… (DJ / Editor na tela N) · Tela cheia.

**Telas.** Usa `getScreenDetails()` (API de gerenciamento de janelas) quando o navegador permite,
para abrir o DJ ou o editor na tela escolhida com `left/top/width/height`; sem permissão ou sem a
API, abre nesta tela e o usuário arrasta. O contrato do deck não muda entre janelas: IndexedDB
`dj-vulcao-deck` + BroadcastChannel na mesma origem.

## 7. EQ paramétrico (30/12, fim da tarde)

O "EQ 3 bandas" virou EQ paramétrico de verdade, com a curva como superfície de controle:

- **clique** na área da curva acrescenta um ponto (peaking) naquele Hz e dB — até 8 faixas;
- **arrastar** move o ponto (Hz e dB) e a curva é recalculada a cada movimento;
- **roda do mouse** sobre um ponto muda a largura (Q, de 0,3 a 12);
- **duplo clique** remove o ponto (as três faixas base ficam sempre);
- cada faixa desenha a própria linha fina; a soma aparece na curva laranja cheia;
- as três faixas base continuam nos sliders: graves 140 Hz (lowshelf), médios 1 kHz (peaking),
  agudos 8 kHz (highshelf).

Com os pontos livres dá para estourar 0 dBFS, então a saída ganhou uma rede de segurança: se o
pico passar de 0 dBFS o arquivo inteiro é baixado até caber, e o painel diz "cortado X dB para não
estourar". Isso não é normalização para alvo — essa continua sendo a opção "Normalizar para alvo".
