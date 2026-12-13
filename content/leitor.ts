// Leitor coletivo de EIA e pareceres: trechos literais de documentos públicos, ao lado das afirmações extraídas.
// Regras: a citação é sempre palavra do documento, com a página; cada afirmação diz quem fala e como conferir;
// resposta de empresa ou órgão só entra com link e data. Páginas = número impresso no rodapé do PDF (igual à página do arquivo).
export type Bi = { pt: string; en: string }
export type LeitorDoc = { id: string; short: Bi; title: Bi; by: Bi; date: string; url: string; pages: number }
export type LeitorLink = { label: Bi; url: string }
export type LeitorReply = { by: Bi; date: string; quote: string; url: string }
export type LeitorStatus = 'open' | 'match' | 'diverge'
export type LeitorClaim = {
  id: string; doc: string; page: number; quote: string; who: Bi; claim: Bi; check: Bi
  links: LeitorLink[]; status: LeitorStatus; note?: Bi; replies?: LeitorReply[]
}

export const DOCS: LeitorDoc[] = [
  {
    id: 'eia-colossus-1',
    short: { pt: 'EIA Colossus, vol. I', en: 'Colossus EIA, vol. I' },
    title: { pt: 'Estudo de Impacto Ambiental, Projeto Colossus, volume I: apresentação e caracterização', en: 'Environmental Impact Study, Colossus Project, volume I: presentation and characterization' },
    by: { pt: 'CLAM Meio Ambiente, para a Viridis Mineração Ltda.', en: 'CLAM Meio Ambiente, for Viridis Mineração Ltda.' },
    date: '2025-01', url: 'https://viridisbrasil.com.br/wp-content/uploads/2025/12/EIA-VOL-I_compressed.pdf', pages: 200,
  },
  {
    id: 'ibama-it-2-2026',
    short: { pt: 'Ibama, Informação Técnica 2/2026', en: 'Ibama, Technical Information 2/2026' },
    title: { pt: 'Informação Técnica nº 2/2026-Supes-MG, processo 02001.019789/2026-35', en: 'Technical Information no. 2/2026-Supes-MG, case 02001.019789/2026-35' },
    by: { pt: 'Ibama, Superintendência em Minas Gerais', en: 'Ibama, Minas Gerais Superintendence' },
    date: '2026-07-09', url: 'https://www.gov.br/secretariageral/pt-br/dialogos/parcerias/terras-raras-documentos/doc3.pdf', pages: 23,
  },
]

const EIA = DOCS[0].url
const IT = DOCS[1].url
const G1_COPAM = 'https://g1.globo.com/mg/sul-de-minas/noticia/2025/12/19/copam-aprova-licenciamento-ambiental-para-exploracao-de-terras-raras-em-mg.ghtml'
const VIRIDIS_PAGE = 'https://viridisbrasil.com.br/projeto-colossus/'

export const CLAIMS: LeitorClaim[] = [
  {
    id: 'eia-1-p2-classe6', doc: 'eia-colossus-1', page: 2,
    quote: 'O licenciamento foi devidamente enquadrado nos critérios da Deliberação Normativa COPAM nº 217/2017, na Classe 6, e orientado para a modalidade de Licenciamento Trifásico (LAT), contemplando a análise da etapa de Licença Prévia (LP) do empreendimento.',
    who: { pt: 'EIA (CLAM, para a Viridis)', en: 'EIA (CLAM, for Viridis)' },
    claim: { pt: 'O projeto Colossus está enquadrado como Classe 6, no licenciamento trifásico, e o estudo cobre a fase de Licença Prévia.', en: 'The Colossus project is classed as Class 6, under three-phase licensing, and the study covers the Preliminary License phase.' },
    check: { pt: 'A Informação Técnica do Ibama traz o mesmo enquadramento na Tabela 1 (página 3): licenciamento trifásico, fase de Licença Prévia, processo SLA 634/2025.', en: 'The Ibama Technical Information shows the same framing in Table 1 (page 3): three-phase licensing, Preliminary License phase, case SLA 634/2025.' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 3', en: 'Ibama IT 2/2026, p. 3' }, url: IT }],
    status: 'match',
  },
  {
    id: 'eia-1-p16-cavas', doc: 'eia-colossus-1', page: 16,
    quote: 'O resíduo sólido, que consiste principalmente em argila não lixiviada e impurezas, será lavado, filtrado e transportado inicialmente para uma pilha de armazenamento temporário e, posteriormente, destinado às cavas exauridas (áreas já lavradas).',
    who: { pt: 'EIA (CLAM, para a Viridis)', en: 'EIA (CLAM, for Viridis)' },
    claim: { pt: 'O resíduo do beneficiamento volta para as cavas já lavradas, depois de uma pilha temporária.', en: 'The processing residue goes back into the pits already mined, after a temporary pile.' },
    check: { pt: 'A Informação Técnica do Ibama descreve o mesmo caminho (item 1.11, página 2) e trata o retorno das argilas às cavas como ponto de atenção (página 18). Conferir nos volumes seguintes do EIA o desenho de cada cava e o volume previsto.', en: 'The Ibama Technical Information describes the same path (item 1.11, page 2) and treats the return of the clays to the pits as a point of attention (page 18). Check the later EIA volumes for each pit design and the planned volume.' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 2 e 18', en: 'Ibama IT 2/2026, p. 2 and 18' }, url: IT }],
    status: 'match',
  },
  {
    id: 'eia-1-p17-ada', doc: 'eia-colossus-1', page: 17,
    quote: 'A Área Diretamente Afetada (ADA) do Projeto Colossus possui uma área de 376,07 hectares (ha).',
    who: { pt: 'EIA (CLAM, para a Viridis)', en: 'EIA (CLAM, for Viridis)' },
    claim: { pt: 'A área diretamente afetada pelo projeto tem 376,07 hectares.', en: 'The area directly affected by the project is 376.07 hectares.' },
    check: { pt: 'A Informação Técnica do Ibama cita o mesmo número (item 1.6, página 2).', en: 'The Ibama Technical Information gives the same number (item 1.6, page 2).' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 2', en: 'Ibama IT 2/2026, p. 2' }, url: IT }],
    status: 'match',
  },
  {
    id: 'eia-1-p40-fertilizante', doc: 'eia-colossus-1', page: 40,
    quote: 'o MgSO4 e o (NH4)2SO4 são reagentes já utilizados como fertilizantes do solo, e logo o residual deles na argila lavada, que será disposta nas cavas para fechamento, não causará nenhum tipo de impacto.',
    who: { pt: 'EIA (CLAM, para a Viridis)', en: 'EIA (CLAM, for Viridis)' },
    claim: { pt: 'O resíduo dos reagentes na argila lavada, devolvida às cavas, não causa impacto.', en: 'The reagent residue in the washed clay, returned to the pits, causes no impact.' },
    check: { pt: 'A Informação Técnica do Ibama diz que o potencial de mobilização secundária de metais pesados, urânio e tório com o retorno das argilas às cavas é um risco (página 18) e pede estudos geoquímicos de longo prazo (item 2.6, página 7, para o Caldeira). Procurar nos volumes seguintes do EIA os ensaios com a argila lavada.', en: 'The Ibama Technical Information says the potential for secondary mobilization of heavy metals, uranium and thorium when the clays return to the pits is a risk (page 18) and asks for long-term geochemical studies (item 2.6, page 7, for Caldeira). Look in the later EIA volumes for the tests on the washed clay.' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 7 e 18', en: 'Ibama IT 2/2026, p. 7 and 18' }, url: IT }],
    status: 'diverge',
    note: { pt: 'Os dois documentos tratam do mesmo ponto com conclusões diferentes.', en: 'The two documents address the same point and reach different conclusions.' },
  },
  {
    id: 'eia-1-p40-profundidade', doc: 'eia-colossus-1', page: 40,
    quote: 'a profundidade final das cavas apresenta altura máxima de 40 metros',
    who: { pt: 'EIA (CLAM, para a Viridis)', en: 'EIA (CLAM, for Viridis)' },
    claim: { pt: 'As cavas terão no máximo 40 metros de profundidade.', en: 'The pits will be at most 40 meters deep.' },
    check: { pt: 'A Informação Técnica do Ibama descreve cavas com profundidades de 30 a 60 metros (item 1.11, página 2). Conferir nos desenhos de mina dos volumes seguintes do EIA qual é a profundidade de projeto.', en: 'The Ibama Technical Information describes pits 30 to 60 meters deep (item 1.11, page 2). Check the mine drawings in the later EIA volumes for the design depth.' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 2', en: 'Ibama IT 2/2026, p. 2' }, url: IT }],
    status: 'diverge',
    note: { pt: 'Números diferentes nos dois documentos: máximo de 40 m no EIA, de 30 a 60 m no Ibama.', en: 'Different numbers in the two documents: 40 m maximum in the EIA, 30 to 60 m in Ibama.' },
  },
  {
    id: 'eia-1-p77-radioatividade', doc: 'eia-colossus-1', page: 77,
    quote: 'Foram realizados levantamentos topográficos, elaborado o modelo de blocos para cálculo dos recursos minerais, desenvolvidos o projeto da mina, o sequenciamento de lavra, testes metalúrgicos, projeto de engenharia da UTM, testes ambientais de classificação de resíduos conforme a ABNT NBR 10004, e análise de radioatividade em amostras de minério, estéril e argila lavada.',
    who: { pt: 'EIA (CLAM, para a Viridis)', en: 'EIA (CLAM, for Viridis)' },
    claim: { pt: 'Houve análise de radioatividade em amostras de minério, estéril e argila lavada. Esta página não traz os resultados.', en: 'Radioactivity was analyzed in samples of ore, waste rock and washed clay. This page does not give the results.' },
    check: { pt: 'Procurar os resultados e o laudo nos demais volumes do EIA e no processo de licenciamento (SLA 634/2025). A Informação Técnica do Ibama cita o parecer da ANSN como etapa do licenciamento dos dois projetos.', en: 'Look for the results and the lab report in the other EIA volumes and in the licensing case (SLA 634/2025). The Ibama Technical Information cites the ANSN opinion as a step in the licensing of both projects.' },
    links: [{ label: { pt: 'Página do projeto, com os volumes do EIA', en: 'Project page, with the EIA volumes' }, url: VIRIDIS_PAGE }],
    status: 'open',
  },
  {
    id: 'eia-1-p163-agua', doc: 'eia-colossus-1', page: 163,
    quote: 'Após análises das alternativas de captação, foi definido que a captação de água para abastecimento do Projeto Colossus será realizada em quatro barramentos já existentes localizados próximos à ADA do empreendimento, conforme descrito na Tabela 34, após obtenção de outorga.',
    who: { pt: 'EIA (CLAM, para a Viridis)', en: 'EIA (CLAM, for Viridis)' },
    claim: { pt: 'A água virá de quatro barramentos já existentes perto da área do projeto, depois da outorga. A mesma página dá a demanda total de 103,79 m³/h na operação.', en: 'Water will come from four existing dams near the project area, after the water-use permit. The same page gives total demand of 103.79 m³/h in operation.' },
    check: { pt: 'Conferir o pedido de outorga nos órgãos de recursos hídricos de Minas Gerais e somar com o pedido do Caldeira, que a Informação Técnica do Ibama registra em até 7.680 m³/dia de captação superficial (item 2.3, página 7).', en: 'Check the water-use permit request with the Minas Gerais water authorities and add the Caldeira request, which the Ibama Technical Information records at up to 7,680 m³/day of surface withdrawal (item 2.3, page 7).' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 7', en: 'Ibama IT 2/2026, p. 7' }, url: IT }],
    status: 'open',
  },
  {
    id: 'ibama-p2-area', doc: 'ibama-it-2-2026', page: 2,
    quote: 'O projeto visa a lavra a céu aberto de 5.000.000 de toneladas por ano de argilas iônicas para a extração de ETR, abrangendo uma Área Diretamente Afetada (ADA) de 376,07 hectares sobreposta a fragmentos de Floresta Ombrófila Densa Montana da Mata Atlântica.',
    who: { pt: 'Ibama', en: 'Ibama' },
    claim: { pt: 'O Colossus prevê 5 milhões de toneladas por ano e uma área de 376,07 ha sobre fragmentos de Mata Atlântica.', en: 'Colossus plans 5 million tonnes per year and an area of 376.07 ha over Atlantic Forest fragments.' },
    check: { pt: 'O EIA traz os mesmos números: 5.000.000 t/ano na Tabela 01 (página 16) e 376,07 ha (página 17).', en: 'The EIA has the same numbers: 5,000,000 t/year in Table 01 (page 16) and 376.07 ha (page 17).' },
    links: [{ label: { pt: 'EIA Colossus vol. I, p. 16 e 17', en: 'Colossus EIA vol. I, p. 16 and 17' }, url: EIA }],
    status: 'match',
  },
  {
    id: 'ibama-p2-lp-data', doc: 'ibama-it-2-2026', page: 2,
    quote: 'a Meteoric obteve a concessão de sua Licença Prévia (LP) em 20 de dezembro de 2025',
    who: { pt: 'Ibama', en: 'Ibama' },
    claim: { pt: 'A Licença Prévia do Caldeira foi concedida em 20/12/2025.', en: 'The Caldeira Preliminary License was granted on 12/20/2025.' },
    check: { pt: 'Cada data é de um ato diferente: 19/12/2025 é a votação do Copam (g1, 19/12/2025), 20/12/2025 é a concessão, segundo o item 1.9 deste documento, e 22/12/2025 aparece em comunicado da Meteoric. Citar cada data com o seu ato; o registro oficial da votação do Copam é o SEI 129979407.', en: 'Each date belongs to a different act: 12/19/2025 is the Copam vote (g1, 12/19/2025), 12/20/2025 is the grant, per item 1.9 of this document, and 12/22/2025 appears in a Meteoric announcement. Cite each date with its own act; the official record of the Copam vote is SEI 129979407.' },
    links: [{ label: { pt: 'g1, 19/12/2025', en: 'g1, 12/19/2025' }, url: G1_COPAM }],
    status: 'open',
    note: { pt: 'Datas de atos diferentes: votação do Copam e concessão da licença.', en: 'Dates of different acts: the Copam vote and the grant of the license.' },
  },
  {
    id: 'ibama-p6-sem-sobreposicao', doc: 'ibama-it-2-2026', page: 6,
    quote: 'Não há sobreposição ou interferência geométrica direta com a Barragem de Águas Claras (BAC), a Barragem D4 (BD4), a Barragem de Rejeitos (BAR), a Bacia Nestor Figueiredo (BNF) ou os galpões de estocagem de resíduos radioativos de Torta II e mesotório.',
    who: { pt: 'Ibama', en: 'Ibama' },
    claim: { pt: 'As cavas do Caldeira não se sobrepõem às estruturas de rejeitos da antiga mina de urânio. O item seguinte registra que os efeitos de longo prazo podem aparecer nos eixos hidrogeológico e geoquímico.', en: 'The Caldeira pits do not overlap the tailings structures of the old uranium mine. The next item records that long-term effects may appear on the hydrogeological and geochemical axes.' },
    check: { pt: 'O item cita o Ofício do Ibama nº 778/2025, o Ofício da ANSN nº 114/2025 e o comunicado da INB de janeiro de 2026. Pedir esses documentos.', en: 'The item cites Ibama Official Letter 778/2025, ANSN Official Letter 114/2025 and the INB communication of January 2026. Request those documents.' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 6', en: 'Ibama IT 2/2026, p. 6' }, url: IT }],
    status: 'open',
  },
  {
    id: 'ibama-p7-uranio', doc: 'ibama-it-2-2026', page: 7,
    quote: 'Os relatórios analíticos de ensaios de águas subterrâneas da área da Meteoric (boletins nº 0624/2024 e 0629/2024) indicam que as concentrações de Urânio Total de background (0,0117 mg/L e 0,0121 mg/L) já se encontram muito próximas ao Valor Máximo Permitido de 0,015 mg/L fixado pela Resolução CONAMA nº 396/2008 para consumo humano',
    who: { pt: 'Ibama, a partir de boletins da Meteoric', en: 'Ibama, from Meteoric lab bulletins' },
    claim: { pt: 'Na área do Caldeira, o urânio natural na água subterrânea já está perto do limite de 0,015 mg/L para consumo humano.', en: 'In the Caldeira area, natural uranium in groundwater is already near the 0.015 mg/L limit for human consumption.' },
    check: { pt: 'Pedir os boletins 0624/2024 e 0629/2024, no processo SLA 911/2024, e o texto da Resolução CONAMA 396/2008. Procurar medidas equivalentes na área do Colossus.', en: 'Request bulletins 0624/2024 and 0629/2024, in case SLA 911/2024, and the text of CONAMA Resolution 396/2008. Look for equivalent measurements in the Colossus area.' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 7', en: 'Ibama IT 2/2026, p. 7' }, url: IT }],
    status: 'open',
  },
  {
    id: 'ibama-p18-conhecimento', doc: 'ibama-it-2-2026', page: 18,
    quote: 'O atual nível de conhecimento ainda não permite avaliar de forma integrada os impactos cumulativos, sinérgicos e de longo prazo decorrentes da implantação dos diferentes empreendimentos minerários previstos para o Planalto de Poços de Caldas.',
    who: { pt: 'Ibama', en: 'Ibama' },
    claim: { pt: 'Hoje não há como avaliar em conjunto os impactos acumulados dos projetos no planalto.', en: 'Today the accumulated impacts of the projects on the plateau cannot be assessed together.' },
    check: { pt: 'Conferir se o EIA do Colossus traz capítulo de impactos cumulativos com outros projetos da região e o que ele inclui.', en: 'Check whether the Colossus EIA has a chapter on cumulative impacts with other projects in the region and what it covers.' },
    links: [{ label: { pt: 'Página do projeto, com os volumes do EIA', en: 'Project page, with the EIA volumes' }, url: VIRIDIS_PAGE }],
    status: 'open',
  },
  {
    id: 'ibama-p19-aai', doc: 'ibama-it-2-2026', page: 19,
    quote: 'Torna-se imperativo que os órgãos reguladores exijam uma Avaliação Ambiental Integrada (AAI) ou uma Avaliação Ambiental Estratégica (AAE) para simular os cenários cumulativos em um horizonte temporal estendido.',
    who: { pt: 'Ibama', en: 'Ibama' },
    claim: { pt: 'O Ibama recomenda que os órgãos reguladores exijam uma Avaliação Ambiental Integrada ou Estratégica.', en: 'Ibama recommends that regulators require an Integrated or Strategic Environmental Assessment.' },
    check: { pt: 'Acompanhar se a FEAM ou o Copam registram esse pedido nos processos SLA 634/2025 e SLA 911/2024.', en: 'Follow whether FEAM or Copam record this request in cases SLA 634/2025 and SLA 911/2024.' },
    links: [{ label: { pt: 'g1, 11/08/2026', en: 'g1, 08/11/2026' }, url: 'https://g1.globo.com/mg/sul-de-minas/noticia/2026/08/11/ibama-alerta-para-impactos-acumulativos-da-extracao-de-terras-raras-no-sul-de-mg-e-recomenda-avaliacao-conjunta-dos-projetos.ghtml' }],
    status: 'open',
    replies: [{
      by: { pt: 'Viridis, segundo o g1', en: 'Viridis, as reported by g1' }, date: '2026-08-11',
      quote: 'A Viridis informou, por meio de nota, que não teve acesso ao documento do Ibama e, por isso, não pode se manifestar.',
      url: 'https://g1.globo.com/mg/sul-de-minas/noticia/2026/08/11/ibama-alerta-para-impactos-acumulativos-da-extracao-de-terras-raras-no-sul-de-mg-e-recomenda-avaliacao-conjunta-dos-projetos.ghtml',
    }],
  },
  {
    id: 'ibama-p19-governanca', doc: 'ibama-it-2-2026', page: 19,
    quote: 'Atualmente, não existem canais permanentes de coordenação regulatória entre os entes federais responsáveis pelo descomissionamento nuclear da UDC (Ibama e ANSN/CNEN) e as agências ambientais estaduais de Minas Gerais (SEMAD e FEAM) responsáveis pelo licenciamento das mineradoras privadas.',
    who: { pt: 'Ibama', en: 'Ibama' },
    claim: { pt: 'Não há canal permanente entre os órgãos federais da antiga mina de urânio e os órgãos estaduais que licenciam as mineradoras.', en: 'There is no permanent channel between the federal bodies for the old uranium mine and the state bodies that license the mining companies.' },
    check: { pt: 'Perguntar à SEMAD, à FEAM e à ANSN, por pedido de acesso à informação, se existe algum acordo ou grupo de trabalho formal e desde quando.', en: 'Ask SEMAD, FEAM and ANSN, through a freedom-of-information request, whether any formal agreement or working group exists and since when.' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 19', en: 'Ibama IT 2/2026, p. 19' }, url: IT }],
    status: 'open',
  },
  {
    id: 'ibama-p20-competencia', doc: 'ibama-it-2-2026', page: 20,
    quote: 'O IBAMA reconhece e respeita as competências legalmente atribuídas ao Estado de Minas Gerais, exercidas por meio da Fundação Estadual do Meio Ambiente (FEAM), no que se refere ao licenciamento ambiental dos empreendimentos',
    who: { pt: 'Ibama', en: 'Ibama' },
    claim: { pt: 'O licenciamento dos dois projetos é competência do Estado de Minas Gerais, por meio da FEAM. O Ibama diz que não pretende revisitar o mérito do licenciamento.', en: 'Licensing of both projects is the responsibility of the State of Minas Gerais, through FEAM. Ibama says it does not intend to revisit the merits of the licensing.' },
    check: { pt: 'O item 4.1 completo está na página 20 do documento.', en: 'The full item 4.1 is on page 20 of the document.' },
    links: [{ label: { pt: 'Ibama IT 2/2026, p. 20', en: 'Ibama IT 2/2026, p. 20' }, url: IT }],
    status: 'open',
    replies: [{
      by: { pt: 'Meteoric, nota de esclarecimento', en: 'Meteoric, clarification note' }, date: '2026-08-14',
      quote: 'a Informação Técnica do Ibama não produz, por si só, qualquer efeito que altere o rito do processo de licenciamento ambiental do Projeto Caldeira, que segue normalmente em curso perante a FEAM',
      url: 'https://sulminastv.com.br/meteoric-esclarece-licenciamento-ambiental-do-projeto-caldeira-e-manifestacao-do-ibama/',
    }],
  },
]

export const STATUS_LABEL: Record<LeitorStatus, Bi> = {
  open: { pt: 'Em aberto', en: 'Open' },
  match: { pt: 'Confere com outro documento', en: 'Matches another document' },
  diverge: { pt: 'Diverge de outro documento', en: 'Differs from another document' },
}
