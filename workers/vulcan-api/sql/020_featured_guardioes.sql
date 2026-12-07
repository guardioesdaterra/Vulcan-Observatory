-- 020: destaque (featured_rank) nos perfis de integrantes dos Guardiões da Terra
-- que têm perfil publicado. Pedido do editor via WhatsApp 06/12/2026 22:48:
-- "Feature esses que estao no grupo que tem perfil".
-- Integrantes com evidência: Tupã Levi (cofundador, fonte pública Earth Guardians)
-- e Isadora Alves (integrante, informado pelo editor, publicado na 019).
-- Menor featured_rank aparece primeiro na API e na lista (nulos por último).

update public.vulcan_people set featured_rank = 0, updated_at = now() where slug = 'tupa-levi';
update public.vulcan_people set featured_rank = 1, updated_at = now() where slug = 'isadora-alves';
