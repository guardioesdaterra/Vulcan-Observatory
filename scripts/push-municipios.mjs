// Sends the collected city data to the Vulcan API (Supabase) as items, so the database holds the same thing the pages show.
// Auth: the GitHub Actions OIDC token (no stored secret). Without the Actions env (local run) it only prints what it would send.
import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
const API = (process.env.VULCAN_API || 'https://vulcan-preview.earthguardians-host.workers.dev').replace(/\/$/, '')
const dir = 'public/data/municipios'
const idx = JSON.parse(readFileSync(`${dir}/index.json`, 'utf8'))
const h = (s) => createHash('sha1').update(String(s)).digest('hex').slice(0, 16)
const day = (s) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null)
function items(doc) {
  const B = doc.blocks, out = [], at = (b) => B[b]?.fetched_at ?? doc.generated_at
  const add = (block, key, title, url, date, data, system, lic, srcUrl, coll) => out.push({ block, key, title, url, date, data, sources: [{ system, url: srcUrl ?? url, license: lic ?? null, collected_at: coll }] })
  if (B.wikipedia) add('summary', 'wikipedia', B.wikipedia.title, B.wikipedia.url, day(B.wikipedia.revised), { extract: B.wikipedia.extract, description: B.wikipedia.description, en: B.wikipedia.en }, 'wikipedia', 'CC BY-SA 4.0', B.wikipedia.url, at('wikipedia'))
  if (B.wikidata) add('summary', 'wikidata', 'Wikidata', B.wikidata.url, null, { population: B.wikidata.population, area_km2: B.wikidata.area_km2, elevation_m: B.wikidata.elevation_m, website: B.wikidata.website }, 'wikidata', 'CC0', B.wikidata.url, at('wikidata'))
  for (const n of B.news?.items ?? []) add('news', h(n.url), n.title, n.url, day(n.date), { source: n.source }, 'news', null, n.url, at('news'))
  for (const c of B.camara?.items ?? []) add('camara', h(c.url), c.title, c.url, day(c.date), { text: c.text, type: c.type, council: B.camara.name }, 'camara', null, c.url, at('camara'))
  for (const p of B.photos?.items ?? []) add('photo', h(p.page), p.title, p.page, null, { thumb: p.url, author: p.author, license: p.license, license_url: p.license_url, taken: p.date, description: p.description }, 'wikimedia_commons', p.license, p.page, at('photos'))
  for (const s of B.inat?.top ?? []) add('species', String(s.name), s.common || s.name, s.url, null, { scientific: s.name, count: s.count, photo: s.photo, photo_credit: s.photo_credit, place: B.inat.place }, 'inaturalist', 'CC0/CC BY-NC (por observador)', s.url, at('inat'))
  if (B.inat) add('summary', 'inaturalist', 'iNaturalist', B.inat.url, null, { species_total: B.inat.species_total, observations_total: B.inat.observations_total, by_group: B.inat.by_group, grade: 'research' }, 'inaturalist', null, B.inat.url, at('inat'))
  for (const l of B.pnab?.links ?? []) add('pnab', h(l.url), l.status, l.url, null, {}, 'pnab_links', null, l.url, at('pnab'))
  for (const m of B.munic?.items ?? []) if (!m.error) add('munic', String(m.table), m.label, m.url, null, { year: m.year, answers: m.answers }, 'ibge_munic', null, m.url, at('munic'))
  for (const u of B.cnuc?.items ?? []) add('protected', 'cnuc:' + h(u.name), u.name, B.cnuc.source_url, null, u, 'mma_cnuc', 'CC-BY', B.cnuc.source_url, at('cnuc'))
  if (B.ibge?.population) add('summary', 'ibge', 'IBGE', B.ibge.url, null, { population: B.ibge.population, estimate: B.ibge.estimate, area_km2: B.ibge.area_km2, density: B.ibge.density }, 'ibge_sidra', null, B.ibge.url, at('ibge'))
  for (const w of B.wikisections?.items ?? []) add('summary', 'wikisec:' + h(w.url), w.title, w.url, null, { text: w.text, article: B.wikisections.article, license: B.wikisections.license, photo: w.photo ?? undefined }, 'wikipedia', 'CC BY-SA 4.0', w.url, at('wikisections'))
  for (const u of B.cnuc?.extra ?? []) add('protected', 'extra:' + h(u.name), u.name, u.url, day(u.date), u, u.source || 'lei municipal', null, u.url, at('cnuc'))
  for (const sp of B.spots?.items ?? []) add('culture_ref', 'spot:' + sp.slug, sp.name + ' (' + sp.status.label + ')', sp.status.url, null, { status: sp.status.label, text: sp.status.pt, source: sp.status.source, when: sp.status.when, facts: sp.facts.map((f) => ({ text: f.pt, source: f.source, url: f.url, when: f.when })) }, 'spots', null, sp.status.url, at('spots'))
  for (const x of B.heritage?.items ?? []) add('culture_ref', 'heritage:' + h(x.url), x.title, x.url, day(x.date), { source: x.source, kind: x.kind }, 'heritage', null, x.url, at('heritage'))
  for (const [i, x] of (B.geopark?.facts ?? []).entries()) add('summary', 'geopark:fact:' + i, x.pt.slice(0, 80), B.geopark.paper.url, null, { pt: x.pt, en: x.en, page: x.page }, 'arcanjo_2021', 'CC BY 4.0', B.geopark.paper.url, at('geopark'))
  for (const x of B.geopark?.sites ?? []) add('summary', 'geopark:site:' + h(x.name), x.name, B.geopark.paper.url, null, { pt: x.pt, en: x.en, page: x.page }, 'arcanjo_2021', 'CC BY 4.0', B.geopark.paper.url, at('geopark'))
  for (const x of [...(B.osmplaces?.see ?? []), ...(B.osmplaces?.stay ?? [])]) add('culture_ref', 'osmplace:' + h(x.url), x.name, x.url, null, { category: x.category, lat: x.lat, lon: x.lon }, 'openstreetmap', 'ODbL', x.url, at('osmplaces'))
  for (const x of B.visit?.items ?? []) add('culture_ref', 'visit:' + h(x.url), x.label, x.url, null, { kind: x.kind, note: x.note }, (x.source || 'link').toLowerCase(), x.license ?? null, x.url, at('visit'))
  for (const a of B.osm?.areas ?? []) add('osm', h(a.url), a.name, a.url, null, a, 'openstreetmap', 'ODbL', a.url, at('osm'))
  return out
}
let token = null
if (process.env.ACTIONS_ID_TOKEN_REQUEST_URL) {
  const r = await fetch(`${process.env.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=vulcan-observatory-ingest`, { headers: { authorization: `Bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` } })
  token = (await r.json()).value
}
let bad = 0
for (const c of idx.cities) {
  const f = `${dir}/${c.slug}.json`; if (!existsSync(f)) continue
  const doc = JSON.parse(readFileSync(f, 'utf8')), its = items(doc)
  if (!token) { console.log(c.slug, its.length, 'items (dry run, no Actions token)'); continue }
  const r = await fetch(`${API}/api/ingest/municipios`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ slug: c.slug, city: c.name, items: its }) })
  const t = await r.text(); console.log(c.slug, its.length, r.status, t.slice(0, 120)); if (!r.ok) bad++
}
if (bad) process.exit(1)
