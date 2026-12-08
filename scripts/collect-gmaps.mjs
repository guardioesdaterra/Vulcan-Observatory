// Google Maps source (gosom/google-maps-scraper, MIT) for waterfalls, tourist points and cultural spaces in the 7 municipalities.
// Output: public/data/gmaps-candidates.json. These are CANDIDATES for review: nothing here is published to the site by itself.
// Only public place facts are kept: name, category, coordinates, address text, Maps link, rating counts. No phone, e-mail, website, reviews, photos.
// Usage: GMAPS_BIN=./gms node scripts/collect-gmaps.mjs [--only slug] [--dry]
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { km } from './lib.mjs'

const BIN = process.env.GMAPS_BIN || 'google-maps-scraper'
const cfg = JSON.parse(readFileSync('scripts/municipios-config.json', 'utf8')).cities
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : (process.argv[i + 1]?.startsWith('--') || process.argv[i + 1] == null ? true : process.argv[i + 1]) }
const ONLY = arg('only'), DRY = !!arg('dry')
const OUT = 'public/data/gmaps-candidates.json'
// category -> [Maps queries, kind used by the platform]
const CATS = {
  cachoeira: { kind: 'nascente', label: 'Cachoeira', q: ['cachoeira', 'poço natural cachoeira trilha'] },
  turismo: { kind: 'ponto_turistico', label: 'Ponto turístico', q: ['ponto turístico', 'mirante', 'parque ecológico trilha'] },
  cultura: { kind: 'espaco_cultural', label: 'Espaço cultural', q: ['centro cultural', 'museu', 'teatro', 'casa de cultura'] },
}
const RADIUS = { 'pocos-de-caldas': 14000, 'sao-joao-da-boa-vista': 12000 }
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const toks = (s) => new Set(norm(s).split(' ').filter((w) => w.length > 2 && !['de', 'da', 'do', 'dos', 'das', 'municipal', 'cidade'].includes(w)))
const load = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return null } }

// What the platform already has (OSM entities, approved places when the local copy exists) plus earlier Maps finds.
const known = []
for (const e of load('public/data/entities.json')?.entities ?? []) if (e.type !== 'noticia' && e.lat != null) known.push({ name: e.name, lat: e.lat, lon: e.lon })
const pl = load('public/data/municipios/_places.json'); for (const p of Array.isArray(pl) ? pl : pl?.places ?? []) if (p.lat != null) known.push({ name: p.name, lat: p.lat, lon: p.lon })
const prev = load(OUT)?.candidates ?? []
const dup = (c, list) => list.some((k) => {
  const d = km({ lat: c.lat, lon: c.lon }, { lat: k.lat, lon: k.lon })
  if (norm(k.name) === norm(c.name) && d < 3) return true
  const a = toks(c.name), b = toks(k.name); const inter = [...a].filter((w) => b.has(w)).length
  return d < 0.12 && inter >= 1 && inter >= Math.min(a.size, b.size) * 0.5
})
const SKIP_CAT = /(club|departamento|secretaria|informa[cç][aã]o|associa[cç][aã]o|ong|hotel|pousada|restaurante|loja|sal[aã]o|escola|igreja|banco|farm[aá]cia|mercado|posto|academia|cl[ií]nica|consult[oó]rio|escrit[oó]rio|imobili|advoc|auto|oficina|padaria|lanchonete|bar$|hostel|camping|chal[eé]|sorveteria|cafeteria)/i

mkdirSync('/tmp/gmaps', { recursive: true })
const today = new Date().toISOString().slice(0, 10)
const found = new Map(prev.map((c) => [c.place_id, c]))
let fresh = 0, seenRaw = 0
for (const city of cfg.filter((c) => !ONLY || c.slug === ONLY)) {
  const queries = []
  for (const [cat, d] of Object.entries(CATS)) for (const q of d.q) queries.push({ cat, text: `${q} em ${city.name}, ${city.uf}, Brasil` })
  writeFileSync('/tmp/gmaps/q.txt', queries.map((q) => q.text).join('\n') + '\n')
  if (DRY) { console.log(city.slug, queries.length, 'queries'); continue }
  try { execFileSync(BIN, ['-input', '/tmp/gmaps/q.txt', '-json', '-results', '/tmp/gmaps/out.json', '-depth', '2', '-lang', 'pt-BR', '-fast-mode', '-geo', `${city.lat},${city.lon}`, '-radius', String(RADIUS[city.slug] || 10000), '-zoom', '12', '-c', '1', '-exit-on-inactivity', '60s'], { stdio: 'ignore', timeout: 6 * 60e3 }) }
  catch (e) { console.error(city.slug, 'scraper failed:', e.message.slice(0, 80)); continue }
  let rows = []; try { const t = readFileSync('/tmp/gmaps/out.json', 'utf8').trim(); rows = t.split('\n').filter(Boolean).map((l) => JSON.parse(l)) } catch { /* empty */ }
  for (const r of rows.flat().filter(Boolean)) {
    seenRaw++
    const lat = r.latitude, lon = r.longitude
    if (!r.place_id || !r.title || lat == null || lon == null) continue
    const addrCity = r.complete_address?.city || ''
    const inRegion = cfg.some((c) => norm(c.name) === norm(addrCity))
    if (!inRegion || km({ lat, lon }, { lat: city.lat, lon: city.lon }) > (RADIUS[city.slug] || 10000) / 1000 + 4) continue
    const cats = [r.category, ...(r.categories || [])].filter(Boolean)
    if (cats.some((c) => SKIP_CAT.test(c))) continue
    const text = norm(r.title + ' ' + cats.join(' '))
    const cat = /cachoeira|queda|salto|po[cç]o/.test(text) ? 'cachoeira' : /museu|teatro|cultur|biblioteca|galeria|cinema|centro de artes/.test(text) ? 'cultura' : /mirante|parque|trilha|turist|atra[cç][aã]o|jardim|gruta|reserva|pico|serra|lago|represa/.test(text) ? 'turismo' : null
    if (!cat || found.has(r.place_id)) continue
    const c = { id: 'gmaps-' + r.place_id, place_id: r.place_id, name: r.title.trim(), kind: CATS[cat].kind, category_label: CATS[cat].label, gmaps_category: r.category || cats[0] || '', city: city.name, city_slug: city.slug, lat, lon, address: r.address || '', rating: r.review_rating || null, reviews: r.review_count || 0, source: { name: 'Google Maps', url: r.link, collected_at: today }, status: 'candidate', verified: false }
    if (dup(c, known) || dup(c, [...found.values()])) continue
    found.set(r.place_id, c); fresh++
  }
}
if (!DRY) {
  const candidates = [...found.values()].sort((a, b) => a.city.localeCompare(b.city) || a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name))
  writeFileSync(OUT, JSON.stringify({ generated_at: new Date().toISOString(), note: 'Candidatos vindos do Google Maps. Nao sao publicados sem revisao; cada item traz fonte, link e data.', tool: 'gosom/google-maps-scraper v1.30.1', candidates }))
  console.log(`raw ${seenRaw}, new candidates ${fresh}, total ${candidates.length}`)
}
