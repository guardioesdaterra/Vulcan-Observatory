-- 033: sistema de nos ECS-style (entidade = no com id estavel, componente = conjunto tipado
-- de atributos, sistema = renderer/validador). Pedido do editor 07/12/2026 00:40.
-- vulcan_nodes = publicado (o que o site mostra). vulcan_node_drafts = rascunho do autosave
-- (debounce 5s no cliente). vulcan_page_snapshots = versoes para rollback.
-- Publish/rollback sao transacionais via RPC (security definer; o Worker ja validou permissao).
-- Os blocos de 030 migram para ca SEM perda: ids preservados, tabela antiga renomeada
-- (vulcan_entity_blocks_030) e uma view de compatibilidade mantem o contrato antigo.

create table if not exists public.vulcan_nodes (
  id         uuid primary key,
  page       text not null,
  parent_id  uuid,
  position   integer not null default 0,
  type       text not null,
  attrs      jsonb not null default '{}'::jsonb,
  style      jsonb not null default '{}'::jsonb,
  visible    boolean not null default true,
  revision   integer not null default 1,
  created_by text,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.vulcan_nodes enable row level security;
revoke all on public.vulcan_nodes from anon, authenticated;
grant all on public.vulcan_nodes to service_role;
create index if not exists vulcan_nodes_page_idx on public.vulcan_nodes (page, position);

create table if not exists public.vulcan_node_drafts (
  node_id       uuid primary key,
  page          text not null,
  parent_id     uuid,
  position      integer not null default 0,
  type          text not null,
  attrs         jsonb not null default '{}'::jsonb,
  style         jsonb not null default '{}'::jsonb,
  visible       boolean not null default true,
  op            text not null default 'upsert' check (op in ('upsert','delete')),
  base_revision integer not null default 0,
  updated_by    text,
  updated_at    timestamptz not null default now()
);
alter table public.vulcan_node_drafts enable row level security;
revoke all on public.vulcan_node_drafts from anon, authenticated;
grant all on public.vulcan_node_drafts to service_role;
create index if not exists vulcan_node_drafts_page_idx on public.vulcan_node_drafts (page);

create table if not exists public.vulcan_page_snapshots (
  id         uuid primary key default gen_random_uuid(),
  page       text not null,
  revision   integer not null,
  payload    jsonb not null,
  reason     text not null default 'pre-publish',
  created_by text,
  created_at timestamptz not null default now()
);
alter table public.vulcan_page_snapshots enable row level security;
revoke all on public.vulcan_page_snapshots from anon, authenticated;
grant all on public.vulcan_page_snapshots to service_role;
create index if not exists vulcan_page_snapshots_page_idx on public.vulcan_page_snapshots (page, created_at desc);

-- Migracao dos blocos de 030 -> nos publicados (pagina entity:<tipo>:<id>, tema vira style.token).
insert into public.vulcan_nodes (id, page, position, type, attrs, style, visible, revision, created_at, updated_at)
select b.id, 'entity:' || b.owner_type || ':' || b.owner_id::text, b.position, b.type, b.config,
       jsonb_build_object('theme', b.theme), b.visible, 1, b.created_at, b.updated_at
from public.vulcan_entity_blocks b
on conflict (id) do nothing;

drop view if exists public.vulcan_entity_blocks_public;
alter table public.vulcan_entity_blocks rename to vulcan_entity_blocks_030;
-- A tabela legada fica so como arquivo historico: ninguem alem do service role le.
revoke all on public.vulcan_entity_blocks_030 from anon, authenticated;
grant all on public.vulcan_entity_blocks_030 to service_role;

-- Compatibilidade de leitura com o contrato de 030 (Worker usa service role; sem grant anon).
create view public.vulcan_entity_blocks as
  select n.id,
         split_part(n.page, ':', 2) as owner_type,
         split_part(n.page, ':', 3)::uuid as owner_id,
         n.position, n.type, n.attrs as config, n.visible,
         coalesce(n.style ->> 'theme', 'padrao') as theme,
         n.created_at, n.updated_at
  from public.vulcan_nodes n
  where n.page like 'entity:%';

create view public.vulcan_entity_blocks_public as
  select b.id, b.owner_type, b.owner_id, b.position, b.type, b.config, b.theme, b.updated_at
  from public.vulcan_entity_blocks b
  where b.visible
    and ((b.owner_type = 'person' and exists (select 1 from public.vulcan_people p where p.id = b.owner_id and p.status = 'approved'))
      or (b.owner_type = 'place' and exists (select 1 from public.vulcan_places pl where pl.id = b.owner_id and pl.status = 'approved')));
-- SEGURANCA: views rodam como o dono e FURAM RLS das tabelas base. Os grants default do
-- Supabase dariam ALL a anon/authenticated nas views novas (o deployer achou e corrigiu
-- isso ao vivo em 07/12). A view de compatibilidade NAO pode ser lida por anon: ela expoe
-- blocos invisiveis e de entidades nao aprovadas. So a _public e leitura publica.
revoke all on public.vulcan_entity_blocks from anon, authenticated;
grant select on public.vulcan_entity_blocks to service_role;
revoke all on public.vulcan_entity_blocks_public from anon, authenticated;
grant select on public.vulcan_entity_blocks_public to anon, authenticated, service_role;

-- Publish atomico de uma pagina: snapshot do estado atual, aplica rascunhos, sobe revisao.
create or replace function public.vulcan_publish_page(p_page text, p_actor text)
returns table(published integer, snapshot_id uuid, revision integer)
language plpgsql security definer set search_path = public as $$
declare
  v_rev integer;
  v_snap uuid;
  v_count integer;
begin
  select coalesce(max(n.revision), 0) into v_rev from public.vulcan_nodes n where n.page = p_page;

  insert into public.vulcan_page_snapshots (page, revision, payload, created_by, reason)
  select p_page, v_rev, coalesce(jsonb_agg(to_jsonb(n) order by n.position), '[]'::jsonb), p_actor, 'pre-publish'
  from public.vulcan_nodes n where n.page = p_page
  returning id into v_snap;

  delete from public.vulcan_nodes n
  using public.vulcan_node_drafts d
  where d.page = p_page and d.op = 'delete' and n.id = d.node_id;

  insert into public.vulcan_nodes (id, page, parent_id, position, type, attrs, style, visible, revision, created_by, updated_by, updated_at)
  select d.node_id, d.page, d.parent_id, d.position, d.type, d.attrs, d.style, d.visible,
         1, p_actor, p_actor, now()
  from public.vulcan_node_drafts d
  where d.page = p_page and d.op = 'upsert'
  on conflict (id) do update set
    parent_id = excluded.parent_id,
    position = excluded.position,
    type = excluded.type,
    attrs = excluded.attrs,
    style = excluded.style,
    visible = excluded.visible,
    revision = public.vulcan_nodes.revision + 1,
    updated_by = p_actor,
    updated_at = now();
  get diagnostics v_count = row_count;

  delete from public.vulcan_node_drafts where page = p_page;
  return query select v_count, v_snap, v_rev + 1;
end $$;

-- Rollback atomico: snapshot do estado atual (pre-rollback), restaura o payload do snapshot pedido.
create or replace function public.vulcan_rollback_page(p_page text, p_snapshot uuid, p_actor text)
returns integer
language plpgsql security definer set search_path = public as $$
declare
  v_rev integer;
  v_count integer;
begin
  if not exists (select 1 from public.vulcan_page_snapshots s where s.id = p_snapshot and s.page = p_page) then
    return -1;
  end if;

  select coalesce(max(n.revision), 0) into v_rev from public.vulcan_nodes n where n.page = p_page;
  insert into public.vulcan_page_snapshots (page, revision, payload, created_by, reason)
  select p_page, v_rev, coalesce(jsonb_agg(to_jsonb(n) order by n.position), '[]'::jsonb), p_actor, 'pre-rollback'
  from public.vulcan_nodes n where n.page = p_page;

  delete from public.vulcan_nodes where page = p_page;

  insert into public.vulcan_nodes (id, page, parent_id, position, type, attrs, style, visible, revision, created_by, updated_by, updated_at)
  select (el ->> 'id')::uuid, p_page,
         nullif(el ->> 'parent_id', '')::uuid,
         coalesce((el ->> 'position')::integer, 0),
         el ->> 'type',
         coalesce(el -> 'attrs', '{}'::jsonb),
         coalesce(el -> 'style', '{}'::jsonb),
         coalesce((el ->> 'visible')::boolean, true),
         coalesce((el ->> 'revision')::integer, 0) + 1,
         p_actor, p_actor, now()
  from public.vulcan_page_snapshots s,
       lateral jsonb_array_elements(s.payload) el
  where s.id = p_snapshot and s.page = p_page;
  get diagnostics v_count = row_count;

  return v_count;
end $$;

revoke all on function public.vulcan_publish_page(text, text) from public, anon, authenticated;
revoke all on function public.vulcan_rollback_page(text, uuid, text) from public, anon, authenticated;
grant execute on function public.vulcan_publish_page(text, text) to service_role;
grant execute on function public.vulcan_rollback_page(text, uuid, text) to service_role;
