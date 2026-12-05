// Reuses the public EG-Maps datasets (same org): cultural agents (Mapa Cultura + Floresta Ativista),
// ANM mining claims and protected areas around Poços de Caldas. Trimmed to the plateau and rounded to keep the files small.
import { writeFileSync, mkdirSync } from 'node:fs'
import { fetchText } from './lib.mjs'

const BASE = 'https://guardioesdaterra.github.io/EG-Maps/data'
const BBOX = { w: -47.1, e: -46.1, s: -22.4, n: -21.6 }
const inBox = (lon, lat) => lon >= BBOX.w && lon <= BBOX.e && lat >= BBOX.s && lat <= BBOX.n
const r4 = (x) => Math.round(x * 1e4) / 1e4
const roundGeom = (g) => JSON.parse(JSON.stringify(g, (_, v) => (typeof v === 'number' ? r4(v) : v)))
const getJson = async (p) => JSON.parse(await fetchText(`${BASE}/${p}`, { timeout: 60000 }))

export async function collectEg() {
  const [cult, flor, poly, prot] = await Promise.all([
    getJson('cultural-agents/cultural-agents.json'), getJson('cultural-agents/floresta-ativista.json'),
    getJson('rare-earth/pococaldas/polygons.geojson'), getJson('rare-earth/pococaldas/protected-areas.geojson'),
  ])
  const seen = new Set(), agents = []
  for (const f of [...cult.features, ...flor.features]) {
    const [lon, lat] = f.geometry?.coordinates ?? []
    if (lon == null || !inBox(lon, lat)) continue
    const p = f.properties, key = p.source + ':' + p.source_id
    if (seen.has(key)) continue
    seen.add(key)
    agents.push([r4(lon), r4(lat), p.name, p.source === 'floresta_ativista' ? 'f' : 'm', p.single_url, p.subtype ?? ''])
  }
  const claims = { type: 'FeatureCollection', features: poly.features.map((f) => ({ type: 'Feature', properties: Object.fromEntries(['PROCESSO', 'FASE', 'NOME', 'SUBS', 'AREA_HA', 'category', 'category_label'].map((k) => [k, f.properties[k]])), geometry: roundGeom(f.geometry) })) }
  const protectedAreas = { type: 'FeatureCollection', features: prot.features.map((f) => ({ type: 'Feature', properties: Object.fromEntries(['name', 'kind', 'category', 'color', 'municipality', 'state', 'area_ha'].map((k) => [k, f.properties[k]])), geometry: roundGeom(f.geometry) })) }
  const byCat = {}
  for (const f of claims.features) byCat[f.properties.category_label ?? 'Outros'] = (byCat[f.properties.category_label ?? 'Outros'] ?? 0) + 1
  const summary = {
    generated_at: new Date().toISOString(),
    source: { name: 'EG-Maps (Earth Guardians)', url: 'https://guardioesdaterra.github.io/EG-Maps/vulcan-observatory/', note: 'Mapa Cultura, Floresta Ativista e ANM/SIGMINE' },
    agents: agents.length, agents_floresta_ativista: agents.filter((a) => a[3] === 'f').length, agents_mapa_cultura: agents.filter((a) => a[3] === 'm').length,
    claims: claims.features.length, protected_areas: protectedAreas.features.length, claims_by_category: byCat,
  }
  return { agents, claims, protectedAreas, summary }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await collectEg()
  mkdirSync('public/data', { recursive: true })
  writeFileSync('public/data/eg-agents.json', JSON.stringify(r.agents))
  writeFileSync('public/data/eg-claims.geojson', JSON.stringify(r.claims))
  writeFileSync('public/data/eg-protected.geojson', JSON.stringify(r.protectedAreas))
  writeFileSync('public/data/eg-summary.json', JSON.stringify(r.summary))
  console.log(r.summary)
}
