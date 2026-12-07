-- 025: semeia vulcan_person_cv e vulcan_entity_axes só com fatos já publicados e suas fontes.
-- Nada inventado: cada linha vem de conteúdo que já estava no perfil/lugar com fonte.
-- Idempotente: NOT EXISTS por (person_id, area, title) e (place_id, kind, label).

-- ============ CV por área ============
-- Tupã Levi (floresta_ativista + earthguardians.org + editor)
insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Arte', 'Artivista', null, null, null, 'Artivista de Águas da Prata (SP).', 'https://rede.florestaativista.org/agente/9326/'
from public.vulcan_people p where p.slug = 'tupa-levi'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Arte' and c.title = 'Artivista');

insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Articulação política', 'Conselheiro Regional de Crews (América do Sul)', 'Earth Guardians', 2019, null, 'Conselheiro Regional de Crews da rede Earth Guardians.', 'https://earthguardians.org/regional-directors/tupa-levi'
from public.vulcan_people p where p.slug = 'tupa-levi'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Articulação política' and c.title like 'Conselheiro Regional%');

insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Articulação política', 'Cofundador', 'Earth Guardians Brasil', 2014, null, 'Cofundou o Earth Guardians Brasil em janeiro de 2014.', 'https://earthguardians.org/regional-directors/tupa-levi'
from public.vulcan_people p where p.slug = 'tupa-levi'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Articulação política' and c.title = 'Cofundador');

insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Comunicação e tecnologia', 'Editor', 'Observatório do Vulcão', null, null, 'Editor do Observatório do Vulcão.', 'informado pelo editor'
from public.vulcan_people p where p.slug = 'tupa-levi'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Comunicação e tecnologia' and c.title = 'Editor');

-- Isadora Alves (blog PRATA ATIVA + editor)
insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Biologia', 'Bióloga', 'Projeto 7K - reflorestamento de área degradada', null, null, 'Bióloga do projeto 7K de reflorestamento de área degradada no município de Águas da Prata (SP).', 'informado pelo editor'
from public.vulcan_people p where p.slug = 'isadora-alves'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Biologia' and c.title = 'Bióloga');

insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Audiovisual', 'Direção de logística', 'Documentário PRATA ATIVA', null, null, 'Diretora de logística do documentário PRATA ATIVA (Águas da Prata, SP).', 'https://oblogdoguardiao.blogspot.com/2025/01/meio-ambiente-prata-ativa-agua-e.html'
from public.vulcan_people p where p.slug = 'isadora-alves'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Audiovisual' and c.title = 'Direção de logística');

insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Arte', 'Residência artística SOS ÁGUAS DA PRATA', null, null, null, 'informado pelo editor'
from public.vulcan_people p where p.slug = 'isadora-alves'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Arte' and c.title like 'Residência artística%');

insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Produção cultural', 'Produtora cultural', null, null, null, 'informado pelo editor'
from public.vulcan_people p where p.slug = 'isadora-alves'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Produção cultural' and c.title = 'Produtora cultural');

-- Joca Garcia (editor, com consentimento)
insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Cultura', 'Anfitrião', 'Espaço Rizoma', null, null, 'Anfitrião do Espaço Rizoma, espaço de oficinas e encontros em Águas da Prata (SP).', 'informado pelo editor, com consentimento'
from public.vulcan_people p where p.slug = 'joca-garcia-rizoma'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Cultura' and c.title = 'Anfitrião');

insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Cultura', 'Agente cultural', null, null, null, null, 'informado pelo editor, com consentimento'
from public.vulcan_people p where p.slug = 'joca-garcia-rizoma'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Cultura' and c.title = 'Agente cultural');

-- Clara Garcia (editor, com consentimento)
insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Cultura', 'Anfitriã', 'Espaço Rizoma', null, null, 'Anfitriã do Espaço Rizoma, espaço de oficinas e encontros em Águas da Prata (SP).', 'informado pelo editor, com consentimento'
from public.vulcan_people p where p.slug = 'clara-garcia-rizoma'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Cultura' and c.title = 'Anfitriã');

insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Cultura', 'Agente cultural', null, null, null, null, 'informado pelo editor, com consentimento'
from public.vulcan_people p where p.slug = 'clara-garcia-rizoma'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Cultura' and c.title = 'Agente cultural');

-- Nanci Ferreira (post público Instagram enviado pelo editor)
insert into public.vulcan_person_cv (person_id, area, title, org, start_year, end_year, description, source)
select p.id, 'Cultura popular', 'Mestra de cultura', null, null, null, 'Mestra de cultura popular.', 'https://www.instagram.com/p/Df2Z8AyGhtR/'
from public.vulcan_people p where p.slug = 'nanci-ferreira'
and not exists (select 1 from public.vulcan_person_cv c where c.person_id = p.id and c.area = 'Cultura popular' and c.title = 'Mestra de cultura');

-- ============ Frentes / eixos (só onde a fonte sustenta) ============
-- Espaço Rizoma (fonte: informado pelo editor)
insert into public.vulcan_entity_axes (place_id, kind, label, description, ord)
select pl.id, 'frente', 'Formação', 'Oficinas e encontros no espaço. Fonte: informado pelo editor.', 0
from public.vulcan_places pl where pl.name = 'Espaço Rizoma' and pl.city = 'Águas da Prata'
and not exists (select 1 from public.vulcan_entity_axes a where a.place_id = pl.id and a.kind = 'frente' and a.label = 'Formação');

insert into public.vulcan_entity_axes (place_id, kind, label, description, ord)
select pl.id, 'frente', 'Agricultura e território', 'Recebeu do MDA dois quintais produtivos. Fonte: informado pelo editor.', 1
from public.vulcan_places pl where pl.name = 'Espaço Rizoma' and pl.city = 'Águas da Prata'
and not exists (select 1 from public.vulcan_entity_axes a where a.place_id = pl.id and a.kind = 'frente' and a.label = 'Agricultura e território');

-- Guardiões da Terra (fontes: Rede Floresta Ativista, posts públicos, resultado oficial SCEIC-SP)
insert into public.vulcan_entity_axes (place_id, kind, label, description, ord)
select pl.id, 'frente', 'Água e território', 'Movimento intergeracional em defesa da Terra, da água, do ar e do clima. Fonte: Rede Floresta Ativista (perfil público).', 0
from public.vulcan_places pl where pl.name = 'Guardiões da Terra' and pl.city = 'Águas da Prata'
and not exists (select 1 from public.vulcan_entity_axes a where a.place_id = pl.id and a.kind = 'frente' and a.label = 'Água e território');

insert into public.vulcan_entity_axes (place_id, kind, label, description, ord)
select pl.id, 'frente', 'Formação', 'Educação ambiental e protagonismo da juventude; projeto Escola de Guardiões. Fonte: Rede Floresta Ativista (perfil público).', 1
from public.vulcan_places pl where pl.name = 'Guardiões da Terra' and pl.city = 'Águas da Prata'
and not exists (select 1 from public.vulcan_entity_axes a where a.place_id = pl.id and a.kind = 'frente' and a.label = 'Formação');

-- Casa Ninja Poços de Caldas (fontes: referências jornalísticas + envio do editor)
insert into public.vulcan_entity_axes (place_id, kind, label, description, ord)
select pl.id, 'frente', 'Formação', 'Oficinas e encontros na casa-sede da Minas NINJA. Fonte: referências jornalísticas e envio do editor.', 0
from public.vulcan_places pl where pl.name = 'Casa Ninja Poços de Caldas (Minas NINJA)' and pl.city = 'Poços de Caldas'
and not exists (select 1 from public.vulcan_entity_axes a where a.place_id = pl.id and a.kind = 'frente' and a.label = 'Formação');

insert into public.vulcan_entity_axes (place_id, kind, label, description, ord)
select pl.id, 'frente', 'Audiovisual', 'Produção audiovisual da rede Fora do Eixo / Mídia NINJA. Fonte: referências jornalísticas.', 1
from public.vulcan_places pl where pl.name = 'Casa Ninja Poços de Caldas (Minas NINJA)' and pl.city = 'Poços de Caldas'
and not exists (select 1 from public.vulcan_entity_axes a where a.place_id = pl.id and a.kind = 'frente' and a.label = 'Audiovisual');

-- Não semeado: 'Cultura e memória' (o mock da UI usava, mas nenhuma fonte sustenta nos lugares atuais).
