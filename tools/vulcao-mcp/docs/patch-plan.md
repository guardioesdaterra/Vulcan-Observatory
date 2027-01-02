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

Servir os arquivos em `/agent/` (mesma origem). Exemplo:

```html
<script src="/agent/vulcao-agent.js"></script>
<script src="/agent/adapters/slides.js"></script>
<script src="/agent/adapters/sheets.js"></script>
```

Sem `defer` depois dos scripts do app, ou com `defer` se preferirem; o runtime
não depende da ordem porque só registra comandos e espera o clique de ativação.

## Sem publicar ainda

- `audio` (`/ferramentas/audio/app/`): precisa de um gancho no app para abrir
  arquivo sem diálogo nativo (`window.vulcaoHost.openFile(File)`).
- `dj` (`/dj/convidado/desktop`): roda em iframe `sandbox` sem
  `allow-same-origin`; precisa de superfície dentro do próprio frame e canal
  `postMessage` com origem conferida.
- `docs` (`/ferramentas/vulcan-docs/app/?tool=docs`): páginas em IndexedDB;
  hoje só digitação pela interface.

## Ordem sugerida

1. Publicar `vulcao-agent.js` + `slides.js` + `sheets.js` (já provados ao vivo).
2. `excalidraw.js`, `pdf.js`, `legendas.js`, `pintura.js`, `converter.js`, `reels.js`.
3. `llms.txt`: apontar para `docs/tools.md` e só descrever como no ar o que a
   tabela de estado disser.
