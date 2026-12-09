-- 056: vulcan_layouts aceita tambem 'ui:home-sections' e 'ui:page-sections:<rota>' (mapa, explorar, posts, fontes, soberania, jornal, sobre).
-- Só troca o CHECK do escopo (substitui o da 055). Aditivo; apply-once, só o deployer aplica. Aplicar depois da 055 (ou no lugar dela).
do $$
declare c text;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.vulcan_layouts'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%hero:shell%'
  loop
    execute format('alter table public.vulcan_layouts drop constraint %I', c);
  end loop;
  alter table public.vulcan_layouts add constraint vulcan_layouts_scope_check
    check (scope ~ '^(hero:shell|hero:slide:[a-z0-9-]{1,40}|page:[a-z0-9_]{1,24}:[a-zA-Z0-9_-]{1,64}|ui:(culture-panel|ornaments|header|home-sections|page-sections:(mapa|explorar|posts|fontes|soberania|jornal|sobre)))$');
end $$;
