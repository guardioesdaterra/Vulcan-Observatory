-- 028: expansão do perfil da Nanci Ferreira (Dita) a partir do site de referência indicado
-- pelo editor (06/12/2026 23:24): https://guardioesdaterra.github.io/nanci-ferreira
-- Só fatos presentes no site; fonte citada em cada linha. Sem telefones.
-- Idempotente: guards NOT EXISTS / concatenação condicional.

-- Perfil: bio, papéis, cidade, foto, links, fontes, projetos (jsonb do perfil)
update public.vulcan_people
set bio_pt = 'Nanci Ferreira, Dita, é erveira, artista e artesã de biojoias da Cascata, Águas da Prata (SP). Idealizadora do Kintal da Dita, espaço de arte e resistência, e cofundadora da ASCEC (2000). Conselheira da Sabedoria do Ponto de Cultura Guardiões da Terra, forma biólogos, professores e jovens artesãos em saberes tradicionais. Guardiã de tradições como congo, folia de reis, dança de São Gonçalo e maracatu, participou da Marcha das Mulheres Negras 2025 como liderança anciã do interior paulista e é co-diretora do documentário Prata Ativa. Integrante dos Guardiões da Terra.',
    roles = array['mestra de cultura','erveira','artesã de biojoias','conselheira da sabedoria','líder comunitária','guia turística']::text[],
    city = 'Águas da Prata',
    photo = '/media/perfis/nanci-ferreira.webp',
    links = '[{"label":"Site de referência (Guardiões da Terra)","url":"https://guardioesdaterra.github.io/nanci-ferreira"}]'::jsonb,
    sources = sources || '[{"system":"web","url":"https://guardioesdaterra.github.io/nanci-ferreira","license":"site de referência indicado pelo editor","collected_at":"2026-12-06"}]'::jsonb,
    projects = '[{"name":"Documentário Prata Ativa","role":"Co-direção","source":"https://guardioesdaterra.github.io/nanci-ferreira"},{"name":"Águas da Prata: nas crônicas de Ademaro Prézia","role":"Participação","source":"https://guardioesdaterra.github.io/nanci-ferreira"}]'::jsonb,
    updated_at = now()
where slug = 'nanci-ferreira'
  and not exists (select 1 from jsonb_array_elements(sources) s where s->>'url' = 'https://guardioesdaterra.github.io/nanci-ferreira');

-- CV por área (fonte: o site de referência, salvo indicação)
insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, x.area, x.title, x.org, x.start_year, x.end_year, x.description, 'https://guardioesdaterra.github.io/nanci-ferreira'
from public.vulcan_people p
join (values
  ('Saberes tradicionais','Erveira',null,null,null,'Herdeira dos saberes das plantas medicinais e curas da Mata Atlântica, transmitidos pela avó curandeira.'),
  ('Artesanato','Artesã de biojoias',null,null,null,'Criação de biojoias com sementes e fibras da Mata Atlântica; ensina a técnica às novas gerações.'),
  ('Formação','Conselheira da Sabedoria','Ponto de Cultura Guardiões da Terra',null,null,'Forma biólogos, professores e jovens artesãos em saberes tradicionais; oficinas gratuitas e abertas à comunidade.'),
  ('Audiovisual','Co-diretora','Documentário Prata Ativa',2024,null,'Co-direção do documentário sobre preservação ambiental, cultural e antinuclear no Planalto Alcalino.'),
  ('Audiovisual','Participação','Águas da Prata: nas crônicas de Ademaro Prézia',null,null,'Documentário com recursos da Lei Paulo Gustavo, em colaboração com o Ponto de Cultura Culturando na Montanha.'),
  ('Liderança comunitária','Idealizadora','Kintal da Dita',null,null,'Espaço de arte e resistência na Cascata, divisa MG/SP, onde transmite saberes ancestrais a crianças e jovens.'),
  ('Liderança comunitária','Cofundadora','ASCEC - Associação Sócio Cultural da Estação da Cascata',2000,null,'Cofundada com Malala; cursos profissionalizantes, projetos, oficinas e festas tradicionais.'),
  ('Turismo','Guia turística','Prata Expedições',null,null,'Guia com conhecimento histórico, social e ambiental da Cascata e do Planalto Alcalino.'),
  ('Ativismo','Liderança anciã','Marcha das Mulheres Negras 2025',2025,2025,'Representou as mulheres negras do interior de São Paulo em Brasília.')
) as x(area, title, org, start_year, end_year, description) on p.slug = 'nanci-ferreira'
where not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = x.area and c.title = x.title);

-- Projeto: Kintal da Dita (dono: pessoa Nanci)
insert into public.vulcan_projects (slug, title, summary, owner_type, owner_id, areas, city, blocks, sources, status, origin, review_note)
select 'kintal-da-dita',
  'Kintal da Dita',
  'Espaço de arte e resistência na Cascata (Águas da Prata, SP), idealizado por Nanci Ferreira: contação de histórias, oficinas de arte, agroecologia e saberes tradicionais, gratuito e aberto à comunidade.',
  'person', p.id,
  array['cultura popular','agroecologia','educação']::text[],
  'Águas da Prata',
  '[
    {"type":"descricao","body":"Coletivo artístico e agroecológico aberto à comunidade na Cascata, divisa entre MG e SP. Sala de aula viva do Método Dita: contação de histórias, oficinas de biojoias e arte, cursos de agroecologia e transmissão de saberes ancestrais a crianças e jovens da região."},
    {"type":"contribuicao","items":[{"kind":"participacao","label":"Oficinas gratuitas","detail":"Oficinas no Kintal e no Ponto de Cultura Guardiões da Terra, gratuitas e abertas à comunidade."},{"kind":"visita","label":"Turismo comunitário","detail":"Acolhida de visitantes; roteiros pela Cascata e pelo Planalto Alcalino com a Prata Expedições."}]},
    {"type":"links","items":[{"label":"Site de referência","url":"https://guardioesdaterra.github.io/nanci-ferreira"}]}
  ]'::jsonb,
  '[{"system":"web","url":"https://guardioesdaterra.github.io/nanci-ferreira","license":"site de referência indicado pelo editor","collected_at":"2026-12-06"}]'::jsonb,
  'approved', 'admin', 'Expansão 028 a partir do site de referência.'
from public.vulcan_people p where p.slug = 'nanci-ferreira'
on conflict (slug) do nothing;
