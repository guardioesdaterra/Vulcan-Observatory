-- 021: perfis multidisciplinares + eixos de entidades + oportunidades + mensagens privadas.
-- Pedido do editor via WhatsApp 06/12/2026 22:53. Tipos conferidos com 001/007/016-019.

-- 1. Currículo por área (pessoas físicas, profissionais multidisciplinares)
create table if not exists public.vulcan_person_cv (
  id          uuid primary key default gen_random_uuid(),
  person_id   uuid not null references public.vulcan_people(id) on delete cascade,
  area        text not null,                       -- área profissional (ex.: biologia, audiovisual, produção cultural)
  title       text not null,                       -- formação, experiência ou projeto
  org         text,                                -- organização/coletivo
  start_year  integer,
  end_year    integer,                             -- null = em curso
  description text,
  source      text,                                -- url pública ou 'informado pelo editor'/'informado pelo perfil'
  status      text not null default 'approved' check (status in ('pending','approved','hidden')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists vulcan_person_cv_person_idx on public.vulcan_person_cv (person_id, status, area);
alter table public.vulcan_person_cv enable row level security;

drop view if exists public.vulcan_person_cv_public;
create view public.vulcan_person_cv_public as
  select id, person_id, area, title, org, start_year, end_year, description, source, updated_at
  from public.vulcan_person_cv
  where status = 'approved';
grant select on public.vulcan_person_cv_public to anon, authenticated;

-- 2. Frentes / eixos / temáticas (coletivos, movimentos, espaços, pontos de cultura)
create table if not exists public.vulcan_entity_axes (
  id          uuid primary key default gen_random_uuid(),
  place_id    uuid not null references public.vulcan_places(id) on delete cascade,
  kind        text not null default 'frente' check (kind in ('frente','eixo','tematica')),
  label       text not null,
  description text,
  ord         integer not null default 0,
  status      text not null default 'approved' check (status in ('pending','approved','hidden')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists vulcan_entity_axes_place_idx on public.vulcan_entity_axes (place_id, status, ord);
alter table public.vulcan_entity_axes enable row level security;

drop view if exists public.vulcan_entity_axes_public;
create view public.vulcan_entity_axes_public as
  select id, place_id, kind, label, description, ord, updated_at
  from public.vulcan_entity_axes
  where status = 'approved';
grant select on public.vulcan_entity_axes_public to anon, authenticated;

-- 3. Oportunidades (editais, vagas, oficinas...) + histórico de fomento (ex.: resultados PNAB)
create table if not exists public.vulcan_opportunities (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  kind         text not null default 'edital' check (kind in ('edital','vaga','oficina','chamada','residencia','parceria','fomento_resultado')),
  areas        text[] not null default '{}',
  org          text,
  city         text,
  scope        text not null default 'plateau' check (scope in ('plateau','outside')),
  place_id     uuid references public.vulcan_places(id),
  person_id    uuid references public.vulcan_people(id),
  url          text,                               -- fonte oficial
  deadline     date,
  amount       text,                               -- valor livre, ex.: 'R$ 6.000'
  description  text,
  sources      jsonb not null default '[]'::jsonb,
  verified     boolean not null default false,
  status       text not null default 'draft' check (status in ('draft','pending','approved','rejected','hidden')),
  review_note  text,
  reviewed_by  text,
  reviewed_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists vulcan_opportunities_status_idx on public.vulcan_opportunities (status, kind, city);
create index if not exists vulcan_opportunities_deadline_idx on public.vulcan_opportunities (deadline) where deadline is not null;
alter table public.vulcan_opportunities enable row level security;

drop view if exists public.vulcan_opportunities_public;
create view public.vulcan_opportunities_public as
  select id, title, kind, areas, org, city, scope, place_id, person_id, url, deadline, amount, description, sources, verified, updated_at
  from public.vulcan_opportunities
  where status = 'approved';
grant select on public.vulcan_opportunities_public to anon, authenticated;

-- 4. Mensagens privadas para a entidade (comentário ancorado / proposta de parceria).
-- SEM VIEW PÚBLICA: só o dono do perfil (claimed_by) ou admin lê, via Worker com sessão.
create table if not exists public.vulcan_entity_messages (
  id            uuid primary key default gen_random_uuid(),
  target_type   text not null check (target_type in ('person','place')),
  target_id     uuid not null,
  author_email  text not null,
  author_name   text,
  anchor        text,                              -- seção/trecho do perfil onde a pessoa clicou
  kind          text not null default 'comment' check (kind in ('comment','partnership')),
  body          text not null,
  status        text not null default 'pending' check (status in ('pending','accepted','rejected','archived')),
  decided_by    text,
  decided_at    timestamptz,
  decision_note text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists vulcan_entity_messages_target_idx on public.vulcan_entity_messages (target_type, target_id, status);
alter table public.vulcan_entity_messages enable row level security;
