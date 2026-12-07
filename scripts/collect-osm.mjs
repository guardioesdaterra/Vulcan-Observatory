// OpenStreetMap (ODbL) via Overpass: springs, cultural spaces, tourist spots, orchards around the seven cities.
import { writeFileSync, mkdirSync } from 'node:fs'
import { CITIES, nearestCity, fetchText, slug, isExcluded } from './lib.mjs'

const BBOX = '-22.30,-47.00,-21.70,-46.20' // south,west,north,east
const QUERY = `[out:json][timeout:90];(
 nwr["natural"="spring"](${BBOX});
 nwr["amenity"~"^(arts_centre|theatre|community_centre|cinema|library)$"](${BBOX});
 nwr["tourism"~"^(attraction|viewpoint|museum|gallery)$"](${BBOX});
 nwr["landuse"="orchard"]["name"](${BBOX});
);out center tags;`

const TYPE = (t) => t.natural === 'spring' ? 'nascente' : t.landuse === 'orchard' ? 'pomar' : t.tourism ? 'ponto_turistico' : 'espaco_cultural'
const ENDPOINTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']

export async function collectOsm() {
  let json, last
  for (const ep of ENDPOINTS) {
    try { json = JSON.parse(await fetchText(ep, { timeout: 120000, init: { method: 'POST', body: 'data=' + encodeURIComponent(QUERY), headers: { 'content-type': 'application/x-www-form-urlencoded' } } })); break } catch (e) { last = e }
  }
  if (!json) throw last
  const now = new Date().toISOString()
  const out = []
  for (const el of json.elements) {
    const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon
    if (lat == null || lon == null) continue
    const tags = el.tags ?? {}
    const type = TYPE(tags)
    const name = tags.name ?? (type === 'nascente' ? 'Nascente sem nome' : null)
    if (!name || isExcluded(name, `https://www.openstreetmap.org/${el.type}/${el.id}`)) continue
    const city = nearestCity({ lat, lon })
    if (!city) continue
    out.push({
      id: `osm-${el.type}-${el.id}`, type, name, city, lat: +lat.toFixed(6), lon: +lon.toFixed(6), verified: false,
      tags: Object.fromEntries(['natural', 'amenity', 'tourism', 'landuse', 'website'].filter((k) => tags[k]).map((k) => [k, tags[k]])),
      source: { name: 'OpenStreetMap', url: `https://www.openstreetmap.org/${el.type}/${el.id}`, license: 'ODbL', collected_at: now },
    })
  }
  return out
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const items = await collectOsm()
  mkdirSync('public/data', { recursive: true })
  writeFileSync('public/data/osm.json', JSON.stringify(items))
  console.log('osm items', items.length)
}
