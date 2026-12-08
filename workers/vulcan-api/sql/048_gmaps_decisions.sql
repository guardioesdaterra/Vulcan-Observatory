-- 048: decisoes de revisao dos candidatos do Google Maps (aprovar vira lugar, descartar some da fila).
-- place_id = place_id do Maps. Acesso so pelo Worker (service_role).
create table if not exists public.vulcan_gmaps_decisions (
  place_id text primary key check (length(place_id) between 5 and 200),
  decision text not null check (decision in ('approved', 'discarded')),
  vulcan_place_id uuid,
  decided_by text not null,
  decided_at timestamptz not null default now()
);
alter table public.vulcan_gmaps_decisions enable row level security;
revoke all on public.vulcan_gmaps_decisions from anon, authenticated;
grant all on public.vulcan_gmaps_decisions to service_role;
