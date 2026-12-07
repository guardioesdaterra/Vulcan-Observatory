# Arquitetura do editor ECS-style (Vulcan Observatory)

Pedido do editor em 07/12/2026 00:40. Sistema de personalização tipo Squarespace:
usuários editam os próprios perfis, donos/editores editam suas entidades, e o admin
tem um "modo editor" que renderiza o site inteiro para editar, com autosave em
rascunho e publicação só pelo botão **Publish**.

## Modelo ECS

- **Entidades = nós** (`vulcan_nodes`): cada item de UI é um nó com `id` estável (uuid),
  `page`, `parent_id`, `position`, `type`, `attrs`, `style`, `visible`, `revision`.
- **Componentes = conjuntos tipados de atributos**: cada `type` tem um schema de
  atributos validado no servidor (`workers/vulcan-api/nodes.mjs`, `ATTR_SCHEMAS`).
- **Sistemas = renderers (UI) + validators (Worker)**: o renderer do front decide como
  desenhar cada `type`; o Worker valida tudo de novo no save — o cliente nunca é confiável.

## Páginas

`page` identifica o que está sendo editado:

- `entity:person:<uuid>` — perfil de pessoa
- `entity:place:<uuid>` — entidade (movimento, coletivo, ponto de cultura, espaço)
- `home`, `sobre`, ... — páginas do site (só admin, modo editor)

## Segurança (sem exceções)

- **Nada de HTML/CSS/JS cru** em nenhum nível, nem admin. `attrs` são valores planos
  sanitizados; `style` aceita só tokens allowlistados (`theme`, `align`, `variant`,
  `size`, `tone` — enums fixos). URLs só `https://` ou relativas ao site.
- Tipos de nó com schema estrito: `text`, `heading`, `image`, `video`, `quote`,
  `links`, `gallery`, `cta`, `map`, `divider`, `spacer`, `section`, `bio`.
  Tipos de config livre (herdados de 030) passam pelo deep-sanitizer: `cv`,
  `projects`, `axes`, `opportunities`, `ficha_tecnica`, `cronograma`,
  `contribuicao`, `custom`.
- Toda escrita exige sessão; o papel é checado no banco a cada chamada. Service-role
  key só existe no Worker. Toda mutação grava em `vulcan_admin_audit`.
- Rate limits: autosave 120/5 min por usuário; publish 30/h; claims 5/h; mensagens 10/h.

## Níveis de permissão e sandbox tiers

| Nível | Onde | Tipos de nó permitidos |
|---|---|---|
| anon | leitura pública (`GET /api/nodes`) | — |
| usuário (dono do próprio perfil) | `entity:person:<id>` do próprio perfil | `TIER_PROFILE`: bio, cv, gallery, links, text, image, quote, divider, spacer, heading |
| owner/editor da entidade | `entity:place:<id>` (e person) da entidade | `TIER_ENTITY`: profile + projects, axes, opportunities, ficha_tecnica, cronograma, contribuicao, video, map, cta, section |
| admin editor / admin | qualquer página, incl. site | `TIER_ADMIN`: entity + custom |

**`vulcan_entity_roles` (032)** guarda owner/editor por entidade — é SEPARADO do
sistema de participação ("fazer parte" de um coletivo não dá direito de edição).
`claimed_by` continua como fallback legado; aprovação de claim grava owner nas duas
vias. Admin concede/revoga papéis em `POST /api/admin/entity-roles`.

## Rascunho vs publicado

- **Autosave** (debounce de 5 s no cliente): `POST /api/editor/autosave` grava em
  `vulcan_node_drafts` e não muda o site. Cada op carrega `base_revision`; se a
  revisão publicada atual for diferente, o nó volta como `revision_conflict` (409/207
  com o estado atual) — nada de sobrescrita cega.
- **Publish**: `POST /api/editor/publish` chama a RPC `vulcan_publish_page`, que numa
  transação só: (1) snapshot do estado publicado em `vulcan_page_snapshots`,
  (2) aplica os rascunhos, (3) sobe as revisões, (4) limpa os rascunhos. Depois o
  Worker grava um snapshot JSON no R2 (`snapshots/<pagina>/<ts>-r<rev>.json`, best-effort).
- **Rollback**: `POST /api/editor/rollback` (admin) chama `vulcan_rollback_page`, que
  também snapshota o estado atual antes de restaurar.
- Perfis/entidades: owner/editor publica a própria página (o botão de salvar do perfil
  chama autosave+publish, mantendo o comportamento "ao vivo" de hoje). Páginas do site:
  rascunho fica preso até um admin publicar.

## Migração de 030

Os blocos de `vulcan_entity_blocks` migraram para `vulcan_nodes` com **ids preservados**
(página `entity:<tipo>:<id>`, `config`→`attrs`, `theme`→`style.theme`). A tabela antiga
ficou como `vulcan_entity_blocks_030` e uma view de compatibilidade mantém o contrato
de leitura (`vulcan_entity_blocks`, `vulcan_entity_blocks_public`). Os endpoints
`/api/my/entity-blocks*` continuam valendo e publicam na hora.

## Endpoints (Worker)

| Rota | Acesso | Função |
|---|---|---|
| `GET /api/nodes?page=` | público | nós publicados e visíveis da página |
| `GET /api/editor/nodes?page=` | editor da página | publicados + rascunhos + permissão/tipos |
| `POST /api/editor/autosave` | editor da página | grava rascunhos (ops upsert/delete), conflito por revisão |
| `POST /api/editor/publish` | admin, ou owner/editor na própria página | publica rascunhos (transacional) + snapshot R2 |
| `GET /api/editor/snapshots?page=` | editor da página | últimas 20 versões |
| `POST /api/editor/rollback` | admin | restaura um snapshot |
| `GET /api/my/entity-roles` | usuário | papéis do próprio usuário |
| `GET/POST /api/admin/entity-roles` | admin | listar, conceder (`role: owner\|editor`), revogar |

## O que falta (próximas fases)

- UI do modo editor no repo privado vulcan-admin (render do site + click/drag) — UI agent.
- Renderer de nós no front público (mapear `type` → componente Vue).
- MFA: a alavanca prática é exigir 2FA nas contas Google dos admins (auth é Google→Worker).
