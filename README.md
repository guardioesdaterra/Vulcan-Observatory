# Observatório Vulcão (Vulcan Observatory)

Plataforma aberta do Planalto Alcalino: Caldas, Poços de Caldas, Águas da Prata, Andradas, Santa Rita de Caldas, São João da Boa Vista, Ibitiúra de Minas, Bandeira do Sul, Divinolândia, Santo Antônio do Jardim, Botelhos, São Sebastião da Grama e Vargem Grande do Sul.

- Nuxt 3 (SSG), VueUse, componentes do [Vue Bits](https://vue-bits.dev) (MIT + Commons Clause) em `components/bits/`, mapa MapLibre com tiles do OpenStreetMap.
- Dados: `public/data/*.json`, reescritos todo dia pela Action `collect-daily` (`scripts/collect.mjs`). Cada item guarda fonte, licença e data de coleta.
- Fontes de F1: OpenStreetMap (Overpass, ODbL) e RSS públicos listados em `scripts/sources.json` (só título e link).
- O site anterior continua em `/legacy/`.

## Regras de coleta
Só fontes públicas e permitidas. Sem texto integral de notícias. Sem telefone ou e-mail pessoal. Falha de uma fonte não derruba as outras.

## Desenvolvimento
    pnpm install
    pnpm dev          # http://localhost:3000/Vulcan-Observatory/
    pnpm test
    pnpm collect      # atualiza public/data
    pnpm generate     # build estático em .output/public

## FOCOUS FEDIVERSO

A camada social soberana do Observatório vive em `/focous`: identidade por
chaves do próprio usuário (Nostr), cofre local cifrado, perfil e posts
assinados publicados em relays abertos. Sem conta alugada e sem servidor
dono da identidade. Decisão e alternativas em `docs/adr/0001-focous-protocolo.md`;
ordem de construção em `ROADMAP.md`.

## Estado

Território, pessoas, projetos, posts/reels, jornal e coletas automatizadas
já rodam. PWA e espelho em R2 idem. O login Google serve boletim e
curadoria; a identidade social é a chave FOCOUS.
