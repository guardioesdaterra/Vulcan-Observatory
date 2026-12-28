# AGENTS.md — Observatório do Vulcão

Instruções para quem (pessoa ou agente) altera este repositório. Ele é público: tudo o que entra aqui fica visível para qualquer pessoa.

## O que é

Site aberto do Observatório do Vulcão (Planalto Alcalino): Nuxt 3 em SSG, publicado no GitHub Pages a partir de `master`. Conteúdo em português, com trechos em inglês. Dados em `public/data/*.json`, coletados por Actions diárias a partir de fontes públicas.

## Comandos

    pnpm install
    pnpm dev          # desenvolvimento local
    pnpm test         # testes (node --test) + testes do worker
    pnpm typecheck
    pnpm generate     # build estático em .output/public (também roda build-corta e discoverability)
    pnpm collect      # atualiza public/data a partir das fontes

Use `pnpm` (pnpm@10.9.0). Não comite `.output/`, `node_modules/` nem artefato de build.

## Antes de abrir um PR

- Rode `pnpm test`, `pnpm typecheck` e `pnpm generate`. O CI (`ci.yml`) roda os três em todo PR e em push para `master`; o deploy (`deploy.yml`) publica a partir de `master`.
- Um PR, um assunto. Descreva o que muda para quem visita o site.
- Mudança de conteúdo ou de dados vem com a fonte.

## Regras de dados

- Só fontes públicas e permitidas, listadas em `scripts/sources.json`. Cada item guarda fonte, licença e data de coleta.
- Sem texto integral de notícias: título, link e um resumo curto.
- Sem telefone, e-mail ou outro dado pessoal de terceiros.
- A falha de uma fonte não pode derrubar as outras.

## Higiene de repositório público

- Nunca comite segredo: token, chave de API, senha, credencial de serviço, cookie, arquivo `.env` com valor real. Se existir `.env.example`, só placeholders.
- Não coloque aqui detalhe de infraestrutura interna: contas, zonas, nomes de buckets, Workers privados, fluxos de deploy privados, mapa de credenciais. Essa documentação vive fora deste repositório.
- Não comite rascunho de trabalho de agente: prompt, transcrição, nota de sessão, arquivo temporário ou relatório interno. Se a decisão importa, ela entra como ADR em `docs/adr/` ou como comentário no código.
- Não comite dado pessoal de terceiros nem material de terceiros sem licença compatível.

## Código

- TypeScript, Vue 3 (Composition API), Nuxt 3. Componentes de `components/bits/` vêm do Vue Bits (MIT + Commons Clause): se um arquivo trouxer o aviso de licença, mantenha.
- Endereços públicos são contrato: páginas da Câmara (`/videos/...`), `/jornal`, `/focous`, `/legacy` não mudam de lugar sem redirecionamento e aviso.
- MapLibre e tiles do OpenStreetMap: atribuição visível (ODbL).
- Texto de interface em PT e EN quando a tela já é bilíngue.
- Acessibilidade: foco de teclado visível, contraste, rótulos em botões de ícone.
- Rotas pré-renderizadas continuam pré-renderizadas: nada que dependa de servidor em tempo de requisição.

## Dúvida

Abra uma issue no repositório. Não peça credencial em issue.
