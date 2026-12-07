-- 027: personalização do seletor de áreas por pessoa. Pedido do editor 06/12/2026 23:23.
-- Por pessoa e por área: tema/variante (enum fixo), projetos em destaque (uuids ordenados) e ordem.
-- default_area na pessoa: qual área/experiência abre em destaque.
-- Dono do perfil (claimed_by) ou admin editam via /api/my/area-settings e /api/my/default-area.

alter table public.vulcan_people add column if not exists default_area text;

create table if not exists public.vulcan_person_area_settings (
  person_id          uuid not null references public.vulcan_people(id) on delete cascade,
  area               text not null,
  theme              text not null default 'padrao' check (theme in ('padrao','neo-brutal','editorial','velvet','neon','terra')),
  showcase_projects  jsonb not null default '[]'::jsonb,  -- array ordenado de uuids de vulcan_projects
  ord                integer not null default 0,
  updated_at         timestamptz not null default now(),
  primary key (person_id, area)
);
alter table public.vulcan_person_area_settings enable row level security;

drop view if exists public.vulcan_person_area_settings_public;
create view public.vulcan_person_area_settings_public as
  select s.person_id, s.area, s.theme, s.showcase_projects, s.ord, s.updated_at
  from public.vulcan_person_area_settings s
  join public.vulcan_people p on p.id = s.person_id and p.status = 'approved';
grant select on public.vulcan_person_area_settings_public to anon, authenticated;

-- default_area entra na view pública de pessoas (recreate, não create-or-replace)
drop view if exists public.vulcan_people_public;
create view public.vulcan_people_public as
  select id, slug, display_name, bio_pt, bio_en, photo, roles, city, links, sources, projects, featured_rank, default_area, updated_at
  from public.vulcan_people
  where status = 'approved';
grant select on public.vulcan_people_public to anon, authenticated;
