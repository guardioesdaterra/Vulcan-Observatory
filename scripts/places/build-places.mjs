// Build one merged dataset of places (cultural agents, spaces, tourist points, springs) from:
//   1. EG-Maps cultural agents (public/data/cultural-agents/cultural-agents.json, Mapa Cultura + Floresta Ativista)
//   2. EG-Maps Supabase table vulcan_observatory (optional, read-only key)
//   3. This site's data: public/data/entities.json (OSM places, news excluded) and eg-agents.json
// Output: a JSON file with rows, duplicate candidates and a report. With --apply it inserts into Supabase
// (vulcan_places, vulcan_place_candidates, vulcan_place_audit) without overwriting rows that already exist.
//
// Usage: node scripts/places/build-places.mjs --egmaps /path/EG-Maps [--out /tmp/places.json] [--db] [--apply]
// Env for --db / --apply: SUPABASE_URL, SUPABASE_KEY (read key for --db, service key for --apply).
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d }
const EGMAPS = opt('egmaps', '')
const OUT = opt('out', '/tmp/places-merged.json')
const USE_DB = !!opt('db', false)
const APPLY = !!opt('apply', false)
const SITE = join(here, '..', '..', 'public', 'data')

const CITIES7 = ['Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas', 'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiura de Minas', 'Bandeira do Sul', 'Divinolândia', 'Santo Antônio do Jardim', 'Botelhos', 'São Sebastião da Grama', 'Vargem Grande do Sul']
const BOX = { s: -22.4, n: -21.6, w: -47.2, e: -46.2 }
const SRC_MAP = { minc: 'mapa_cultura', midia_ninja: 'floresta_ativista' }
const LICENSE = { mapa_cultura: 'Mapa Cultura BR (dados abertos do MinC)', floresta_ativista: 'Rede Floresta Ativista (API pública)', OpenStreetMap: 'ODbL' }

// ---------- helpers
export const norm = (s) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
export const distM = (la1, lo1, la2, lo2) => Math.hypot((la1 - la2) * 111320, (lo1 - lo2) * 111320 * Math.cos(((la1 + la2) / 2) * Math.PI / 180))
const normUrl = (u) => { try { const x = new URL(u); return (x.hostname.replace(/^www\./, '') + x.pathname.replace(/\/+$/, '')).toLowerCase() } catch { return '' } }
const tokens = (s) => new Set(norm(s).split(' ').filter((w) => w.length > 2))
const jaccard = (a, b) => { const A = tokens(a), B = tokens(b); if (!A.size || !B.size) return 0; let i = 0; for (const t of A) if (B.has(t)) i++; return i / (A.size + B.size - i) }
const inRing = (x, y, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c } return c }
const muni = JSON.parse(readFileSync(join(here, 'municipios.geojson'), 'utf8')).features
export function cityOf(lat, lon) {
  for (const f of muni) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    for (const p of polys) if (inRing(lon, lat, p[0])) return f.properties.name
  }
  return null
}
const inBox = (lat, lon) => lat > BOX.s && lat < BOX.n && lon > BOX.w && lon < BOX.e

// ---------- load sources
const rows = [] // working records
const byKey = new Map()
// NOTE: OSM-only points are tagged tags.osm.osm_only; doubtful ones (v1 without evidence tags, fixme, streets) are held as pending by sql/002 + the audit step.
// Municipality/address for Mapa Cultura agents comes from its own API into vulcan_place_geo (address_source mapa_cultura_address | osm_reverse | none).
const log = { egmaps_static: 0, db_rows: 0, db_only_added: 0, site_agents_unmatched: 0, osm_places: 0, news_skipped: 0 }

function add(r) { rows.push(r); byKey.set(r.import_key, r); return r }

const egPath = EGMAPS ? join(EGMAPS, 'public/data/cultural-agents/cultural-agents.json') : null
if (!egPath) throw new Error('pass --egmaps /path/to/EG-Maps')
for (const f of JSON.parse(readFileSync(egPath, 'utf8')).features) {
  const p = f.properties, [lon, lat] = f.geometry.coordinates
  const sys = p.source
  add({
    import_key: `${sys}:${p.source_id}`, kind: 'agente_cultural', name: String(p.name || '').trim() || `(sem nome) Mapa Cultura #${p.source_id}`, city: null, lat, lon,
    url: p.single_url || null, description: null, tags: { subtype: p.subtype || null },
    sources: [{ system: sys, external_id: String(p.source_id), url: p.single_url || null, license: LICENSE[sys] || null, collected_at: null }],
  })
  log.egmaps_static++
}

if (USE_DB) {
  // vulcan_observatory vive no projeto dedicado do Vulcan. Sem as VULCAN_*, cai nas variaveis
  // atuais (banco de hoje), sem mudar comportamento.
  const base = (process.env.VULCAN_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/$/, '') + '/rest/v1'
  const key = process.env.VULCAN_SUPABASE_KEY || process.env.SUPABASE_KEY
  if (!(process.env.VULCAN_SUPABASE_URL || process.env.SUPABASE_URL) || !key) throw new Error('--db needs SUPABASE_URL and SUPABASE_KEY')
  const H = { apikey: key, Authorization: `Bearer ${key}` }
  for (let off = 0; ; off += 1000) {
    const r = await fetch(`${base}/vulcan_observatory?select=*&order=id&offset=${off}&limit=1000`, { headers: H })
    if (!r.ok) throw new Error('vulcan_observatory ' + r.status)
    const page = await r.json()
    for (const d of page) {
      log.db_rows++
      const sys = SRC_MAP[d.source] || d.source
      const k = `${sys}:${d.external_id}`
      if (byKey.has(k)) continue
      add({ import_key: k, kind: 'agente_cultural', name: String(d.name || '').trim() || `(sem nome) ${d.external_id || d.id}`, city: null, lat: d.latitude, lon: d.longitude, url: d.single_url || null, description: null, tags: { only_in: 'egmaps_db' },
        sources: [{ system: sys, external_id: String(d.external_id), url: d.single_url || null, license: LICENSE[sys] || null, collected_at: d.synced_at || null }] })
      log.db_only_added++
    }
    if (page.length < 1000) break
  }
}

// site: eg-agents.json rows are [lon, lat, name, src, url, subtype]
const siteAgents = JSON.parse(readFileSync(join(SITE, 'eg-agents.json'), 'utf8'))
const byUrl = new Map(rows.map((r) => [normUrl(r.url), r]).filter(([u]) => u))
let siteAgentMatched = 0
for (const a of siteAgents) {
  const hit = byUrl.get(normUrl(a[4]))
  if (hit) { siteAgentMatched++; hit.tags.on_site = true; continue }
  const sys = a[3] === 'f' ? 'floresta_ativista' : 'mapa_cultura'
  add({ import_key: `site-agent:${normUrl(a[4]) || norm(a[2])}`, kind: 'agente_cultural', name: a[2], city: null, lat: a[1], lon: a[0], url: a[4] || null, description: null, tags: { subtype: a[5], only_in: 'site' }, sources: [{ system: sys, external_id: null, url: a[4] || null, license: LICENSE[sys] || null, collected_at: null }] })
  log.site_agents_unmatched++
}

const KIND = { espaco_cultural: 'espaco_cultural', ponto_turistico: 'ponto_turistico', nascente: 'nascente' }
const ent = JSON.parse(readFileSync(join(SITE, 'entities.json'), 'utf8'))
for (const e of ent.entities) {
  if (e.type === 'noticia') { log.news_skipped++; continue }
  const kind = KIND[e.type] || 'outro'
  add({ import_key: e.id, kind, name: String(e.name || '').trim(), city: e.city && e.city !== 'Região' ? e.city : null, lat: e.lat ?? null, lon: e.lon ?? null, url: e.url || null, description: null,
    tags: { ...(e.tags || {}), osm: { osm_only: true, doubt: null }, ...(e.city === 'Região' ? { city_was: 'Região' } : {}) },
    sources: [{ system: e.source?.name || 'site', external_id: e.id, url: e.source?.url || null, license: e.source?.license || LICENSE[e.source?.name] || null, collected_at: e.source?.collected_at || null }] })
  log.osm_places++
}

// ---------- enrich: city and scope
const enrich = { city_from_polygon: 0, city_from_source: 0, city_missing: 0 }
for (const r of rows) {
  if (r.lat == null || r.lon == null) { enrich.city_missing += r.city ? 0 : 1; continue }
  const poly = cityOf(r.lat, r.lon)
  if (poly) { if (r.city && r.city !== poly) r.tags.city_conflict = { source: r.city, polygon: poly }; if (!r.city) enrich.city_from_polygon++; r.city = r.city || poly }
  if (r.city) enrich.city_from_source += poly ? 0 : 1
  else enrich.city_missing++
  r.scope = CITIES7.includes(r.city) || (r.lat != null && inBox(r.lat, r.lon)) ? 'plateau' : 'outside'
}
for (const r of rows) r.scope ||= 'outside'

// ---------- dedupe: auto-merge sure matches, list the rest as candidates
const parent = rows.map((_, i) => i)
const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])))
const cell = (r) => `${Math.floor(r.lat / 0.005)}:${Math.floor(r.lon / 0.005)}`
const grid = new Map()
rows.forEach((r, i) => { if (r.lat == null) return; const k = cell(r); (grid.get(k) || grid.set(k, []).get(k)).push(i) })
const candidates = []
const merges = []
const seen = new Set()
rows.forEach((r, i) => {
  if (r.lat == null) return
  const [cy, cx] = cell(r).split(':').map(Number)
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (const j of grid.get(`${cy + dy}:${cx + dx}`) || []) {
    if (j <= i) continue
    const s = rows[j], pk = `${i}:${j}`
    if (seen.has(pk)) continue
    seen.add(pk)
    const d = distM(r.lat, r.lon, s.lat, s.lon)
    if (d > 300) continue
    const n1 = norm(r.name), n2 = norm(s.name)
    const sameKind = r.kind === s.kind
    const sameUrl = r.url && s.url && normUrl(r.url) === normUrl(s.url)
    const nameEq = n1 && n1 === n2
    const contained = n1.length >= 6 && n2.length >= 6 && (n1.includes(n2) || n2.includes(n1))
    if (sameKind && (sameUrl || (d <= 75 && (nameEq || contained)))) { merges.push({ i, j, d: Math.round(d), why: sameUrl ? 'mesma URL' : nameEq ? 'mesmo nome a menos de 75 m' : 'nome contido a menos de 75 m' }); parent[find(j)] = find(i) }
    else if (nameEq || jaccard(r.name, s.name) >= 0.8) candidates.push({ i, j, d: Math.round(d), reason: sameKind ? (nameEq ? 'mesmo nome a menos de 300 m' : 'nome parecido a menos de 300 m') : 'nome igual ou parecido, tipos diferentes' })
  }
})
// same-name pairs in the same city, no matter the distance (namesakes are possible, so only candidates)
const byName = new Map()
rows.forEach((r, i) => { const n = norm(r.name); if (n.length < 6) return; (byName.get(n) || byName.set(n, []).get(n)).push(i) })
for (const idx of byName.values()) for (let a = 0; a < idx.length; a++) for (let b = a + 1; b < idx.length; b++) {
  const i = idx[a], j = idx[b]
  if (find(i) === find(j) || seen.has(`${i}:${j}`)) continue
  const x = rows[i], y = rows[j]
  const d = x.lat != null && y.lat != null ? Math.round(distM(x.lat, x.lon, y.lat, y.lon)) : null
  if ((x.city && x.city === y.city) || (d != null && d < 5000)) candidates.push({ i, j, d, reason: 'mesmo nome na mesma cidade ou a menos de 5 km' })
}

const groups = new Map()
rows.forEach((_, i) => { const g = find(i); (groups.get(g) || groups.set(g, []).get(g)).push(i) })
const merged = []
const idxToOut = new Map()
for (const members of groups.values()) {
  members.sort((a, b) => rows[b].sources.length - rows[a].sources.length || (rows[a].url ? 0 : 1) - (rows[b].url ? 0 : 1) || a - b)
  const w = { ...rows[members[0]], tags: { ...rows[members[0]].tags }, sources: [...rows[members[0]].sources] }
  for (const m of members.slice(1)) {
    const o = rows[m]
    w.sources.push(...o.sources)
    w.tags.merged_keys = [...(w.tags.merged_keys || []), o.import_key]
    if (o.name.length > w.name.length && norm(o.name).includes(norm(w.name))) w.name = o.name
    w.url ||= o.url
    if (w.lat != null && o.lat != null) { const dd = distM(w.lat, w.lon, o.lat, o.lon); if (dd > 150) w.tags.coord_conflict_m = Math.round(dd) }
  }
  members.forEach((m) => idxToOut.set(m, merged.length))
  merged.push(w)
}
const candOut = candidates.map((c) => ({ a_key: merged[idxToOut.get(c.i)].import_key, b_key: merged[idxToOut.get(c.j)].import_key, reason: c.reason, distance_m: c.d })).filter((c) => c.a_key !== c.b_key)
const candUniq = [...new Map(candOut.map((c) => [[c.a_key, c.b_key].sort().join('|'), c])).values()]

const count = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {})
const report = {
  inputs: log, site_agents_matched_to_egmaps: siteAgentMatched, site_agents_total: siteAgents.length, enrich,
  raw_rows: rows.length, merged_rows: merged.length, auto_merges: merges.length, auto_merge_samples: merges.slice(0, 10).map((m) => ({ a: rows[m.i].name, b: rows[m.j].name, d: m.d, why: m.why })),
  candidates: candUniq.length, candidate_reasons: count(candUniq, (c) => c.reason),
  by_kind: count(merged, (r) => r.kind), by_scope: count(merged, (r) => r.scope), plateau_by_city: count(merged.filter((r) => r.scope === 'plateau'), (r) => r.city || 'sem município'),
  coord_conflicts: merged.filter((r) => r.tags.coord_conflict_m).length, city_conflicts: merged.filter((r) => r.tags.city_conflict).length, no_coords: merged.filter((r) => r.lat == null).length,
}
writeFileSync(OUT, JSON.stringify({ report, rows: merged, candidates: candUniq }))
console.log(JSON.stringify(report, null, 1))

// ---------- apply to Supabase (insert-only, never overwrites)
if (APPLY) {
  const base = (process.env.VULCAN_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/$/, '') + '/rest/v1'
  const key = process.env.VULCAN_SUPABASE_KEY || process.env.SUPABASE_KEY
  if (!(process.env.VULCAN_SUPABASE_URL || process.env.SUPABASE_URL) || !key) throw new Error('--apply needs SUPABASE_URL and SUPABASE_KEY (service key)')
  const H = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }
  const post = async (path, body, prefer) => { const r = await fetch(`${base}/${path}`, { method: 'POST', headers: { ...H, Prefer: prefer }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(`POST ${path} ${r.status} ${await r.text()}`); return r }
  const payload = merged.map((r) => ({ import_key: r.import_key, kind: r.kind, name: r.name, city: r.city, scope: r.scope, lat: r.lat, lon: r.lon, url: r.url, description: r.description, tags: r.tags, sources: r.sources, status: 'approved', audit: 'unreviewed', origin: 'import', verified: false }))
  for (let i = 0; i < payload.length; i += 200) await post('vulcan_places?on_conflict=import_key', payload.slice(i, i + 200), 'resolution=ignore-duplicates,return=minimal')
  const ids = new Map()
  for (let off = 0; ; off += 1000) {
    const r = await fetch(`${base}/vulcan_places?select=id,import_key&order=import_key&offset=${off}&limit=1000`, { headers: H })
    const page = await r.json(); page.forEach((p) => ids.set(p.import_key, p.id)); if (page.length < 1000) break
  }
  const cand = candUniq.map((c) => { const a = ids.get(c.a_key), b = ids.get(c.b_key); return a && b ? { a: a < b ? a : b, b: a < b ? b : a, reason: c.reason, distance_m: c.distance_m } : null }).filter(Boolean)
  for (let i = 0; i < cand.length; i += 200) await post('vulcan_place_candidates?on_conflict=a,b', cand.slice(i, i + 200), 'resolution=ignore-duplicates,return=minimal')
  await post('vulcan_place_audit', [{ place_id: null, actor: 'import', action: 'import', before: null, after: { rows: payload.length, candidates: cand.length, report } }], 'return=minimal')
  console.log(`applied: ${payload.length} rows, ${cand.length} candidates`)
}
