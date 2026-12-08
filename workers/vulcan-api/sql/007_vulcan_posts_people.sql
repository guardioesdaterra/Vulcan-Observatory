-- Migration 007: blog posts (vulcan_posts), people profiles (vulcan_people + merge candidates),
-- and the Casa Ninja Poços de Caldas cultural space. Additive only: nothing existing is altered or dropped.
-- RLS on, no policies on the base tables: public reads go through public views, writes only through
-- the vulcan-api Worker with the service key. Same trust model as 001-006.

-- =====================================================================================
-- Posts (blog-style articles that can be picked as hero highlights)
-- =====================================================================================
create table if not exists public.vulcan_posts (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null check (slug ~ '^[a-z0-9-]{1,80}$'),
  status        text not null default 'draft' check (status in ('draft','published','hidden')),
  title_pt      text not null,
  title_en      text,
  excerpt_pt    text,
  excerpt_en    text,
  body_pt       text not null,
  body_en       text,
  cover         text,                              -- site path (/img/...), up-id or https URL
  video         text,                              -- optional reel/clip: site path (/videos/...), up-id or https URL
  poster        text,                              -- video poster frame (site path, up-id or https URL)
  cover_alt_pt  text,
  cover_alt_en  text,
  credit        text,                              -- photo / author credit line
  tags          text[] not null default '{}',
  sources       jsonb not null default '[]'::jsonb, -- [{name, url, license, collected_at}]
  highlight     boolean not null default false,     -- eligible for the hero dynamic selection
  published_at  timestamptz,
  updated_by    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists vulcan_posts_status_idx on public.vulcan_posts (status, published_at desc);
alter table public.vulcan_posts enable row level security;
revoke all on public.vulcan_posts from anon, authenticated;

create or replace view public.vulcan_posts_public as
  select slug, title_pt, title_en, excerpt_pt, excerpt_en, body_pt, body_en,
         cover, video, poster, cover_alt_pt, cover_alt_en, credit, tags, sources, highlight, published_at
  from public.vulcan_posts
  where status = 'published';
grant select on public.vulcan_posts_public to anon, authenticated;

-- =====================================================================================
-- People (perfis do Observatório): one row per real person, merged across datasets.
-- A profile only goes public after an admin approves it (status = approved).
-- The page layout lives in vulcan_layouts under scope page:pessoa:<id> (same versioning,
-- same cleanDoc validation; custom HTML/JS stays inside the sandboxed iframe).
-- =====================================================================================
create table if not exists public.vulcan_people (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null check (slug ~ '^[a-z0-9-]{1,80}$'),
  display_name  text not null,
  bio_pt        text,
  bio_en        text,
  photo         text,                              -- site path, up-id or https URL
  roles         text[] not null default '{}',      -- artista, ativista, produtora...
  city          text,
  links         jsonb not null default '[]'::jsonb,   -- [{label, url}] https only
  sources       jsonb not null default '[]'::jsonb,   -- cited public sources [{system, external_id, url, license, collected_at}]
  status        text not null default 'pending' check (status in ('pending','approved','rejected','hidden')),
  origin        text not null default 'public_form' check (origin in ('import','public_form','admin')),
  claimed_by    text,                              -- e-mail of the Google login that owns this profile
  merged_from   uuid[] not null default '{}',      -- rows merged into this one
  contact       text,                              -- private, never in the public view
  submitted_by  text,
  review_note   text,
  reviewed_by   text,
  reviewed_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists vulcan_people_status_idx on public.vulcan_people (status);
create index if not exists vulcan_people_name_idx on public.vulcan_people (display_name);
alter table public.vulcan_people enable row level security;
revoke all on public.vulcan_people from anon, authenticated;

create or replace view public.vulcan_people_public as
  select id, slug, display_name, bio_pt, bio_en, photo, roles, city, links, sources, updated_at
  from public.vulcan_people
  where status = 'approved';
grant select on public.vulcan_people_public to anon, authenticated;

-- Same person showing up in different datasets: merge candidates for an admin to decide.
create table if not exists public.vulcan_people_candidates (
  id          uuid primary key default gen_random_uuid(),
  a           uuid not null references public.vulcan_people(id) on delete cascade,
  b           uuid not null references public.vulcan_people(id) on delete cascade,
  reason      text not null,
  state       text not null default 'open' check (state in ('open','merged','dismissed')),
  decided_by  text,
  decided_at  timestamptz,
  created_at  timestamptz not null default now(),
  unique (a, b)
);
alter table public.vulcan_people_candidates enable row level security;
revoke all on public.vulcan_people_candidates from anon, authenticated;

create table if not exists public.vulcan_people_audit (
  id        bigserial primary key,
  person_id uuid,
  actor     text not null,
  action    text not null,
  before    jsonb,
  after     jsonb,
  ts        timestamptz not null default now()
);
create index if not exists vulcan_people_audit_idx on public.vulcan_people_audit (person_id, ts desc);
alter table public.vulcan_people_audit enable row level security;
revoke all on public.vulcan_people_audit from anon, authenticated;

-- =====================================================================================
-- Casa Ninja Poços de Caldas (Minas NINJA) as an approved cultural space, sources cited.
-- =====================================================================================
insert into public.vulcan_places
  (import_key, kind, name, city, scope, url, description, tags, sources, status, audit, origin, verified)
values
  ('manual:casa-ninja-pocos', 'espaco_cultural', 'Casa Ninja Poços de Caldas (Minas NINJA)', 'Poços de Caldas', 'plateau',
   'https://www.instagram.com/minasninja/',
   'Casa-sede da Minas NINJA em Poços de Caldas: espaço cultural da rede Fora do Eixo / Mídia NINJA, com oficinas, encontros e produção audiovisual. Endereço divulgado: Rua José de Carvalho, 227, Jardim Planalto.',
   '{"subtype":"cultural_center","address":"Rua José de Carvalho, 227 - Jardim Planalto, Poços de Caldas"}'::jsonb,
   '[{"system":"pocoscom","url":"https://pocoscom.com/casa-ninja-recebe-oficina-de-producao-musical-neste-sabado/","license":"referência jornalística","collected_at":"2026-12-06"},
     {"system":"floresta_ativista","url":"https://florestaativista.org/minas-ninja-promove-encontros-culturais-no-sul-de-minas/","license":"referência jornalística","collected_at":"2026-12-06"},
     {"system":"owner_submission","url":"","license":"envio do editor","collected_at":"2026-12-06"}]'::jsonb,
   'approved', 'reviewed', 'admin', false)
on conflict (import_key) do nothing;



-- =====================================================================================
-- Seed posts: Rara é a Vida reel (manifesto), Ato Regional (12.12.2026),
-- Comitiva do Vulcão / Clímax, Casa Ninja first anniversary.
-- =====================================================================================
insert into public.vulcan_posts
  (slug, status, title_pt, title_en, excerpt_pt, excerpt_en, body_pt, body_en,
   cover, video, poster, cover_alt_pt, cover_alt_en, credit, tags, sources, highlight, published_at, updated_by)
values
  ('rara-e-a-vida-manifesto', 'published',
   'Rara é a Vida: manifesto do coração vulcânico',
   'Rara é a Vida: a manifesto from the volcanic heartland',
   'Reel da Minas NINJA: do coração vulcânico do Sul de Minas nasce uma luta sobre território, soberania e justiça climática contra a mineração de terras raras.',
   'Minas NINJA reel: from the volcanic heart of the south of Minas Gerais, a struggle over territory, sovereignty and climate justice against rare earth mining.',
   '"Do coração vulcânico do Sul de Minas nasce uma luta sobre território, soberania e justiça climática. Um chamado contra a destruição mascarada de progresso." É assim que a Minas NINJA apresenta este reel, em parceria com o Clímax (@climax.now), Terra Viva Água Rara (@terraviva_aguarara) e Rara é a Vida (@rara_e_a_vida).

A legenda do post lembra o Vale do Jequitinhonha, onde a mineração deixou marcas profundas: problemas respiratórios, distúrbios do sono, casas rachadas e famílias cercadas pela poeira. Em maio de 2026, a Justiça de Minas Gerais reconheceu, em ação civil pública do MPMG contra a Sigma Mineração (empreendimento Grota do Cirilo, em Araçuaí e Itinga), um "quadro de violação massiva da dignidade humana" nas comunidades atingidas, determinando medidas como a suspensão das operações noturnas e um depósito judicial de R$ 50 milhões.

"Minas Gerais não suporta mais o barulho, o pó, a lama e a violência da mineração. A verdadeira riqueza está na água, na vida, na cultura e nos povos que protegem os territórios. Rara é a vida."

O reel convoca para o Ato Regional contra a Exploração de Terras Raras, neste sábado, 12 de dezembro de 2026, às 16h30, com saída da Alameda Poços e chegada na Cascatinha, em Poços de Caldas.',
   '"From the volcanic heart of the south of Minas Gerais rises a struggle over territory, sovereignty and climate justice. A call against destruction disguised as progress." That is how Minas NINJA presents this reel, in partnership with Clímax (@climax.now), Terra Viva Água Rara (@terraviva_aguarara) and Rara é a Vida (@rara_e_a_vida).

The post''s caption recalls the Jequitinhonha Valley, where mining left deep scars: respiratory problems, sleep disorders, cracked houses and families surrounded by dust. In May 2026, the Minas Gerais state court recognized, in a public civil action by the state prosecutor''s office (MPMG) against Sigma Mineração (Grota do Cirilo project, in Araçuaí and Itinga), a "scenario of massive violation of human dignity" in the affected communities, ordering measures such as the suspension of nighttime operations and a R$ 50 million court deposit.

"Minas Gerais can no longer take the noise, the dust, the mud and the violence of mining. True wealth lies in water, in life, in culture and in the peoples who protect the territories. Life is rare."

The reel calls for the Regional Demonstration against Rare Earth Mining, this Saturday, December 12, 2026, at 4:30 PM, from Alameda Poços to Cascatinha, in Poços de Caldas.',
   '',
   '/videos/rara-e-a-vida-reel.mp4',
   '/videos/rara-e-a-vida-reel.jpg',
   'Reel da Minas NINJA sobre a luta contra a mineração de terras raras no Sul de Minas',
   'Minas NINJA reel about the struggle against rare earth mining in the south of Minas Gerais',
   'Vídeo e legenda: Minas NINJA (@minasninja), com @climax.now, @terraviva_aguarara e @rara_e_a_vida',
   '{terras-raras,rara-e-a-vida,reel,jequitinhonha,poços-de-caldas}',
   '[{"name":"Minas NINJA - reel e legenda (Instagram @minasninja)","url":"https://www.instagram.com/minasninja/","license":"post original, enviado pelo editor","collected_at":"2026-12-06"},{"name":"MPMG - Justiça determina medidas urgentes contra a Sigma Mineração","url":"https://www.mpmg.mp.br/portal/menu/comunicacao/noticias/justica-atende-pedido-do-mpmg-e-determina-medidas-urgentes-contra-a-sigma-mineracao-s-a-no-vale-do-jequitinhonha-2C9F8A9B9E2948DF019E3C0BD72923BE-00.shtml","license":"comunicação oficial","collected_at":"2026-12-06"},{"name":"G1 - Justiça manda Sigma depositar R$ 50 milhões","url":"https://g1.globo.com/mg/minas-gerais/noticia/2026/05/18/justica-manda-sigma-mineracao-depositar-r-50-milhoes-e-suspender-atividades-noturnas-apos-denuncias-no-vale-do-jequitinhonha.ghtml","license":"referência jornalística","collected_at":"2026-12-06"},{"name":"MAB - decisão TJMG (PDF)","url":"https://mab.org.br/wp-content/uploads/2026/05/Decisao-TJMG-ATI-Itinga-Sigma-Lithium-ACP-Jequitinhonha.pdf","license":"documento judicial público","collected_at":"2026-12-06"}]'::jsonb,
   true, '2026-12-06T20:30:00-03:00', 'instinct')
on conflict (slug) do nothing;

insert into public.vulcan_posts
  (slug, status, title_pt, title_en, excerpt_pt, excerpt_en, body_pt, body_en,
   cover, video, poster, cover_alt_pt, cover_alt_en, credit, tags, sources, highlight, published_at, updated_by)
values
  ('ato-regional-terras-raras', 'published',
   'Ato Regional contra a Exploração de Terras Raras: Rara é a Vida!',
   'Regional demonstration against rare earth mining: Rara é a Vida!',
   'Sábado, 12 de dezembro, 16h30. Saída da Alameda Poços, chegada na Cascatinha, em Poços de Caldas. Nosso território, nossa água, nossa vida!',
   'Saturday, December 12, 4:30 PM. Starting at Alameda Poços, ending at Cascatinha, in Poços de Caldas. Our territory, our water, our lives!',
   'Os movimentos Rara é a Vida - Zona Sul e Terra Viva Água Rara, com apoio de coletivos como o Clímax e a Minas NINJA, convocam um ato regional contra a exploração de terras raras no Planalto Vulcânico de Poços de Caldas. A concentração é neste sábado, 12 de dezembro de 2026, às 16h30, na Alameda Poços, com trajeto até a Cascatinha.

O ato tem duas reivindicações centrais: a anulação da Certidão de Regularidade de Atividade nº 025/2024, concedida pela Prefeitura de Poços de Caldas à mineradora Viridis, e a suspensão dos processos de licenciamento ambiental dos projetos de mineração de terras raras Colossus (Viridis, em Poços de Caldas) e Caldeira (Meteoric, em Caldas).

O Ibama apontou lacunas nos estudos ambientais, riscos hidrogeológicos, químicos e radiológicos e impactos cumulativos com o passivo radioativo da INB. O Ministério Público Federal já se manifestou reiteradamente pela suspensão dos licenciamentos. O Projeto Colossus prevê cavas a cerca de 300 metros de áreas residenciais da Zona Sul, em região relevante para a recarga hídrica do município.

Informações: Instagram @rara_e_a_vida e @terraviva_aguarara. Antes de sair de casa, confirme data, horário e local com a organização.',
   'The movements Rara é a Vida - Zona Sul and Terra Viva Água Rara, backed by collectives such as Clímax and Minas NINJA, are calling a regional demonstration against rare earth mining on the Poços de Caldas Volcanic Plateau. Gathering this Saturday, December 12, 2026, at 4:30 PM at Alameda Poços, marching to Cascatinha.

The demonstration has two central demands: the annulment of Municipal Certificate nº 025/2024, granted by the Poços de Caldas city hall to the mining company Viridis, and the suspension of the environmental licensing processes of the Colossus (Viridis, in Poços de Caldas) and Caldeira (Meteoric, in Caldas) rare earth projects.

Ibama, the federal environmental agency, has pointed out gaps in the environmental studies, hydrogeological, chemical and radiological risks, and cumulative impacts with the INB radioactive waste legacy. The Federal Public Prosecutor''s Office has repeatedly called for the licensing to be suspended. The Colossus Project plans open pits about 300 meters from residential areas of the South Zone, in a region relevant to the city''s water recharge.

Info: Instagram @rara_e_a_vida and @terraviva_aguarara. Before leaving home, confirm date, time and place with the organizers.',
   '/img/posts/ato-terras-raras-amarelo.jpg',
   '',
   '',
   'Arte do ato: Ato Regional contra a Exploração de Terras Raras, sábado 12.12.26, 16h30, saída da Alameda Poços, chegada na Cascatinha, Rara é a Vida!',
   'Demonstration artwork: Regional demonstration against rare earth mining, Saturday 12.12.26, 4:30 PM, from Alameda Poços to Cascatinha, Rara é a Vida!',
   'Arte: Minas NINJA (@minasninja), em colaboração com Rara é a Vida Zona Sul PC, Terra Viva Água Rara e Clímax',
   '{evento,ato,terras-raras,rara-e-a-vida,poços-de-caldas}',
   '[{"name":"Minas NINJA (Instagram @minasninja)","url":"https://www.instagram.com/minasninja/","license":"post original da organização","collected_at":"2026-12-06"},{"name":"Brand-News","url":"https://brandnews.com.br/noticia/22140/em-defesa-do-futuro-movimentos-preparam-passeata-pedindo-anulacao-de-certidao-e-suspensao","license":"referência jornalística","collected_at":"2026-12-06"},{"name":"Portal MG News","url":"https://www.portalmgnews.com/coletivo-divulga-presencas-e-ausencias-em-encontro-sobre-terras-raras","license":"referência jornalística","collected_at":"2026-12-06"},{"name":"Esquerda nas Ruas","url":"https://esquerda-nas-ruas.com.br/atos/2026-12-12-pocos-de-caldas-mg-saida-da-alameda-pocos-chegada-na-cascat/","license":"agenda pública de atos","collected_at":"2026-12-06"}]'::jsonb,
   false, '2026-12-06T20:25:00-03:00', 'instinct')
on conflict (slug) do nothing;

insert into public.vulcan_posts
  (slug, status, title_pt, title_en, excerpt_pt, excerpt_en, body_pt, body_en,
   cover, video, poster, cover_alt_pt, cover_alt_en, credit, tags, sources, highlight, published_at, updated_by)
values
  ('comitiva-do-vulcao', 'published',
   'Comitiva do Vulcão: governo federal no Sul de Minas',
   'Comitiva do Vulcão: federal government in the south of Minas Gerais',
   'Visita interministerial a Poços de Caldas, Caldas, Andradas e Águas da Prata colocou no centro do debate os impactos da mineração de terras raras no planalto vulcânico.',
   'An interministerial visit to Poços de Caldas, Caldas, Andradas and Águas da Prata put the impacts of rare earth mining on the volcanic plateau at the center of the debate.',
   'Em junho de 2026, uma comitiva interministerial do governo federal esteve no Sul de Minas para ouvir comunidades e gestores sobre os efeitos da mineração de terras raras no Planalto Vulcânico de Poços de Caldas. A agenda reuniu órgãos como a Secretaria-Geral da Presidência, os ministérios de Minas e Energia, Meio Ambiente, Direitos Humanos e Saúde, além de Ibama, CNEN e ANSN.

A programação incluiu encontros com organizações locais, prefeituras e vereadores de Poços de Caldas, Caldas, Andradas e Águas da Prata, visitas técnicas às áreas dos projetos na zona sul de Poços e em Caldas, e uma visita à planta piloto da Meteoric Resources, que desenvolve o Projeto Caldeira no município de Caldas. No relatório final, a comitiva recomendou a realização de estudos ambientais em escala regional.

A cobertura ficou a cargo do Clímax (@climax.now), rede que une agentes culturais e comunicadores pela justiça climática, articulada com a Minas NINJA. O Clímax realiza uma série de 12 encontros gratuitos em regiões de Minas Gerais e já esteve dentro do vulcão: em maio de 2026, o encontro aconteceu na pista de skate da zona sul de Poços de Caldas, integrando o festival Vulcão Cultural, com escuta territorial da comunidade afetada pelos projetos de mineração.

O Vulcão Cultural e a escuta do Clímax reforçaram o território como ponto de resistência: segundo pesquisa do grupo Oikos (UNIFAL-Alfenas) citada na cobertura, apenas 3% da população local se mostra favorável à mineração.',
   'In June 2026, an interministerial committee of the federal government visited the south of Minas Gerais to hear communities and public managers about the effects of rare earth mining on the Poços de Caldas Volcanic Plateau. The agenda brought together bodies such as the Presidency''s Secretariat-General, the ministries of Mines and Energy, Environment, Human Rights and Health, plus Ibama, CNEN and ANSN.

The program included meetings with local organizations, city halls and councilors of Poços de Caldas, Caldas, Andradas and Águas da Prata, technical visits to the project areas in the south zone of Poços and in Caldas, and a visit to the Meteoric Resources pilot plant, which develops the Caldeira Project in the municipality of Caldas. In its final report, the committee recommended environmental studies at a regional scale.

Coverage was by Clímax (@climax.now), a network that brings together cultural agents and communicators for climate justice, articulated with Minas NINJA. Clímax runs a series of 12 free gatherings in regions of Minas Gerais and has already been inside the volcano: in May 2026, the gathering took place at the skate park in the south zone of Poços de Caldas, as part of the Vulcão Cultural festival, with a territorial listening session with the community affected by the mining projects.

The Vulcão Cultural festival and the Clímax listening reinforced the territory as a point of resistance: according to a survey by the Oikos group (UNIFAL-Alfenas) cited in the coverage, only 3% of the local population favors mining.',
   '',
   '',
   '',
   '',
   '',
   'Cobertura de referência: Clímax / Minas NINJA (Mídia NINJA)',
   '{terras-raras,comitiva,vulcão-cultural,caldas,poços-de-caldas}',
   '[{"name":"Mídia NINJA - Comitiva federal visita o Sul de Minas","url":"https://midianinja.org/comitiva-federal-visita-o-sul-de-minas-em-meio-a-expansao-da-mineracao-de-terras-raras/","license":"referência jornalística","collected_at":"2026-12-06"},{"name":"Mídia NINJA - Clímax abre espaço para ouvir comunidade afetada","url":"https://midianinja.org/climax-abre-espaco-para-ouvir-comunidade-afetada-por-mineracao-em-pocos-de-caldas/","license":"referência jornalística","collected_at":"2026-12-06"},{"name":"Floresta Ativista - Clímax abre espaço para ouvir comunidade","url":"https://florestaativista.org/climax-abre-espaco-para-ouvir-comunidade-afetada-por-mineracao-em-pocos-de-caldas/","license":"referência jornalística","collected_at":"2026-12-06"}]'::jsonb,
   false, '2026-12-06T20:25:00-03:00', 'instinct')
on conflict (slug) do nothing;

insert into public.vulcan_posts
  (slug, status, title_pt, title_en, excerpt_pt, excerpt_en, body_pt, body_en,
   cover, video, poster, cover_alt_pt, cover_alt_en, credit, tags, sources, highlight, published_at, updated_by)
values
  ('casa-ninja-1-ano', 'published',
   'Festa de 1 ano da Casa Ninja Poços de Caldas',
   'Casa Ninja Poços de Caldas turns one',
   'Artistas e ativistas da região reunidos na celebração do primeiro ano da casa-sede da Minas NINJA no planalto.',
   'Artists and activists from the region gathered to celebrate the first year of the Minas NINJA house on the plateau.',
   'A Casa Ninja Poços de Caldas, espaço cultural da rede Minas NINJA no Jardim Planalto, completou um ano com uma festa que reuniu artistas e ativistas da região.

A casa funciona como ponto de encontro da cena cultural de Poços de Caldas e do sul de Minas, com oficinas gratuitas, encontros e produção audiovisual ligados à rede Fora do Eixo / Mídia NINJA.

O registro desta página foi enviado pelo editor do Observatório, que participou da festa.',
   'Casa Ninja Poços de Caldas, the Minas NINJA cultural space in Jardim Planalto, turned one with a party that brought together artists and activists from the region.

The house is a meeting point for the cultural scene of Poços de Caldas and the south of Minas Gerais, with free workshops, gatherings and audiovisual production connected to the Fora do Eixo / Mídia NINJA network.

The photo on this page was sent by the Observatory editor, who attended the party.',
   '/img/posts/casa-ninja-1ano.jpg',
   '',
   '',
   'Grupo de artistas e ativistas reunido na festa de um ano da Casa Ninja',
   'Group of artists and activists gathered at the Casa Ninja first anniversary party',
   'Foto: Eloá (Minas Ninja, enviada pelo editor)',
   '{cultura,casa-ninja,poços-de-caldas}',
   '[{"name":"Eloá, Minas Ninja (envio do editor)","url":"","license":"arquivo pessoal","collected_at":"2026-12-06"},{"name":"PoçosCom","url":"https://pocoscom.com/casa-ninja-recebe-oficina-de-producao-musical-neste-sabado/","license":"referência jornalística","collected_at":"2026-12-06"},{"name":"Floresta Ativista","url":"https://florestaativista.org/minas-ninja-promove-encontros-culturais-no-sul-de-minas/","license":"referência jornalística","collected_at":"2026-12-06"}]'::jsonb,
   true, '2026-12-06T20:00:00-03:00', 'instinct')
on conflict (slug) do nothing;
