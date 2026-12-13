-- =====================================================================================
-- 014: Publish the Clímax MG caravan profiles + event (editor approval 2026-12-06 18:20).
-- - vulcan_posts gains `gallery` (jsonb array of {src, alt_pt, credit, post}).
-- - New PUBLIC event post: Encontro Estadual CLÍMAX MG (BH, 19-21 nov 2026), gallery of
--   the 10 caravan cards, each credited to @minasninja with link to the original post.
-- - People APPROVED with ONLY confirmed facts (names, roles printed on the cards,
--   verified IG handles): Eloá, Tassio, Évila, Gilbão, Padu, Rose, Giulianne, Fernanda,
--   Carol. Pamela approved WITHOUT the unverified profession; Nanci WITHOUT the
--   unverified award. Isadora / Clara / Joca stay pending (unverified).
-- - Places APPROVED (source-backed): Casa Nós, Movimento Rara é a Vida.
--   Pending: Guardiões da Terra (awaits the editor's own text), Espaço Rizoma (weak source).
-- =====================================================================================

alter table public.vulcan_posts add column if not exists gallery jsonb not null default '[]'::jsonb;

create or replace view public.vulcan_posts_public as
  select slug, title_pt, title_en, excerpt_pt, excerpt_en, body_pt, body_en,
         cover, video, poster, cover_alt_pt, cover_alt_en, credit, tags, sources, highlight, published_at, gallery
  from public.vulcan_posts
  where status = 'published';
grant select on public.vulcan_posts_public to anon, authenticated;

insert into public.vulcan_posts
  (slug, status, title_pt, title_en, excerpt_pt, excerpt_en, body_pt, body_en,
   cover, cover_alt_pt, credit, tags, sources, gallery, highlight, published_at)
values (
  'encontro-estadual-climax-mg', 'published',
  'Encontro Estadual Clímax MG: cultura, comunicação e clima em Belo Horizonte',
  'CLÍMAX MG State Gathering: culture, communication and climate in Belo Horizonte',
  'Três dias de trocas, formação e construção coletiva reuniram lideranças de 12 territórios mineiros em Belo Horizonte, de 19 a 21 de novembro.',
  'Three days of exchange, training and collective building brought together leaders from 12 Minas Gerais territories in Belo Horizonte, November 19-21.',
  E'De 19 a 21 de novembro de 2026, Belo Horizonte recebeu o Encontro Estadual CLÍMAX MG, realizado pela Mídia NINJA com a rede Clímax. Foram três dias de trocas, formação e construção coletiva, com grupos de trabalho, rodas de debate, percursos culturais e palestras.\n\nO encontro reuniu mais de 57 lideranças de 12 territórios mineiros em torno da cultura viva e da justiça climática, fechando um ano de edições do Clímax em Minas Gerais — entre elas a parada de maio no festival Vulcão Cultural, na zona sul de Poços de Caldas, que abriu espaço de escuta para a comunidade afetada pelos projetos de mineração de terras raras.\n\nA galeria abaixo reúne os cards produzidos pela Minas NINJA para apresentar participantes da caravana, entre eles agentes do Observatório do Vulcão e do Movimento Rara é a Vida. Cada card mantém o crédito e o link para o post original no Instagram.',
  'From November 19-21, 2026, Belo Horizonte hosted the CLÍMAX MG State Gathering, run by Mídia NINJA with the Clímax network: three days of exchange, training and collective building. The gallery below shows the cards produced by Minas NINJA to introduce caravan participants, each credited and linked to the original Instagram post.',
  '/media/caravana/caravana-eloa-souza.jpg',
  'Card de Eloá Souza, organizadora do Clímax em Minas Gerais, produzido pela Minas NINJA',
  'Cards: Minas NINJA (@minasninja), com Clímax (@climax.now)',
  array['evento','cultura','clima','belo-horizonte'],
  '[
    {"name":"Post da caravana 1 — Instagram @minasninja (co-criação @climax.now)","url":"https://www.instagram.com/p/Df2Z8AyGhtR/","license":"post público","collected_at":"2026-12-06"},
    {"name":"Post da caravana 2 — Instagram @minasninja","url":"https://www.instagram.com/p/Df5IeyImrn9/","license":"post público","collected_at":"2026-12-06"},
    {"name":"Post da caravana 3 — Instagram @minasninja","url":"https://www.instagram.com/p/Df64y_lEdZj/","license":"post público","collected_at":"2026-12-06"},
    {"name":"Clímax MG chega ao fim e transforma um ano de articulações em carta-manifesto — Mídia NINJA","url":"https://midianinja.org/climax-mg-chega-ao-fim-e-transforma-um-ano-de-articulacoes-em-carta-manifesto-pela-cultura-viva-e-pela-justica-climatica/","license":"editorial","collected_at":"2026-12-06"},
    {"name":"Clímax abre espaço para ouvir comunidade afetada por mineração em Poços de Caldas — Mídia NINJA","url":"https://midianinja.org/climax-abre-espaco-para-ouvir-comunidade-afetada-por-mineracao-em-pocos-de-caldas/","license":"editorial","collected_at":"2026-12-06"}
  ]'::jsonb,
  '[
    {"src":"/media/caravana/caravana-nanci-ferreira.jpg","alt_pt":"Card de Nanci Ferreira, mestra de cultura popular","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df2Z8AyGhtR/"},
    {"src":"/media/caravana/caravana-evila-dos-anjos.jpg","alt_pt":"Card de Évila dos Anjos, artista da Cia. Nós de Teatro","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df2Z8AyGhtR/"},
    {"src":"/media/caravana/caravana-pamela-nogueira.jpg","alt_pt":"Card de Pamela Nogueira, Movimento Rara é a Vida, Poços de Caldas","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df2Z8AyGhtR/"},
    {"src":"/media/caravana/caravana-padu.jpg","alt_pt":"Card de Padu, cantora e educadora de Poços de Caldas","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df2Z8AyGhtR/"},
    {"src":"/media/caravana/caravana-eloa-souza.jpg","alt_pt":"Card de Eloá Souza, Clímax MG / Minas NINJA","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df5IeyImrn9/"},
    {"src":"/media/caravana/caravana-tassio-lopes.jpg","alt_pt":"Card de Tassio Lopes, videomaker e produtor cultural da Mídia NINJA","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df5IeyImrn9/"},
    {"src":"/media/caravana/caravana-rose-nascimento.jpg","alt_pt":"Card de Rose Nascimento, ativista ambiental do Movimento Rara é a Vida","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df64y_lEdZj/"},
    {"src":"/media/caravana/caravana-giulianne-martins.jpg","alt_pt":"Card de Giulianne Martins, ativista ambiental do Movimento Rara é a Vida","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df64y_lEdZj/"},
    {"src":"/media/caravana/caravana-fernanda-lorena.jpg","alt_pt":"Card de Fernanda Lorena, juventude de Poços de Caldas","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df64y_lEdZj/"},
    {"src":"/media/caravana/caravana-guardioes-da-terra.jpg","alt_pt":"Card do Guardiões da Terra, Ponto de Cultura de Águas da Prata","credit":"Card: @minasninja (Instagram)","post":"https://www.instagram.com/p/Df64y_lEdZj/"}
  ]'::jsonb,
  false, '2026-11-21T12:00:00-03:00'
)
on conflict (slug) do nothing;

-- People: approve confirmed profiles; clean unverified claims out of public text.
update public.vulcan_people set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  review_note = coalesce(review_note,'') || ' APROVADO 06/12 pelo editor; exibindo apenas fatos confirmados (cards @minasninja + fontes citadas).',
  updated_at = now()
where slug in ('eloa-souza','tassio-lopes','evila-dos-anjos','gilbao-leeu','carol-gatti');

update public.vulcan_people set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  bio_pt = 'Integrante do Movimento Rara é a Vida, Poços de Caldas.', bio_en = null,
  roles = array['ativista'],
  links = '[{"label":"Instagram","url":"https://instagram.com/pamelanogueirapsi"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' APROVADO 06/12: publicado SEM a profissão (não verificada); nome e vínculo com o Rara é a Vida confirmados pelo card @minasninja.',
  updated_at = now()
where slug = 'pamela-nogueira';

update public.vulcan_people set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  bio_pt = 'Mestra de cultura popular.', bio_en = null,
  roles = array['mestra de cultura'],
  review_note = coalesce(review_note,'') || ' APROVADO 06/12: publicado SEM o prêmio PNAB/Proac (não verificado); título de mestra confirmado pelo card @minasninja.',
  updated_at = now()
where slug = 'nanci-ferreira';

update public.vulcan_people set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  bio_pt = 'Cantora e educadora de Poços de Caldas.',
  review_note = coalesce(review_note,'') || ' APROVADO 06/12: fatos do card @minasninja apenas.',
  updated_at = now()
where slug = 'padu-caravana';

update public.vulcan_people set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  bio_pt = 'Ativista ambiental do Movimento Rara é a Vida, Poços de Caldas.',
  review_note = coalesce(review_note,'') || ' APROVADO 06/12: fatos do card @minasninja apenas.',
  updated_at = now()
where slug in ('rose-caravana','giulianne-caravana');

update public.vulcan_people set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  bio_pt = 'Juventude de Poços de Caldas.',
  review_note = coalesce(review_note,'') || ' APROVADO 06/12: fatos do card @minasninja apenas.',
  updated_at = now()
where slug = 'fernanda-caravana';

-- Places: approve source-backed drafts.
update public.vulcan_places set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  review_note = coalesce(review_note,'') || ' APROVADO 06/12 pelo editor (fatos com fontes públicas).',
  updated_at = now()
where import_key in ('admin:casa-nos-pocos','admin:movimento-rara-e-a-vida');
