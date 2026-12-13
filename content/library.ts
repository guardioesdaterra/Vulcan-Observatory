// Biblioteca do Vulcão: first local slice. Every record points to sources already
// published on the site; it does not import or assert new facts.
export type LibrarySource = { name: string; url?: string }
export type LibraryPerson = {
  id: string; pt: string; en: string
  rolePt: string; roleEn: string
  notePt?: string; noteEn?: string
  groupIds: string[]; sources: LibrarySource[]
}
export const FILM = {
  slug: 'prata-ativa-2024',
  title: 'PRATA ATIVA - Água e Radioatividade no Planalto Alcalino (2024)',
  url: 'https://youtu.be/4u-1omWU3iI',
  source: 'Bhumisparsha School, publicado no YouTube',
  captured: '06/12/2026',
  notePt: 'As falas abaixo vêm da transcrição já publicada no site, lida contra a legenda automática. São afirmações de participantes, com o minuto do filme e alertas quando a legenda deixou dúvida. Onde uma fala destoa de dados que o Observatório mostra com fonte, a nota datada aparece ao lado.',
  noteEn: 'The statements below come from the transcript already published on the site, read against the automatic captions. They are participants’ claims, with the film minute and warnings whenever captions left doubt. Where a statement differs from data the Observatory shows with a source, a dated note sits beside it.',
}

export const PEOPLE: LibraryPerson[] = [
  {
    id: 'levi', pt: 'Levi', en: 'Levi',
    rolePt: 'Músico, produtor cultural, ativista climático e integrante dos Guardiões da Terra',
    roleEn: 'Musician, cultural producer, climate activist and member of Guardiões da Terra',
    notePt: 'No documentário, fala do medo da comunidade pratense em relação à barragem, à falta de transparência e ao retorno da mineração de urânio.',
    noteEn: 'In the documentary he speaks about the Águas da Prata community’s fear of the dam, lack of transparency and the return of uranium mining.',
    groupIds: ['prata'],
    sources: [{ name: 'Fala no documentário, 32:09', url: 'https://youtu.be/4u-1omWU3iI?t=1929' }],
  },
  {
    id: 'biologa', pt: 'Bióloga representante da Frente Popular de Luta Antinuclear de Caldas', en: 'Biologist representing the Popular Front of Anti-nuclear Struggle of Caldas',
    rolePt: 'Representa a comunidade na discussão sobre fauna, segurança e participação',
    roleEn: 'Represents the community in discussions about wildlife, safety and participation',
    notePt: 'O nome não ficou claro na legenda e não é reproduzido. A ficha usa a identificação dada pelo próprio filme.',
    noteEn: 'The name was not clear in the captions and is not reproduced. This record uses the identification given by the film itself.',
    groupIds: ['saude', 'fauna', 'comunidade'],
    sources: [{ name: 'Falas no documentário', url: 'https://youtu.be/4u-1omWU3iI' }],
  },
  {
    id: 'trabalhador-sindicato', pt: 'Trabalhador da INB e diretor do sindicato', en: 'INB worker and union director',
    rolePt: 'Técnico químico e de radioproteção; trabalhou no laboratório e no tratamento de água',
    roleEn: 'Chemical and radiation-protection technician; worked in the laboratory and water treatment',
    notePt: 'O nome não ficou claro na legenda e não é reproduzido. A ficha usa a identificação dada pelo próprio filme.',
    noteEn: 'The name was not clear in the captions and is not reproduced. This record uses the identification given by the film itself.',
    groupIds: ['torta', 'historia', 'barragens', 'trabalhadores', 'fauna'],
    sources: [{ name: 'Falas no documentário', url: 'https://youtu.be/4u-1omWU3iI' }],
  },
  {
    id: 'instituicao-inb', pt: 'Indústrias Nucleares do Brasil (INB), unidade de Caldas', en: 'Indústrias Nucleares do Brasil (INB), Caldas unit',
    rolePt: 'Unidade de Descomissionamento de Caldas, citada nas falas sobre barragens, rejeitos e tratamento',
    roleEn: 'Caldas Decommissioning Unit, mentioned in statements about dams, tailings and treatment',
    notePt: 'Ficha institucional inicial: reúne apenas o que o documentário e as fontes públicas já trazem no site. Não inclui dados novos sobre operação.',
    noteEn: 'Initial institutional record: it only gathers what the documentary and public sources already bring on the site. It does not add new operational data.',
    groupIds: ['torta', 'historia', 'pluma', 'barragens', 'trabalhadores'],
    sources: [
      { name: 'Documentário Prata Ativa', url: 'https://youtu.be/4u-1omWU3iI' },
      { name: 'Seção Barragem do site', url: '/#barragem' },
      { name: 'Fonte ANM usada pelo boletim de barragens', url: 'https://vulcao.org/fontes/' },
    ],
  },
  {
    id: 'bhumisparsha', pt: 'Bhumisparsha School', en: 'Bhumisparsha School',
    rolePt: 'Canal da publicação original, também creditado no apoio',
    roleEn: 'Original publication channel, also credited for support',
    groupIds: [],
    sources: [{ name: 'Publicação original no YouTube', url: 'https://youtu.be/4u-1omWU3iI' }],
  },
]

export const SOURCES_NOTE = {
  pt: 'Primeira fatia local: reúne uma seleção de registros e suas fontes.',
  en: 'First local slice: a selection of records and their sources.',
}
