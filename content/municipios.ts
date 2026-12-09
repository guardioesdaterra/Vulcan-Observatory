// Per-municipality geology, hydrography and biota of the volcanic plateau, 
// Each line is tied to the primary paper it cites. Where there is no
// municipal study, the page says so. Lines that did not hold up (a paper that does not cover the claim) are left out.
import type { BioRef } from './bio'
import type { PItem } from './prata'
export const MUN_REFS: BioRef[] = [
  { id: 'm-vlach', cite: 'Vlach et al., 2018', title: 'Vlach, S. R. F., Ulbrich, H. H. G. J., Ulbrich, M. N. C., & Vasconcelos, P. M. Melanite-bearing nepheline syenite fragments and 40Ar/39Ar age of phlogopite megacrysts in conduit breccia from the Poços de Caldas Alkaline Massif (MG/SP), and implications. Brazilian Journal of Geology, 48, 391-402.', doi: '10.1590/2317-4889201820170095' },
  { id: 'm-gomes21', cite: 'Gomes et al., 2021', title: 'Gomes, C. B., Azzone, R. G., Rojas, G. E. E., Guarino, V., & Ruberti, E. Agpaitic Alkaline Rocks in Southern Brazilian Platform: A Review. Minerals, 11, 934.', doi: '10.3390/min11090934' },
  { id: 'm-gomes23', cite: 'Gomes et al., 2023', title: 'Gomes, C. B., De Almeida Azzi, A., & Atencio, D. A review of mineral assemblages of agpaitic rocks from the Poços de Caldas alkaline massif, southeastern Brazil. Brazilian Journal of Geology, 53, e20220076.', doi: '10.1590/2317-4889202320220076' },
  { id: 'm-dutra', cite: 'Dutra et al., 2019', title: 'Dutra, P. H., Feliciano, V. M. D., & De Carvalho Filho, C. A. Distribution of major and trace elements in bottom sediments of the Taquari River Basin, Caldas municipality (Brazil). Ambiente e Água, 14, 1.', doi: '10.4136/ambi-agua.2397' },
  { id: 'm-melo', cite: 'Melo, 2020', title: 'Melo, C. E. S. Avaliação das práticas de recuperação ambiental na mineração de bauxita no planalto de Poços de Caldas e proposta de aprimoramento. Universidade de São Paulo (dissertation).', doi: '10.11606/d.3.2020.tde-09122020-103634' },
  { id: 'm-conceicao', cite: 'Da Conceição et al., 2024', title: 'Da Conceição, F. T., De Mello, R. C. A., Fernandes, A. M., & De Souza Sardinha, D. Chemical and Physical Denudation Rates in the Poços de Caldas Alkaline Massif, Minas Gerais State, Brazil. Minerals, 14, 700.', doi: '10.3390/min14070700' },
  { id: 'm-szikt', cite: 'Szikszay & Teissedre, 1977', title: 'Szikszay, M., & Teissedre, J.-M. Fontes da estância de Águas da Prata, Estado de São Paulo. Boletim IG, 8, 83-95.', doi: '10.11606/issn.2316-8978.v8i0p83-95' },
  { id: 'm-rezende', cite: 'De Rezende et al., 2013', title: 'De Rezende, M. G., Elias, R. C. L., Salimena, F. R. G., & Neto, L. M. Flora vascular da Serra da Pedra Branca, Caldas, Minas Gerais e relações florísticas com áreas de altitude da Região Sudeste do Brasil. Biota Neotropica, 13, 201-224.', doi: '10.1590/s1676-06032013000400019' },
  { id: 'm-pagin', cite: 'Pagin-Cláudio et al., 2022', title: 'Pagin-Cláudio, F., De Mello Gugliotta, A., & Pires, R. M. Checklist of polypores (Agaricomycetes, Basidiomycota) reveals seventeen new records in Brazilian Atlantic Forest fragments at the Poços de Caldas Plateau, Minas Gerais. Rodriguésia, 73, e00832021.', doi: '10.1590/2175-7860202273058' },
  { id: 'm-neves', cite: 'Neves et al., 2018', title: 'Neves, M. O., Pereira, E. A., Sugai, J. L. M. M., Da Rocha, S. B., Feio, R. N., & Santana, D. J. Distribution pattern of anurans from three mountain complexes in southeastern Brazil and their conservation implications. Anais da Academia Brasileira de Ciências, 90, 1611-1623.', doi: '10.1590/0001-3765201820170203' },
  { id: 'm-ferreira', cite: 'Ferreira et al., 2024', title: 'Ferreira, L. V. S., Da Cunha Tavares, V., Gregorin, R., Garbino, G. S. T., De Oliveira, F. V., & Moras, L. M. Updated list of bats (Mammalia: Chiroptera) from the state of Minas Gerais, southeastern Brazil, including new records. Zoologia (Curitiba), 41, e23047.', doi: '10.1590/s1984-4689.v41.e23047' },
  { id: 'm-arcanjo', cite: 'Arcanjo, 2021', title: 'Arcanjo, M. V. Recognition of the Relevance of International Scientific Data: Poços de Caldas Geopark Project. International Journal on Data Science and Technology, 7, 23-31.', doi: '10.11648/j.ijdst.20210702.11' },
]
export const MUN_MASSIF: PItem[] = [
  { big: '87,1 e 86,6 Ma', pt: 'idades 40Ar/39Ar (87,1 ± 0,5 e 86,6 ± 0,5 Ma) em megacristais de flogopita. Segundo o artigo, as idades obtidas antes para as rochas do maciço se concentram entre 75 e 86 Ma.', en: '40Ar/39Ar ages (87.1 ± 0.5 and 86.6 ± 0.5 Ma) on phlogopite megacrysts. According to the paper, ages obtained earlier for the massif rocks concentrate between 75 and 86 Ma.', ref: 'm-vlach' },
  { big: 'Maior', pt: 'maciço alcalino da América do Sul, segundo revisão de Gomes et al., 2021, com rochas agpaíticas de nefelina sienitos e fonólitos e assembleias minerais raras (Gomes et al., 2023).', en: 'alkaline massif in South America, according to the review by Gomes et al., 2021, with agpaitic rocks of nepheline syenites and phonolites and rare mineral assemblages (Gomes et al., 2023).', ref: ['m-gomes21', 'm-gomes23'] },
  { big: '2º', pt: 'maior maciço alcalino do globo, segundo a literatura que Arcanjo (2021) cita no resumo. Em outro trecho o mesmo texto fala em "maior". É uma afirmação de segunda mão, sobre outra escala, e não a confirmamos.', en: 'biggest alkaline massif in the globe, according to the literature that Arcanjo (2021) cites in the abstract. Elsewhere the same text says "largest". It is a second-hand claim at a different scale, and we have not confirmed it.', ref: 'm-arcanjo' },
]
export interface MunRow { city: string; geo: { pt: string; en: string; ref?: string | string[] } | null; hid: { pt: string; en: string; ref?: string | string[] } | null }
export const MUN_ROWS: MunRow[] = [
  { city: 'Caldas',
    geo: { pt: 'Rochas plutônicas, vulcânicas e subvulcânicas do maciço: nefelina sienitos, fonólitos e brechas.', en: 'Plutonic, volcanic and subvolcanic rocks of the massif: nepheline syenites, phonolites and breccias.', ref: 'm-dutra' },
    hid: { pt: 'Bacia do Rio Taquari, com os córregos Consulta e Soberbo. Há contribuição antrópica de fertilizantes e rejeitos de mineração, somada a enriquecimento geogênico natural.', en: 'Taquari River basin, with the Consulta and Soberbo streams. There is an anthropogenic contribution from fertilisers and mining tailings, added to natural geogenic enrichment.', ref: 'm-dutra' } },
  { city: 'Poços de Caldas',
    geo: { pt: 'Núcleo do maciço. Depósitos de U-Mo-Zr e de Th-REE-Nb (Gomes et al., 2021). Minas de bauxita desde os anos 1940, com reabilitação de áreas desde o início dos anos 1980.', en: 'Core of the massif. U-Mo-Zr and Th-REE-Nb deposits (Gomes et al., 2021). Bauxite mines since the 1940s, with area rehabilitation since the early 1980s.', ref: ['m-gomes21', 'm-melo'] },
    hid: { pt: 'Bacia do Córrego das Amoras, monitorada em um ciclo hidrológico completo.', en: 'Córrego das Amoras basin, monitored over a full hydrological cycle.', ref: 'm-conceicao' } },
  { city: 'Águas da Prata',
    geo: { pt: 'A estrutura de Águas da Prata aparece como feição geológica própria na borda sudoeste do maciço.', en: 'The Águas da Prata structure appears as a geological feature of its own on the southwest edge of the massif.', ref: 'm-vlach' },
    hid: { pt: 'Fontes minerais bicarbonatadas-sódicas com recarga local. Detalhes na seção Águas da Prata.', en: 'Sodium-bicarbonate mineral springs with local recharge. Details in the Águas da Prata section.', ref: 'm-szikt' } },
  { city: 'Andradas', geo: null, hid: null },
  { city: 'Santa Rita de Caldas', geo: null, hid: null },
  { city: 'São João da Boa Vista', geo: null, hid: null },
  { city: 'Ibitiúra de Minas', geo: null, hid: null },
  { city: 'Bandeira do Sul', geo: null, hid: null },
  { city: 'Divinolândia', geo: null, hid: null },
  { city: 'Santo Antônio do Jardim', geo: null, hid: null },
  { city: 'Botelhos', geo: null, hid: null },
  { city: 'São Sebastião da Grama', geo: null, hid: null },
  { city: 'Vargem Grande do Sul', geo: null, hid: null },
]
export const MUN_BIOTA: PItem[] = [
  { pt: 'Caldas: a Serra da Pedra Branca fica entre 1.100 e 1.780 m, com 502 espécies vasculares em 100 famílias. A vegetação é um mosaico de campo de altitude, floresta estacional semidecidual montana e floresta ombrófila densa alto-montana.', en: 'Caldas: the Serra da Pedra Branca lies between 1,100 and 1,780 m, with 502 vascular species in 100 families. The vegetation is a mosaic of high-altitude field, montane semideciduous seasonal forest and high-montane dense ombrophilous forest.', ref: 'm-rezende' },
  { pt: 'Poços de Caldas: o único tipo florestal é a floresta estacional semidecidual montana, onde foi feito o inventário de políporos.', en: 'Poços de Caldas: the only forest type is montane semideciduous seasonal forest, where the polypore inventory was made.', ref: 'm-pagin' },
  { pt: 'Para os anuros restritos ao planalto, a influência do Cerrado e a geologia vulcânica diferenciada explicam parte do padrão de endemismo.', en: 'For the anurans restricted to the plateau, Cerrado influence and the distinct volcanic geology explain part of the endemism pattern.', ref: 'm-neves' },
  { pt: 'Morcegos foram registrados em Poços de Caldas e no Parque Ambiental Alcoa. Em Minas Gerais como um todo, 99 espécies de morcegos ocorrem em 181 municípios, com grandes lacunas de amostragem, e a maioria das unidades de conservação nunca foi amostrada para morcegos.', en: 'Bats were recorded in Poços de Caldas and in the Parque Ambiental Alcoa. In Minas Gerais as a whole, 99 bat species occur in 181 municipalities, with large sampling gaps, and most conservation units have never been sampled for bats.', ref: 'm-ferreira' },
]
export const MUN_SLUGS = [
  { slug: 'caldas', name: 'Caldas' }, { slug: 'pocos-de-caldas', name: 'Poços de Caldas' }, { slug: 'aguas-da-prata', name: 'Águas da Prata' },
  { slug: 'andradas', name: 'Andradas' }, { slug: 'santa-rita-de-caldas', name: 'Santa Rita de Caldas' }, { slug: 'sao-joao-da-boa-vista', name: 'São João da Boa Vista' },
  { slug: 'ibitiura-de-minas', name: 'Ibitiúra de Minas' },
  { slug: 'bandeira-do-sul', name: 'Bandeira do Sul' }, { slug: 'divinolandia', name: 'Divinolândia' }, { slug: 'santo-antonio-do-jardim', name: 'Santo Antônio do Jardim' }, { slug: 'botelhos', name: 'Botelhos' }, { slug: 'sao-sebastiao-da-grama', name: 'São Sebastião da Grama' }, { slug: 'vargem-grande-do-sul', name: 'Vargem Grande do Sul' },
]
const _n = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const munSlug = (city: string) => MUN_SLUGS.find((c) => _n(c.name) === _n(city))?.slug ?? ''
