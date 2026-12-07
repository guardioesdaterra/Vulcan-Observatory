-- 039: entidade Evento (perfil publico de um evento) + vinculos com pessoas, lugares/movimentos, posts e links.
-- A cobertura colaborativa (038, vulcan_coverage.event) aponta para vulcan_events.slug.
-- Sem telefone em nenhum campo (o Worker rejeita numeros de telefone no texto). Acesso so pelo Worker (service_role).
-- O evento de 12/12/2026 entra como RASCUNHO: nada vai ao ar ate o editor publicar no admin.
create table if not exists public.vulcan_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  status text not null default 'draft' check (status in ('draft', 'published', 'hidden')),
  kind text not null default 'evento',
  title_pt text not null, title_en text,
  summary_pt text, summary_en text,
  body_pt text, body_en text,
  event_date date not null,
  starts_time text check (starts_time is null or starts_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  ends_time text check (ends_time is null or ends_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  venue_name text, city text, uf text,
  lat double precision, lon double precision,
  meeting_point_pt text, route_pt text,
  cover text, cover_alt_pt text, cover_alt_en text, cover_credit text,
  tags text[] not null default '{}',
  links jsonb not null default '[]'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  coverage_open boolean not null default true,
  coverage_closes_at timestamptz,
  highlight boolean not null default false,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists vulcan_events_date_idx on public.vulcan_events (status, event_date);
alter table public.vulcan_events enable row level security;
revoke all on public.vulcan_events from anon, authenticated;
grant all on public.vulcan_events to service_role;

insert into public.vulcan_events (slug, status, kind, title_pt, event_date, venue_name, city, uf, tags, links)
values ('evento-12-dez', 'draft', 'passeata', 'Passeata em Poços de Caldas', '2026-12-12', null, 'Poços de Caldas', 'MG',
  array['poços de caldas', 'terras raras', 'planalto de poços de caldas'],
  '[{"role":"organizer","type":"external","label":"Rara é a Vida Zona Sul"},{"role":"organizer","type":"external","label":"Terra Viva Água Rara"},{"role":"partner","type":"external","label":"Minas Ninja"}]'::jsonb)
on conflict (slug) do nothing;
