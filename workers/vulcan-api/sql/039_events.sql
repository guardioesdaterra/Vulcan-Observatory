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

insert into public.vulcan_events (slug, status, kind, title_pt, title_en, summary_pt, summary_en, body_pt, body_en, event_date, starts_time, venue_name, meeting_point_pt, route_pt, city, uf, tags, links, sources)
values ('evento-12-dez', 'draft', 'passeata', 'Passeata em Poços de Caldas', 'March in Poços de Caldas',
  'Passeata em 12 de dezembro de 2026, com concentração na Alameda Poços e destino na Arena Cascatinha, em defesa do território contra a mineração de terras raras. Segundo os organizadores.',
  'March on 12 December 2026, gathering at Alameda Poços and ending at Arena Cascatinha, in defense of the territory against rare earth mining. According to the organizers.',
  E'Segundo os organizadores, a passeata acontece em 12 de dezembro de 2026, em Poços de Caldas (MG). A concentração é às 16h30 na Alameda Poços e o percurso vai da Alameda Poços até a Arena Cascatinha.\n\nSegundo os organizadores, o ato tem duas reivindicações: a anulação da Certidão nº 025/2024 e a suspensão do licenciamento de Colossus e Caldeira.\n\nOrganização: Rara é a Vida Zona Sul e Terra Viva Água Rara. Parceria: Minas Ninja.',
  E'According to the organizers, the march takes place on 12 December 2026 in Poços de Caldas (MG). It gathers at 4:30 pm at Alameda Poços and goes from Alameda Poços to Arena Cascatinha.\n\nAccording to the organizers, the march has two demands: the annulment of Certidão nº 025/2024 and the suspension of the licensing of Colossus and Caldeira.\n\nOrganized by Rara é a Vida Zona Sul and Terra Viva Água Rara. Partner: Minas Ninja.',
  '2026-12-12', '16:30', 'Alameda Poços', 'Alameda Poços', 'Alameda Poços > Arena Cascatinha', 'Poços de Caldas', 'MG',
  array['poços de caldas', 'terras raras', 'planalto de poços de caldas'],
  '[{"role":"organizer","type":"external","label":"Rara é a Vida Zona Sul","url":"https://www.instagram.com/rara_e_a_vida/"},{"role":"organizer","type":"external","label":"Terra Viva Água Rara","url":"https://www.instagram.com/terraviva_aguarara/"},{"role":"partner","type":"external","label":"Minas Ninja"}]'::jsonb,
  '[{"name":"Release dos organizadores (Rara é a Vida Zona Sul e Terra Viva Água Rara)","url":""}]'::jsonb)
on conflict (slug) do nothing;
