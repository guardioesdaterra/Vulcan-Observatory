-- =====================================================================================
-- 012: Caravan IG posts VERIFIED via imginn viewer (2026-12-06, read-only, no images copied).
-- All three posts are by @minasninja (post 1 co-created with @climax.now), caption series
-- "Por trás de cada luta, existe gente que faz acontecer" promoting the Encontro Estadual
-- CLÍMAX MG (Belo Horizonte, 19-21 nov 2026). Tagged-user lists verified:
--   post 1 (Df2Z8AyGhtR, 17/nov): tags include bepadu_ (Padu), pamelanogueirapsi (Pamela),
--     evila.anjos (Évila). NANCI not in the tagged list - claim stays UNCONFIRMED.
--   post 2 (Df5IeyImrn9, 18/nov): tags include tassiolopes (Tassio), eloaaah (Eloá).
--   post 3 (Df64y_lEdZj, 19/nov): NO tagged users visible - Rose/Giulianne/Fernanda stay
--     UNCONFIRMED.
-- Photos still not republished; links and credit only.
-- =====================================================================================

update public.vulcan_people set
  links = links || '[{"label":"Instagram (marcada no post da caravana)","url":"https://instagram.com/pamelanogueirapsi"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' VERIFICADO 06/12: conta @pamelanogueirapsi marcada no post 1 da caravana (@minasninja). Identidade reforçada; profissão segue citada só no perfil público candidato - manter cautela na aprovação.',
  updated_at = now()
where slug = 'pamela-nogueira';

update public.vulcan_people set
  links = links || '[{"label":"Instagram (marcada no post da caravana)","url":"https://instagram.com/evila.anjos"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' VERIFICADO 06/12: conta @evila.anjos marcada no post 1 da caravana (@minasninja).',
  updated_at = now()
where slug = 'evila-dos-anjos';

update public.vulcan_people set
  links = links || '[{"label":"Instagram (marcada no post da caravana)","url":"https://instagram.com/eloaaah"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' VERIFICADO 06/12: conta @eloaaah marcada no post 2 da caravana (@minasninja).',
  updated_at = now()
where slug = 'eloa-souza';

update public.vulcan_people set
  links = links || '[{"label":"Instagram (marcado no post da caravana)","url":"https://instagram.com/tassiolopes"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' VERIFICADO 06/12: conta @tassiolopes marcada no post 2 da caravana (@minasninja).',
  updated_at = now()
where slug = 'tassio-lopes';

update public.vulcan_people set
  links = links || '[{"label":"Instagram (marcado no post da caravana)","url":"https://instagram.com/bepadu_"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' VERIFICADO 06/12: conta @bepadu_ marcada no post 1 da caravana (@minasninja). Segue primeiro nome apenas - não adivinhar identidade.',
  updated_at = now()
where slug = 'padu-caravana';

update public.vulcan_people set
  review_note = coalesce(review_note,'') || ' Post 3 (Df64y_lEdZj) não exibe contas marcadas no viewer - presença no post segue só pela indicação do editor.',
  updated_at = now()
where slug in ('rose-caravana','giulianne-caravana','fernanda-caravana');

update public.vulcan_people set
  review_note = coalesce(review_note,'') || ' VERIFICADO 06/12: Nanci NÃO consta nas contas marcadas do post 1 - indicação do editor não confirmada pelo post.',
  updated_at = now()
where slug = 'nanci-ferreira';

-- Fix the caravan source entries on the updated rows: now verified, with poster credit.
update public.vulcan_people set
  sources = (sources - 'https://www.instagram.com/p/Df2Z8AyGhtR/') || '[{"system":"instagram","url":"https://www.instagram.com/p/Df2Z8AyGhtR/","license":"post público @minasninja (co-criação @climax.now), 17/11/2026 - verificado via viewer, sem republicar imagens","collected_at":"2026-12-06"}]'::jsonb
where slug in ('pamela-nogueira','evila-dos-anjos','nanci-ferreira','padu-caravana')
  and sources::text like '%Df2Z8AyGhtR%';

update public.vulcan_people set
  sources = (sources - 'https://www.instagram.com/p/Df5IeyImrn9/') || '[{"system":"instagram","url":"https://www.instagram.com/p/Df5IeyImrn9/","license":"post público @minasninja, 18/11/2026 - verificado via viewer, sem republicar imagens","collected_at":"2026-12-06"}]'::jsonb
where slug in ('eloa-souza','tassio-lopes')
  and sources::text like '%Df5IeyImrn9%';

update public.vulcan_people set
  sources = (sources - 'https://www.instagram.com/p/Df64y_lEdZj/') || '[{"system":"instagram","url":"https://www.instagram.com/p/Df64y_lEdZj/","license":"post público @minasninja, 19/11/2026 - verificado via viewer, sem republicar imagens","collected_at":"2026-12-06"}]'::jsonb
where slug in ('rose-caravana','giulianne-caravana','fernanda-caravana')
  and sources::text like '%Df64y_lEdZj%';
