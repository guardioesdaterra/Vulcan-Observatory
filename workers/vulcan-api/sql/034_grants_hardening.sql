-- 034: hardening de grants (idempotente). O deployer corrigiu ao vivo em 07/12/2026 o furo
-- que ele achou: os grants default do Supabase deram ALL a anon/authenticated nas views de
-- compatibilidade de 033 (views rodam como dono e furam RLS). Esta migracao aplica o mesmo
-- endurecimento a TODOS os objetos novos de 029-033, para o estado ao vivo convergir com o
-- repo. Revoke/grant sao idempotentes: rodar de novo nao muda nada.
--
-- Regra: tabelas e views internas = so service_role. Views *_public = SELECT para
-- anon/authenticated. Funcoes RPC = EXECUTE so para service_role.
--
-- Auditoria manual (rodar no SQL editor; esperado: nenhum INSERT/UPDATE/DELETE para
-- anon/authenticated em objetos vulcan_* internos, nenhum EXECUTE de RPC para eles):
--   select grantee, table_schema, table_name, privilege_type
--   from information_schema.role_table_grants
--   where table_schema = 'public' and table_name like 'vulcan%'
--     and grantee in ('anon','authenticated') and privilege_type <> 'SELECT'
--   order by table_name;
--   select p.proname, r.rolname
--   from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--   cross join lateral (select rolname from pg_roles where rolname in ('anon','authenticated')) r
--   where n.nspname = 'public' and p.proname like 'vulcan%'
--     and has_function_privilege(r.rolname, p.oid, 'EXECUTE');

-- 029
revoke all on public.vulcan_entity_claims from anon, authenticated;
grant all on public.vulcan_entity_claims to service_role;

-- 031
revoke all on public.vulcan_admin_audit from anon, authenticated;
grant all on public.vulcan_admin_audit to service_role;

-- 032
revoke all on public.vulcan_entity_roles from anon, authenticated;
grant all on public.vulcan_entity_roles to service_role;

-- 033 tabelas
revoke all on public.vulcan_nodes from anon, authenticated;
grant all on public.vulcan_nodes to service_role;
revoke all on public.vulcan_node_drafts from anon, authenticated;
grant all on public.vulcan_node_drafts to service_role;
revoke all on public.vulcan_page_snapshots from anon, authenticated;
grant all on public.vulcan_page_snapshots to service_role;

-- 033 tabela legada (arquivo historico de 030)
revoke all on public.vulcan_entity_blocks_030 from anon, authenticated;
grant all on public.vulcan_entity_blocks_030 to service_role;

-- 033 views de compatibilidade (o furo corrigido ao vivo): base NUNCA publica;
-- _public SELECT apenas.
revoke all on public.vulcan_entity_blocks from anon, authenticated;
grant select on public.vulcan_entity_blocks to service_role;
revoke all on public.vulcan_entity_blocks_public from anon, authenticated;
grant select on public.vulcan_entity_blocks_public to anon, authenticated, service_role;

-- 033 RPCs
revoke all on function public.vulcan_publish_page(text, text) from public, anon, authenticated;
revoke all on function public.vulcan_rollback_page(text, uuid, text) from public, anon, authenticated;
grant execute on function public.vulcan_publish_page(text, text) to service_role;
grant execute on function public.vulcan_rollback_page(text, uuid, text) to service_role;
