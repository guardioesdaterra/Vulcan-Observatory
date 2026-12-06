// Animals of the plateau shown as silhouettes. Every "where" line comes from the cited paper.
// Silhouettes: PhyloPic (phylopic.org), public-domain or CC0 files, kept in public/fauna/.
export interface Fauna {
  id: string; file: string
  namePt: string; nameEn: string; sci: string
  wherePt: string; whereEn: string
  statusPt?: string; statusEn?: string
  artPt?: string; artEn?: string
  cite: string; doi: string; artist: string; license: string
}

const MACHADO = { cite: 'Machado et al., 2016', doi: '10.15560/12.5.1962' }
const NEVES = { cite: 'Neves et al., 2018', doi: '10.1590/0001-3765201820170203' }

export const FAUNA: Record<string, Fauna> = {
  lobo: {
    id: 'lobo', file: 'lobo.svg', namePt: 'Lobo-guará', nameEn: 'Maned wolf', sci: 'Chrysocyon brachyurus',
    wherePt: 'Registrado em fragmentos de mata do Planalto de Poços de Caldas, em um levantamento de 12 áreas feito entre dezembro de 2002 e fevereiro de 2004. Os autores lembram que a espécie é restrita a áreas abertas de Cerrado.',
    whereEn: 'Recorded in forest fragments of the Poços de Caldas Plateau, in a survey of 12 areas between December 2002 and February 2004. The authors note the species is restricted to open Cerrado areas.',
    statusPt: 'Quase ameaçado na Lista Vermelha da IUCN (avaliação de 2015).', statusEn: 'Near Threatened on the IUCN Red List (2015 assessment).',
    ...MACHADO, artist: 'PhyloPic', license: 'Public Domain Mark 1.0',
  },
  puma: {
    id: 'puma', file: 'puma.svg', namePt: 'Onça-parda', nameEn: 'Cougar', sci: 'Puma concolor',
    wherePt: 'Está na lista de mamíferos de médio e grande porte registrados nos fragmentos de mata do Planalto de Poços de Caldas.',
    whereEn: 'Listed among the medium and large mammals recorded in forest fragments of the Poços de Caldas Plateau.',
    ...MACHADO, artist: 'An Ignorant Atheist', license: 'CC0 1.0',
  },
  graxaim: {
    id: 'graxaim', file: 'graxaim.svg', namePt: 'Cachorro-do-mato', nameEn: 'Crab-eating fox', sci: 'Cerdocyon thous',
    wherePt: 'Está na lista de mamíferos de médio e grande porte registrados nos fragmentos de mata do Planalto de Poços de Caldas.',
    whereEn: 'Listed among the medium and large mammals recorded in forest fragments of the Poços de Caldas Plateau.',
    ...MACHADO, artist: 'Margot Michaud', license: 'CC0 1.0',
  },
  sagui: {
    id: 'sagui', file: 'sagui.svg', namePt: 'Sagui-da-serra-escuro', nameEn: 'Buffy-tufted-ear marmoset', sci: 'Callithrix aurita',
    wherePt: 'Registrado no planalto. Os autores relatam uma pequena extensão de cerca de 60 km no limite oeste conhecido da distribuição da espécie.',
    whereEn: 'Recorded on the plateau. The authors report a small range extension of about 60 km at the species\u2019 known western limit.',
    statusPt: 'Em perigo na Lista Vermelha da IUCN (avaliação de 2015).', statusEn: 'Endangered on the IUCN Red List (2015 assessment).',
    artPt: 'Silhueta de Callithrix, o gênero.', artEn: 'Silhouette of Callithrix, the genus.',
    ...MACHADO, artist: 'Yan Wong, from a drawing by T. F. Zimmermann', license: 'CC0 1.0',
  },
  perereca: {
    id: 'perereca', file: 'hylidae.svg', namePt: 'Perereca-do-planalto', nameEn: 'Plateau treefrog', sci: 'Bokermannohyla vulcaniae',
    wherePt: 'Uma das quatro espécies de anuros registradas como restritas ao Planalto de Poços de Caldas, área de endemismo separada das serras vizinhas.',
    whereEn: 'One of four anuran species recorded as restricted to the Poços de Caldas Plateau, an area of endemism separate from the neighbouring mountains.',
    artPt: 'Silhueta de uma perereca da família Hylidae, não da espécie.', artEn: 'Silhouette of a Hylidae treefrog, not of the species.',
    ...NEVES, artist: 'Robbi Bishop-Taylor', license: 'CC0 1.0',
  },
  scinax: {
    id: 'scinax', file: 'scinax.svg', namePt: 'Pererecas do gênero Scinax', nameEn: 'Scinax treefrogs', sci: 'Scinax caldarum, Scinax ranki',
    wherePt: 'As duas espécies estão entre as quatro de anuros registradas como restritas ao Planalto de Poços de Caldas.',
    whereEn: 'Both species are among the four anurans recorded as restricted to the Poços de Caldas Plateau.',
    artPt: 'Silhueta do gênero Scinax, não de cada espécie.', artEn: 'Silhouette of the genus Scinax, not of each species.',
    ...NEVES, artist: 'PhyloPic', license: 'CC0 1.0',
  },
  libelula: {
    id: 'libelula', file: 'libelula.svg', namePt: 'Libélulas', nameEn: 'Dragonflies', sci: 'Odonata',
    wherePt: '45 espécies de Odonata foram coletadas em campos de altitude do Planalto de Poços de Caldas. A curva do coletor não atingiu a assíntota, então pode haver mais.',
    whereEn: '45 Odonata species were collected in high-altitude fields of the Poços de Caldas Plateau. The collector curve did not reach an asymptote, so there may be more.',
    artPt: 'Silhueta de uma libélula da família Libellulidae, ilustrativa.', artEn: 'Silhouette of a Libellulidae dragonfly, illustrative.',
    cite: 'Vilela et al., 2023', doi: '10.35249/rche.49.4.23.18', artist: 'Neil Kelley', license: 'CC0 1.0',
  },
  vespa: {
    id: 'vespa', file: 'vespa.svg', namePt: 'Vespas sociais', nameEn: 'Social wasps', sci: 'Vespidae',
    wherePt: '13 espécies de vespas sociais foram registradas em um campo de altitude do sul de Minas convertido em plantação de Eucalyptus.',
    whereEn: '13 social wasp species were recorded in a high-altitude field in southern Minas Gerais converted to a Eucalyptus plantation.',
    artPt: 'Silhueta de uma vespa Polistinae, ilustrativa.', artEn: 'Silhouette of a Polistinae wasp, illustrative.',
    cite: 'De Gouvêa et al., 2023', doi: '10.35249/rche.49.2.23.05', artist: 'Andy Wilson', license: 'CC0 1.0',
  },
}
