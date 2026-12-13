// Water in comparable numbers. Every figure keeps its original unit, source link and date.
// lpd = liters per day, computed from the original figure (m3/h x 24 x 1000; m3/d x 1000; L/s x 86400).
export type AguaItem = {
  id: string
  group: 'projeto' | 'abastecimento'
  pt: string
  en: string
  orig: string
  lpd: number
  src: { l: string; url: string; date: string }
  note?: { pt: string; en: string }
}
const URL = {
  rima: 'https://viridisbrasil.com.br/wp-content/uploads/2025/12/RIMA.pdf',
  ibama: 'https://www.gov.br/secretariageral/pt-br/dialogos/parcerias/terras-raras-documentos/doc3.pdf',
  dmae25: 'https://pocosdecaldas.siscam.com.br/Documentos/Arquivo/258036',
  dmae26: 'http://siave.pocosdecaldas.mg.leg.br/arquivo?Id=319708',
}
export const AGUA_ITEMS: AguaItem[] = [
  { id: 'col-op', group: 'projeto', pt: 'Colossus (Viridis): água de processo na operação', en: 'Colossus (Viridis): process water in operation', orig: '103,8 m³/h', lpd: 103.8 * 24 * 1000, src: { l: 'RIMA do Projeto Colossus (Viridis)', url: URL.rima, date: 'publicado dez/2025' }, note: { pt: 'Segundo o RIMA, vem de até 4 barramentos existentes e será regularizada junto ao órgão ambiental.', en: 'Per the RIMA, it comes from up to 4 existing dams and will be regularized with the environmental agency.' } },
  { id: 'col-hum', group: 'projeto', pt: 'Colossus (Viridis): consumo humano, pela rede do DMAE', en: 'Colossus (Viridis): human use, from the DMAE network', orig: '21,6 m³/h', lpd: 21.6 * 24 * 1000, src: { l: 'DMAE, Ofício 0127/2025', url: URL.dmae25, date: '15/05/2025' } },
  { id: 'cal-sup', group: 'projeto', pt: 'Caldeira (Meteoric): captação superficial pedida em outorga preventiva', en: 'Caldeira (Meteoric): surface withdrawal requested in the preventive water permit', orig: 'até 7.680 m³/dia', lpd: 7680 * 1000, src: { l: 'Ibama, Informação Técnica 2/2026-Supes-MG', url: URL.ibama, date: '2026' }, note: { pt: 'Para uso industrial, humano e aspersão de vias.', en: 'For industrial and human use and road dust control.' } },
  { id: 'cal-sub', group: 'projeto', pt: 'Caldeira (Meteoric): alternativa por poços, rebaixamento do lençol', en: 'Caldeira (Meteoric): alternative from wells, water table lowering', orig: 'até 540 m³/dia', lpd: 540 * 1000, src: { l: 'Ibama, Informação Técnica 2/2026-Supes-MG', url: URL.ibama, date: '2026' } },
  { id: 'rima-cid', group: 'abastecimento', pt: 'Poços de Caldas: consumo da cidade, como citado no RIMA do Colossus', en: 'Poços de Caldas: city consumption, as cited in the Colossus RIMA', orig: '1.164,1 m³/h', lpd: 1164.1 * 24 * 1000, src: { l: 'RIMA do Projeto Colossus (Viridis)', url: URL.rima, date: 'publicado dez/2025' } },
  { id: 'dmae-prod', group: 'abastecimento', pt: 'Poços de Caldas: água tratada produzida pelo DMAE, média dos últimos 12 meses', en: 'Poços de Caldas: treated water produced by DMAE, 12-month average', orig: '51.235,35 m³/dia', lpd: 51235.35 * 1000, src: { l: 'DMAE, Ofício 0259/2026', url: URL.dmae26, date: '25/06/2026' } },
  { id: 'dmae-cap', group: 'abastecimento', pt: 'Poços de Caldas: capacidade instalada de tratamento do DMAE', en: 'Poços de Caldas: DMAE installed treatment capacity', orig: '715 L/s', lpd: 715 * 86400, src: { l: 'DMAE, Ofício 0259/2026', url: URL.dmae26, date: '25/06/2026' } },
  { id: 'dmae-cipo', group: 'abastecimento', pt: 'Ribeirão do Cipó: outorga de captação do DMAE, ampliada em 2026', en: 'Cipó stream: DMAE withdrawal permit, expanded in 2026', orig: '875,88 L/s', lpd: 875.88 * 86400, src: { l: 'DMAE, Ofício 0259/2026', url: URL.dmae26, date: '25/06/2026' } },
]
export const AGUA_LOSS = { pt: 'Perdas na rede de distribuição de Poços de Caldas: cerca de 46%.', en: 'Distribution network losses in Poços de Caldas: about 46%.', src: { l: 'DMAE, Ofício 0259/2026', url: URL.dmae26, date: '25/06/2026' } }
export const AGUA_CAFE = { mm: 190, ha_year: 190 * 10000, ha_day: (190 * 10000) / 365, pt: 'Irrigação suplementar de café, referência regional: em 2006, o tratamento padrão recebeu 110 mm (maio a junho) e 80 mm (agosto a outubro).', en: 'Supplemental coffee irrigation, regional reference: in 2006 the standard treatment got 110 mm (May to June) and 80 mm (August to October).', src: { l: 'Embrapa/Procafé, Fazenda Experimental de Varginha (MG), XIII Simpósio de Cafeicultura Irrigada', url: 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/885745/1/Irrigacaosuplementaremcafeeiros.pdf', date: '2011' } }
export const AGUA_ENV = [
  { pt: 'Colossus: recirculação estimada de 75% da água, com reservatórios existentes atendendo à demanda.', en: 'Colossus: estimated 75% water recirculation, with existing reservoirs meeting demand.', src: { l: 'Viridis, comunicado à ASX', url: 'https://cdn-api.markitdigital.com/apiman-gateway/ASX/asx-research/1.0/file/2924-03109488-6A1333155', date: '09/07/2026' } },
  { pt: 'Colossus, fase de implantação: consumo estimado de mais de 310 mil m³ de água, segundo recomendação do MPF (total da fase, não por dia).', en: 'Colossus, installation phase: estimated consumption of over 310,000 m³ of water, per an MPF recommendation (phase total, not per day).', src: { l: 'Brasil Mineral', url: 'https://brasilmineral.com.br/noticias/mpf-quer-suspender-licenciamento-do-projeto-colossus', date: '26/11/2025' } },
  { pt: 'Águas Prata (envase, Águas da Prata SP): a empresa diz tratar e recuperar mais de 2 milhões de litros de água por mês, cerca de 66 mil L/dia reaproveitados. Não é o volume captado.', en: 'Águas Prata (bottling, Águas da Prata SP): the company says it treats and recovers over 2 million liters of water per month, about 66,000 L/day reused. This is not the volume withdrawn.', src: { l: 'Engarrafador Moderno', url: 'https://engarrafadormoderno.com.br/mercado/aguas-prata-avanca-com-investimentos-em-tecnologia-e-sustentabilidade', date: '02/06/2025' } },
  { pt: 'Energia: o Colossus prevê consumo de 95.000 MWh por ano, fornecido pela DME Energética. O RIMA não dá um volume de água para a energia.', en: 'Energy: Colossus forecasts 95,000 MWh per year, supplied by DME Energética. The RIMA gives no water volume for energy.', src: { l: 'RIMA do Projeto Colossus (Viridis)', url: 'https://viridisbrasil.com.br/wp-content/uploads/2025/12/RIMA.pdf', date: 'publicado dez/2025' } },
]
export const AGUA_GAPS = [
  { k: 'termal', pt: 'Turismo termal', en: 'Thermal tourism', dpt: 'Poços de Caldas recebe cerca de 2 milhões de turistas por ano (g1, 06/11/2026). Não achamos número público de água captada pelas termas e hotéis. Pedido sugerido: Lei de Acesso à Informação ao IGAM (outorgas) e à Codemge (Thermas Antônio Carlos).', den: 'Poços de Caldas receives about 2 million tourists a year (g1, 06 Nov 2026). We found no public figure for water withdrawn by spas and hotels. Suggested request: access-to-information request to IGAM (water permits) and Codemge (Thermas Antônio Carlos).', url: 'https://g1.globo.com/mg/sul-de-minas/noticia/2026/11/06/muito-alem-das-aguas-termais-veja-7-atracoes-para-conhecer-em-pocos-de-caldas.ghtml', src: 'g1' },
  { k: 'envase', pt: 'Envase de água mineral', en: 'Mineral water bottling', dpt: 'Não achamos número público de captação das engarrafadoras de Águas da Prata. Pedido sugerido: consulta ao portal de outorgas do SP Águas e ao DNPM/ANM.', den: 'We found no public withdrawal figure for the Águas da Prata bottlers. Suggested request: query the SP Águas permit portal and the ANM.', url: 'https://outorga.spaguas.sp.gov.br/outorga-publica', src: 'SP Águas' },
  { k: 'cafe', pt: 'Café irrigado na região', en: 'Irrigated coffee in the region', dpt: 'O número de café na lista de fontes é de uma fazenda experimental em Varginha, não de Poços de Caldas. As outorgas locais estão na base do IGAM.', den: 'The coffee figure in the source list is from an experimental farm in Varginha, not Poços de Caldas. Local permits are in the IGAM database.', url: 'https://idesisema.meioambiente.mg.gov.br/geonetwork/srv/api/records/45589b8c-4f82-4d42-9ec8-351c65f3ea18', src: 'IDE-Sisema' },
]
export const AGUA_DIFF = {
  pt: 'Dois números para o consumo de água de Poços de Caldas',
  en: 'Two numbers for Poços de Caldas water consumption',
  dpt: 'O RIMA do Colossus cita um consumo da cidade de cerca de 1.164,1 m³/h (27.938.400 L/dia). O DMAE informou, em 25/06/2026, uma produção média de 51.235,35 m³/dia nos 12 meses anteriores (51.235.350 L/dia). Os documentos são de datas e autores diferentes, e o RIMA não informa o ano-base do seu número.',
  den: 'The Colossus RIMA cites a city consumption of about 1,164.1 m³/h (27,938,400 L/day). On 25 Jun 2026, DMAE reported an average production of 51,235.35 m³/day over the previous 12 months (51,235,350 L/day). The documents have different dates and authors, and the RIMA does not state the base year of its figure.',
  srcs: [
    { l: 'RIMA do Projeto Colossus (Viridis)', url: URL.rima, date: 'publicado dez/2025' },
    { l: 'DMAE, Ofício 0259/2026', url: URL.dmae26, date: '25/06/2026' },
  ],
}
