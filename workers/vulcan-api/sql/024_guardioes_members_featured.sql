-- 024: Guardiões da Terra - membros destacados e vínculo nos perfis.
-- Editor confirmou (WhatsApp 06/12/2026 22:55): Tupã, Isadora, Joca, Clara e Nanci são
-- todos membros dos Guardiões da Terra. Ordem de destaque pedida: Tupã 0, Isadora 1,
-- Joca 2, Clara 3, Nanci 4. Vínculo citado no texto do perfil onde faltava.
-- Fonte: informado pelo editor. Sem telefones.

update public.vulcan_people
set featured_rank = 0,
    bio_pt = bio_pt || ' Integrante dos Guardiões da Terra.',
    sources = sources || '[{"system":"editor","license":"informado pelo editor","note":"integrante dos Guardiões da Terra","collected_at":"2026-12-06"}]'::jsonb,
    updated_at = now()
where slug = 'tupa-levi' and (bio_pt is null or bio_pt not ilike '%Guardiões da Terra%');

update public.vulcan_people
set featured_rank = 1
where slug = 'isadora-alves' and featured_rank is distinct from 1;

update public.vulcan_people
set featured_rank = 2,
    bio_pt = bio_pt || ' Integrante dos Guardiões da Terra.',
    sources = sources || '[{"system":"editor","license":"informado pelo editor","note":"integrante dos Guardiões da Terra","collected_at":"2026-12-06"}]'::jsonb,
    updated_at = now()
where slug = 'joca-garcia-rizoma' and (bio_pt is null or bio_pt not ilike '%Guardiões da Terra%');

update public.vulcan_people
set featured_rank = 3,
    bio_pt = bio_pt || ' Integrante dos Guardiões da Terra.',
    sources = sources || '[{"system":"editor","license":"informado pelo editor","note":"integrante dos Guardiões da Terra","collected_at":"2026-12-06"}]'::jsonb,
    updated_at = now()
where slug = 'clara-garcia-rizoma' and (bio_pt is null or bio_pt not ilike '%Guardiões da Terra%');

update public.vulcan_people
set featured_rank = 4,
    bio_pt = bio_pt || ' Integrante dos Guardiões da Terra.',
    sources = sources || '[{"system":"editor","license":"informado pelo editor","note":"integrante dos Guardiões da Terra","collected_at":"2026-12-06"}]'::jsonb,
    updated_at = now()
where slug = 'nanci-ferreira' and (bio_pt is null or bio_pt not ilike '%Guardiões da Terra%');

-- Garantia de ordem mesmo se os updates acima já tiverem rodado parcialmente:
update public.vulcan_people set featured_rank = 2 where slug = 'joca-garcia-rizoma' and featured_rank is distinct from 2;
update public.vulcan_people set featured_rank = 3 where slug = 'clara-garcia-rizoma' and featured_rank is distinct from 3;
update public.vulcan_people set featured_rank = 4 where slug = 'nanci-ferreira' and featured_rank is distinct from 4;
