-- 054: endurece vulcan_opportunities. A tabela tem RLS ligado e nenhuma policy, mas ficou com grants de SELECT
-- (e os padrões do Supabase) para anon e authenticated. Hoje não devolvem nada; o grant não deve existir.
-- O site público lê só a view vulcan_opportunities_public (grant próprio da 021, mantido, e a view roda com os
-- direitos do dono, então não depende dos grants da tabela). O Worker usa a chave de serviço (service_role, não mexe).
-- Idempotente. Reverter: grant select on public.vulcan_opportunities to anon, authenticated; (não recomendado).
-- Apply-once, só o deployer aplica. Sem tabela, coluna ou policy nova.

revoke all on public.vulcan_opportunities from anon, authenticated;
