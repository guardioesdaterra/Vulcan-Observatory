-- 026: PNAB só da região do Planalto Alcalino (os 7 municípios do site). Pedido do editor 06/12/2026 23:23.
-- Reversível, sem hard delete: rascunhos fora da região viram status='rejected' + scope='outside'
-- com marca no review_note. Para reverter:
--   update public.vulcan_opportunities set status='draft', scope='plateau',
--     review_note = replace(review_note, ' | fora da regiao (026)', '')
--   where kind='fomento_resultado' and review_note like '%fora da regiao (026)%';
-- Região (scripts/municipios-config.json): Caldas, Poços de Caldas, Águas da Prata, Andradas,
-- Santa Rita de Caldas, São João da Boa Vista, Ibitiúra de Minas.
-- Esperado na base 06/12: 4.052 marcados; 663 rascunhos ficam (Poços 544, Andradas 77, Caldas 42;
-- os municípios SP não aparecem na base SECULT-MG).

update public.vulcan_opportunities
set status = 'rejected',
    scope = 'outside',
    review_note = coalesce(review_note, '') || ' | fora da regiao (026)',
    updated_at = now()
where kind = 'fomento_resultado'
  and status = 'draft'
  and (city is null or city not in (
    'Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas',
    'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiúra de Minas', 'Ibitiura de Minas'
  ));
