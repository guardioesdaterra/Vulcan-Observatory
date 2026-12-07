// "Quem bebe daqui": who draws water from the plateau and the rivers that leave it.
// Static, facts only. Every item carries its source link and the date of the document.
export interface QbSrc { t: string; url: string; d: string }
export interface QbPoint { id: string; kind: 'intake' | 'seat'; lat: number; lon: number; pt: string; en: string; city: string; src: QbSrc }
export interface QbCity { slug: string; name: string; uf: string; who: { pt: string; en: string }; facts: { pt: string; en: string; src: QbSrc }[] }
export interface QbCommittee { id: string; name: string; nameEn: string; facts: { pt: string; en: string; src: QbSrc }[] }

const DMAE: QbSrc = { t: 'Ofício 0209/2026 do DMAE à Câmara (resposta ao Requerimento 1651/2026)', url: 'https://pocosdecaldas.siscam.com.br/Documentos/Arquivo/312962', d: '2026-05-14' }
const DME_CIPO: QbSrc = { t: 'DME, Represa do Cipó', url: 'https://www.dme-pc.com.br/institucional/empreendimentos/44-empreendimentos/dme-distribuicao-s-a/230-represa-lindolpho-pio-da-silva-dias-barragem-do-cipo', d: '' }
const BORTOLAN: QbSrc = { t: 'Prefeitura de Poços de Caldas, DMAE monitora a Represa Bortolan', url: 'https://pocosdecaldas.mg.gov.br/noticias/dmae-monitora-qualidade-da-agua-da-represa-bortolan/', d: '2025-06-12' }
const ARSAE: QbSrc = { t: 'Arsae-MG, municípios regulados', url: 'https://www.arsae.mg.gov.br/municipiosregulados/', d: '' }
const ARSAE_CALDAS: QbSrc = { t: 'Arsae-MG, Parecer Técnico GIO 162/2022 (Caldas, Copasa)', url: 'http://www.arsae.mg.gov.br/wp-content/uploads/2022/04/PT_GIO_162_2022_Caldas.pdf', d: '2022-04-28' }
const PROMAN: QbSrc = { t: 'Jornal Panorama, Caldas e o Programa Pró-Mananciais com a Copasa', url: 'https://jornalpanoramaminas.com.br/caldas-fortalece-preservacao-ambiental-com-o-programa-pro-mananciais/', d: '2025-09-09' }
const PMSB_AND: QbSrc = { t: 'Plano Municipal de Saneamento Básico de Andradas (sumário, seção 3.1.2.1)', url: 'https://www.andradas.mg.gov.br/public/admin/globalarq/uploads/files/publica/124-pmsb-versaoconsolidada-16.12.2019(1).pdf', d: '2019-12-16' }
const AND_COPASA: QbSrc = { t: 'Sul de Minas Online, Justiça suspende saída da Copasa em Andradas', url: 'https://www.suldeminasonline.com.br/noticia/19393/cidades/justica-suspende-saida-da-copasa-em-andradas-horas-antes-de-nova-empresa-assumir.html', d: '2026-11-16' }
const AND_LEILAO: QbSrc = { t: 'g1, Andradas define nova empresa responsável pelo saneamento', url: 'https://g1.globo.com/mg/sul-de-minas/noticia/2026/06/17/andradas-mg-define-nova-empresa-responsavel-pelo-saneamento-basico.ghtml', d: '2026-06-17' }
const INFOSAN: QbSrc = { t: 'Infosanbas, Santa Rita de Caldas', url: 'https://infosanbas.org.br/municipio/santa-rita-de-caldas-mg/', d: '' }
const ATLAS_IBIT: QbSrc = { t: 'Atlas Saneamento Ambiental, Ibitiúra de Minas', url: 'https://saneamentoambiental.com.br/atlas/municipio/ibitiura-de-minas-mg-3129905', d: '2024' }
const PMSB_PRATA: QbSrc = { t: 'Plano Municipal Integrado de Saneamento, Águas da Prata (UGRHI 9, Produto 6)', url: 'https://smastr16.blob.core.windows.net/conesan/sites/253/2020/10/aguas-da-prata_ae_du_rs_2014.pdf', d: '2014-09-22' }
const FONTES_PRATA: QbSrc = { t: 'Fala São João, comunicado da Prefeitura de Águas da Prata sobre as fontes', url: 'https://falasaojoao.com.br/aguas-da-prata-faz-comunicado-sobre-aguas-das-fontes', d: '2024-01-31' }
const SABESP_SJBV: QbSrc = { t: 'Prefeitura de São João da Boa Vista, Sabesp realiza intervenção na rede', url: 'https://www.saojoao.sp.gov.br/noticias/comunicacao-social/sabesp-realiza-intervencao-na-rede-de-agua-em-sao-joao-da-boa-vista-nesta-quinta-feira-22', d: '2023-06-20' }
const REPRESA_SJBV: QbSrc = { t: 'Prefeitura de São João da Boa Vista, edital 002/2026 da represa no Jaguari-Mirim', url: 'https://www.saojoao.sp.gov.br/noticias/gestao-e-planejamento-urbano/prefeitura-lanca-edital-para-construcao-de-represa-no-rio-jaguari-mirim', d: '2026-03-09' }
const GD6: QbSrc = { t: 'IGAM, GD6 Sobre a Bacia', url: 'https://comites.igam.mg.gov.br/w/conheca-a-bacia-14', d: '' }
const GD6_COMITE: QbSrc = { t: 'IGAM, GD6 Comitê dos Afluentes Mineiros dos Rios Mogi-Guaçu e Pardo', url: 'https://comites.igam.mg.gov.br/gd6', d: '' }
const CBHGRANDE: QbSrc = { t: 'CBH Rio Grande, comitês afluentes', url: 'https://www.cbhgrande.org.br/institucional/afluentes', d: '' }
const CBHPARDO: QbSrc = { t: 'SigRH, CBH-Pardo, apresentação', url: 'https://sigrh.sp.gov.br/cbhpardo/apresentacao', d: '' }
const RS2022: QbSrc = { t: 'CBH-Pardo, Relatório de Situação 2023 (ano-base 2022)', url: 'https://sigrh.sp.gov.br/public/uploads/documents/CBH-PARDO/27226/rs_2023_2022.pdf', d: '2023' }
const MPF_METRO: QbSrc = { t: 'Metrópoles, MPF pede freio em projetos de terras raras', url: 'https://www.metropoles.com/minas-gerais/mpf-pede-freio-em-projetos-de-terras-raras-por-duvidas-sobre-radioatividade', d: '2026-09-13' }
const RIMA: QbSrc = { t: 'Viridis, RIMA do Projeto Colossus', url: 'https://viridisbrasil.com.br/wp-content/uploads/2025/12/RIMA.pdf', d: '2025-12' }
const MONGA: QbSrc = { t: 'Mongabay Brasil, Busca por terras raras avança em Minas Gerais', url: 'https://brasil.mongabay.com/2026/12/busca-por-terras-raras-avanca-em-minas-gerais-sob-riscos-de-contaminacao/', d: '2026-12-02' }
const SEAT = (slug: string): QbSrc => ({ t: 'Posição da sede: dados da página do município neste site', url: `/municipio/${slug}`, d: '2026-12-06' })

export const QB_READ = '2026-12-07'

export const QB_POINTS: QbPoint[] = [
  { id: 'ponte-alta', kind: 'intake', lat: -21.816353, lon: -46.550949, pt: 'Ribeirão Ponte Alta / Represa Saturnino de Brito', en: 'Ribeirão Ponte Alta / Saturnino de Brito reservoir', city: 'Poços de Caldas', src: DMAE },
  { id: 'serra', kind: 'intake', lat: -21.795932, lon: -46.508548, pt: 'Ribeirão da Serra', en: 'Ribeirão da Serra', city: 'Poços de Caldas', src: DMAE },
  { id: 'marcal', kind: 'intake', lat: -21.786617, lon: -46.53607, pt: 'Marçal Santos', en: 'Marçal Santos', city: 'Poços de Caldas', src: DMAE },
  { id: 'varzea', kind: 'intake', lat: -21.837553, lon: -46.575592, pt: 'Ribeirão Várzea de Caldas', en: 'Ribeirão Várzea de Caldas', city: 'Poços de Caldas', src: DMAE },
  { id: 'vaievolta', kind: 'intake', lat: -21.810929, lon: -46.572702, pt: 'Córrego Vai e Volta', en: 'Córrego Vai e Volta', city: 'Poços de Caldas', src: DMAE },
  { id: 'cipo', kind: 'intake', lat: -21.846327, lon: -46.599699, pt: 'Ribeirão do Cipó (Represa do Cipó, captação de até 400 L/s)', en: 'Ribeirão do Cipó (Cipó reservoir, intake of up to 400 L/s)', city: 'Poços de Caldas', src: DMAE },
  { id: 's-pocos', kind: 'seat', lat: -21.7878, lon: -46.5619, pt: 'Poços de Caldas (sede)', en: 'Poços de Caldas (seat)', city: 'Poços de Caldas', src: SEAT('pocos-de-caldas') },
  { id: 's-caldas', kind: 'seat', lat: -21.9167, lon: -46.3833, pt: 'Caldas (sede)', en: 'Caldas (seat)', city: 'Caldas', src: SEAT('caldas') },
  { id: 's-andradas', kind: 'seat', lat: -22.0711, lon: -46.5703, pt: 'Andradas (sede)', en: 'Andradas (seat)', city: 'Andradas', src: SEAT('andradas') },
  { id: 's-santarita', kind: 'seat', lat: -22.0289, lon: -46.3311, pt: 'Santa Rita de Caldas (sede)', en: 'Santa Rita de Caldas (seat)', city: 'Santa Rita de Caldas', src: SEAT('santa-rita-de-caldas') },
  { id: 's-ibitiura', kind: 'seat', lat: -22.0514, lon: -46.4586, pt: 'Ibitiúra de Minas (sede)', en: 'Ibitiúra de Minas (seat)', city: 'Ibitiúra de Minas', src: SEAT('ibitiura-de-minas') },
  { id: 's-prata', kind: 'seat', lat: -21.9319, lon: -46.7178, pt: 'Águas da Prata (sede)', en: 'Águas da Prata (seat)', city: 'Águas da Prata', src: SEAT('aguas-da-prata') },
  { id: 's-sjbv', kind: 'seat', lat: -21.9697, lon: -46.7939, pt: 'São João da Boa Vista (sede)', en: 'São João da Boa Vista (seat)', city: 'São João da Boa Vista', src: SEAT('sao-joao-da-boa-vista') },
]

export const QB_CITIES: QbCity[] = [
  { slug: 'pocos-de-caldas', name: 'Poços de Caldas', uf: 'MG', who: { pt: 'DMAE (Departamento Municipal de Água e Esgoto)', en: 'DMAE (Municipal Water and Sewage Department)' }, facts: [
    { pt: 'Seis mananciais de abastecimento com coordenadas da captação: Ribeirão Ponte Alta / Represa Saturnino de Brito, Ribeirão da Serra, Marçal Santos, Ribeirão Várzea de Caldas, Córrego Vai e Volta e Ribeirão do Cipó. O DMAE os descreve com vazão regular e qualidade satisfatória para tratamento.', en: 'Six supply sources with intake coordinates: Ribeirão Ponte Alta / Saturnino de Brito reservoir, Ribeirão da Serra, Marçal Santos, Ribeirão Várzea de Caldas, Córrego Vai e Volta and Ribeirão do Cipó. DMAE describes them as having regular flow and water quality satisfactory for treatment.', src: DMAE },
    { pt: 'A Represa do Cipó fica no Ribeirão do Cipó, Rio das Antas, Rio Pardo, afluentes do Rio Grande. Inaugurada em 23/05/1999, regulariza a vazão do Rio das Antas e permite captar 400 L/s para tratamento.', en: 'The Cipó reservoir sits on the Ribeirão do Cipó, Rio das Antas, Rio Pardo, tributaries of the Rio Grande. Opened on 23 May 1999, it regulates the Rio das Antas flow and allows an intake of 400 L/s for treatment.', src: DME_CIPO },
    { pt: 'A Represa Bortolan não é usada como captação no sistema de tratamento de água da cidade. O DMAE monitora a qualidade da água dela.', en: 'The Bortolan reservoir is not used as an intake in the city water treatment system. DMAE monitors its water quality.', src: BORTOLAN },
    { pt: 'Segundo o RIMA do Projeto Colossus, 21,60 m³/h de água para consumo humano seriam fornecidos pelo DMAE. A operação precisaria de 103,8 m³/h, retirados de até 4 barramentos já existentes perto da área diretamente afetada.', en: 'According to the Colossus Project RIMA, 21.60 m³/h of water for human consumption would be supplied by DMAE. The operation would need 103.8 m³/h, taken from up to 4 existing dams near the directly affected area.', src: RIMA },
  ] },
  { slug: 'caldas', name: 'Caldas', uf: 'MG', who: { pt: 'Copasa (água e esgoto)', en: 'Copasa (water and sewage)' }, facts: [
    { pt: 'A Arsae-MG lista a Copasa como prestadora regulada de água e esgoto em Caldas.', en: 'Arsae-MG lists Copasa as the regulated water and sewage provider in Caldas.', src: ARSAE },
    { pt: 'Parecer técnico da Arsae-MG de 28/04/2022 avalia os serviços de água e esgoto de Caldas operados pela Copasa, com localidades como Laranjeiras de Caldas, São Pedro de Caldas e Santana de Caldas.', en: 'An Arsae-MG technical opinion of 28 Apr 2022 assesses the water and sewage services of Caldas run by Copasa, with localities such as Laranjeiras de Caldas, São Pedro de Caldas and Santana de Caldas.', src: ARSAE_CALDAS },
    { pt: 'O município tem o Programa Pró-Mananciais, de proteção e recuperação de mananciais, em parceria com a Copasa.', en: 'The municipality runs the Pró-Mananciais program for protecting and restoring water sources, in partnership with Copasa.', src: PROMAN },
  ] },
  { slug: 'andradas', name: 'Andradas', uf: 'MG', who: { pt: 'Copasa segue à frente; a concessionária Águas de Andradas aguarda a troca', en: 'Copasa remains in charge; concessionaire Águas de Andradas awaits the handover' }, facts: [
    { pt: 'Em 16/06/2026 o Consórcio Serra da Mantiqueira venceu o leilão do saneamento de Andradas, por 30 anos, no lugar da Copasa, com R$ 209 milhões em investimentos previstos.', en: 'On 16 Jun 2026 the Serra da Mantiqueira Consortium won the Andradas sanitation auction, for 30 years, replacing Copasa, with R$ 209 million in planned investment.', src: AND_LEILAO },
    { pt: 'Em 16/11/2026 uma liminar suspendeu a troca da Copasa pela Águas de Andradas. Segundo a reportagem, a Copasa segue à frente do abastecimento e não há nova data.', en: 'On 16 Nov 2026 an injunction suspended the switch from Copasa to Águas de Andradas. According to the report, Copasa remains in charge of supply and there is no new date.', src: AND_COPASA },
    { pt: 'O plano municipal de saneamento (2019) lista como mananciais da sede o Ribeirão Pirapetinga (Capão do Mel), o Ribeirão Caracol (Pinheirinho) e o Rio Jaguari-Mirim.', en: 'The municipal sanitation plan (2019) lists as seat sources the Ribeirão Pirapetinga (Capão do Mel), the Ribeirão Caracol (Pinheirinho) and the Rio Jaguari-Mirim.', src: PMSB_AND },
  ] },
  { slug: 'santa-rita-de-caldas', name: 'Santa Rita de Caldas', uf: 'MG', who: { pt: 'Copasa', en: 'Copasa' }, facts: [
    { pt: 'O Infosanbas indica a Copasa como responsável pelo abastecimento. Manancial: Ribeirão Coroado / Rio Claro, superficial, classificado como de baixa vulnerabilidade. Sub-bacia do Rio Grande.', en: 'Infosanbas lists Copasa as responsible for supply. Source: Ribeirão Coroado / Rio Claro, surface water, classified as low vulnerability. Rio Grande sub-basin.', src: INFOSAN },
    { pt: 'A Arsae-MG lista a Copasa como prestadora regulada de água e esgoto.', en: 'Arsae-MG lists Copasa as the regulated water and sewage provider.', src: ARSAE },
  ] },
  { slug: 'ibitiura-de-minas', name: 'Ibitiúra de Minas', uf: 'MG', who: { pt: 'Copasa (água); Prefeitura (esgoto)', en: 'Copasa (water); City Hall (sewage)' }, facts: [
    { pt: 'O Atlas Saneamento Ambiental registra a Copasa na água e a administração direta da Prefeitura no esgoto. O prestador declarou rede de água para 72% da população em 2024 e perda de 20% na rede.', en: 'The Atlas Saneamento Ambiental records Copasa for water and direct City Hall administration for sewage. The provider declared a water network for 72% of the population in 2024 and 20% network loss.', src: ATLAS_IBIT },
    { pt: 'A Arsae-MG lista a Copasa como prestadora regulada em Ibitiúra de Minas.', en: 'Arsae-MG lists Copasa as a regulated provider in Ibitiúra de Minas.', src: ARSAE },
  ] },
  { slug: 'aguas-da-prata', name: 'Águas da Prata', uf: 'SP', who: { pt: 'Sistema municipal de captação e quatro fontes públicas', en: 'Municipal intake system and four public springs' }, facts: [
    { pt: 'O plano municipal (UGRHI 9, 2014) lista como mananciais superficiais o Ribeirão da Prata (Q7,10 de 125 L/s), o Rio da Fartura (42 L/s) e o Ribeirão do Quartel (9 L/s), todos classe 2, e a captação subterrânea Mina do Serrote.', en: 'The municipal plan (UGRHI 9, 2014) lists as surface sources the Ribeirão da Prata (Q7,10 of 125 L/s), the Rio da Fartura (42 L/s) and the Ribeirão do Quartel (9 L/s), all class 2, and the groundwater intake Mina do Serrote.', src: PMSB_PRATA },
    { pt: 'Em 31/01/2024 a Prefeitura informou quatro fontes de abastecimento público para consumo humano: Vitória, Juventude, Vilela e Padre, com análises mensais pelo programa estadual Sisagua.', en: 'On 31 Jan 2024 City Hall reported four public supply springs for human consumption: Vitória, Juventude, Vilela and Padre, with monthly analyses under the state Sisagua program.', src: FONTES_PRATA },
  ] },
  { slug: 'sao-joao-da-boa-vista', name: 'São João da Boa Vista', uf: 'SP', who: { pt: 'Sabesp', en: 'Sabesp' }, facts: [
    { pt: 'A Sabesp opera o sistema de água da cidade (aviso da Prefeitura de 20/06/2023). O município fica na sub-bacia do Jaguari-Mirim.', en: 'Sabesp runs the city water system (City Hall notice of 20 Jun 2023). The municipality is in the Jaguari-Mirim sub-basin.', src: SABESP_SJBV },
    { pt: 'Em 09/03/2026 a Prefeitura abriu o edital 002/2026, de R$ 44.450.877,45, para uma represa no Rio Jaguari-Mirim. A finalidade informada é conter cheias e criar área de lazer.', en: 'On 9 Mar 2026 City Hall opened tender 002/2026, R$ 44,450,877.45, for a dam on the Rio Jaguari-Mirim. The stated purpose is flood control and a leisure area.', src: REPRESA_SJBV },
  ] },
]

export const QB_COMMITTEES: QbCommittee[] = [
  { id: 'gd6', name: 'GD6, Comitê dos Afluentes Mineiros dos Rios Mogi-Guaçu e Pardo', nameEn: 'GD6, Committee of the Minas Gerais Tributaries of the Mogi-Guaçu and Pardo Rivers', facts: [
    { pt: 'Criado pelo Decreto 40.930 de 16/02/2000. Área de 6.370 km², 27 municípios, entre eles Andradas, Caldas, Ibitiúra de Minas, Poços de Caldas e Santa Rita de Caldas. População de 410.687 habitantes (IBGE, Censo 2010).', en: 'Created by Decree 40,930 of 16 Feb 2000. Area of 6,370 km², 27 municipalities, among them Andradas, Caldas, Ibitiúra de Minas, Poços de Caldas and Santa Rita de Caldas. Population of 410,687 (IBGE, 2010 Census).', src: GD6 },
    { pt: 'Página oficial do comitê no portal do Igam.', en: 'Official committee page on the Igam portal.', src: GD6_COMITE },
  ] },
  { id: 'cbh-grande', name: 'CBH Rio Grande (bacia federal)', nameEn: 'CBH Rio Grande (federal basin)', facts: [
    { pt: 'A página do comitê do Rio Grande relaciona o GD6 entre os comitês afluentes mineiros.', en: 'The Rio Grande committee page lists GD6 among its Minas Gerais tributary committees.', src: CBHGRANDE },
    { pt: 'Segundo a ação citada pela imprensa, os projetos Colossus e Caldeira estão na Bacia Hidrográfica do Rio Grande, que atravessa Minas Gerais e São Paulo.', en: 'According to the lawsuit cited by the press, the Colossus and Caldeira projects are in the Rio Grande Basin, which crosses Minas Gerais and São Paulo.', src: MPF_METRO },
  ] },
  { id: 'cbh-pardo', name: 'CBH-Pardo (São Paulo)', nameEn: 'CBH-Pardo (São Paulo)', facts: [
    { pt: 'Instalado em 12/06/1996. 27 municípios, 8.993 km² de drenagem e 1.222.316 habitantes. Entre os municípios estão Águas da Prata, Caconde, Mococa, Casa Branca, Tambaú e Ribeirão Preto. Reservatórios das usinas de Caconde (Graminha), Euclides da Cunha e Armando Salles de Oliveira (Limoeiro).', en: 'Installed on 12 Jun 1996. 27 municipalities, 8,993 km² of drainage and 1,222,316 inhabitants. Municipalities include Águas da Prata, Caconde, Mococa, Casa Branca, Tambaú and Ribeirão Preto. Reservoirs of the Caconde (Graminha), Euclides da Cunha and Armando Salles de Oliveira (Limoeiro) plants.', src: CBHPARDO },
    { pt: 'O relatório de situação (ano-base 2022) registra para Ribeirão Preto uma outorga preventiva de 3 m³/s para captação no Rio Pardo, a ser usada a partir de 2030.', en: 'The situation report (base year 2022) records for Ribeirão Preto a preventive grant of 3 m³/s for an intake on the Rio Pardo, to be used from 2030.', src: RS2022 },
  ] },
]

export const QB_CHAIN: { pt: string; en: string; src: QbSrc }[] = [
  { pt: 'O Ribeirão das Antas segue para o Rio Pardo, afluente do Rio Grande (DME).', en: 'The Ribeirão das Antas flows to the Rio Pardo, a tributary of the Rio Grande (DME).', src: DME_CIPO },
  { pt: 'Segundo a ação citada pela imprensa, a área diretamente afetada do Colossus teria drenagem para o Ribeirão das Antas e o Rio Pardo, e há uma outorga preventiva da ANA para captação no Ribeirão das Antas.', en: 'According to the lawsuit cited by the press, the Colossus directly affected area would drain to the Ribeirão das Antas and the Rio Pardo, and there is a preventive ANA grant for an intake on the Ribeirão das Antas.', src: MPF_METRO },
  { pt: 'Colossus e Caldeira estão na bacia do Ribeirão das Antas, assim como a cachoeira Sete Quedas, a cerca de 2 km da área diretamente afetada (Mongabay).', en: 'Colossus and Caldeira are in the Ribeirão das Antas basin, as is the Sete Quedas waterfall, about 2 km from the directly affected area (Mongabay).', src: MONGA },
  { pt: 'No lado paulista, o Rio Pardo atravessa a bacia do CBH-Pardo, com os reservatórios de Caconde, Euclides da Cunha e Limoeiro.', en: 'On the São Paulo side, the Rio Pardo crosses the CBH-Pardo basin, with the Caconde, Euclides da Cunha and Limoeiro reservoirs.', src: CBHPARDO },
]
