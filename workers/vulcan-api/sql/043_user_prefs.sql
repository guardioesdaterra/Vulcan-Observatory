-- 043: preferencias do boletim por conta (cidade onde mora, cidades visitadas, semanal, mensal).
-- Chave = e-mail da sessao Google. Acesso so pelo Worker (service_role).
create table if not exists public.vulcan_user_prefs (
  email text primary key check (email = lower(email) and length(email) <= 200),
  home text not null default '' check (home ~ '^[a-z-]{0,60}$'),
  visits text[] not null default '{}' check (cardinality(visits) <= 7),
  weekly boolean not null default true,
  monthly boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.vulcan_user_prefs enable row level security;
revoke all on public.vulcan_user_prefs from anon, authenticated;
grant all on public.vulcan_user_prefs to service_role;
