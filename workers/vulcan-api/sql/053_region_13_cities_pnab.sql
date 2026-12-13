-- 053: a região do site passa de 7 para 13 municípios (raio de 34 km do centro do Explorar), pedido do editor 09/12/2026.
-- Novos: Bandeira do Sul, Divinolândia, Santo Antônio do Jardim, Botelhos, São Sebastião da Grama, Vargem Grande do Sul.
-- A 026 marcou como 'rejected' + scope='outside' os rascunhos PNAB fora dos 7 municípios. Os dos 6 novos municípios
-- voltam a rascunho (nunca publicam sozinhos: seguem a revisão manual). Só mexe em linhas marcadas pela 026.
-- Reversível: reaplicar a 026 com a lista nova (ou repor status='rejected', scope='outside' e a marca ' | fora da regiao (026)').
-- Apply-once, só o deployer aplica. Sem novas tabelas, colunas ou políticas: RLS e grants não mudam.

update public.vulcan_opportunities
set status = 'draft',
    scope = 'plateau',
    review_note = replace(coalesce(review_note, ''), ' | fora da regiao (026)', '') || ' | regiao 13 cidades (053)',
    updated_at = now()
where kind = 'fomento_resultado'
  and status = 'rejected'
  and scope = 'outside'
  and review_note like '%fora da regiao (026)%'
  and city in ('Bandeira do Sul', 'Divinolândia', 'Santo Antônio do Jardim', 'Botelhos', 'São Sebastião da Grama', 'Vargem Grande do Sul');
