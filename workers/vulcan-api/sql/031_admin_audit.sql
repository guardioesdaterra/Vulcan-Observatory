-- 031: trilha de auditoria de ações admin (claims, aprovações PNAB, upserts, moderação).
-- Pedido do editor 07/12/2026 00:17 (painel externo com segurança reforçada).
-- Sem view pública: leitura só admin via GET /api/admin/audit-log.

create table if not exists public.vulcan_admin_audit (
  id          uuid primary key default gen_random_uuid(),
  actor       text not null,                    -- e-mail admin
  action      text not null,                    -- ex.: claim.approve, claim.reject, opportunity.approve, project.upsert
  entity_type text,
  entity_id   text,
  detail      jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
alter table public.vulcan_admin_audit enable row level security;
create index if not exists vulcan_admin_audit_ts_idx on public.vulcan_admin_audit (created_at desc);
