-- Per-municipality items collected by the daily Action (news, council, photos, species, PNAB links, protected areas, summaries).
-- Additive and idempotent. RLS on, no policies: written and read only through the Worker with the service key.
-- Every item keeps its source and a date. Status and audit follow vulcan_places so the admin can hide an item without deleting it.
create table if not exists public.vulcan_city_items (
  id           uuid primary key default gen_random_uuid(),
  import_key   text not null unique,              -- city:<slug>:<block>:<external id>
  city_slug    text not null,
  city         text not null,
  block        text not null check (block in ('summary','news','camara','photo','species','pnab','munic','protected','osm','culture_ref')),
  title        text,
  url          text,
  item_date    date,
  data         jsonb not null default '{}'::jsonb,
  sources      jsonb not null default '[]'::jsonb, -- [{system, external_id, url, license, collected_at}]
  status       text not null default 'approved' check (status in ('pending','approved','rejected','hidden')),
  audit        text not null default 'unreviewed' check (audit in ('unreviewed','reviewed')),
  review_note  text,
  first_seen   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists vulcan_city_items_city_idx on public.vulcan_city_items (city_slug, block, item_date desc);
alter table public.vulcan_city_items enable row level security;
create or replace view public.vulcan_city_items_public as
  select id, city_slug, city, block, title, url, item_date, data, sources, audit, updated_at
  from public.vulcan_city_items where status = 'approved';
-- Supabase grants everything to anon/authenticated by default; a simple view bypasses RLS, so close it: anon reads the public view only.
revoke all on public.vulcan_city_items from anon, authenticated;
revoke all on public.vulcan_city_items_public from anon, authenticated;
grant select on public.vulcan_city_items_public to anon, authenticated;
