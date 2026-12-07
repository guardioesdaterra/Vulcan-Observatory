-- 023: espaço de Projetos (pessoas e entidades). Pedido do editor 06/12/2026 22:54.
-- Modelo: uma tabela, blocos tipados em jsonb (cada projeto mostra só o que couber).
-- Blocos (contract): [{type, title?, ...}] com type em
--   descricao {body}, texto {body}, ficha_tecnica {items:[{role,name}]},
--   cronograma {items:[{when,what,status}]}, contribuicao {items:[{kind,label,detail}]},
--   links {items:[{label,url}]}, galeria {items:[{url,alt,credit}]}.
-- Semente: os 3 projetos do perfil da Isadora (019) com suas fontes.

create table if not exists public.vulcan_projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null check (slug ~ '^[a-z0-9-]{1,80}$'),
  title       text not null,
  summary     text,
  owner_type  text not null check (owner_type in ('person','place')),
  owner_id    uuid not null,
  areas       text[] not null default '{}',
  city        text,
  blocks      jsonb not null default '[]'::jsonb,
  sources     jsonb not null default '[]'::jsonb,
  featured_rank integer,
  status      text not null default 'draft' check (status in ('draft','pending','approved','hidden')),
  origin      text not null default 'admin' check (origin in ('import','public_form','admin')),
  review_note text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists vulcan_projects_owner_idx on public.vulcan_projects (owner_type, owner_id, status);
create index if not exists vulcan_projects_status_idx on public.vulcan_projects (status, featured_rank);
alter table public.vulcan_projects enable row level security;

drop view if exists public.vulcan_projects_public;
create view public.vulcan_projects_public as
  select id, slug, title, summary, owner_type, owner_id, areas, city, blocks, sources, featured_rank, updated_at
  from public.vulcan_projects
  where status = 'approved';
grant select on public.vulcan_projects_public to anon, authenticated;

-- Semente: projetos da Isadora Alves (perfil publicado na 019).
insert into public.vulcan_projects (slug, title, summary, owner_type, owner_id, areas, city, blocks, sources, status, origin, review_note)
select 'prata-ativa',
  'PRATA ATIVA',
  'Documentário sobre água e meio ambiente em Águas da Prata (SP), com apoio da Prefeitura de Águas da Prata, Lei Paulo Gustavo, MinC e Guardiões da Terra.',
  'person', p.id,
  array['audiovisual','meio ambiente']::text[],
  'Águas da Prata',
  '[
    {"type":"descricao","body":"Documentário realizado em Águas da Prata (SP). Isadora Alves assina a direção de logística."},
    {"type":"ficha_tecnica","items":[{"role":"Direção","name":"Levi KarmaDrum"},{"role":"Direção de arte","name":"Nanci Ferreira"},{"role":"Assistente executivo","name":"Tupã Levi"},{"role":"Direção de logística","name":"Isadora Alves"}]},
    {"type":"links","items":[{"label":"Créditos completos (O Blog do Guardião)","url":"https://oblogdoguardiao.blogspot.com/2025/01/meio-ambiente-prata-ativa-agua-e.html"}]}
  ]'::jsonb,
  '[{"system":"web","url":"https://oblogdoguardiao.blogspot.com/2025/01/meio-ambiente-prata-ativa-agua-e.html","license":"créditos públicos (fonte: Bhumisparsha School)","collected_at":"2026-12-06"}]'::jsonb,
  'approved', 'admin', 'Seed da migração 019 → 023; créditos públicos do documentário.'
from public.vulcan_people p where p.slug = 'isadora-alves'
on conflict (slug) do nothing;

insert into public.vulcan_projects (slug, title, summary, owner_type, owner_id, areas, city, blocks, sources, status, origin, review_note)
select 'projeto-7k-reflorestamento',
  'Projeto 7K - reflorestamento de área degradada',
  'Reflorestamento de área degradada em Águas da Prata (SP); Isadora Alves atuou como bióloga do projeto.',
  'person', p.id,
  array['biologia','meio ambiente']::text[],
  'Águas da Prata',
  '[
    {"type":"descricao","body":"Projeto de reflorestamento de área degradada no município de Águas da Prata (SP). Isadora Alves participou como bióloga."}
  ]'::jsonb,
  '[{"system":"editor","license":"informado pelo editor","collected_at":"2026-12-06"}]'::jsonb,
  'approved', 'admin', 'Informado pelo editor (06/12); fonte pública pendente.'
from public.vulcan_people p where p.slug = 'isadora-alves'
on conflict (slug) do nothing;

insert into public.vulcan_projects (slug, title, summary, owner_type, owner_id, areas, city, blocks, sources, status, origin, review_note)
select 'residencia-sos-aguas-da-prata',
  'Residência artística SOS ÁGUAS DA PRATA',
  'Residência artística realizada por Isadora Alves em Águas da Prata (SP).',
  'person', p.id,
  array['arte','meio ambiente']::text[],
  'Águas da Prata',
  '[
    {"type":"descricao","body":"Residência artística SOS ÁGUAS DA PRATA, realizada por Isadora Alves."}
  ]'::jsonb,
  '[{"system":"editor","license":"informado pelo editor","collected_at":"2026-12-06"}]'::jsonb,
  'approved', 'admin', 'Informado pelo editor (06/12); fonte pública pendente.'
from public.vulcan_people p where p.slug = 'isadora-alves'
on conflict (slug) do nothing;
