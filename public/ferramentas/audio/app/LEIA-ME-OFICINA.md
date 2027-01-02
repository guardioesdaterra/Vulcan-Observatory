
## 6. Celular: limitador, recentes de verdade e MP3/OGG

- **Limitador depois do EQ, ligado por padrão.** Aplicar uma curva com reforço estourava o sinal
  (medido antes: pico +4,1 dBFS, 2065 amostras fora de escala). Agora, ao aplicar, o áudio é
  reduzido para pico em −1 dBFS quando passa disso, com uma caixa "Limitar a −1 dBFS depois de
  aplicar" na folha do equalizador. Medido depois: pico −1,0 dBFS.
- **Recentes que abrem de verdade.** Os últimos áudios abertos ficam guardados no aparelho
  (IndexedDB, até 60 MB por arquivo) e a lista do início abre cada um com um toque. Medido: abrir
  `musica.wav`, recarregar a página, a lista mostra `musica.wav · 1,3 MB · 30/12/2026`, tocar abre
  o editor com os 8,0 s.
- **MP3 e OGG embarcados.** `enc/WasmMediaEncoder.min.js` + `enc/mp3.wasm` + `enc/ogg.wasm`
  (wasm-media-encoders, MIT, aviso de licença em `enc/NOTICE-encoders.md`; o MP3 usa LAME e o OGG
  usa libvorbis, cada um sob sua licença). Codificam no aparelho, nada sobe. Medido num arquivo de
  8,0 s: MP3 com 119 933 bytes começando em `FF 11 61 42` (sincronismo de quadro MPEG) e OGG com
  106 082 bytes começando em `OggS`.
- **Rodapé do componente no celular:** o campo de nome e o botão "Salvar" somem só na folha do
  celular; o seletor de curvas salvas e "Aplicar"/"Apagar" continuam ali, então as curvas salvas
  seguem alcançáveis.
## 7. Celular: tela do editor copiada da referência (3 pistas de verdade)

Estrutura igual à imagem de referência do dono, com a paleta dele no lugar do azul da imagem
(AMOLED preto, acentos laranja e verde) e uma cor automática por pista de áudio.

- barra do topo: menu à esquerda, marca **vulcão** (logo laranja) no centro;
- linha do arquivo: nome do projeto, exportar, ajustes, desfazer, refazer;
- régua de tempo com passo escolhido pela duração (até 7 rótulos) e marcas menores; a cabeça de
  reprodução é um triângulo na régua e uma **linha branca sólida atravessando todas as pistas**;
- cada pista tem cabeçalho em células (chevron na cor da pista, ícone de onda, nome, duplicar,
  fechar) e, à esquerda do desenho, a **coluna com M, S, o volume e o ganho em dB** — a onda fica
  à direita dela, como na imagem;
- a onda é desenhada com pico (translúcido) e miolo RMS (mais claro), então os silêncios aparecem;
- seleção por arrasto com **alças em pílula nos quatro cantos** e as duas bordas;
- ferramentas: Cortar, Dividir, Aparar, Copiar, Colar, FX e Snap (ligado por padrão);
- linha de estado: tempo atual / duração, taxa e medidor de nível andando;
- transporte: início, tocar/pausar, gravar (círculo laranja), parar, repetir;
- abas em português: Editor, Efeitos, Mixer (volume e pan por pista), Exportar.

As três pistas funcionam: tocar mistura todas respeitando M, S, ganho e pan; medir e exportar usam
a mistura; dividir cria uma pista nova com a segunda metade; duplicar copia a pista; acrescentar
pista cria uma vazia (até seis). Cores automáticas na ordem laranja, verde, âmbar, turquesa,
violeta e rosa.


Correções desta rodada, medidas no print de reprodução:
- a **agulha** agora é um único elemento branco contínuo, do triângulo da régua até a última pista
  (antes era desenhada dentro de cada canvas e saía escura);
- a **régua começa no x da onda**, alinhada com a coluna esquerda das pistas, então 0:00, a
  seleção, o toque para posicionar e a agulha usam a mesma origem;
- **altura das pistas em 35% da largura da tela** (≈137 px a 390), na proporção da imagem, com a
  área "acrescentar pista" ocupando só o que sobra em vez de esticar as ondas;
- **régua de 5 em 5 segundos** (com marcas menores) quando o arquivo tem 20 s ou mais, como na
  imagem; em arquivos curtos ela escolhe um passo menor para não ficar com dois rótulos.

Medido a 390x844 com três áudios: pistas `#ff6a00`, `#3ddc84`, `#ffc247`; área das pistas 785 px
sem rolagem; tocar levou o tempo a 00:00.94 de 00:09.00 com a cabeça andando; as sete ferramentas
e as quatro abas respondem. As ondas dos prints são de áudios de teste sintetizados (rajadas com
pausas), feitos só para a comparação.

## 8. Celular: telas de Efeitos, Mixer e Exportar no nível do editor

As três telas viraram telas cheias com a mesma linguagem do editor (AMOLED, cartões de 18 px,
ícones em laranja e verde, tipografia grande):

- **Efeitos**: cartão do Equalizador em destaque (8 faixas, limitador em −1 dBFS), grade de dois
  com Fade in, Fade out, Ganho ±3 dB, Normalizar e Silenciar, e a Coleção completa no fim. Cada
  cartão diz o que faz em uma linha.
- **Mixer**: uma faixa por pista com o ponto da cor da pista, nome, valor em dB, fader grande com
  o medidor de nível correndo atrás (verde → amarelo → laranja), panorâmica com L/C/R e os botões
  M e S na própria faixa. Mexer em qualquer controle redesenha a onda na hora.
- **Exportar**: três cartões de formato com o tamanho estimado (WAV, MP3 128 kbps, OGG qualidade 4)
  e os dois botões de deck A/B, com o aviso de que o arquivo não sai do aparelho.

Medido a 390x844 com três áudios: Efeitos com 8 cartões, Mixer com 3 faixas e medidor a 31%
durante a reprodução, Exportar com WAV 1,5 MB / MP3 0,1 MB / OGG 0,1 MB.

## 9. Celular: Efeitos, Mixer e Exportar como telas do app (abas sempre visíveis)

As três deixaram de ser folhas por cima e viraram telas do app, ao lado do editor: as quatro abas
(Editor, Efeitos, Mixer, Exportar) ficam visíveis nas três, e cada tela usa a altura inteira.

- **Efeitos**: prévia da onda da pista com a seleção marcada, seções "Equalização" e "Dinâmica",
  ícones em SVG (não glifos), cartões de vidro com brilho laranja/verde e um cartão de desfazer no
  fim mostrando quantos passos restam.
- **Mixer**: faders verticais altos por pista com medidor de nível correndo ao lado (verde → amarelo
  → laranja), pan com L/C/R, M/S na faixa e uma faixa MASTER com brilho laranja e medidor próprio.
- **Exportar**: prévia da onda, cartões de formato com tamanho estimado (WAV sem perdas 1,5 MB ·
  44,1 kHz; MP3 128 kbps 0,1 MB; OGG qualidade 4 0,1 MB) e os dois decks com brilho laranja/verde.

Medido a 390x844 com três áudios: as quatro abas visíveis em todas as telas; Mixer com 4 faixas
(3 pistas + master) e medidor a 16–33% durante a reprodução; Exportar com os três tamanhos
preenchidos; Efeitos com 8 ações e o histórico.

Corrigido no caminho: a tela do editor não se escondia (`display:flex` com id vencia a regra
`.vm-tela`), então as telas novas apareciam empilhadas embaixo do editor; e o botão Exportar abria
o Mixer porque a folha antiga do Mixer ficava aberta por cima.

## 10. Celular: resumo da mistura e última ação nas telas de Efeitos e Exportar

As duas telas ganharam, no pé, um cartão **Resumo da mistura** (pico em dBFS, loudness aproximado
em LUFS, duração e número de pistas, calculados sobre a mistura das pistas respeitando M, S, ganho
e pan) e a linha **Última ação** (corte, fade, ganho, normalização, equalizador aplicado, envio
para deck), que antes só existia escondida na folha Medir. Em Efeitos também entrou o cartão
**Desfazer**, mostrando quantos passos restam.

Medido a 390x844 com três áudios de 9 s: pico 0,4 dBFS, loudness −14,1 LUFS, duração 0:09,0,
3 pistas; a tela de Efeitos passou a ocupar a altura inteira, sem o vazio do pé.

## 11. As três telas novas: Exportar, Mixer e Efeitos

Feitas a partir dos mockups do dono (audacity no celular), com a nossa paleta AMOLED e o lobo no
lugar do "V". As quatro abas ficam sempre visíveis e são as mesmas nas quatro telas.

- **Exportar**: cartão do arquivo (formato, nome, duração, tamanho estimado), abas MP3 · WAV ·
  FLAC · M4A, ajustes em lista (taxa de amostragem, qualidade/bitrate, canais, metadados), chave
  de normalizar loudness (−16 LUFS), botão Exportar, Compartilhar e Salvar, e o resumo da mistura
  no pé. Cada ajuste tem ícone de linha próprio em chip colorido.
- **Mixer**: uma faixa por pista com pílula do nome na cor da pista, pan em pílula "L ‹ • › R",
  M/S, fader vertical em canaleta larga com polegar na cor da pista, metros L/R segmentados em
  escala de dB (−60 a 0) e MASTER com brilho laranja; barra de transporte com tempo, taxa e os
  cinco botões.
- **Efeitos**: cartão da pista, "Cadeia ativa" com três cartões (redução de ruído, compressor,
  equalizador) que têm alça para arrastar, chave, sliders e curva do compressor desenhada a partir
  dos valores; Pré-ouvir e Aplicar na pista; e o resumo da cadeia no pé.

## 12. Codificadores: WAV, FLAC, MP3 e M4A

- **WAV**: escrito à mão (PCM 16 bits), respeita taxa e canais escolhidos. Medido: correlação
  1,00000 com o original.
- **FLAC**: codificador próprio em JavaScript (`flac.js`, sem dependência): "fLaC" + STREAMINFO,
  quadros de 4096 amostras, preditor fixo de ordem 0 a 2 escolhido por custo, código de Rice,
  CRC-8 de cabeçalho e CRC-16 de quadro. Medido num arquivo de 9 s: 1 017 621 bytes (64% do WAV),
  ffprobe lê `flac, 44100, 2 canais, 9.000000`, e as 396 900 amostras decodificadas batem com o
  original com erro zero.
- **MP3**: lamejs 1.2.1 (porte do LAME, LGPL-3.0; aviso em `enc/NOTICE-lame.md`). O wasm anterior
  (`wasm-media-encoders`) foi tirado do MP3 porque embaralhava fluxo longo: com 2 s acertava, com
  9 s o áudio decodificado não tinha correlação com o original. Com o lamejs: 9 s → correlação
  1,00000, nível idêntico, diferença máxima de amostra 0,0000; 180 s → correlação 1,00000 em
  quatro pontos (30, 90, 150 e 175 s), 7 939 584 amostras decodificadas de 7 938 000.
- **M4A**: recusado de propósito. Este navegador diz que grava MP4 e entrega Opus; o código confere
  os primeiros bytes e, se não for MP4 de verdade, não gera arquivo e explica na tela.

## 13. Lobo no lugar do "V" e barra de abas

O lobo-guará do site (`lobo.svg`, o mesmo desenho do favicon) substituiu o "V" no cabeçalho das
telas, no favicon da página e no ícone de atalho do iOS. A barra de abas ganhou ícones de linha
(lápis, brilho, sliders, seta de saída), cada aba num cartão de preto próprio (#141414) separado
do fundo, e a aba ativa em laranja queimado (#241305) com barrinha acesa no topo.

## 14. Régua do editor no tamanho da referência e fim das cópias mortas (telas29)

- **A régua do editor estava 22% mais baixa e o tipo 29% menor que a referência do dono.** Medido no
  mockup (âncora: o indicador de home do iPhone, 134 pt = 178 px, ou seja 1 px da imagem = 1,004 px
  CSS), a régua tem 46 px CSS, o rótulo tem 10 px de altura de caixa (fonte de ~14 px) e as marcas
  correm 13 px para cima do rodapé da régua, com as menores em 7 px. O app estava com 36 px de régua
  e fonte de 10 px. Agora: régua 46 px, fonte 14 px, marca maior 13 px, menor 7 px, base do rótulo a
  20 px do rodapé. Medido no DOM a 390x844: `.ed-regua` 46 px de altura, `#ed-regua-cv` 1040x90 px de
  desenho (dpr 2), rótulos em 14 px.
- **A régua estava 16 px fora do eixo da onda.** A coluna esquerda das pistas tinha 80 px, mas a régua
  tinha `padding-left:96px`; a agulha era desenhada em `96 + x`, então ficava 16 px à direita do zero
  da onda. A régua agora ocupa a largura toda e a origem é lida do DOM (largura da `.ed-lado`), então
  régua, agulha, alça da agulha e onda partem do mesmo x. Medido: agulha em x=80, onda em x=80.
- **Fim das cópias duplicadas (a dívida técnica nº 1).** O `vulcao-mobile.js` tinha 45 cópias mortas de
  construtoras e funções no topo da IIFE (montarMixer3 três vezes, mxEscala/mxPct/mxTicks/xpCss duas
  vezes, e assim por diante). Em JavaScript a última declaração vence, então as anteriores nunca eram
  chamadas. Foram removidas 1 219 linhas (5 037 → 3 818), sem sobrar nenhuma duplicata: 107 funções no
  topo, 0 repetidas. Prova de que nada mudou: os quatro prints (Editor, Efeitos, Mixer, Exportar), com
  e sem seleção, saíram **idênticos pixel a pixel** antes e depois (0 de 1 316 640 pixels diferentes em
  cada um), as medições de DOM (editor e mixer) saíram idênticas, e a bateria de ações (cortar,
  desfazer, medir, tocar, parar, zoom, recentes, MP3 na memória, ida e volta ao início) deu o mesmo
  resultado nos dois arquivos.

## 15. window.vulcaoHost.openFile(file): abrir arquivo pelo caminho do menu Abrir (telas30)

- **Para que serve.** Outro agente (ou o resto da casa) consegue abrir um áudio no editor sem clicar:
  `const r = await window.vulcaoHost.openFile(new File([bytes], 'musica.wav'))` → devolve
  `{ path: '/tmp/musica.wav', bytes, nome }`. Arquivo novo: `vulcao-host.js` (uma linha no
  `index.html`, nada de interface).
- **Como funciona.** É o mesmo caminho do botão "Abrir arquivo": dispara o Ctrl+O no canvas, o app
  chama `showFileDialog(multiple, dialog)` e entrega o handle do diálogo (que só ele tem). A ponte
  segura esse handle em vez de abrir o seletor de arquivo, grava os bytes em `/tmp/<nome>` com
  `FS.writeFile(path, bytes, {canOwn:true})` e a mesma regra de desempate do app (`/tmp/2-<nome>`
  quando o nome já existe), e responde com `ccall('OpenFileCallback', ...)` com o caminho e, em
  seguida, com `null` para fechar o diálogo — exatamente a sequência do `input.onchange` do app.
- **Testado com arquivo real** (editor de desktop, 1280x800): `fixture/1-vocal.wav` de 1 587 644
  bytes abriu como `musica.wav`; o painel Relatório do arquivo passou a mostrar 9,0 s, pico −2,5 dBFS,
  −12,0 LUFS, 1,3 LU, 0 clipes, e a onda apareceu na pista. Um segundo `openFile` com o mesmo nome
  também abriu (o app apaga o temporário depois de importar, então o caminho se repete).
- **Dois detalhes.** Em arquivo com pulso o app abre o próprio diálogo "Music Import" (bpm detectado,
  Yes/No); ele não bloqueia a importação nem um `openFile` seguinte. No celular (`?mobile=1`) o
  editor é o fluxo de app e não usa o wasm: lá a função recusa na hora e aponta para
  `VULCAO_MOBILE.carregarEm`.
