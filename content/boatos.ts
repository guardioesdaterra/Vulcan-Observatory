// Checagem viva dos boatos: the claims most repeated about the rare earth projects on the Poços de Caldas plateau.
// Every entry lists who says it and who disputes or qualifies it, each with a link and a date. Read on 07/12/2026.
// Status is about the claim as worded: confirmada (primary documents agree), em disputa (sources of weight disagree),
// sem fonte (no public document found that backs the number or the statement).
export type BoatoStatus = 'confirmada' | 'disputa' | 'sem-fonte'
export type BoatoCat = 'empregos' | 'radioatividade' | 'agua' | 'licenca' | 'tecnologia' | 'economia'
export interface BoatoSrc { who: string; whoEn: string; pt: string; en: string; url: string; date: string; dateEn: string }
export interface Boato {
  id: string; cat: BoatoCat; status: BoatoStatus
  pt: string; en: string; spt: string; sen: string
  yes: BoatoSrc[]; no: BoatoSrc[]
  yesNote?: { pt: string; en: string }
}

export const BOATOS_READ = '07/12/2026'
export const BOATO_CATS: { id: BoatoCat; pt: string; en: string }[] = [
  { id: 'empregos', pt: 'Empregos', en: 'Jobs' },
  { id: 'radioatividade', pt: 'Radioatividade', en: 'Radioactivity' },
  { id: 'agua', pt: 'Água', en: 'Water' },
  { id: 'licenca', pt: 'Licenciamento', en: 'Licensing' },
  { id: 'tecnologia', pt: 'Tecnologia', en: 'Technology' },
  { id: 'economia', pt: 'Dinheiro e território', en: 'Money and territory' },
]
export const BOATO_STATUS: Record<BoatoStatus, { pt: string; en: string; dpt: string; den: string }> = {
  confirmada: { pt: 'Confirmada', en: 'Confirmed', dpt: 'Os documentos primários e as partes concordam.', den: 'Primary documents and the parties agree.' },
  disputa: { pt: 'Em disputa', en: 'Disputed', dpt: 'Fontes com peso discordam. As duas versões estão citadas.', den: 'Sources of weight disagree. Both versions are cited.' },
  'sem-fonte': { pt: 'Sem fonte', en: 'No source', dpt: 'Nenhum documento público encontrado sustenta o número ou a afirmação.', den: 'No public document found backs the number or the statement.' },
}

const S = (who: string, whoEn: string, pt: string, en: string, url: string, date: string, dateEn = date): BoatoSrc => ({ who, whoEn, pt, en, url, date, dateEn })

const U = {
  g1ViridisSolvay: 'https://g1.globo.com/mg/sul-de-minas/noticia/2026/11/04/mineradora-australiana-negocia-70percent-da-producao-de-terras-raras-de-mina-do-sul-de-mg-para-grupo-europeu.ghtml',
  orbite: 'https://news.orbite-ats.com.br/noticias/viridis-colossus-emprego-obra-operacao-pocos-de-caldas-novembro-2026',
  pjEmpregos: 'https://pocosja.com.br/noticia/politica/2026/11/09/terras-raras-prefeitura-nao-tem-estudos-proprios-estimativa-de-arrecadacao-nem-levantamento-de-produtores-rurais-afetados/',
  ansn: 'https://www.gov.br/ird/pt-br/assuntos/noticias/noticias-2025/esclarecimento-sobre-empreendimentos-de-mineracao-de-terras-raras-em-pocos-de-caldas',
  g1Juiza: 'https://g1.globo.com/mg/sul-de-minas/noticia/2026/06/01/justica-federal-manda-autoridade-de-seguranca-nuclear-reavaliar-risco-radiologico-em-projetos-de-mineracao-no-sul-de-minas.ghtml',
  pjAcp: 'https://pocosja.com.br/noticia/cidade/2026/09/10/acao-civil-publica-questiona-licenciamento-de-terras-raras-em-pocos-e-regiao/',
  metropoles: 'https://www.metropoles.com/minas-gerais/mpf-pede-freio-em-projetos-de-terras-raras-por-duvidas-sobre-radioatividade',
  viridisSite: 'https://viridisbrasil.com.br/',
  pjViridisMpf: 'https://pocosja.com.br/noticia/economia/2025/11/26/viridis-contesta-apontamentos-do-mpf-e-reafirma-viabilidade-tecnica-do-projeto-em-pocos/',
  mpf: 'https://www.mpf.mp.br/o-mpf/unidades/pr-mg/noticias/mpf-recomenda-a-retirada-de-pauta-de-votacao-de-processos-de-licenciamento-sobre-terras-raras-em-mg',
  ibama: 'https://www.gov.br/secretariageral/pt-br/dialogos/parcerias/terras-raras-documentos/doc3.pdf',
  g1Ibama: 'https://g1.globo.com/mg/sul-de-minas/noticia/2026/08/11/ibama-alerta-para-impactos-acumulativos-da-extracao-de-terras-raras-no-sul-de-mg-e-recomenda-avaliacao-conjunta-dos-projetos.ghtml',
  mongabay: 'https://brasil.mongabay.com/2026/12/busca-por-terras-raras-avanca-em-minas-gerais-sob-riscos-de-contaminacao/',
  bdf: 'https://www.brasildefato.com.br/2025/09/09/mineracao-de-terras-raras-pode-ampliar-escassez-de-agua-em-pocos-de-caldas-mg/',
  g1Copam: 'https://g1.globo.com/mg/sul-de-minas/noticia/2025/12/19/copam-aprova-licenciamento-ambiental-para-exploracao-de-terras-raras-em-mg.ghtml',
  g1Caldeira: 'https://g1.globo.com/mg/sul-de-minas/noticia/2026/10/01/projeto-caldeira-sul-de-minas.ghtml',
  g1Transfere: 'https://g1.globo.com/mg/sul-de-minas/noticia/2026/10/13/justica-federal-transfere-para-justica-estadual-acao-que-pede-suspensao-de-licenciamento-de-exploracao-de-terras-raras-em-mg.ghtml',
  pjCamara: 'https://pocosja.com.br/noticia/meio-ambiente/2026/08/01/mina-a-300-metros-de-casas-e-escolas-camara-pede-revisao-de-localizacao-do-projeto-de-terras-raras/',
  pjResposta: 'https://pocosja.com.br/noticia/meio-ambiente/2026/08/17/em-resposta-a-camara-viridis-diz-que-vai-priorizar-outras-frentes-de-lavra-antes-da-zona-sul/',
  pjBrasilMineral: 'https://brasilmineral.com.br/revistas/462/os-diferenciais-da-viridis-no-segmento-de-terras-raras',
  viridisDeck: 'https://viridismining.com.au/wp-content/uploads/2024/12/VMM_Company_Presentation_May_2024.pdf',
  cfem: 'https://www.pocospost.com/cfem-vereador-questiona-baixa-arrecadacao-mineral-em-pocos',
  agenda: 'https://terravivaaguarara.org/reivindicacoes',
}

export const BOATOS: Boato[] = [
  {
    id: 'empregos-2mil-600', cat: 'empregos', status: 'disputa',
    pt: 'O Colossus vai gerar 2 mil empregos na obra e 600 na operação.',
    en: 'Colossus will create 2,000 jobs during construction and 600 in operation.',
    spt: 'Os números são projeções da própria Viridis. A construção ainda depende de financiamento e da decisão final de investimento. A prefeitura informou à Câmara que não tem estudo próprio sobre empregos nem sobre o saldo líquido, que inclui agricultura familiar, turismo rural e cafés especiais.',
    sen: 'The numbers are projections by Viridis itself. Construction still depends on financing and the final investment decision. The city government told the Council it has no study of its own on jobs or on the net balance, which includes family farming, rural tourism and specialty coffee.',
    yes: [
      S('Viridis, via g1', 'Viridis, via g1', 'Segundo a empresa, a fase de construção deve gerar cerca de 2 mil empregos diretos e a operação, 600 postos diretos.', 'According to the company, construction should create about 2,000 direct jobs and operation 600 direct positions.', U.g1ViridisSolvay, '04/11/2026', '4 Nov 2026'),
      S('Viridis, via Orbite News', 'Viridis, via Orbite News', 'O diretor-executivo repetiu os números em entrevista de 11 de novembro. A construção ainda depende de financiamento e da decisão final de investimento.', 'The chief executive repeated the numbers in an interview on 11 November. Construction still depends on financing and the final investment decision.', U.orbite, '12/11/2026', '12 Nov 2026'),
    ],
    no: [
      S('Secretaria de Meio Ambiente de Poços, via Poços Já', 'Poços city environment office, via Poços Já', 'Em ofício à Comissão de Terras Raras, a prefeitura diz que não tem estudo sobre perda de postos na agricultura familiar, no turismo rural e nos cafés especiais, nem sobre o saldo líquido de empregos.', 'In a letter to the Rare Earths Committee, the city says it has no study on job losses in family farming, rural tourism and specialty coffee, nor on the net job balance.', U.pjEmpregos, '09/11/2026', '9 Nov 2026'),
    ],
  },
  {
    id: 'empregos-mil-4a5mil', cat: 'empregos', status: 'sem-fonte',
    pt: 'Poços de Caldas terá cerca de mil empregos diretos e de 4 a 5 mil indiretos.',
    en: 'Poços de Caldas will have about 1,000 direct jobs and 4,000 to 5,000 indirect jobs.',
    spt: 'A própria prefeitura escreveu que as estimativas se baseiam nas projeções anunciadas pelas empresas, com fator de até cinco empregos indiretos por direto, e que não são resultado de estudo técnico do município.',
    sen: 'The city itself wrote that the estimates rest on projections announced by the companies, with a factor of up to five indirect jobs per direct one, and are not the result of a technical study by the municipality.',
    yes: [
      S('Poder Executivo de Poços, via Poços Já', 'Poços executive branch, via Poços Já', 'Os números de cerca de mil empregos diretos e 4 a 5 mil indiretos foram divulgados pelo Executivo.', 'The figures of about 1,000 direct and 4,000 to 5,000 indirect jobs were published by the executive branch.', U.pjEmpregos, '09/11/2026', '9 Nov 2026'),
    ],
    no: [
      S('Secretaria de Meio Ambiente de Poços, via Poços Já', 'Poços city environment office, via Poços Já', 'O ofício afirma que os números não constituem resultado de estudo técnico próprio do município.', 'The letter states the numbers are not the result of a technical study by the municipality.', U.pjEmpregos, '09/11/2026', '9 Nov 2026'),
    ],
  },
  {
    id: 'empregos-80pct-locais', cat: 'empregos', status: 'sem-fonte',
    pt: 'Mais de 80% das vagas serão de moradores de Poços de Caldas.',
    en: 'More than 80% of the jobs will go to residents of Poços de Caldas.',
    spt: 'A Viridis estima mais de 80%. A prefeitura informou que não há percentual definido de vagas para moradores locais. Não existe compromisso formal com esse número.',
    sen: 'Viridis estimates more than 80%. The city said no percentage of jobs for local residents has been set. There is no formal commitment to that number.',
    yes: [
      S('Viridis, via Orbite News', 'Viridis, via Orbite News', 'A empresa diz que pretende priorizar a mão de obra de Poços e estima que mais de 80% dos profissionais venham do município. Cerca de 40 técnicos estão em capacitação.', 'The company says it intends to prioritize Poços labor and estimates that more than 80% of its staff will come from the city. About 40 technicians are in training.', U.orbite, '12/11/2026', '12 Nov 2026'),
    ],
    no: [
      S('Secretaria de Meio Ambiente de Poços, via Poços Já', 'Poços city environment office, via Poços Já', 'A prefeitura informa que não há percentual definido de vagas para moradores locais e que a expectativa é priorizar a mão de obra da cidade.', 'The city says no percentage of jobs for local residents has been set and that the expectation is to prioritize the city workforce.', U.pjEmpregos, '09/11/2026', '9 Nov 2026'),
    ],
  },
  {
    id: 'rad-tragedia-nuclear', cat: 'radioatividade', status: 'sem-fonte',
    pt: 'Uma tragédia nuclear está a caminho em Poços de Caldas.',
    en: 'A nuclear disaster is coming to Poços de Caldas.',
    spt: 'Nenhum documento público encontrado afirma isso. A ANSN chamou de incorreta a informação sobre um suposto risco de tragédia radioativa. O MPF e a Justiça Federal não falam em tragédia: pedem parecer conclusivo da ANSN sobre a radioatividade dos resíduos antes de o licenciamento avançar.',
    sen: 'No public document found says this. ANSN called the information about an alleged radioactive disaster incorrect. MPF and the Federal Court do not speak of a disaster: they ask for a conclusive ANSN opinion on the radioactivity of the waste before licensing moves forward.',
    yes: [],
    yesNote: { pt: 'Nenhum documento oficial, parecer ou decisão encontrado usa essa afirmação.', en: 'No official document, opinion or ruling found makes this statement.' },
    no: [
      S('ANSN (Autoridade Nacional de Segurança Nuclear)', 'ANSN (National Nuclear Safety Authority)', 'O comunicado esclarece informações incorretas que circulam sobre um suposto risco de tragédia radioativa e diz que os níveis nos materiais estão abaixo do limite de isenção da norma CNEN NN 4.01.', 'The statement clarifies incorrect information circulating about an alleged radioactive disaster and says levels in the materials are below the exemption limit of standard CNEN NN 4.01.', U.ansn, '30/10/2025', '30 Oct 2025'),
      S('Viridis', 'Viridis', 'O projeto não envolve reações nucleares nem materiais físseis. A radioatividade presente é natural e monitorada, segundo a empresa.', 'The project involves no nuclear reactions or fissile materials. The radioactivity present is natural and monitored, according to the company.', U.viridisSite, 'lido em 07/12/2026', 'read 7 Dec 2026'),
      S('MPF, via Poços Já', 'MPF, via Poços Já', 'O MPF defende suspender o licenciamento até que a ANSN apresente parecer técnico conclusivo sobre os riscos radiológicos. É um pedido de diagnóstico, não uma previsão de tragédia.', 'MPF argues for suspending licensing until ANSN delivers a conclusive technical opinion on radiological risks. It is a request for a diagnosis, not a prediction of disaster.', U.pjAcp, '10/09/2026', '10 Sep 2026'),
    ],
  },
  {
    id: 'rad-limite-isencao', cat: 'radioatividade', status: 'disputa',
    pt: 'A radioatividade dos materiais está abaixo do limite de isenção.',
    en: 'The radioactivity of the materials is below the exemption limit.',
    spt: 'A ANSN avaliou assim em 2025, de forma preliminar. Em maio de 2026 a Justiça Federal mandou a ANSN reavaliar. Amostras do EIA do Caldeira chegaram a 13,74 Bq/g, acima do limite de 10 Bq/g. Para o Colossus, a decisão aponta falta de dados sobre os efluentes.',
    sen: 'ANSN assessed it this way in 2025, preliminarily. In May 2026 the Federal Court ordered ANSN to reassess. Samples in the Caldeira EIA reached 13.74 Bq/g, above the 10 Bq/g limit. For Colossus, the ruling points to a lack of data on effluents.',
    yes: [
      S('ANSN', 'ANSN', 'As análises técnicas, com base na norma CNEN NN 4.01, indicam níveis abaixo do limite de isenção. Os projetos foram classificados como isentos de controle radiológico.', 'Technical analyses, based on standard CNEN NN 4.01, indicate levels below the exemption limit. The projects were classified as exempt from radiological control.', U.ansn, '30/10/2025', '30 Oct 2025'),
      S('Viridis', 'Viridis', 'A empresa diz que a radioatividade presente é natural, está dentro dos limites de segurança da CNEN e é monitorada.', 'The company says the radioactivity present is natural, within CNEN safety limits and monitored.', U.viridisSite, 'lido em 07/12/2026', 'read 7 Dec 2026'),
      S('Viridis, via Metrópoles', 'Viridis, via Metrópoles', 'A empresa diz que enviou à ANSN um relatório de informações preliminares elaborado com mais de 6 mil amostras de minério, estéril, produto e rejeito.', 'The company says it sent ANSN a preliminary information report built on more than 6,000 samples of ore, waste rock, product and tailings.', U.metropoles, '13/09/2026', '13 Sep 2026'),
    ],
    no: [
      S('Justiça Federal de Poços de Caldas, via g1', 'Federal Court of Poços de Caldas, via g1', 'A sentença de 26 de maio aponta "fundadas dúvidas técnicas e lacunas documentais" e manda a ANSN emitir parecer conclusivo. No Caldeira, 13,74 Bq/g contra limite de 10. No Colossus, ausência de dados sobre os efluentes.', 'The 26 May ruling points to "well-founded technical doubts and documentary gaps" and orders ANSN to issue a conclusive opinion. At Caldeira, 13.74 Bq/g against a limit of 10. At Colossus, no data on the effluents.', U.g1Juiza, '01/06/2026', '1 Jun 2026'),
      S('MPF, via Metrópoles', 'MPF, via Metrópoles', 'Documentos da Feam e o EIA do Caldeira registraram até 13,74 Bq/g. Outras amostras, depois de homogeneizadas, deram 11,15, 10,35 e 11,64 Bq/g.', 'Feam documents and the Caldeira EIA recorded up to 13.74 Bq/g. Other samples, after homogenization, gave 11.15, 10.35 and 11.64 Bq/g.', U.metropoles, '13/09/2026', '13 Sep 2026'),
    ],
  },
  {
    id: 'rad-lixiviacao-uranio', cat: 'radioatividade', status: 'disputa',
    pt: 'A lixiviação pode mobilizar urânio e tório que já existem no solo.',
    en: 'Leaching can mobilize uranium and thorium already present in the soil.',
    spt: 'O Ibama escreveu isso na Informação Técnica 2/2026. A Viridis diz que a radioatividade é natural e que o resíduo foi classificado como não perigoso. A ANSN, em 2025, disse que os projetos não produzem rejeitos com concentração relevante de elementos radioativos.',
    sen: 'Ibama wrote this in Technical Information 2/2026. Viridis says the radioactivity is natural and the residue was classified as non-hazardous. ANSN said in 2025 that the projects do not produce tailings with a relevant concentration of radioactive elements.',
    yes: [
      S('Ibama, Informação Técnica nº 2/2026-Supes-MG', 'Ibama, Technical Information no. 2/2026-Supes-MG', 'Item 1.15: a lixiviação química e a devolução das argilas lixiviadas às cavas podem promover lixiviação secundária e mobilizar metais pesados, urânio e tório, acima dos valores de referência de qualidade do solo.', 'Item 1.15: chemical leaching and the return of leached clays to the pits can cause secondary leaching and mobilize heavy metals, uranium and thorium, above soil quality reference values.', U.ibama, 'julho de 2026 (g1, 11/08/2026)', 'July 2026 (g1, 11 Aug 2026)'),
      S('MPF', 'MPF', 'Pediu estudos complementares para saber se a lixiviação captura tório e urânio e gera rejeitos mais concentrados (projeto Caldeira).', 'Asked for complementary studies on whether leaching captures thorium and uranium and produces more concentrated waste (Caldeira project).', U.mpf, '25/11/2025', '25 Nov 2025'),
    ],
    no: [
      S('Viridis, via Poços Já', 'Viridis, via Poços Já', 'Ensaios classificaram o resíduo como não perigoso, conforme a norma ABNT NBR 10.004:2004.', 'Tests classified the residue as non-hazardous under standard ABNT NBR 10.004:2004.', U.pjViridisMpf, '26/11/2025', '26 Nov 2025'),
      S('ANSN', 'ANSN', 'Os empreendimentos não produzem rejeitos com concentração relevante de elementos radioativos, segundo a avaliação preliminar do órgão.', 'The projects do not produce tailings with a relevant concentration of radioactive elements, according to the agency\'s preliminary assessment.', U.ansn, '30/10/2025', '30 Oct 2025'),
    ],
  },
  {
    id: 'rad-caldeira-inb', cat: 'radioatividade', status: 'confirmada',
    pt: 'O projeto Caldeira fica a menos de 2 km de uma barragem da INB.',
    en: 'The Caldeira project is less than 2 km from an INB dam.',
    spt: 'A distância consta nos documentos: 1,83 km da barragem de rejeitos da unidade de descomissionamento. O que está em debate é o risco dessa proximidade, não a distância.',
    sen: 'The distance is in the documents: 1.83 km from the tailings dam of the decommissioning unit. What is debated is the risk of that proximity, not the distance.',
    yes: [
      S('MPF', 'MPF', 'A mineração fica a 1,83 km da Barragem de Rejeitos e a 2,55 km da Barragem D4. Segundo dados da ANM, as barragens estão em nível 1 de emergência.', 'The mining is 1.83 km from the Tailings Dam and 2.55 km from Dam D4. According to ANM data, the dams are at emergency level 1.', U.mpf, '25/11/2025', '25 Nov 2025'),
      S('Mongabay', 'Mongabay', 'O Caldeira está a menos de 2 km de uma das barragens da Unidade em Descomissionamento de Caldas, onde a INB extraiu urânio até 1995.', 'Caldeira is less than 2 km from one of the dams of the Caldas Decommissioning Unit, where INB mined uranium until 1995.', U.mongabay, '02/12/2026', '2 Dec 2026'),
    ],
    no: [
      S('Ibama, via g1', 'Ibama, via g1', 'Não há sobreposição física entre as áreas dos projetos e as estruturas da antiga unidade, mas a proximidade exige análise integrada dos impactos.', 'There is no physical overlap between the project areas and the structures of the old unit, but proximity calls for an integrated analysis of impacts.', U.g1Ibama, '11/08/2026', '11 Aug 2026'),
      S('Meteoric, via Mongabay', 'Meteoric, via Mongabay', 'A empresa nega que a proximidade com a unidade represente riscos.', 'The company denies that proximity to the unit poses risks.', U.mongabay, '02/12/2026', '2 Dec 2026'),
    ],
  },
  {
    id: 'agua-98-nascentes', cat: 'agua', status: 'disputa',
    pt: 'O Colossus vai secar 98 nascentes.',
    en: 'Colossus will dry up 98 springs.',
    spt: 'O MPF e a ação civil pública falam em previsão de supressão de 98 nascentes. A Viridis diz que 98 nascentes foram identificadas no diagnóstico e que apenas 3 (cerca de 3%) serão suprimidas.',
    sen: 'MPF and the public civil action speak of a forecast suppression of 98 springs. Viridis says 98 springs were identified in the diagnosis and that only 3 (about 3%) will be suppressed.',
    yes: [
      S('MPF', 'MPF', 'A previsão é de supressão de 98 nascentes no Aquífero Alcalino, área de recarga que abastece a região.', 'The forecast is the suppression of 98 springs in the Alkaline Aquifer, a recharge area that supplies the region.', U.mpf, '25/11/2025', '25 Nov 2025'),
      S('Ação civil pública, via Poços Já', 'Public civil action, via Poços Já', 'A ação cita a previsão de supressão de 98 nascentes e o risco de rebaixamento do lençol freático.', 'The action cites the forecast suppression of 98 springs and the risk of a lowered water table.', U.pjAcp, '10/09/2026', '10 Sep 2026'),
    ],
    no: [
      S('Viridis, via Poços Já', 'Viridis, via Poços Já', 'Foram identificadas 98 nascentes no diagnóstico, mas só 3 serão suprimidas, cerca de 3% do total. Modelagens hidrogeológicas indicariam ausência de impactos relevantes.', '98 springs were identified in the diagnosis, but only 3 will be suppressed, about 3% of the total. Hydrogeological models would indicate no relevant impacts.', U.pjViridisMpf, '26/11/2025', '26 Nov 2025'),
    ],
  },
  {
    id: 'agua-abastecimento-seca', cat: 'agua', status: 'disputa',
    pt: 'O Colossus vai tirar água do abastecimento de Poços e agravar a seca.',
    en: 'Colossus will take water from Poços\' supply and worsen drought.',
    spt: 'A empresa diz que captará água de barramentos já existentes, usados na agricultura, e que recircula cerca de 75% da água. O Ibama registra que os quatro barramentos pressionam o balanço de usos. O MPF aponta a ausência de estudo regional sobre o recurso hídrico.',
    sen: 'The company says it will draw water from existing dams used for agriculture and recirculate about 75% of the water. Ibama notes that the four dams add pressure to the balance of uses. MPF points to the lack of a regional study on the water resource.',
    yes: [
      S('Brasil de Fato', 'Brasil de Fato', 'Em debate no IF Sul de Minas, uma urbanista expôs que o EIA prevê o uso dos quatro reservatórios e que o município já tem risco de seca, que pode aumentar entre 2030 e 2050.', 'At a debate at IF Sul de Minas, an urban planner said the EIA foresees use of the four reservoirs and that the city already faces drought risk, which may rise between 2030 and 2050.', U.bdf, '09/09/2025', '9 Sep 2025'),
      S('Ibama, Informação Técnica nº 2/2026', 'Ibama, Technical Information no. 2/2026', 'Item 1.16: a Viridis planeja captar água industrial em quatro barramentos no entorno e o balanço de múltiplos usos é pressionado pelas demandas das mineradoras.', 'Item 1.16: Viridis plans to draw industrial water from four dams nearby and the balance of multiple uses is pressured by the mining companies\' demands.', U.ibama, 'julho de 2026', 'July 2026'),
      S('MPF', 'MPF', 'A área é de recarga do aquífero, que já enfrenta risco de escassez. O MPF aponta a ausência de estudo de impacto regional sobre o recurso hídrico.', 'The area is an aquifer recharge zone that already faces scarcity risk. MPF points to the lack of a regional impact study on the water resource.', U.mpf, '25/11/2025', '25 Nov 2025'),
    ],
    no: [
      S('Viridis, via Brasil de Fato', 'Viridis, via Brasil de Fato', 'A água será captada de barramentos existentes usados para fins agrícolas, 75% será recirculada, não haverá captação no sistema público, e os dados de seca citados vêm da plataforma Adapta Brasil, não do projeto.', 'Water will come from existing dams used for agriculture, 75% will be recirculated, nothing will be drawn from the public supply, and the drought data cited come from the Adapta Brasil platform, not from the project.', U.bdf, '09/09/2025', '9 Sep 2025'),
      S('Viridis, via Poços Já', 'Viridis, via Poços Já', 'A empresa diz estruturar com o DMAE ações para reforçar o abastecimento público, como a linha de recalque e a ETE 5.', 'The company says it is structuring actions with DMAE to reinforce public supply, such as the pumping line and ETE 5.', U.pjViridisMpf, '26/11/2025', '26 Nov 2025'),
    ],
  },
  {
    id: 'lic-aprovado-sem-volta', cat: 'licenca', status: 'confirmada',
    pt: 'Colossus e Caldeira já têm licença prévia, mas ainda não podem construir.',
    en: 'Colossus and Caldeira already have a preliminary license, but cannot build yet.',
    spt: 'O Copam aprovou as licenças prévias por unanimidade em 19/12/2025. A licença prévia aprova localização e concepção. Falta a licença de instalação, que autoriza a obra. Há pedido do MPF para suspender o licenciamento, e a ação civil pública foi enviada da Justiça Federal para a Justiça Estadual em 13/10/2026.',
    sen: 'Copam approved the preliminary licenses unanimously on 19 Dec 2025. A preliminary license approves location and design. The installation license, which authorizes construction, is still missing. MPF has asked to suspend licensing, and the public civil action was sent from the Federal Court to the State Court on 13 Oct 2026.',
    yes: [
      S('g1 Sul de Minas', 'g1 Sul de Minas', 'A Câmara de Atividades Minerárias do Copam aprovou por unanimidade os licenciamentos, após discussão de mais de 7 horas.', 'The Copam Mining Activities Chamber unanimously approved the licenses after a discussion of more than 7 hours.', U.g1Copam, '19/12/2025', '19 Dec 2025'),
      S('Mongabay', 'Mongabay', 'A licença prévia aprova localização e concepção. Agora as empresas buscam a licença de instalação, que autoriza a construção.', 'The preliminary license approves location and design. Now the companies seek the installation license, which authorizes construction.', U.mongabay, '02/12/2026', '2 Dec 2026'),
      S('g1 Sul de Minas', 'g1 Sul de Minas', 'O Caldeira está em licenciamento. A licença prévia saiu em dezembro de 2025 e a empresa pediu a licença de instalação em março de 2026.', 'Caldeira is in licensing. The preliminary license came in December 2025 and the company applied for the installation license in March 2026.', U.g1Caldeira, '01/10/2026', '1 Oct 2026'),
    ],
    no: [
      S('MPF, via Poços Já', 'MPF, via Poços Já', 'O MPF defende suspender o licenciamento até o parecer conclusivo da ANSN sobre os riscos radiológicos.', 'MPF argues for suspending licensing until ANSN gives a conclusive opinion on radiological risks.', U.pjAcp, '10/09/2026', '10 Sep 2026'),
      S('g1 Sul de Minas', 'g1 Sul de Minas', 'A Justiça Federal declinou da competência e transferiu para a Justiça Estadual a ação que pede a suspensão e a anulação das licenças.', 'The Federal Court declined jurisdiction and moved to the State Court the action that asks to suspend and annul the licenses.', U.g1Transfere, '13/10/2026', '13 Oct 2026'),
    ],
  },
  {
    id: 'tec-sem-barragem', cat: 'tecnologia', status: 'confirmada',
    pt: 'O Colossus não usa barragem de rejeitos.',
    en: 'Colossus does not use a tailings dam.',
    spt: 'O projeto prevê lavar, filtrar e devolver o material às cavas, sem barragem. O que está em debate é se esse método é seguro: o MPF chama a tecnologia de experimental no Brasil e aponta falta de estudos sobre nitrato nas águas subterrâneas.',
    sen: 'The project plans to wash, filter and return the material to the pits, with no dam. What is debated is whether this method is safe: MPF calls the technology experimental in Brazil and points to a lack of studies on nitrate in groundwater.',
    yes: [
      S('Viridis, via Poços Já', 'Viridis, via Poços Já', 'O tratamento permite o retorno do material às cavas sem construção de barragens de rejeitos.', 'The treatment allows the material to return to the pits without building tailings dams.', U.pjViridisMpf, '26/11/2025', '26 Nov 2025'),
      S('Mongabay, a partir do EIA', 'Mongabay, based on the EIA', 'A sobra do processamento é devolvida à cava depois de lavada e filtrada.', 'What is left after processing is returned to the pit after being washed and filtered.', U.mongabay, '02/12/2026', '2 Dec 2026'),
      S('Brasil Mineral', 'Brasil Mineral', 'O método em argilas iônicas foi concebido para dispensar o uso de barragens de rejeito.', 'The ionic clay method was designed to do without tailings dams.', U.pjBrasilMineral, 'out/2026', 'Oct 2026'),
    ],
    no: [
      S('MPF', 'MPF', 'Por ser tecnologia experimental no Brasil, recomenda planta piloto que comprove a remoção de 99% do sulfato de amônio da argila. Aponta ausência de estudos sobre contaminação das águas subterrâneas por nitrato.', 'Because the technology is experimental in Brazil, it recommends a pilot plant proving that 99% of the ammonium sulfate is removed from the clay. It points to the lack of studies on groundwater contamination by nitrate.', U.mpf, '25/11/2025', '25 Nov 2025'),
    ],
  },
  {
    id: 'tec-lixiviacao-acida', cat: 'tecnologia', status: 'disputa',
    pt: 'A lixiviação do Colossus usa ácido.',
    en: 'Colossus leaching uses acid.',
    spt: 'O MPF descreve lixiviação ácida e o Ibama cita soluções salinas e ácidas. A Viridis diz que usa solução salina de amônio com pH próximo ao neutro, em temperatura ambiente.',
    sen: 'MPF describes acid leaching and Ibama cites saline and acid solutions. Viridis says it uses an ammonium saline solution at near-neutral pH, at ambient temperature.',
    yes: [
      S('MPF', 'MPF', 'As empresas preveem processar 5 milhões de toneladas de argila por ano, cada uma, com a técnica de lixiviação ácida.', 'The companies plan to process 5 million tonnes of clay a year each, using the acid leaching technique.', U.mpf, '25/11/2025', '25 Nov 2025'),
      S('Ibama, Informação Técnica nº 2/2026', 'Ibama, Technical Information no. 2/2026', 'Os processos de lixiviação química envolvem a recirculação contínua de soluções salinas e ácidas.', 'Chemical leaching processes involve continuous recirculation of saline and acid solutions.', U.ibama, 'julho de 2026', 'July 2026'),
    ],
    no: [
      S('Viridis, via Poços Já', 'Viridis, via Poços Já', 'O tratamento usa lixiviação com solução salina de amônio, em pH próximo ao neutro.', 'The treatment uses leaching with an ammonium saline solution at near-neutral pH.', U.pjViridisMpf, '26/11/2025', '26 Nov 2025'),
      S('Viridis, apresentação corporativa', 'Viridis, company presentation', 'Lixiviação em uma etapa com sais baratos, como sulfato de amônio ou de magnésio, em temperatura e pressão ambientes.', 'One-step leaching with cheap salts, such as ammonium or magnesium sulfate, at ambient temperature and pressure.', U.viridisDeck, 'maio/2024', 'May 2024'),
    ],
  },
  {
    id: 'ter-300m-casas', cat: 'economia', status: 'disputa',
    pt: 'A mina do Colossus fica a 300 metros de casas e escolas.',
    en: 'The Colossus mine is 300 meters from homes and schools.',
    spt: 'Os números variam conforme a fonte e o ponto medido: cerca de 300 m do perímetro urbano (Câmara), menos de 300 m de um hospital e cerca de 50 m de bairros (MPF), de 1 a 1,5 km da borda urbana (ANSN, com dados das empresas). A Viridis diz que as distâncias são maiores e que priorizará outras frentes antes da zona sul.',
    sen: 'Numbers vary by source and measured point: about 300 m from the urban perimeter (City Council), under 300 m from a hospital and about 50 m from neighborhoods (MPF), 1 to 1.5 km from the urban edge (ANSN, using company data). Viridis says the distances are greater and that it will prioritize other fronts before the south zone.',
    yes: [
      S('Câmara Municipal, via Poços Já', 'City Council, via Poços Já', 'Uma das frentes de lavra está prevista a cerca de 300 metros do perímetro urbano e de núcleos residenciais da zona sul. A Câmara pediu a revisão da localização.', 'One of the mining fronts is planned about 300 meters from the urban perimeter and residential areas of the south zone. The Council asked for the location to be reviewed.', U.pjCamara, '01/08/2026', '1 Aug 2026'),
      S('MPF', 'MPF', 'O Colossus está proposto a menos de 300 metros de um hospital e a cerca de 50 metros de bairros residenciais.', 'Colossus is proposed less than 300 meters from a hospital and about 50 meters from residential neighborhoods.', U.mpf, '25/11/2025', '25 Nov 2025'),
      S('Mongabay, a partir de parecer da Feam', 'Mongabay, based on a Feam opinion', 'Segundo a Feam (2025), 395 famílias vivem num raio de 500 metros da área diretamente afetada.', 'According to Feam (2025), 395 families live within a 500 meter radius of the directly affected area.', U.mongabay, '02/12/2026', '2 Dec 2026'),
    ],
    no: [
      S('ANSN', 'ANSN', 'Com base nos dados apresentados, o projeto da zona sul fica em área rural, entre 1 km e 1,5 km da borda urbana.', 'Based on the data presented, the south zone project is in a rural area, between 1 km and 1.5 km from the urban edge.', U.ansn, '30/10/2025', '30 Oct 2025'),
      S('Viridis, via Poços Já', 'Viridis, via Poços Já', 'Os estudos indicam distâncias superiores às mencionadas pelo MPF.', 'The studies indicate distances greater than those the MPF mentioned.', U.pjViridisMpf, '26/11/2025', '26 Nov 2025'),
      S('Viridis, via Poços Já', 'Viridis, via Poços Já', 'A empresa vai priorizar outras frentes de lavra nos primeiros anos, adiando a zona sul. Diz que as cavas terão profundidade média de 20 m e que não usará explosivos.', 'The company will prioritize other mining fronts in the first years, postponing the south zone. It says pits will average 20 m deep and that it will not use explosives.', U.pjResposta, '17/08/2026', '17 Aug 2026'),
    ],
  },
  {
    id: 'eco-70pct-exterior', cat: 'economia', status: 'confirmada',
    pt: '70% da produção do Colossus já está vendida para um grupo europeu.',
    en: '70% of Colossus production is already sold to a European group.',
    spt: 'A Viridis assinou contrato de fornecimento de carbonato misto de terras raras com a Rhodia, do grupo Solvay, com compras mínimas de cerca de 70% da produção, até 31/12/2034. Os movimentos pedem proibir esse tipo de venda antecipada. A empresa diz que o acordo inclui licenciamento de tecnologia de separação para o Brasil.',
    sen: 'Viridis signed a supply contract for mixed rare earth carbonate with Rhodia, of the Solvay group, with minimum purchases of about 70% of production, through 31 Dec 2034. The movements ask to ban this kind of advance sale. The company says the deal includes licensing separation technology for Brazil.',
    yes: [
      S('g1 Sul de Minas', 'g1 Sul de Minas', 'O contrato estabelece compromissos mínimos de compra de cerca de 70% da produção, em modelo take-or-pay, até 31 de dezembro de 2034. A operação está prevista para 2028.', 'The contract sets minimum purchase commitments of about 70% of production, on a take-or-pay model, through 31 December 2034. Operation is planned for 2028.', U.g1ViridisSolvay, '04/11/2026', '4 Nov 2026'),
    ],
    no: [
      S('Terra Viva Água Rara, Agenda de Reivindicações', 'Terra Viva Água Rara, Demands Agenda', 'Uma das 12 reivindicações pede proibir contratos de streaming mineral ou venda antecipada de longo prazo do carbonato misto para o exterior, para priorizar refino e indústria no Brasil.', 'One of the 12 demands asks to ban mineral streaming contracts or long-term advance sales of the mixed carbonate abroad, to prioritize refining and industry in Brazil.', U.agenda, 'lido em 07/12/2026', 'read 7 Dec 2026'),
      S('Viridis e Solvay, via g1', 'Viridis and Solvay, via g1', 'Um acordo paralelo de licenciamento e serviços técnicos pode trazer tecnologia de separação ao Brasil. Desde junho de 2026, amostras seguem para a unidade da Solvay em La Rochelle, na França.', 'A parallel licensing and technical services agreement could bring separation technology to Brazil. Since June 2026, samples go to Solvay\'s unit in La Rochelle, France.', U.g1ViridisSolvay, '04/11/2026', '4 Nov 2026'),
    ],
  },
  {
    id: 'eco-cfem-royalties', cat: 'economia', status: 'sem-fonte',
    pt: 'A mineração vai render royalties relevantes para Poços de Caldas.',
    en: 'Mining will bring significant royalties to Poços de Caldas.',
    spt: 'Não existe estimativa de arrecadação ligada aos projetos de terras raras. A prefeitura informou que falta dado técnico e econômico. A previsão de CFEM no orçamento é de R$ 1.001.684,13 em 2026 e R$ 1.108.063 em 2027. Em 2025 a cidade arrecadou cerca de R$ 837 mil.',
    sen: 'There is no revenue estimate tied to the rare earth projects. The city said it lacks technical and economic data. The CFEM budget forecast is R$ 1,001,684.13 in 2026 and R$ 1,108,063 in 2027. In 2025 the city collected about R$ 837 thousand.',
    yes: [
      S('Viridis, via Poços Já', 'Viridis, via Poços Já', 'A empresa diz que, ao entrar em operação, o projeto passará a gerar empregos, tributos e receita, o que dará capacidade de estruturar programas de investimento social. Hoje não gera receita.', 'The company says that once operating, the project will generate jobs, taxes and revenue, which will allow it to structure social investment programs. It generates no revenue today.', U.pjResposta, '17/08/2026', '17 Aug 2026'),
    ],
    no: [
      S('Secretaria de Gestão Financeira de Poços, via Poços Já', 'Poços finance office, via Poços Já', 'A previsão de CFEM é de R$ 1.001.684,13 para 2026 e R$ 1.108.063 para 2027, sem estimativa específica para terras raras. Não há termos de compromisso definitivos de contrapartidas.', 'The CFEM forecast is R$ 1,001,684.13 for 2026 and R$ 1,108,063 for 2027, with no specific estimate for rare earths. There are no definitive counterpart commitments.', U.pjEmpregos, '09/11/2026', '9 Nov 2026'),
      S('Poços Post', 'Poços Post', 'Poços fechou 2025 com cerca de R$ 837 mil de CFEM, com 102 empresas mineradoras em atividade e 554 processos minerários.', 'Poços closed 2025 with about R$ 837 thousand in CFEM, with 102 mining companies active and 554 mining processes.', U.cfem, '17/03/2026', '17 Mar 2026'),
    ],
  },
]
