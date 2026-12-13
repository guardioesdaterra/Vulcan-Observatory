-- 052: esconde lugares importados sem nome ("(sem nome) mapa_cultura #123"). Nao tem informacao para mostrar.
-- Fica no banco como hidden (volta pelo admin se alguem achar o nome).
update public.vulcan_places set status = 'hidden',
  review_note = coalesce(nullif(review_note, '') || E'\n', '') || 'Escondido em 09/12/2026: importacao sem nome.'
 where status <> 'hidden' and (name is null or btrim(name) = '' or name ilike '%(sem nome)%');
