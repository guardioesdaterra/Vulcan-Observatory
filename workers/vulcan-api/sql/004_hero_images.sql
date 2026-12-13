-- Hero highlight images uploaded by admins. Files live in the public Supabase Storage bucket "vulcan-hero" (read-only for everyone, writes only through the Worker with the service key).
-- A slide references an upload by its id ("up-xxxxxxxx") in vulcan_hero_slides.img. Built-in images stay in the site assets and cannot be removed.
create table if not exists public.vulcan_hero_images (
  id         text primary key check (id ~ '^up-[a-z0-9]{6,20}$'),
  path       text not null,
  url        text not null,
  mime       text not null,
  bytes      integer not null,
  width      integer,
  height     integer,
  credit     text,
  alt_pt     text,
  alt_en     text,
  created_by text,
  created_at timestamptz not null default now()
);
alter table public.vulcan_hero_images enable row level security;
revoke all on public.vulcan_hero_images from anon, authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vulcan-hero', 'vulcan-hero', true, 1572864, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true, file_size_limit = 1572864, allowed_mime_types = array['image/webp','image/jpeg','image/png'];
