# Ferramentas do Vulcão — superfície para agentes

Cada ferramenta aceita comandos JSON na própria página: `vulcao.run("slides.deck.create", {...})`.
Um agente no PC do dono chega neles por MCP (`vulcao-mcp`) ou pela CLI (`vulcao <ferramenta>.<comando>`),
sem clicar na tela. Um comando só roda se o escopo dele estiver na autorização ativa, e a
autorização vem de um clique da pessoa ou do daemon local pareado.

Estado abaixo é o que foi **provado dirigindo a página real** em 02/01/2027, não o que o código promete.

## Slides — `/ferramentas/apresentacoes/`
Escopo `slides:deck:write` · comandos `slides.deck.*` · estado: **funcional**

- `deck.list`, `deck.get {id}`, `deck.create {title, slides?}`, `deck.add_slide {deckId, bg?}`,
  `deck.add_text {deckId, slideId?, text, x?, y?, size?, color?, bold?}`, `deck.set {deck}`,
  `deck.remove {id}` (apagar pede confirmação).
- O deck vive no modelo `{decks:[{id,title,slides:[{id,bg,els:[...]}],updated}],activeId}`.
- Prove: deck criado por comando apareceu com título, 2 slides e o texto "Feito por um agente".
- Cuidado: rode escritas numa aba neutra do vulcao.org, com o app do Slides **fechado** —
  o app regrava o próprio estado ao sair e sobrescreve o que o agente escreveu.

## Planilhas — `/ferramentas/planilhas/`
Escopo `sheets:write` · comandos `sheets.sheet.*` · estado: **funcional**

- `sheet.get {id?}`, `sheet.set_cells {sheetId?, cells:{"A1":"=1+2"}}`, `sheet.add {name?}`.
- Fórmulas funcionam: `=1+2` virou `3` na tela. Mesma regra da aba neutra.

## Excalidraw — `/ferramentas/excalidraw/`
Escopo `excalidraw:write` · comandos `excalidraw.*` · estado: **funcional**

- `scene.get`, `scene.add {elements}`, `scene.set {elements}`, `scene.clear` (destrutivos pedem confirmação),
  e os construtores `el.rect`, `el.text`, `el.arrow`.
- Prove: retângulo e texto escritos por comando apareceram no quadro. Mesma regra da aba neutra.

## PDF — juntar e dividir — `/ferramentas/pdf-juntar/`
Escopo `pdf:edit` · comando `pdf.pdf.merge` · estado: **funcional para juntar**

- `pdf.merge {urls:["/a.pdf"]}` ou `{files:[{base64, name}]}` devolve `{bytes, type, base64}`.
- Prove: dois PDFs de teste viraram um de 834 bytes com as duas páginas.
- Dividir ainda não tem comando.

## Ler PDF — `/ferramentas/pdf/`
Escopo `pdf:edit` · comando `pdf-read.pdf.open` · estado: **funcional**

- `pdf.open {url|base64, name?}` abre e devolve `{page, pages}`.

## Converter e cortar — `/ferramentas/converter/`
Escopo `converter:run` · comandos `converter.*` · estado: **funcional**

- `convert {url|base64, name, format}` com `MP3 MP4 WAV OGG M4A WebM GIF`; `status`.
- Prove: WAV de 1 s virou MP3 de 2.853 bytes em 1,4 s. A primeira chamada baixa o motor (~32 MB).

## Legendas — `/ferramentas/legendas/`
Escopo `legendas:edit` · comandos `subs.*` · estado: **funcional para abrir e ler**

- `subs.open {url|text, name}` (SRT, VTT, ASS, SSA, SBV, SUB, TTML), `subs.get`.
- Prove: SRT de 2 linhas virou 2 cues com tempo correto.
- Salvar/exportar ainda não tem comando.

## Vulcão Edits (reels) — `/ferramentas/editor/video/`
Escopo `corta:edit` · comandos `reels.*` · estado: **parcial**

- `video.open {url|base64, name}` (provado: o app leu o vídeo e liberou os botões),
  `cuts.detect_silence`, `subs.detect` (iniciam o processamento; a transcrição não foi provada).

## Editor de imagem — `/ferramentas/editor/imagem/`
Escopo `pintura:edit` · comandos `pintura.*` · estado: **parcial**

- `image.size`, `image.open {url|base64}` (provado: 640×480 → 964×588), `image.export_png {maxWidth?}`
  (provado: PNG de 63 KB).
- Filtros e camadas ainda não têm comando; os menus abrem por clique real, não por evento sintético.

## Docs (textos) — `/ferramentas/docs/`
Escopo `docs:write` · comandos `docs.*` · estado: **funcional para ler e digitar**

- `doc.read` (título e texto), `doc.append {text, newParagraph?}` (digita pelo editor TipTap),
  `doc.replace {text}` (substitui a página inteira; pede confirmação).
- Prove: `doc.read` devolveu "Página inicial" e `doc.append` escreveu "Escrito por um agente." na página.
- Criar página nova e exportar ainda não têm comando.

## Áudio — `/ferramentas/audio/app/`
Escopo `estudio:edit` · comandos `audio.*` · estado: **bloqueado por um gancho no app**

- `status` funciona e diz se o gancho existe; `open {url|base64}` responde `needs_host_hook`.
- O motor importa arquivo escrevendo no FS do Emscripten e chamando `OpenFileCallback` com um
  handle de diálogo que só o app tem (`window.showFileDialog` faz exatamente isso). Não há entrada
  pública, e clique sintético/drop sintético não abre nada.
- Gancho necessário: `window.vulcaoHost = { openFile: async (file) => {...} }`, usando o mesmo
  caminho do menu Abrir.

## DJ — `/dj/convidado/`
Escopo `dj:control` · comandos `dj.load`, `dj.status` (shell) e `dj-frame.*` (mesa) · estado: **carga funcional**

- `dj.load {deck, url|base64, name}` chama `window.vulcaoHost.load(deck, File)` do shell e devolve
  `{deck, queued:true}` na hora — a mesa decodifica na main thread e pode segurar a thread por
  segundos, então o comando não espera a promessa (uma chamada que esperava estourou 30 s).
- Prove: `vulcao.run("dj.load", {deck:"B", base64: wav})` pôs a faixa "tom-agente-b" na biblioteca
  da mesa (print). O `dj.load` direto no hook, com deck A, também apareceu como "tom-agente".
- `dj-frame.js` (carregado dentro do frame `/dj/convidado/desktop`) dá `status`, `play`, `cue`,
  `record`. Não é possível ler o DOM da mesa pelo shell: o frame é sandbox sem allow-same-origin.

## Sem superfície

- **Rádio**: índice de leitura, sem ações.

## Escopos

Do catálogo do token: `slides:deck:write`, `slides:asset:read`, `slides:share`, `slides:export`,
`pintura:edit`, `estudio:edit`, `legendas:edit`, `corta:edit`, `dj:control`, `rede:post`,
`rede:comment`, `rede:read`.

Fora do catálogo hoje (pedidos à infra em 02/01):
`sheets:write`, `excalidraw:write`, `pdf:edit`, `converter:run`, `docs:write`.
