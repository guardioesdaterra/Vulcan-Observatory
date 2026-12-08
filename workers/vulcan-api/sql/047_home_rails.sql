-- Home "Acervo" bento: admin-set order and width for the three home rails (espacos, pontos, agentes).
-- A row overrides the built-in default for that rail: position sets the reading order, span sets the width
-- in the 6-column bento grid (1-6). Zero rows = the site shows its defaults.
-- Additive. RLS on, no policies: public reads and admin writes go only through the Worker with the service key.
create table if not exists public.vulcan_home_rails (
  id         text primary key check (id in ('espacos', 'pontos', 'agentes')),
  position   integer,
  span       integer not null default 6 check (span between 1 and 6),
  updated_by text,
  updated_at timestamptz not null default now()
);
alter table public.vulcan_home_rails enable row level security;
