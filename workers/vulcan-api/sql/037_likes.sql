-- 037: curtidas anonimas em historias (kind 'story') e perfis (kind 'profile').
-- Sem dado pessoal: guarda so sha256(salt + token do navegador). Uma curtida por (kind, ref, token).
-- Acesso so pelo Worker (service_role); anon/authenticated sem nenhum privilegio.
create table if not exists public.vulcan_likes (
  kind text not null check (kind in ('story', 'profile')),
  ref text not null check (ref ~ '^[A-Za-z0-9_.:-]{1,100}$'),
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  primary key (kind, ref, token_hash)
);
create index if not exists vulcan_likes_ref_idx on public.vulcan_likes (kind, ref);
alter table public.vulcan_likes enable row level security;
revoke all on public.vulcan_likes from anon, authenticated;
grant all on public.vulcan_likes to service_role;
