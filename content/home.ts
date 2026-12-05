// Copy reused from the previous site (Earth Guardians Brazil × Water Witness, Nov 2026), translated to pt-BR.
export const CALDERA_STEPS = [
  { n: '800', u: 'km²', t: 'O Maciço Alcalino de Poços de Caldas é o maior complexo alcalino do Brasil: uma caldera vulcânica do Cretáceo Superior.' },
  { n: '1300', u: 'm', t: 'de altitude média. O planalto semicircular se levanta até 400 m acima das planícies ao redor.' },
  { n: '33', u: 'km', t: 'de largura. A caldera colapsou e o cerrado original hoje está, em boa parte, sob pasto.' },
  { n: '40', u: '°', t: 'de inclinação nas bordas mais íngremes. Falhas antigas ainda se movem sob o planalto e levam água, e o que vaza das minas, para nascentes e rios.' },
]

export const TIMELINE = [
  { y: '2012', t: 'Moradores de Águas da Prata descobrem uma mina de bauxita licenciada na beira da cidade. Nasce o Xô Mineradoras. Tupã Levi tinha sete anos. Em dezembro, o município anula as licenças.', img: 'smoke-ceremony' },
  { y: '2014', t: 'Em janeiro, Levi Moisés e Tupã Levi fundam oficialmente o Earth Guardians Brasil, uma das primeiras equipes fora dos Estados Unidos.', img: 'crew-group' },
  { y: '2015', t: '"Proteja o nosso futuro": Abril Indígena com Wera Jeguaka, plantio de culturas nativas na EMEB Áurea Soares. Começa a Escola de Guardiões.', img: 'ceremony-joy' },
  { y: '2018', t: 'Kit Amig@s da Água: kit de pH do rio, qualidade da água e vida aquática, desenhado por jovens.', img: 'field-sampling' },
  { y: '2019', t: 'Projeto 7K: reflorestamento e restauração de áreas degradadas, com monitoramento de água, flora e fauna.', img: 'tree-climb' },
  { y: '2022', t: 'Nasce a Escola Bhumisparsha. Assembleias públicas, trabalho na Assembleia Legislativa e filmes sobre água e radioatividade.', img: 'cheer-circle' },
  { y: '2026', t: 'Terra Viva / Água Rara, o pedido de federalização, o filme Prata Ativa e a visita da delegação federal, em 25 e 26 de junho.', img: 'rara-e-a-nossa' },
]

export const DEMANDS = [
  'Zonas de exclusão: sem terras raras em áreas sensíveis, 3 km de segurança nuclear ao redor da unidade da INB em Caldas e 10 km de proteção hidromineral e termal.',
  'Nada de estradas públicas para minério, nem mineroduto.',
  'Licenciamento federal, com parecer vinculante da ANSN e consulta prévia a povos indígenas, quilombolas e ciganos (OIT 169).',
  'Avaliação ambiental integrada dos impactos cumulativos sobre aquífero, água, solo e ar.',
  'Dinheiro público para ciência independente e para o seminário nacional "Rara é a Vida".',
  'Sem venda antecipada de concentrado ao exterior e uso só civil e científico.',
]

export const CITY_ORDER = ['Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas', 'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiura de Minas']
export const CITY_IMG: Record<string, string> = { 'Caldas': 'crew-group', 'Poços de Caldas': 'rara-e-a-nossa', 'Águas da Prata': 'smoke-ceremony', 'Andradas': 'field-sampling', 'Santa Rita de Caldas': 'tree-climb', 'São João da Boa Vista': 'ceremony-joy', 'Ibitiura de Minas': 'cheer-circle' }

// Layers of the volcano: the platform modules, shown as the horizontal chapter on the home.
export const LAYERS = [
  { n: '01', y: 'Território', t: 'Processos minerários da ANM, áreas protegidas e sobreposições sobre o maciço alcalino.', img: 'fig-processos-map', to: '/mapa' },
  { n: '02', y: 'Água', t: 'Nascentes, rios e águas minerais entre as mais radioativas das Américas, sob o planalto.', img: 'agua-nao-de-minerio', to: '/explorar' },
  { n: '03', y: 'Cultura', t: 'Agentes culturais do Mapa Cultura Viva e da Floresta Ativista nas sete cidades.', img: 'smoke-ceremony', to: '/explorar' },
  { n: '04', y: 'Fauna e flora', t: 'Registros públicos de espécies da região, de fontes abertas de biodiversidade.', img: 'tree-climb', to: '/explorar' },
  { n: '05', y: 'Ciência', t: 'Geologia, relevo 3D, isóbasas e terras raras: as figuras que explicam a caldeira.', img: 'fig-dem-3d', to: '/fontes' }
]
export const HERO_IMG = 'rara-e-a-nossa'
// Hero loop: ms per photo, and starting radius of the photo circle (% of the viewport diagonal).
export const HERO_LOOP_MS = 700
export const HERO_CIRCLE_START = 21
export const HERO_CIRCLE_MOBILE = 16
export const HERO_LOOP_IMGS = ['rara-e-a-nossa', 'cheer-circle', 'ceremony-joy', 'field-sampling', 'smoke-ceremony', 'crew-group', 'tree-climb', 'ceremony-lake']

// Second section: big highlights slider and a draggable strip with more. Numbers come from the mirrored EG-Maps and Canais data (checked 2026-12-05).
export const HIGHLIGHTS = [
  { n: '238', u: 'processos minerários', y: 'Território', t: 'Pedidos e concessões da ANM sobre o planalto, com as áreas protegidas ao lado.', img: 'fig-processos-map', to: '/mapa', cta: 'Abrir o mapa' },
  { n: '136', u: 'agentes culturais', y: 'Cultura', t: 'Coletivos, mestres e espaços do Mapa Cultura Viva e da Floresta Ativista nas sete cidades.', img: 'smoke-ceremony', to: '#diretorio', cta: 'Ver o diretório' },
  { n: '41', u: 'canais oficiais', y: 'Poder público', t: 'Ouvidorias, Ministério Público, defensorias e órgãos ambientais, com link oficial de cada um.', img: 'crew-group', to: '#canais', cta: 'Ver os canais' },
  { n: '12', u: 'demandas', y: 'Água', t: 'Água não é minério. O que a comunidade pede, em doze pontos, com a evidência de cada um.', img: 'rara-e-a-nossa', to: '/explorar', cta: 'Explorar' },
  { n: '3D', u: 'relevo da caldeira', y: 'Ciência', t: 'Relevo SRTM em 3D, isóbasas e geologia: as figuras que explicam o vulcão.', img: 'fig-dem-3d', to: '/fontes', cta: 'Ver as fontes' },
  { n: '7', u: 'cidades, uma caldera', y: 'Planalto', t: 'Caldas, Poços de Caldas, Águas da Prata, Andradas, Santa Rita de Caldas, São João da Boa Vista e Ibitiura de Minas.', img: 'cheer-circle', to: '#cidades', cta: 'Ver as cidades' },
]

// The map the platform integrates: the EG-Maps Vulcan Observatory page (embeddable, no X-Frame-Options header).
export const EG_MAP_URL = 'https://guardioesdaterra.github.io/EG-Maps/vulcan-observatory/'
