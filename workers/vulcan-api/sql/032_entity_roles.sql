-- 032: papeis de edicao por entidade (dono/editor), SEPARADOS do sistema de participacao
-- (ser membro de um coletivo NAO da direito de edicao). Pedido do editor 07/12/2026 00:40.
-- claimed_by (pessoas/lugares) continua valendo como fallback; o Worker resolve
-- entity_roles primeiro. Aprovacao de claim grava aqui tambem (ver expansion.mjs).
-- Sem view publica: so o Worker (service role) le.

create table if not exists public.vulcan_entity_roles (
  id          uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('person','place')),
  entity_id   uuid not null,
  email       text not null,
  role        text not null check (role in ('owner','editor')),
  granted_by  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (entity_type, entity_id, email)
);
alter table public.vulcan_entity_roles enable row level security;
-- Grants: Supabase default privileges dao ALL a anon/authenticated em tabelas novas.
-- RLS ja bloquearia, mas revogamos explicito: esta tabela e so do Worker (service_role).
revoke all on public.vulcan_entity_roles from anon, authenticated;
grant all on public.vulcan_entity_roles to service_role;
create index if not exists vulcan_entity_roles_email_idx on public.vulcan_entity_roles (email);
create index if not exists vulcan_entity_roles_entity_idx on public.vulcan_entity_roles (entity_type, entity_id);

-- Backfill: quem ja era claimed_by vira owner (nao perde direitos).
insert into public.vulcan_entity_roles (entity_type, entity_id, email, role, granted_by)
select 'person', p.id, lower(p.claimed_by), 'owner', 'migration-032'
from public.vulcan_people p
where p.claimed_by is not null and p.claimed_by <> ''
on conflict (entity_type, entity_id, email) do nothing;

insert into public.vulcan_entity_roles (entity_type, entity_id, email, role, granted_by)
select 'place', pl.id, lower(pl.claimed_by), 'owner', 'migration-032'
from public.vulcan_places pl
where pl.claimed_by is not null and pl.claimed_by <> ''
on conflict (entity_type, entity_id, email) do nothing;
