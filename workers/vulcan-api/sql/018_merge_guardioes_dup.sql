-- 018: merge "Guardiões da Terra BR" (floresta_ativista:9327, importado) em
-- "Guardiões da Terra" (admin:guardioes-da-terra, aprovado com fontes e capa).
-- Aprovado pelo editor via WhatsApp em 06/12/2026 19:51.
-- Reversível: a duplicata fica 'hidden' com tags.merged_into apontando o keep
-- e o keep registra o id em merged_from; nada é apagado. Para desfazer:
--   update vulcan_places set status='approved', tags=tags-'merged_into', review_note=null where id=<drop>;
--   update vulcan_places set merged_from=array_remove(merged_from,<drop>) where id=<keep>;
do $$
declare
  kid uuid;
  did uuid;
begin
  select id into kid from public.vulcan_places where import_key = 'admin:guardioes-da-terra';
  select id into did from public.vulcan_places where import_key = 'floresta_ativista:9327';
  if kid is null or did is null then
    raise notice 'merge guardioes: ignorado (keep=%, drop=%)', kid, did;
    return;
  end if;

  update public.vulcan_places set
    sources = (
      select coalesce(jsonb_agg(s), '[]'::jsonb) from (
        select distinct on (coalesce(e->>'system','') || '|' || coalesce(e->>'url','')) e as s
        from (
          select jsonb_array_elements(sources) as e from public.vulcan_places where id = kid
          union all
          select jsonb_array_elements(sources) from public.vulcan_places where id = did
        ) u
        order by coalesce(e->>'system','') || '|' || coalesce(e->>'url','')
      ) z
    ),
    url         = coalesce(url, (select url from public.vulcan_places where id = did)),
    city        = coalesce(city, (select city from public.vulcan_places where id = did)),
    description = coalesce(description, (select description from public.vulcan_places where id = did)),
    merged_from = (
      select coalesce(array_agg(distinct x), '{}') from (
        select unnest(merged_from) as x from public.vulcan_places where id = kid
        union select did
        union select unnest(merged_from) from public.vulcan_places where id = did
      ) t
    ),
    audit = 'reviewed',
    updated_at = now()
  where id = kid;

  update public.vulcan_places set
    status = 'hidden',
    audit = 'reviewed',
    review_note = 'mesclado em ' || kid::text || ' (Guardiões da Terra; merge aprovado pelo editor em 06/12/2026)',
    tags = coalesce(tags, '{}'::jsonb) || jsonb_build_object('merged_into', kid::text),
    updated_at = now()
  where id = did;

  update public.vulcan_place_candidates set state = 'merged', decided_at = now()
  where (a = kid and b = did) or (a = did and b = kid);
end $$;
