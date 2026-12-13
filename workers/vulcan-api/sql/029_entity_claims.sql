-- 029: sistema de claims - um usuário logado reivindica uma pessoa ou entidade como
-- responsável; o admin aprova manualmente no painel. Pedido do editor 07/12/2026 00:16.
-- Aprovar define claimed_by (dono/responsável) na entidade; rejeitar só registra histórico.
-- Sem view pública: claims são privados (claimant vê os seus via sessão, admin vê todos).

alter table public.vulcan_places add column if not exists claimed_by text;

create table if not exists public.vulcan_entity_claims (
  id            uuid primary key default gen_random_uuid(),
  entity_type   text not null check (entity_type in ('person','place')),
  entity_id     uuid not null,
  claimant_email text not null,
  relationship  text not null,                 -- ex.: 'eu mesmo', 'gestor do espaço', 'produtor do coletivo'
  evidence_url  text,
  evidence_text text,
  message       text,
  status        text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note    text,
  decided_by    text,
  decided_at    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
alter table public.vulcan_entity_claims enable row level security;

-- um claim pendente por usuário+entidade
create unique index if not exists vulcan_entity_claims_pending_uidx
  on public.vulcan_entity_claims (entity_type, entity_id, lower(claimant_email)) where status = 'pending';
create index if not exists vulcan_entity_claims_status_idx on public.vulcan_entity_claims (status, created_at);
create index if not exists vulcan_entity_claims_claimant_idx on public.vulcan_entity_claims (lower(claimant_email), created_at);
