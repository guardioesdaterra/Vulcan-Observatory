-- 019: Isadora Alves publicada + lista de projetos editável em vulcan_people.
-- Aprovação do editor via WhatsApp 06/12/2026 20:33: o crédito do documentário
-- basta para publicação; demais fatos atribuídos "informado pelo editor".
-- PNAB Águas da Prata (2º ciclo) NÃO publicado: resultado não localizado nos
-- arquivos coletados nem no site da prefeitura até 06/12 (ver review_note).

alter table public.vulcan_people add column if not exists projects jsonb not null default '[]'::jsonb;

drop view if exists public.vulcan_people_public;
create view public.vulcan_people_public as
  select id, slug, display_name, bio_pt, bio_en, photo, roles, city, links, sources, projects, featured_rank, updated_at
  from public.vulcan_people
  where status = 'approved';
grant select on public.vulcan_people_public to anon, authenticated;

insert into public.vulcan_people (slug, display_name, bio_pt, bio_en, photo, roles, city, links, sources, projects, status, origin, reviewed_by, reviewed_at, review_note, updated_at)
values (
  'isadora-alves',
  'Isadora Alves',
  'Bióloga e produtora cultural de Águas da Prata (SP). Integrante dos Guardiões da Terra, foi bióloga do projeto 7K de reflorestamento de área degradada no município e diretora de logística do documentário PRATA ATIVA. Realizou a residência artística SOS ÁGUAS DA PRATA.',
  null,
  null,
  array['bióloga','produtora cultural']::text[],
  'Águas da Prata',
  '[]'::jsonb,
  '[
    {"system":"web","url":"https://oblogdoguardiao.blogspot.com/2025/01/meio-ambiente-prata-ativa-agua-e.html","license":"créditos públicos do documentário PRATA ATIVA (fonte: Bhumisparsha School)","collected_at":"2026-12-06"},
    {"system":"editor","license":"informado pelo editor","collected_at":"2026-12-06"}
  ]'::jsonb,
  '[
    {"name":"Documentário PRATA ATIVA","role":"Direção de logística","source":"https://oblogdoguardiao.blogspot.com/2025/01/meio-ambiente-prata-ativa-agua-e.html"},
    {"name":"Projeto 7K - reflorestamento de área degradada em Águas da Prata","role":"bióloga","source":"informado pelo editor"},
    {"name":"Residência artística SOS ÁGUAS DA PRATA","role":"residente","source":"informado pelo editor"}
  ]'::jsonb,
  'approved',
  'admin',
  'editor',
  now(),
  'APROVADO 06/12 20:33: editor confirmou que o crédito do documentário basta para publicação. Fatos 7K / SOS ÁGUAS DA PRATA / integrante dos Guardiões: informado pelo editor. Direção de logística do PRATA ATIVA: crédito público. PNAB Águas da Prata (2º ciclo) NÃO publicado: nome não consta nas planilhas coletadas (SECULT-MG) nem em resultado público da prefeitura de Águas da Prata até 06/12; editor disse que o download do resultado está nos arquivos do site, mas o arquivo não foi localizado - pendente dele enviar. Sem handle de Instagram (a pedido).',
  now()
)
on conflict (slug) do update set
  bio_pt = excluded.bio_pt,
  roles = excluded.roles,
  city = excluded.city,
  sources = excluded.sources,
  projects = excluded.projects,
  status = excluded.status,
  reviewed_by = excluded.reviewed_by,
  reviewed_at = excluded.reviewed_at,
  review_note = excluded.review_note,
  updated_at = now();
