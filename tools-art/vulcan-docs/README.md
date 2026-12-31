# Vulcão Docs · Planilhas · Apresentações

Um app só, três ferramentas: documentos (TipTap, com o visual do Docmost), planilha
(fórmulas, formatação e .xlsx pelo ExcelJS) e apresentação (slides 1280x720, PDF e
.pptx pelo pptxgenjs). A ferramenta vem de `?tool=` e, sem ele, do caminho:

- `?tool=planilhas` (ou um caminho com "planilha") → planilha
- `?tool=apresentacoes` (ou "apresenta" no caminho) → apresentação
- qualquer outra coisa → documentos

`?embed=1` esconde a barra do próprio app (o site já desenha o cabeçalho) e leva as
funções dela para dentro do workspace. As três páginas do site abrem
`/ferramentas/vulcan-docs/app/?tool=<ferramenta>&embed=1`.

## Build

    npm ci
    npm run build

O `scripts/build-tools.mjs` do site roda isso no deploy e copia `dist/` para
`ferramentas/vulcan-docs/app`. O `base` do Vite é `./` em produção de propósito: os
assets resolvem de dentro da própria pasta, sem depender do caminho publicado. Não
volte para `/ferramentas/`.

## Onde ficam os dados

Tudo no aparelho: `vulcao.sheet.v1` (planilhas), `vulcao.slides.v1` (apresentações e a
lista delas). Só os documentos conversam com o Supabase Realtime, e apenas quando
`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estão definidos no build.

## Créditos

Editor e estilos derivados do Docmost (AGPL-3.0, © Docmost and contributors).
Planilha e apresentação: interface baseada no CryptPad (AGPL-3.0-or-later, © XWiki SAS),
sem vínculo com os projetos. Exportação .xlsx com ExcelJS (MIT), .pptx com pptxgenjs (MIT).
