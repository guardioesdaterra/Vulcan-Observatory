-- =====================================================================================
-- 013: Caravan cards downloaded (user-approved 2026-12-06) and drafts upgraded from the
-- @minasninja per-person cards, which print each person's name and role directly:
--   - Nanci Ferreira CONFIRMED: "mestra de cultura popular" (card, post 1). The PNAB/Proac
--     award claim remains UNVERIFIED (cards don't mention it).
--   - Pamela Nogueira CONFIRMED + "Movimento Rara é a Vida, Poços de Caldas" (card).
--     Profession (psicanalista) still only from the public LinkedIn candidate.
--   - Évila dos Anjos CONFIRMED, artista (card).
--   - Padu: cantora e educadora, Poços de Caldas (card; first name only, as printed).
--   - Eloá Souza and Tassio Lopes: cards match the existing drafts.
--   - Rose NASCIMENTO, Giulianne MARTINS, Fernanda LORENA: full names + roles from cards
--     (post 3); Rose and Giulianne: ativistas ambientais, Movimento Rara é a Vida, Poços.
--   - NEW ORG DRAFT: Guardiões da Terra appears on a card as "Ponto de Cultura,
--     Águas da Prata" - public identity found, org draft created (pending).
-- Photos live under /media/caravana/ (compressed, alt text + credit in
-- public/data/caravana-gallery.json). All drafts stay pending; cards reference the IG post
-- as source. NOTE: static hosting makes files reachable by URL once deployed, though
-- nothing links to them until a profile is approved.
-- =====================================================================================

update public.vulcan_people set
  photo = '/media/caravana/caravana-nanci-ferreira.jpg',
  bio_pt = 'Mestra de cultura popular (card da Minas NINJA para o Encontro Estadual Clímax MG, 2026). O editor informa prêmio em 1º lugar em edital estadual PNAB/Proac/CultSP - ainda sem fonte pública localizada.',
  city = 'Poços de Caldas',
  review_note = coalesce(review_note,'') || ' UPGRADE 06/12: identidade e título de mestra de cultura popular CONFIRMADOS pelo card nominal da @minasninja (post Df2Z8AyGhtR). Prêmio PNAB segue UNVERIFIED.',
  updated_at = now()
where slug = 'nanci-ferreira';

update public.vulcan_people set
  photo = '/media/caravana/caravana-pamela-nogueira.jpg',
  bio_pt = 'Integrante do Movimento Rara é a Vida, Poços de Caldas (card da Minas NINJA, Encontro Estadual Clímax MG 2026). Psicóloga clínica e psicanalista, conforme perfil público candidato (LinkedIn) - profissão a confirmar.',
  review_note = coalesce(review_note,'') || ' UPGRADE 06/12: nome e vínculo com o Movimento Rara é a Vida CONFIRMADOS pelo card nominal da @minasninja. Profissão segue só no perfil público candidato.',
  updated_at = now()
where slug = 'pamela-nogueira';

update public.vulcan_people set
  photo = '/media/caravana/caravana-evila-dos-anjos.jpg',
  review_note = coalesce(review_note,'') || ' UPGRADE 06/12: card nominal da @minasninja confirma nome e atuação artística.',
  updated_at = now()
where slug = 'evila-dos-anjos';

update public.vulcan_people set
  photo = '/media/caravana/caravana-padu.jpg',
  bio_pt = 'Cantora e educadora de Poços de Caldas (card da Minas NINJA, Encontro Estadual Clímax MG 2026). Nome completo não divulgado no post.',
  roles = array['cantora','educadora'],
  city = 'Poços de Caldas',
  review_note = coalesce(review_note,'') || ' UPGRADE 06/12: card nominal da @minasninja: PADU, cantora e educadora, Poços de Caldas. Segue primeiro nome apenas, como impresso.',
  updated_at = now()
where slug = 'padu-caravana';

update public.vulcan_people set
  photo = '/media/caravana/caravana-eloa-souza.jpg',
  review_note = coalesce(review_note,'') || ' UPGRADE 06/12: card nominal da @minasninja confirma (Clímax MG / Minas NINJA / Circ. Canastra Rio Grande).',
  updated_at = now()
where slug = 'eloa-souza';

update public.vulcan_people set
  photo = '/media/caravana/caravana-tassio-lopes.jpg',
  review_note = coalesce(review_note,'') || ' UPGRADE 06/12: card nominal da @minasninja confirma (videomaker e produtor cultural, Mídia NINJA).',
  updated_at = now()
where slug = 'tassio-lopes';

update public.vulcan_people set
  display_name = 'Rose Nascimento',
  photo = '/media/caravana/caravana-rose-nascimento.jpg',
  bio_pt = 'Ativista ambiental do Movimento Rara é a Vida, Poços de Caldas (card da Minas NINJA, Encontro Estadual Clímax MG 2026).',
  roles = array['ativista ambiental'],
  city = 'Poços de Caldas',
  review_note = coalesce(review_note,'') || ' UPGRADE 06/12: nome completo e papel CONFIRMADOS pelo card nominal da @minasninja (post Df64y_lEdZj).',
  updated_at = now()
where slug = 'rose-caravana';

update public.vulcan_people set
  display_name = 'Giulianne Martins',
  photo = '/media/caravana/caravana-giulianne-martins.jpg',
  bio_pt = 'Ativista ambiental do Movimento Rara é a Vida, Poços de Caldas (card da Minas NINJA, Encontro Estadual Clímax MG 2026).',
  roles = array['ativista ambiental'],
  city = 'Poços de Caldas',
  review_note = coalesce(review_note,'') || ' UPGRADE 06/12: nome completo e papel CONFIRMADOS pelo card nominal da @minasninja.',
  updated_at = now()
where slug = 'giulianne-caravana';

update public.vulcan_people set
  display_name = 'Fernanda Lorena',
  photo = '/media/caravana/caravana-fernanda-lorena.jpg',
  bio_pt = 'Juventude de Poços de Caldas (card da Minas NINJA, Encontro Estadual Clímax MG 2026).',
  city = 'Poços de Caldas',
  review_note = coalesce(review_note,'') || ' UPGRADE 06/12: nome completo CONFIRMADO pelo card nominal da @minasninja.',
  updated_at = now()
where slug = 'fernanda-caravana';

insert into public.vulcan_places (import_key, kind, name, city, scope, url, description, tags, sources, status, audit, origin, review_note) values
('admin:guardioes-da-terra', 'agente_cultural', 'Guardiões da Terra', 'Águas da Prata', 'plateau', null,
 'Ponto de Cultura de Águas da Prata (card da Minas NINJA para o Encontro Estadual Clímax MG, 2026). Organização de cultura, comunicação e tecnologia; mantém o Observatório do Vulcão.',
 '["ponto de cultura","cultura","tecnologia","clima"]'::jsonb,
 '[{"system":"instagram","url":"https://www.instagram.com/p/Df64y_lEdZj/","license":"post público @minasninja, 19/11/2026 - card nominal verificado via viewer, sem republicar além do card creditado","collected_at":"2026-12-06"}]'::jsonb,
 'pending','unreviewed','admin','DRAFT - identidade pública encontrada via card da @minasninja (Ponto de Cultura, Águas da Prata). Org do próprio editor: confirmar descrição e se quer perfil público. Foto do card: /media/caravana/caravana-guardioes-da-terra.jpg.')
on conflict (import_key) do nothing;
