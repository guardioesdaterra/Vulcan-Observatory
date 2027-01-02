# O que publicar no site (patch mínimo)

Cada ferramenta é uma página estática separada, então a superfície entra como
duas linhas por página: o runtime e o adaptador da ferramenta. Nada muda no
código dos editores.

| Página (arquivo do site) | Scripts a acrescentar antes de `</body>` |
| --- | --- |
| `/ferramentas/vulcan-docs/app/index.html` | `vulcao-agent.js` + `adapters/slides.js` + `adapters/sheets.js` |
| `/ferramentas/excalidraw/app/index.html` | `vulcao-agent.js` + `adapters/excalidraw.js` |
| `/ferramentas/minipaint/app/index.html` | `vulcao-agent.js` + `adapters/pintura.js` |
| `/ferramentas/pdf-juntar/index.html` | `vulcao-agent.js` + `adapters/pdf.js` |
| `/ferramentas/pdf/index.html` | `vulcao-agent.js` + `adapters/pdf.js` |
| `/ferramentas/converter/app/index.html` | `vulcao-agent.js` + `adapters/converter.js` |
| `/ferramentas/legendas/index.html` | `vulcao-agent.js` + `adapters/legendas.js` |
| `/ferramentas/reels/app/index.html` | `vulcao-agent.js` + `adapters/reels.js` |
| `/ferramentas/vulcan-docs/app/index.html` (tool=docs) | `vulcao-agent.js` + `adapters/docs.js` |
| `/ferramentas/audio/app/index.html` | `vulcao-agent.js` + `adapters/audio.js` |
| `/dj/convidado/desktop` | `vulcao-agent.js` + `adapters/dj.js` (dentro do frame) |

Servir os arquivos em `/agent/` (mesma origem). Exemplo:

```html
<script src="/agent/vulcao-agent.js"></script>
<script src="/agent/adapters/slides.js"></script>
<script src="/agent/adapters/sheets.js"></script>
```

Sem `defer` depois dos scripts do app, ou com `defer` se preferirem; o runtime
não depende da ordem porque só registra comandos e espera o clique de ativação.

## Ganchos que faltam no app (2 arquivos, poucas linhas)

- **áudio**: `window.vulcaoHost = { openFile: async (file) => {…} }` usando o
  mesmo caminho do menu Abrir (`FS.writeFile` + `ccall("OpenFileCallback", …)`
  com o handle do diálogo). Sem isso `audio.open` responde `needs_host_hook`.
- **DJ**: `window.vulcaoHost = { load: async (deck, file) => {…} }` dentro do
  frame sandbox. Sem isso `dj.load` responde `needs_host_hook`.

## Ordem sugerida

1. Publicar `vulcao-agent.js` + `slides.js` + `sheets.js` (já provados ao vivo).
2. `excalidraw.js`, `pdf.js`, `legendas.js`, `pintura.js`, `converter.js`, `reels.js`.
3. `llms.txt`: apontar para `docs/tools.md` e só descrever como no ar o que a
   tabela de estado disser.
