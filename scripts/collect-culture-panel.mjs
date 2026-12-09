// Builds public/data/culture-panel.json: the four culture blocks of the home panel.
// Photos: Mapa Cultura BR (mapa.cultura.gov.br, MinC open data) avatars for spaces and agents;
// Wikimedia Commons (licensed, with author credit) for a whitelist of well-known tourist spots.
// Nothing is invented: every item carries its source and, when there is a photo, its credit line.
// Run: node scripts/collect-culture-panel.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const CITIES = ['Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas', 'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiúra de Minas', 'Bandeira do Sul', 'Divinolândia', 'Santo Antônio do Jardim', 'Botelhos', 'São Sebastião da Grama', 'Vargem Grande do Sul']
const MAPA = 'https://mapa.cultura.gov.br'
const WORKER = 'https://vulcan-preview.earthguardians-host.workers.dev'
const UA = { 'User-Agent': 'VulcanObservatory/1.0 (earthguardians; open data attribution kept)' }
const MAPA_CREDIT = 'Foto: Mapa Cultura BR (MinC)'

const getJson = async (url) => { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json() }
const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const stripHtml = (s) => (s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

// Mapa Cultura: spaces and agents of the 13 cities (avatar + short description).
async function mapaByCity(kind) {
  const out = []
  for (const c of CITIES) {
    const url = `${MAPA}/api/${kind}/find?@select=id,name,shortDescription,En_Municipio&En_Municipio=EQ(${encodeURIComponent(c)})&@files=(avatar):url&@limit=200`
    try { for (const r of await getJson(url)) out.push({ id: r.id, name: r.name, desc: r.shortDescription || '', city: r.En_Municipio || c, img: r.files?.avatar?.url || null }) }
    catch (e) { console.error('mapa', kind, c, e.message) }
  }
  return out
}

// Mapa Cultura agents by id (from the eg-agents list URLs), in batches.
async function mapaAgentsByIds(ids) {
  const out = []
  for (let i = 0; i < ids.length; i += 50) {
    const url = `${MAPA}/api/agent/find?id=IN(${ids.slice(i, i + 50).join(',')})&@select=id,name,shortDescription,En_Municipio&@files=(avatar):url`
    try { for (const r of await getJson(url)) out.push({ id: r.id, name: r.name, desc: r.shortDescription || '', city: r.En_Municipio || '', img: r.files?.avatar?.url || null }) }
    catch (e) { console.error('mapa ids', e.message) }
  }
  return out
}

// Wikimedia Commons: first licensed photo for a search term.
const OK_LICENSE = /^(CC BY|CC BY-SA|CC0|Public domain)/i
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function commonsPhoto(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=4&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=800`
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const d = await getJson(url)
      for (const p of Object.values(d.query?.pages || {})) {
        const ii = p.imageinfo?.[0], em = ii?.extmetadata || {}
        const lic = em.LicenseShortName?.value || ''
        if (!ii?.thumburl || !OK_LICENSE.test(lic)) continue
        const artist = stripHtml(em.Artist?.value || '')
        return { img: ii.thumburl, credit: `Foto: ${artist || 'Wikimedia Commons'}, ${lic}, via Wikimedia Commons`, href: ii.descriptionurl }
      }
      return null
    } catch (e) { if (attempt === 2) console.error('commons', query, e.message); await sleep(1500 * (attempt + 1)) }
  }
  return null
}

// Tourist spots known to have licensed photos on Commons (search term per exact place name).
// Search terms whose Commons results showed objects/documents instead of the place stay out (no misleading photos).
const COMMONS_QUERIES = {
  'Complexo Turístico Cristo Redentor': 'Cristo Redentor Poços de Caldas',
  'Teleférico do Cristo': 'Teleférico Poços de Caldas',
  'Fonte dos Amores': 'Fonte dos Amores Poços de Caldas',
  'Recanto Japones': 'Recanto Japonês Poços de Caldas',
  'Pedra Balão': 'Pedra Balão Poços de Caldas',
  'Monumento Minas ao Brasil': 'Monumento Minas ao Brasil Poços de Caldas',
  'Pico do Gavião': 'Pico do Gavião Andradas',
  'Jardim Botânico de Poços de Caldas': 'Jardim Botânico Poços de Caldas',
  'Estação ferroviária de Poços de Caldas (Secretaria Municipal de Turismo)': 'Estação ferroviária Poços de Caldas',
  'Cachoeira do Véu da Noiva': 'Véu da Noiva Poços de Caldas',
  'Fonte Luminosa': 'Fonte Luminosa Poços de Caldas',
}

const [mapaSpaces, placesRes, agentsRaw] = await Promise.all([
  mapaByCity('space'),
  getJson(`${WORKER}/api/places`),
  Promise.resolve(JSON.parse(readFileSync('public/data/eg-agents.json', 'utf8'))),
])
const places = placesRes.places || []
const mapaSpaceByNorm = new Map(mapaSpaces.map((s) => [norm(s.name), s]))

// Block: espaços culturais — our places first, Mapa photo/description attached by name; Mapa-only spaces appended.
const espacos = []
const usedMapa = new Set()
for (const p of places.filter((x) => x.kind === 'espaco_cultural')) {
  const m = mapaSpaceByNorm.get(norm(p.name))
  if (m) usedMapa.add(m.id)
  espacos.push({ name: p.name, city: p.city || '', desc: p.description || m?.desc || '', img: m?.img || null, credit: m?.img ? MAPA_CREDIT : null, href: `/lugar?id=${p.id}`, src: 'vulcan' })
}
for (const s of mapaSpaces) {
  if (usedMapa.has(s.id) || espacos.some((e) => norm(e.name) === norm(s.name))) continue
  espacos.push({ name: s.name, city: s.city, desc: s.desc, img: s.img, credit: s.img ? MAPA_CREDIT : null, href: `${MAPA}/espaco/${s.id}/`, src: 'mapa' })
}

// Block: pontos turísticos — our places, Commons photo for the whitelist.
const turismo = []
const seenImg = new Set()
for (const p of places.filter((x) => x.kind === 'ponto_turistico')) {
  let ph = null
  const q = COMMONS_QUERIES[p.name]
  if (q) ph = await commonsPhoto(q)
  if (ph && seenImg.has(ph.img)) ph = null // same photo must not illustrate two cards
  if (ph) seenImg.add(ph.img)
  turismo.push({ name: p.name, city: p.city || '', desc: p.description || '', img: ph?.img || null, credit: ph?.credit || null, href: `/lugar?id=${p.id}`, src: 'vulcan' })
}

// Block: coletivos e pessoas — eg-agents with a Mapa Cultura URL, enriched with avatar/description/city.
const mapaIds = new Map()
for (const a of agentsRaw) {
  const m = /mapa\.cultura\.gov\.br\/agente\/(\d+)/.exec(a[4] || '')
  if (m) mapaIds.set(Number(m[1]), a)
}
const enriched = await mapaAgentsByIds([...mapaIds.keys()])
const coletivos = enriched
  .filter((r) => r.img || r.desc)
  .map((r) => ({ name: r.name, city: r.city, desc: r.desc, img: r.img, credit: r.img ? MAPA_CREDIT : null, href: `${MAPA}/agente/${r.id}/`, src: 'mapa' }))

// Block: pontos de cultura — entries in the region whose Mapa registration carries the name (official program marker).
const isPontoCultura = (s) => /pont[ãa]o de cultura|ponto de cultura/i.test(s.name)
// Pontos de cultura: confirmed by the owner with sources. Text cards only — no freely licensed photo found, so no photo.
// Never copy phone numbers from the sources; do not claim PNAB/federal program status beyond what the sources say.
const PONTOS_CULTURA_SEEDS = [
  { name: 'Baque Mulher Poços de Caldas', city: 'Poços de Caldas', desc: 'Grupo de maracatu de baque virado formado por mulheres, núcleo mineiro do Movimento Baque Mulher, coordenado por Karina Mattos, com ensaios e atividades em espaços públicos da cidade. Instagram: @baquemulherpocos.', href: 'https://baquemulher.com.br/filiais/', src: 'web' },
  { name: 'Baque Mulher São João da Boa Vista', city: 'São João da Boa Vista', desc: 'Núcleo de São João da Boa Vista do Movimento Baque Mulher, fundado em 08/07/2023 e coordenado por Karina Mattos: maracatu de baque virado com mulheres. Instagram: @baquemulhersjbv.', href: 'https://baquemulher.com.br/filiais/', src: 'web' },
]

const inRegion = (s) => CITIES.some((c) => norm(c) === norm(s.city))
const mapaPontos = [...mapaSpaces.filter(isPontoCultura), ...coletivos.filter((c) => isPontoCultura(c))]
  .filter(inRegion)
  .map((s) => ({ name: s.name, city: s.city, desc: s.desc || '', img: s.img || null, credit: s.img ? MAPA_CREDIT : null, href: s.href || `${MAPA}/espaco/${s.id}/`, src: 'mapa' }))
const pontosCultura = [...PONTOS_CULTURA_SEEDS, ...mapaPontos]

// Rank: photo first, then the ones with description, then alphabetical.
const rank = (a, b) => Number(!!b.img) - Number(!!a.img) || Number(!!b.desc) - Number(!!a.desc) || a.name.localeCompare(b.name, 'pt-BR')
for (const list of [espacos, turismo, coletivos, pontosCultura]) list.sort(rank)

const out = {
  generated_at: new Date().toISOString(),
  sources: { mapa: 'Mapa Cultura BR (mapa.cultura.gov.br), dados abertos do MinC', commons: 'Wikimedia Commons, licenças livres com crédito por foto' },
  blocks: { pontos_cultura: pontosCultura, espacos, turismo, coletivos },
}
writeFileSync('public/data/culture-panel.json', JSON.stringify(out))
console.log('pontos_cultura', pontosCultura.length, '| espacos', espacos.length, `(${espacos.filter((e) => e.img).length} img)`, '| turismo', turismo.length, `(${turismo.filter((e) => e.img).length} img)`, '| coletivos', coletivos.length, `(${coletivos.filter((e) => e.img).length} img)`)
