// Photos of animals recorded on the Poços de Caldas Plateau. Only files with a reuse licence (CC0, CC BY, CC BY-SA),
// each from Wikimedia Commons with author, licence and file page shown. Text about the species comes from the cited papers
// (see content/fauna.ts and content/bio.ts). Photos were not necessarily taken on the plateau; "placePt/placeEn" says where each was taken, when the file page says so.
import { FAUNA } from '~/content/fauna'
export interface FaunaFoto {
  id: string; file: string; w: number; h: number
  namePt: string; nameEn: string; sci: string
  wherePt: string; whereEn: string; statusPt?: string; statusEn?: string
  cite: string; doi: string
  placePt: string; placeEn: string
  author: string; license: string; licenseUrl: string; page: string
  endemic?: boolean
}
const f = (id: string) => FAUNA[id]
export const FAUNA_FOTOS: FaunaFoto[] = [
  {
    id: 'perereca', file: 'perereca.webp', w: 648, h: 512, endemic: true,
    namePt: f('perereca').namePt, nameEn: f('perereca').nameEn, sci: f('perereca').sci,
    wherePt: f('perereca').wherePt, whereEn: f('perereca').whereEn, cite: f('perereca').cite, doi: f('perereca').doi,
    placePt: 'Local da foto não informado no arquivo.', placeEn: 'The file page does not say where the photo was taken.',
    author: 'Ariovaldo Giaretta', license: 'CC BY-SA 2.5', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5', page: 'https://commons.wikimedia.org/wiki/File:Bokermannohyla_vulcaniae.jpg',
  },
  {
    id: 'sagui', file: 'sagui.webp', w: 1000, h: 662,
    namePt: f('sagui').namePt, nameEn: f('sagui').nameEn, sci: f('sagui').sci,
    wherePt: f('sagui').wherePt, whereEn: f('sagui').whereEn, statusPt: f('sagui').statusPt, statusEn: f('sagui').statusEn, cite: f('sagui').cite, doi: f('sagui').doi,
    placePt: 'Local da foto não informado no arquivo (registro do iNaturalist, 2017).', placeEn: 'The file page does not say where the photo was taken (iNaturalist record, 2017).',
    author: 'Ben P', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0', page: 'https://commons.wikimedia.org/wiki/File:Callithrix_aurita_7515207.jpg',
  },
  {
    id: 'lobo', file: 'lobo.webp', w: 1000, h: 618,
    namePt: f('lobo').namePt, nameEn: f('lobo').nameEn, sci: f('lobo').sci,
    wherePt: f('lobo').wherePt, whereEn: f('lobo').whereEn, statusPt: f('lobo').statusPt, statusEn: f('lobo').statusEn, cite: f('lobo').cite, doi: f('lobo').doi,
    placePt: 'Local da foto não informado no arquivo (registro do iNaturalist, 2014).', placeEn: 'The file page does not say where the photo was taken (iNaturalist record, 2014).',
    author: 'Whaldener Endo', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', page: 'https://commons.wikimedia.org/wiki/File:Chrysocyon_brachyurus_205682420.jpg',
  },
  {
    id: 'puma', file: 'puma.webp', w: 1000, h: 563,
    namePt: f('puma').namePt, nameEn: f('puma').nameEn, sci: f('puma').sci,
    wherePt: f('puma').wherePt, whereEn: f('puma').whereEn, cite: f('puma').cite, doi: f('puma').doi,
    placePt: 'Foto tirada em mata semidecidual em Rubineia, SP (informação do arquivo, 2025).', placeEn: 'Photo taken in semideciduous forest in Rubineia, SP (per the file page, 2025).',
    author: 'Miguelrangeljr', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0', page: 'https://commons.wikimedia.org/wiki/File:Puma_concolor_capricornensis_Rubineia_Brazil_1.jpg',
  },
  {
    id: 'graxaim', file: 'graxaim.webp', w: 1000, h: 801,
    namePt: f('graxaim').namePt, nameEn: f('graxaim').nameEn, sci: f('graxaim').sci,
    wherePt: f('graxaim').wherePt, whereEn: f('graxaim').whereEn, cite: f('graxaim').cite, doi: f('graxaim').doi,
    placePt: 'Foto tirada no Parque Estadual do Rio Doce, MG (informação do arquivo, 2014).', placeEn: 'Photo taken in Rio Doce State Park, MG (per the file page, 2014).',
    author: 'Richard Hatakeyama', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', page: 'https://commons.wikimedia.org/wiki/File:Crab-eating-fox_(Cerdocyon_thous)_at_the_Rio_Doce_state_park_001.png',
  },
]
