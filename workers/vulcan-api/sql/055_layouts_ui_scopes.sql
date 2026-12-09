-- 055: vulcan_layouts aceita os escopos 'ui:culture-panel', 'ui:ornaments' e 'ui:header' (painel de cultura, sprites pixel-art, cabeçalho
-- editáveis no admin). Só muda o CHECK do escopo: tabela, colunas, RLS e grants ficam iguais. Aditivo, não apaga nem altera linhas.
-- Apply-once, só o deployer aplica. Reverter: recriar o check sem a alternativa ui:... (só se nenhuma linha ui:* existir).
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
    check (scope ~ '^(hero:shell|hero:slide:[a-z0-9-]{1,40}|page:[a-z0-9_]{1,24}:[a-zA-Z0-9_-]{1,64}|ui:(culture-panel|ornaments|header))$');
end $$;
