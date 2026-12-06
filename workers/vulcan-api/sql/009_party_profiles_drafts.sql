-- =====================================================================================
-- 009: Party profiles research drafts (user-trimmed list, 2026-12-06).
-- All people rows are status 'pending' (admin approval required before anything is public).
-- Guardrails honored: public citable sources only; no phones/addresses/family details;
-- ambiguous identities carry review_note = UNCONFIRMED and must not be approved as-is.
-- Also two place drafts (Espaço Rizoma, Casa Nós) and one movement draft (Rara é a Vida).
-- 007 was repaired live by the deployer; this file is additive only.
-- =====================================================================================

insert into public.vulcan_people (slug, display_name, bio_pt, roles, city, links, sources, status, origin, review_note) values
('eloa-souza', 'Eloá Souza',
 'Editora jornalística da Minas NINJA e organizadora do Clímax em Minas Gerais. Produtora cultural, gestora de redes sociais e co-fundadora do Circuito Cultural Canastra Rio Grande. Formada em Comunicação Social (UEMG).',
 array['editora jornalística','produtora cultural','comunicação'], 'Vargem Grande do Sul (SP)',
 '[{"label":"Perfil no especial Clímax (Mídia NINJA)","url":"https://midianinja.org/especial/climax/climax-1/"}]'::jsonb,
 '[{"system":"web","url":"https://midianinja.org/especial/climax/climax-1/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://florestaativista.org/casa-ninja-tiradentes-inicia-2026-como-polo-de-articulacao-cultural-e-climatica/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://florestaativista.org/a-caatinga-falando-para-o-mundo-climax-participa-de-expedicao-que-destaca-protagonismo-dos-saberes-populares-na-luta-climatica/","license":"editorial","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','FOUND - identidade confirmada por múltiplas fontes editoriais (Mídia NINJA, Floresta Ativista).'),
('carol-gatti', 'Carol Gatti',
 'Escritora e educadora. Conduziu a oficina de Escrita Criativa do Festival Corpo, Arte e Saberes (Galpão das Artes, Poços de Caldas, 2026).',
 array['escritora','educadora'], 'Poços de Caldas',
 '[]'::jsonb,
 '[{"system":"web","url":"https://pocoscom.com/festival-corpo-arte-e-saberes-amplia-vozes-femininas-e-promove-reflexao-sobre-corpos-e-identidades/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://pousadaicaraipocos.com.br/2026/09/17/festival-corpo-arte-e-saberes-2026-em-pocos-de-caldas-programacao-oficinas-e-dicas-de-hospedagem/","license":"editorial","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','FOUND - citada como escritora e educadora na cobertura do festival (PoçosCom).'),
('tassio-lopes', 'Tassio Lopes',
 'Produtor cultural, videomaker e fotógrafo. Foi articulador da rede Fora do Eixo e produtor do Coletivo Goma (Uberlândia). Coberturas fotográficas publicadas na Mídia NINJA (crédito "Tassio Lopes / Mídia NINJA").',
 array['produtor cultural','videomaker','fotógrafo'], 'Passos',
 '[{"label":"LinkedIn público","url":"https://linkedin.com/in/tassio-lopes-2407a5174"}]'::jsonb,
 '[{"system":"web","url":"https://linkedin.com/in/tassio-lopes-2407a5174","license":"perfil público","collected_at":"2026-12-06"},{"system":"web","url":"https://midianinja.org/vitoria-historica-comunidade-dos-jeronimos-de-passos-e-reconhecida-como-territorio-quilombola/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://midianinja.org/casa-volante-espaco-cultural-no-sul-de-minas-pega-fogo-e-comunidade-se-mobiliza-para-ajudar/","license":"editorial","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','FOUND - profissão e créditos fotográficos na Mídia NINJA confirmam a atuação.'),
('pamela-nogueira', 'Pamela Nogueira',
 'Psicóloga clínica e psicanalista em Poços de Caldas. Participação no Movimento Rara é a Vida informada pelo editor (não confirmada em fontes públicas).',
 array['psicanalista','ativista'], 'Poços de Caldas',
 '[]'::jsonb,
 '[{"system":"web","url":"https://linkedin.com/in/pamela-nogueira-da-silveira-874386301","license":"perfil público","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','CANDIDATE - perfil público "Pamela Nogueira da Silveira" (psicologia/psicanálise, Poços de Caldas) combina com a descrição do editor, mas a identidade e o vínculo com o Rara é a Vida são UNCONFIRMED. Não aprovar sem confirmação do editor.'),
('isadora-cristina', 'Isadora Cristina',
 'Professora, bióloga, artista circense, produtora cultural e diretora de logística (descrição fornecida pelo editor; confirmação pública pendente).',
 array['professora','bióloga','artista circense','produtora cultural'], 'Poços de Caldas',
 '[]'::jsonb,
 '[{"system":"web","url":"https://linkedin.com/in/isadora-cristina-alves-silva-018ab2344","license":"perfil público","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','AMBIGUOUS - UNCONFIRMED. Há várias "Isadora Cristina" na região; a candidata mais próxima (Isadora Cristina Alves Silva: bióloga, arte-educadora, professora em Poços de Caldas) não confirma artista circense nem diretora de logística. Não anexar dados de estranhos; não aprovar sem confirmação do editor.'),
('nanci-ferreira', 'Nanci Ferreira',
 'Mestra de cultura (descrição fornecida pelo editor: premiada em 1º lugar em edital estadual PNAB / Proac / CultSP). Nenhuma fonte pública localizada até 2026-12-06.',
 array['mestra de cultura'], null,
 '[]'::jsonb, '[]'::jsonb,
 'pending','admin','NOT FOUND - única "Nanci Ferreira Lessa" localizada em fontes públicas é articuladora do MEC na Bahia (pessoa diferente; não anexar). A premiação PNAB/Proac/CultSP citada pelo editor não apareceu nas buscas; a coleta dos resultados estaduais PNAB SP/MG pode resolvê-la. Não aprovar sem fonte.'),
('evila-dos-anjos', 'Évila dos Anjos',
 'Integrante da Cia. Nós de Teatro (Poços de Caldas), que inaugurou a Casa Nós em 6 de dezembro de 2026. O grupo cria espetáculos, oficinas de teatro, performances e projetos entre linguagens.',
 array['artista cênica','produtora cultural'], 'Poços de Caldas',
 '[]'::jsonb,
 '[{"system":"web","url":"https://pocosdecaldas.mg.gov.br/noticias/cia-nos-de-teatro-inaugura-casa-nos-espaco-colaborativo-que-reune-artistas-e-iniciativas-culturais-de-pocos-de-caldas-e-regiao/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://tvpocos.com.br/cia-nos-de-teatro-inaugura-casa-nos-11-anos-de-resistencia-artistica-ganham-endereco-fixo-em-pocos-de-caldas/","license":"editorial","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','FOUND - nome citada como integrante da Cia. Nós de Teatro na cobertura da inauguração da Casa Nós.'),
('gilbao-leeu', 'Gilbão Leeu',
 'Integrante da Cia. Nós de Teatro (Poços de Caldas), que inaugurou a Casa Nós em 6 de dezembro de 2026.',
 array['artista cênico','produtor cultural'], 'Poços de Caldas',
 '[]'::jsonb,
 '[{"system":"web","url":"https://tvpocos.com.br/cia-nos-de-teatro-inaugura-casa-nos-11-anos-de-resistencia-artistica-ganham-endereco-fixo-em-pocos-de-caldas/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://brandnews.com.br/noticia/22128/cia-nos-de-teatro-inaugura-casa-11-anos-resistencia-artistica-ganham-endereco-fixo-em","license":"editorial","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','FOUND - "Gilbão" do editor corresponde a Gilbão Leeu nas fontes; sobrenome confirmado pela cobertura.'),
('clara-garcia-rizoma', 'Clara Garcia',
 'Anfitriã do Espaço Rizoma (Águas da Prata), segundo o editor. Sem confirmação em fontes públicas até 2026-12-06.',
 array['anfitriã','agente cultural'], 'Águas da Prata',
 '[]'::jsonb, '[]'::jsonb,
 'pending','admin','UNCONFIRMED - nome comum; nenhuma fonte pública liga Clara Garcia ao Espaço Rizoma. Não aprovar sem confirmação do editor.')
on conflict (slug) do nothing;

insert into public.vulcan_places (import_key, kind, name, city, scope, url, description, tags, sources, status, audit, origin, review_note) values
('admin:casa-nos-pocos', 'espaco_cultural', 'Casa Nós', 'Poços de Caldas', 'plateau', null,
 'Espaço colaborativo da Cia. Nós de Teatro (Évila dos Anjos, Danielle Vilas Boas, Gilbão Leeu e Laiene Belmonte), inaugurado em 6 de dezembro de 2026. Reúne artistas e iniciativas culturais de Poços de Caldas e região; a companhia soma 11 anos de atuação em espetáculos, oficinas e performances.',
 '["teatro","espaço cultural","companhia"]'::jsonb,
 '[{"system":"web","url":"https://pocosdecaldas.mg.gov.br/noticias/cia-nos-de-teatro-inaugura-casa-nos-espaco-colaborativo-que-reune-artistas-e-iniciativas-culturais-de-pocos-de-caldas-e-regiao/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://tvpocos.com.br/cia-nos-de-teatro-inaugura-casa-nos-11-anos-de-resistencia-artistica-ganham-endereco-fixo-em-pocos-de-caldas/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://www.jornalmantiqueira.com.br/2026/12/04/cia-nos-de-teatro-inaugura-casa-nos-espaco-colaborativo-que-reune-artistas-e-iniciativas-culturais-de-pocos-de-caldas-e-regiao/","license":"editorial","collected_at":"2026-12-06"}]'::jsonb,
 'pending','unreviewed','admin','DRAFT - fontes fortes (prefeitura + 3 veículos locais). Endereço não publicado nas fontes; geocodificação pendente de confirmação do editor.'),
('admin:espaco-rizoma-aguas-da-prata', 'espaco_cultural', 'Espaço Rizoma', 'Águas da Prata', 'plateau', null,
 'Espaço cultural no Bairro da Cascata, Águas da Prata (SP), na divisa SP/MG (endereço citado: R. Manoel Diogo, 119). Recebe encontros comunitários e culturais. Anfitriões informados pelo editor: Joca e Clara Garcia (não confirmados em fontes públicas).',
 '["espaço cultural","cascata","comunidade"]'::jsonb,
 '[{"system":"web","url":"https://www.ngos1.com/BR/%3F%3FGuas-da-Prata/282598425526988/SOS---Servi%C3%A7o-de-Obras-Sociais","license":"agregador","collected_at":"2026-12-06"}]'::jsonb,
 'pending','unreviewed','admin','WEAK SOURCE - única fonte pública é um agregador reproduzindo post do SOS Águas da Prata (com endereço). "Espaço Rizoma" de Recife (saúde mental) é OUTRA organização - não usar. Pedir ao editor o Instagram/site oficial antes de aprovar.'),
('admin:movimento-rara-e-a-vida', 'agente_cultural', 'Movimento Rara é a Vida – Zona Sul', 'Poços de Caldas', 'plateau', 'https://instagram.com/rara_e_a_vida',
 'Movimento socioambiental de moradores da Zona Sul de Poços de Caldas contra a mineração de terras raras no planalto (projeto Colossus, Viridis Mineração). Atua em reuniões com o poder público, protocolos de cobrança e mobilizações como o Ato Regional "Rara é a Vida" (12/12/2026).',
 '["movimento social","terras raras","meio ambiente","zona sul"]'::jsonb,
 '[{"system":"web","url":"https://pocosdecaldas.mg.gov.br/noticias/comite-de-terras-raras-da-prefeitura-realiza-nova-reuniao-com-participacao-do-movimento-rara-e-a-vida/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://g1.globo.com/mg/sul-de-minas/noticia/2026/09/10/moradores-entregam-propostas-a-prefeitura-e-pedem-revisao-de-processo-de-licenciamento-de-terras-raras-em-mg.ghtml","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://pocosja.com.br/noticia/cidade/2026/10/29/dois-anos-de-silencio-movimento-denuncia-omissao-da-prefeitura-sobre-mineracao-de-terras-raras/","license":"editorial","collected_at":"2026-12-06"},{"system":"web","url":"https://brandnews.com.br/noticia/22140/em-defesa-do-futuro-movimentos-preparam-passeata-pedindo-anulacao-de-certidao-e-suspensao","license":"editorial","collected_at":"2026-12-06"}]'::jsonb,
 'pending','unreviewed','admin','DRAFT - fontes fortes. Instagram @rara_e_a_vida citado no reel da Minas NINJA (confirmar URL com o editor). Pedido do editor: claim do perfil daria ao reivindicador aprovado o editor click-and-drag - ver nota de design no relatório.')
on conflict (import_key) do nothing;
