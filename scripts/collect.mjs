// Daily collector: runs every source, never fails the whole run because one source failed, writes static JSON.
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs'
import { collectOsm } from './collect-osm.mjs'
import { collectRss } from './collect-rss.mjs'

mkdirSync('public/data', { recursive: true })
const prev = existsSync('public/data/entities.json') ? JSON.parse(readFileSync('public/data/entities.json', 'utf8')).entities : []
const health = []
let osm = [], rss = []
try { osm = await collectOsm(); health.push({ id: 'osm', name: 'OpenStreetMap (Overpass)', url: 'https://www.openstreetmap.org', kind: 'mapa aberto', status: 'ok', items: osm.length }) }
catch (e) { osm = prev.filter((x) => x.id.startsWith('osm-')); health.push({ id: 'osm', name: 'OpenStreetMap (Overpass)', url: 'https://www.openstreetmap.org', kind: 'mapa aberto', status: 'falhou, mantendo dados anteriores', items: osm.length, note: String(e.message ?? e) }) }
const r = await collectRss(); rss = r.items; health.push(...r.health)
// Keep older headlines of a feed that failed today.
const failed = new Set(r.health.filter((h) => h.status === 'falhou').map((h) => h.name))
rss.push(...prev.filter((x) => x.type === 'noticia' && failed.has(x.source.name)))
const entities = [...osm, ...rss].sort((a, b) => a.city.localeCompare(b.city) || a.type.localeCompare(b.type) || a.name.localeCompare(b.name))
if (!entities.length) { console.error('no entities collected, keeping previous files'); process.exit(1) }
writeFileSync('public/data/entities.json', JSON.stringify({ generated_at: new Date().toISOString(), entities }))
writeFileSync('public/data/health.json', JSON.stringify({ generated_at: new Date().toISOString(), sources: health }))
console.log('entities', entities.length, 'sources', health.map((h) => `${h.id}:${h.status}`).join(' '))
