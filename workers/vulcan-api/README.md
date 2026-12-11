# Vulcan API worker

Static file server for the preview bucket plus `/api/*`: Google sign-in session, admin allow-list, submissions.

Bindings: `BUCKET` (R2), `ALLOW` (KV), `GOOGLE_CLIENT_ID` (text), `SESSION_SECRET` (secret), `ADMIN_EMAILS` (secret, comma list), `ALLOWED_ORIGIN` (text).

Routes: `POST /api/auth/session`, `GET /api/auth/me`, `POST /api/auth/logout`, `GET|POST /api/admin/allowlist`, `DELETE /api/admin/allowlist/<email>`, `GET /api/admin/audit`, `POST /api/submissions`, `GET /api/admin/submissions`, `POST /api/admin/submissions/<id>/approve|reject`.

Roles are read from storage on every request. Run the tests with `node test.mjs` (Node 22).

## Projetos: revisão de envios

- `GET /api/projects/suggest/config` expõe apenas a chave pública do Turnstile e se o envio está habilitado. `POST /api/projects/suggest` aceita a proposta sem conta, com consentimento, fonte HTTPS e verificação anti-spam. A resposta contém protocolo e status `pending`.
- Reusa `vulcan_projects` e `vulcan_projects_public` (migração 023, já existente): nenhum SQL novo. Enquanto não houver vínculo a um perfil publicado, o envio fica com o UUID nulo de vínculo (`00000000-0000-0000-0000-000000000000`), nunca aceito para publicação. O nome informado pela comunidade fica em `review_note`, não na visão pública.
- A aba Projetos do painel privado carrega a fila `pending`. A aprovação exige vínculo a uma pessoa ou lugar publicado e fonte HTTPS. Recusar muda para `hidden`, sem excluir o registro. As rotas de revisão exigem sessão de administrador e a API guarda as ações no histórico existente.
- Testes: `node --test workers/vulcan-api/test-project-intake.mjs` e `node workers/vulcan-api/test-expansion.mjs` na raiz. O `dev-mock.mjs` roda somente em loopback; com `VO_MOCK_ADMIN_ONLY_HEADER=1`, apenas testes locais enviando `X-Dev-Admin: 1` recebem a sessão administrativa fictícia.
- Ordem de release após autorização: Worker com os bindings atuais e verificação de configuração; build do painel privado (`pnpm generate`, publicar `.output/public` nesse Pages); build público (`NUXT_APP_BASE_URL=/ pnpm generate` para preview Worker/R2). A configuração de produção deve usar sua base normal. Não rodar a migração 023 novamente nem gravar propostas fictícias no ambiente compartilhado; testar o fluxo completo em dados isolados.
