-- =====================================================================================
-- 011: Add Mídia NINJA editorial source to the Rara é a Vida movement draft.
-- Article: Clímax stop at the Vulcão Cultural festival (zona sul skate park, Poços de
-- Caldas, May 2026) - community listen-in, UNIFAL-Oikos survey, COPAM/MPF context.
-- =====================================================================================

update public.vulcan_places set
  sources = sources || '[{"system":"web","url":"https://midianinja.org/climax-abre-espaco-para-ouvir-comunidade-afetada-por-mineracao-em-pocos-de-caldas/","license":"editorial","collected_at":"2026-12-06"}]'::jsonb,
  updated_at = now()
where import_key = 'admin:movimento-rara-e-a-vida';
