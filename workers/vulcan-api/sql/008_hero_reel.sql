-- Hero "reel" style: a vertical 9:16 video shown inside the hero for a highlight. Additive. layout 'default' keeps the slide as it was.
-- reel_url is an https:// link or a /media/... path; the slide's image doubles as the poster.
alter table public.vulcan_hero_slides add column if not exists layout text not null default 'default' check (layout in ('default', 'reel'));
alter table public.vulcan_hero_slides add column if not exists reel_url text;
