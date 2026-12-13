-- Vulcan places: one audited dataset for cultural agents, spaces, tourist points and springs.
-- Project: EG-Maps Supabase (lfyvociptzyhjtrxwhhf). Additive only: nothing existing is altered or dropped.
-- Writes happen only through the vulcan-api Worker with the service key. Anonymous users can read only the public view.

create extension if not exists pgcrypto;

create table if not exists public.vulcan_places (
  id           uuid primary key default gen_random_uuid(),
  import_key   text unique,                       -- idempotent import key, e.g. mapa_cultura:2174 or osm:way/123
  kind         text not null check (kind in ('agente_cultural','espaco_cultural','ponto_turistico','nascente','outro')),
  name         text not null,
  city         text,
  scope        text not null default 'plateau' check (scope in ('plateau','outside')),
  lat          double precision,
  lon          double precision,
  url          text,
  description  text,
  tags         jsonb not null default '{}'::jsonb,
  sources      jsonb not null default '[]'::jsonb, -- [{system, external_id, url, license, collected_at}]
  status       text not null default 'pending' check (status in ('pending','approved','rejected','hidden')),
  audit        text not null default 'unreviewed' check (audit in ('unreviewed','reviewed')),
  origin       text not null default 'import' check (origin in ('import','public_form','member','admin')),
  verified     boolean not null default false,
  merged_from  uuid[] not null default '{}',
  contact      text,                               -- private (public form), never in the public view
  review_note  text,
  reviewed_by  text,
  reviewed_at  timestamptz,
  submitted_by text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists vulcan_places_status_idx on public.vulcan_places (status, kind);
create index if not exists vulcan_places_city_idx on public.vulcan_places (city);
create index if not exists vulcan_places_geo_idx on public.vulcan_places (lat, lon);

create table if not exists public.vulcan_place_candidates (
  id          uuid primary key default gen_random_uuid(),
  a           uuid not null references public.vulcan_places(id) on delete cascade,
  b           uuid not null references public.vulcan_places(id) on delete cascade,
  reason      text not null,
  distance_m  integer,
  state       text not null default 'open' check (state in ('open','merged','dismissed')),
  decided_by  text,
  decided_at  timestamptz,
  created_at  timestamptz not null default now(),
  unique (a, b)
);

create table if not exists public.vulcan_place_audit (
  id        bigserial primary key,
  place_id  uuid,
  actor     text not null,
  action    text not null,
  before    jsonb,
  after     jsonb,
  ts        timestamptz not null default now()
);
create index if not exists vulcan_place_audit_place_idx on public.vulcan_place_audit (place_id, ts desc);

create or replace function public.vulcan_places_touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists vulcan_places_touch on public.vulcan_places;
create trigger vulcan_places_touch before update on public.vulcan_places for each row execute function public.vulcan_places_touch();

alter table public.vulcan_places enable row level security;
alter table public.vulcan_place_candidates enable row level security;
alter table public.vulcan_place_audit enable row level security;
-- No policies on the base tables: only the service key (Worker) reads or writes them.

create or replace view public.vulcan_places_public as
  select id, kind, name, city, scope, lat, lon, url, description, tags, sources, verified, audit, updated_at
  from public.vulcan_places
  where status = 'approved';
grant select on public.vulcan_places_public to anon, authenticated;
