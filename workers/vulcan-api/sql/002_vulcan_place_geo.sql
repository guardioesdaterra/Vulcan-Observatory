-- Address and municipality per place, kept apart from vulcan_places so "address from the source" and "address derived from
-- the map location" are never mixed with places that truly have no address (address_source = 'none').
-- Additive only. RLS on, no policies: read and written only through the Worker with the service key.
create table if not exists public.vulcan_place_geo (
  place_id       uuid primary key references public.vulcan_places(id) on delete cascade,
  address_source text not null check (address_source in ('mapa_cultura_address','osm_reverse','polygon','none')),
  endereco       text,
  logradouro     text,
  numero         text,
  bairro         text,
  municipio      text,
  uf             text,
  cep            text,
  lat            double precision,
  lon            double precision,
  note           text,
  raw            jsonb not null default '{}'::jsonb,
  collected_at   timestamptz not null default now()
);
create index if not exists vulcan_place_geo_src_idx on public.vulcan_place_geo (address_source);
create index if not exists vulcan_place_geo_mun_idx on public.vulcan_place_geo (municipio, uf);
alter table public.vulcan_place_geo enable row level security;
