-- 030: vitrine personalizável por perfil/entidade - blocos ordenados (arrastar e soltar no UI),
-- com tipo, config, visibilidade e tema. Pedido do editor 07/12/2026 00:16 (Squarespace-like).
-- Edição: dono (claimed_by) ou admin, via /api/my/entity-blocks (+/reorder). Leitura pública
-- só de blocos visíveis de entidades aprovadas (view abaixo).

create table if not exists public.vulcan_entity_blocks (
  id         uuid primary key default gen_random_uuid(),
  owner_type text not null check (owner_type in ('person','place')),
  owner_id   uuid not null,
  position   integer not null default 0,
  type       text not null check (type in ('bio','cv','projects','gallery','links','axes','opportunities','ficha_tecnica','cronograma','contribuicao','text','custom')),
  config     jsonb not null default '{}'::jsonb,
  visible    boolean not null default true,
  theme      text not null default 'padrao' check (theme in ('padrao','neo-brutal','editorial','velvet','neon','terra')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.vulcan_entity_blocks enable row level security;
create index if not exists vulcan_entity_blocks_owner_idx on public.vulcan_entity_blocks (owner_type, owner_id, position);

drop view if exists public.vulcan_entity_blocks_public;
create view public.vulcan_entity_blocks_public as
  select b.id, b.owner_type, b.owner_id, b.position, b.type, b.config, b.theme, b.updated_at
  from public.vulcan_entity_blocks b
  where b.visible
    and ((b.owner_type = 'person' and exists (select 1 from public.vulcan_people p where p.id = b.owner_id and p.status = 'approved'))
      or (b.owner_type = 'place' and exists (select 1 from public.vulcan_places pl where pl.id = b.owner_id and pl.status = 'approved')));
grant select on public.vulcan_entity_blocks_public to anon, authenticated;
