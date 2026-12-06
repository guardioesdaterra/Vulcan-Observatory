-- Hero "Destaques da Região": admin edits of the home slider. A row either overrides a built-in slide (id = agua, barragem, anm, bio, mapa, noticia, pessoas)
-- or adds a custom one. Empty text fields fall back to the built-in text. Zero rows = the site shows its defaults.
-- Additive. RLS on, no policies: public reads and admin writes go only through the Worker with the service key.
create table if not exists public.vulcan_hero_slides (
  id         text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  position   integer,
  hidden     boolean not null default false,
  img        text check (img is null or img ~ '^[a-z0-9-]{1,60}$'),
  kicker_pt  text, kicker_en text,
  title_pt   text, title_en  text,
  text_pt    text, text_en   text,
  cta_pt     text, cta_en    text,
  to_url     text,
  ext        boolean not null default false,
  updated_by text,
  updated_at timestamptz not null default now()
);
alter table public.vulcan_hero_slides enable row level security;
