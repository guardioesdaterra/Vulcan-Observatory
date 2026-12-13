-- 015: Espaço Rizoma atualizado com fatos informados pelo editor (voz, 06/12 19:11) e publicado.
--   O Instagram do espaço não existe mais -> removido como fonte (nunca houve link salvo; nota de busca de IG descartada).
--   Endereço de rua do agregador removido do texto público (guardrail: sem endereços).
--   Joca Garcia e Clara Garcia: sobrenomes fornecidos pelo editor (19:12); seguem PENDENTES
--   (sem fonte pública que os ligue ao espaço). Clara já existia; Joca criado aqui como rascunho.

update public.vulcan_places set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  description = 'Espaço onde acontecem oficinas e encontros em Águas da Prata (SP), na divisa SP/MG. Recebeu uma reunião da superintendência de São Paulo do Ministério do Desenvolvimento Agrário (MDA) com movimentos sociais e ganhou do próprio MDA dois quintais produtivos.',
  tags = '["espaço cultural","oficinas","encontros","quintais produtivos"]'::jsonb,
  sources = '[{"system":"editor","license":"informado pelo editor","collected_at":"2026-12-06"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' APROVADO 06/12: fatos informados pelo editor (oficinas/encontros; reunião da superintendência SP do MDA com movimentos sociais; dois quintais produtivos do MDA). Instagram oficial não existe mais - não usar. Endereço do agregador (R. Manoel Diogo) mantido fora do texto público. Anfitriões Joca e Clara Garcia seguem pendentes, sem fonte pública.',
  updated_at = now()
where import_key = 'admin:espaco-rizoma-aguas-da-prata';

insert into public.vulcan_people (slug, display_name, bio_pt, roles, city, links, sources, status, origin, review_note) values
('joca-garcia-rizoma', 'Joca Garcia',
 'Anfitrião do Espaço Rizoma (Águas da Prata), segundo o editor. Sem confirmação em fontes públicas até 2026-12-06.',
 array['anfitrião','agente cultural'], 'Águas da Prata',
 '[]'::jsonb, '[]'::jsonb,
 'pending','admin','UNCONFIRMED - nome e sobrenome fornecidos pelo editor (06/12). Nenhuma fonte pública liga Joca Garcia ao Espaço Rizoma. Não aprovar sem fonte ou consentimento confirmado.')
on conflict (slug) do nothing;

update public.vulcan_people set
  review_note = coalesce(review_note,'') || ' Sobrenome Garcia confirmado pelo editor em 06/12 (voz). Segue pendente: sem fonte pública ligando Clara Garcia ao Espaço Rizoma.',
  updated_at = now()
where slug = 'clara-garcia-rizoma';
