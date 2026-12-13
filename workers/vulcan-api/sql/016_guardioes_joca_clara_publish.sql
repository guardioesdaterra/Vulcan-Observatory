-- 016: Guardiões da Terra publicado com fatos de fontes públicas (editor pediu 06/12 19:13);
--      Joca Garcia e Clara Garcia aprovados (editor informou consentimento, 19:13);
--      Nanci Ferreira: novas pistas de identidade registradas, segue PENDENTE.

update public.vulcan_places set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  url = 'https://instagram.com/earthguardians_br',
  description = 'Grupo de Águas da Prata (SP) da rede internacional Earth Guardians, cofundado em janeiro de 2014 - um dos primeiros fora dos Estados Unidos. Movimento intergeracional em defesa da Terra, da água, do ar e do clima, com protagonismo da juventude; criou o projeto Escola de Guardiões (#SchoolOfGuardians) em 2017. Selecionado no edital Fomento CultSP PNAB/PNCV nº 47/2024 e pré-certificado como Ponto de Cultura pela Secretaria da Cultura, Economia e Indústria Criativa do Estado de São Paulo (2025).',
  tags = '["ponto de cultura","juventude","clima","educação ambiental"]'::jsonb,
  sources = '[
    {"system":"instagram","url":"https://www.instagram.com/p/Df64y_lEdZj/","license":"post público @minasninja, 19/11/2026 - card nominal verificado via viewer","collected_at":"2026-12-06"},
    {"system":"web","url":"https://www.earthguardians.org/regional-directors/tupa-levi","license":"site oficial Earth Guardians","collected_at":"2026-12-06"},
    {"system":"web","url":"https://storageproac.blob.core.windows.net/uploads/2025/08/RESULTADO%20FINAL%20DA%20PR%C3%89-CERTIFICA%C3%87%C3%83O_1755260619645.pdf","license":"resultado oficial SCEIC-SP, edital CultSP PNAB/PNCV 47/2024","collected_at":"2026-12-06"},
    {"system":"web","url":"https://storageproac.blob.core.windows.net/uploads/2025/08/RESULTADO%20FINAL%20DA%20ETAPA%20DE%20PREMIA%C3%87%C3%83O%2047_2024_1755260622980.pdf","license":"resultado oficial SCEIC-SP, edital CultSP PNAB/PNCV 47/2024 - apto ao recebimento da premiação","collected_at":"2026-12-06"},
    {"system":"web","url":"https://pt.linkedin.com/posts/igor-b-benevides_hoje-tive-a-oportunidade-de-participar-da-activity-7157473806708572161-p1VZ","license":"post público LinkedIn (2024) - confirma handle @earthguardians_br e 10 anos do grupo","collected_at":"2026-12-06"},
    {"system":"web","url":"https://www.glartent.com/BR/%3F%3FGuas-da-Prata/488096491305154/Guardi%C3%B5es-da-Terra---Earth-Guardians-BR-%23escoladeguardi%C3%B5es","license":"auto-descrição do coletivo (espelho de página pública)","collected_at":"2026-12-06"}
  ]'::jsonb,
  review_note = coalesce(review_note,'') || ' APROVADO 06/12: texto apenas com fatos de fontes públicas (Earth Guardians oficial, resultados oficiais CultSP 47/2024, LinkedIn, auto-descrição). IG @earthguardians_br verificado via post LinkedIn de terceiro. Editor citou texto "Sobre" no site Florestas Vivas e no Mapa da Cultura - NÃO localizados (mapa.cultura.gov.br tem 2 registros "Guardiões da Terra" sem descrição); pedir URL. Pedido de texto próprio do editor segue bem-vindo.',
  updated_at = now()
where import_key = 'admin:guardioes-da-terra';

update public.vulcan_people set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  bio_pt = 'Anfitrião do Espaço Rizoma, espaço de oficinas e encontros em Águas da Prata (SP).',
  sources = '[{"system":"editor","license":"informado pelo editor, com consentimento","collected_at":"2026-12-06"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' APROVADO 06/12: editor informou (19:13) que Joca e Clara consentiram em ser listados; são quem descreveu o Espaço Rizoma.',
  updated_at = now()
where slug = 'joca-garcia-rizoma';

update public.vulcan_people set
  status = 'approved', reviewed_at = now(), reviewed_by = 'editor',
  bio_pt = 'Anfitriã do Espaço Rizoma, espaço de oficinas e encontros em Águas da Prata (SP).',
  sources = '[{"system":"editor","license":"informado pelo editor, com consentimento","collected_at":"2026-12-06"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' APROVADO 06/12: editor informou (19:13) que Joca e Clara consentiram em ser listados.',
  updated_at = now()
where slug = 'clara-garcia-rizoma';

update public.vulcan_people set
  review_note = coalesce(review_note,'') || ' PISTAS 06/12: Nanci Ferreira é presidente da Associação Socio Cultural da Estação da Cascata (ASCEC, Águas da Prata-SP, desde 2017 - CNPJ público); citada como ambientalista de Águas da Prata em post LinkedIn sobre a Virada Climática (2024). NÃO consta nos 36.319 registros dos resultados PNAB-MG 2024-2026 nem no CultSP 47/2024. Verbete Itaú Cultural "Nanci Ferreira" é OUTRA pessoa (artes plásticas, anos 1980). Prêmio "1º lugar PNAB/Proac/CultSP" ainda sem fonte; checar demais editais SP. Segue pendente.',
  updated_at = now()
where slug = 'nanci-ferreira';
