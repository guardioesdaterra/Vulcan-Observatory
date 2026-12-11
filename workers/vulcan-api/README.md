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

## Fotos e vídeos de projetos

Uploads ficam desativados sem `PROJECT_MEDIA_ENABLED=true`, `PROJECT_MEDIA_DAILY_BYTES` (mínimo `500000000`), os dois bindings privados e a chave do processador. O formulário continua aceitando envios sem anexos. O limite por projeto é **500.000.000 bytes**, em até 20 arquivos, com partes de 8 MiB. Aceita JPEG, PNG e WebP e vídeos MP4/MOV e WebM/MKV de até três minutos. O processador reencoda para JPEG ou MP4 (H.264/AAC). Isso remove metadados e faixas extras, mas não anonimiza rostos, placas, fala ou outros dados presentes na própria mídia. A equipe revisa o conteúdo tratado antes de escolher o que publicar.

### Instalação, com upload ainda desativado

1. Aplique `sql/058_project_media.sql` no banco da API, primeiro em um ambiente isolado. Não reaplique a migração de projetos `023`. Confirme que apenas `service_role` tem acesso à tabela de jobs e às funções dessa migração.
2. Crie dois buckets R2 **dedicados e privados**. Não habilite `r2.dev`, domínios públicos, CORS direto ou o bucket estático `BUCKET` para nenhum deles. Adicione `PROJECT_ORIGINALS` e `PROJECT_DERIVATIVES` como bindings da API. Configure no primeiro uma regra para excluir `incoming/` após 2 dias e abortar multipart incompleto após 1 dia. Não configure expiração geral no bucket de derivados, pois ele também contém a mídia publicada.
3. Gere um segredo aleatório (pelo menos 32 caracteres imprimíveis) e configure `PROJECT_MEDIA_PROCESSOR_SECRET` na API e no serviço de processamento. Ele não pertence ao repositório nem ao front. Defina o orçamento autorizado `PROJECT_MEDIA_DAILY_BYTES` em bytes por janela móvel de 24 horas. Esse orçamento limita o volume recebido; não é um teto monetário nem de armazenamento total. Deixe `PROJECT_MEDIA_ENABLED=false`.
4. Publique a API a partir de `workers/vulcan-api/serve.mjs` com os bindings existentes e os novos. Em um host separado com Docker em modo rootless, disco temporário com quota e Node 22, construa `docker build -t vulcan-project-media:approved workers/project-media`. Verifique a versão de FFmpeg, fixe o digest aprovado e teste uma imagem e um vídeo nesse host. Use `PROJECT_MEDIA_API` com a URL HTTPS do Worker e `PROJECT_MEDIA_PROCESSOR_SECRET` vindos do gerenciador de segredos. Agende `node workers/project-media/runner.mjs --once` inicialmente uma vez por minuto e com concorrência um. O processo pai recebe o segredo; a imagem que decodifica cada arquivo não recebe rede, segredo, permissões adicionais nem acesso direto aos buckets.
5. Gere e publique `.output/public` do painel privado atualizado e do site, com a base adequada de cada destino. A origem do painel precisa constar em `ALLOWED_ORIGIN` e seu CSP deve aceitar `blob:` para imagens/vídeos. Somente após o teste interno e a aprovação de quota e retenção, habilite `PROJECT_MEDIA_ENABLED=true` no ambiente correspondente. Para pausar novas sessões, volte a `false`; mantenha bindings e chave para processar a fila existente e servir os derivados já publicados.

Os originais somem após o processamento ou pelo ciclo de vida do bucket. Derivados não selecionados, ocultos e de tentativas interrompidas não ficam acessíveis pela API pública; continuam armazenados até a rotina administrativa de retenção. Antes do lançamento, defina em separado o prazo de revisão, retenção de derivados não publicados e limpeza de jobs. A limpeza deve preservar os derivados ativos dos projetos publicados e não reutilizar chaves de upload; não aplique expiração ampla ao prefixo `ready/`. Monitore fila, falhas do processador, uso de armazenamento e custo. A revisão não tem presigned URLs nem entrega um original ao navegador.

Teste do re-encode com FFmpeg e FFprobe no `PATH`: `node --test workers/project-media/test-sanitize.mjs`. Testes do intake: `node --test workers/vulcan-api/test-project-intake.mjs`.
