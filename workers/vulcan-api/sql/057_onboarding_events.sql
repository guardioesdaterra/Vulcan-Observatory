-- 057: respostas anônimas do onboarding do site (interesses, dock/vulcão, cidade opcional). Uma linha por navegador (anon_id).
-- RLS ligado sem policy e sem grants para anon/authenticated: só o Worker (service_role) lê e escreve. Sem dados pessoais:
-- o Worker rejeita texto com telefone e a cidade é livre até 80 caracteres. Apply-once, só o deployer aplica.
create table if not exists public.onboarding_events (
  anon_id     uuid primary key,
  interests   text[] not null default '{}',
  dock_mode   text check (dock_mode in ('dock', 'vulcao')),
  city        text check (char_length(city) <= 80),
  locale      text check (locale in ('pt', 'en')),
  completed   boolean not null default false,
  steps_seen  integer not null default 0 check (steps_seen between 0 and 20),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.onboarding_events enable row level security;
revoke all on public.onboarding_events from anon, authenticated;
