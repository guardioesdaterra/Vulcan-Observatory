# Jornal do Vulcão

Sistema que fecha um retrato diário dos dados do site, compara com o dia anterior e monta um PDF semanal e um mensal em estilo colagem de rua (revista/jornal).

## Peças
- `scripts/jornal/snapshot.mjs`: retrato diário (`jornal/snapshots/AAAA-MM-DD.json`), diff (`jornal/diffs/`), estado item a item (`jornal/state*.json`), série (`jornal/series.json`) e registro legível (`jornal/CHANGELOG.md`).
- `scripts/jornal/backfill.mjs`: reconstrói dias antigos a partir do histórico do git de `public/data`.
- `scripts/jornal/issue.mjs`: monta a edição (HTML -> PDF A4 via Chrome headless). `--kind weekly|monthly --end AAAA-MM-DD --publish public/jornal`.
- `scripts/jornal/charts.mjs`, `collage.mjs`: gráficos SVG (séries, diffs entrada/saída, haltere antes/depois, mapa de pontos) e peças de colagem (papel rasgado, fita, meio-tom, grão).
- `jornal/annotations.json`: quebras de série e notas dos gráficos. Uma quebra (`discontinuity`) faz a comparação dos indicadores listados em `affects` recomeçar depois dela. Hoje: 2026-12-06, quando o registro completo da ANM passou a ser consumido (238 -> 2.047 não é variação real).
- Workflows: `jornal-snapshot.yml` (diário 08:47 UTC), `jornal-issue.yml` (domingo 11:30 UTC semanal, dia 1 12:00 UTC mensal, manual com `kind` e `end`).

## Armazenamento
- Repositório: `jornal/` (dados, pequenos) e `public/jornal/` (PDFs + `index.json`, que a página Jornal do site lê).
- R2 (`eg-backup`): `jornal/vulcan/data/` e `jornal/vulcan/issues/`. Usa os segredos `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`.

## Regras de conteúdo (verificadas no build)
Sem telefone e sem menção a IA (o build falha se aparecer). Notícias: só título, fonte e link. Imagens só com crédito vindo de `posts.json`. Titular de processo só quando é empresa. Rascunhos (PNAB etc.) não entram: só links públicos contados em `municipios/*.json`.

## Contrato para a página do site
`public/jornal/index.json`: `{ issues: [{ id, kind, number, label, start, end, complete, base, data_as_of, pages, file, bytes, headline_metrics, diff, generated_at }] }`, mais novo primeiro. PDF em `public/jornal/<file>`. Gráficos da página podem ler `jornal/series.json` e `jornal/diffs/*.json` (copiar para `public/` no build).
