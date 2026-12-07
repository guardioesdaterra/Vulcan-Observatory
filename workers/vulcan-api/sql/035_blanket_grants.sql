-- 035: revoke geral (idempotente) do que o deployer corrigiu ao vivo em 07/12/2026 depois
-- de 034: restos antigos (pre-029) ainda davam INSERT/UPDATE/DELETE a anon/authenticated em
-- 7 tabelas RLS e em 8 views *_public auto-atualizaveis (que furam RLS - furo real via anon
-- key), alem de EXECUTE na trigger fn vulcan_places_touch.
--
-- Regra final: em TODOS os objetos vulcan% do schema public, anon/authenticated ficam so
-- com o SELECT que ja tinham (views *_public); todo privilegio de escrita some. Funcoes
-- vulcan% ficam com EXECUTE so para service_role. Loop sobre o catalogo = cobre inclusive
-- objetos futuros se a migracao for rerodada. Revoke/grant sao idempotentes.

do $$
declare r record;
begin
  -- Tabelas (inclui RLS tables): tiram todos os privilegios de escrita, mantem SELECT.
  for r in (
    select c.relname as name
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and c.relname like 'vulcan%'
  ) loop
    execute format('revoke insert, update, delete, truncate, references, trigger on public.%I from anon, authenticated', r.name);
  end loop;

  -- Views (inclui as *_public auto-atualizaveis): mesma coisa, sem TRUNCATE (nao se aplica).
  for r in (
    select c.relname as name
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('v', 'm') and c.relname like 'vulcan%'
  ) loop
    execute format('revoke insert, update, delete, references, trigger on public.%I from anon, authenticated', r.name);
  end loop;

  -- Funcoes (RPCs e trigger fns): EXECUTE so para service_role.
  for r in (
    select p.oid::regprocedure::text as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'vulcan%'
  ) loop
    execute format('revoke all on function %s from public, anon, authenticated', r.sig);
    execute format('grant execute on function %s to service_role', r.sig);
  end loop;
end $$;
