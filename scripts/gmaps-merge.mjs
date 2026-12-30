// Google Maps places (scripts/collect-gmaps.mjs -> public/data/gmaps-candidates.json) merged into the per-city data.
// Public fields only: name, category, coordinates, Maps link, collection date. Each item keeps source "Google Maps".
// De-duplicated against OpenStreetMap items already in the city (same name, or similar name and close by).
// City check: the point must be nearest to the city it is filed under; otherwise it is left out and reported.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { km, nearestCity } from './lib.mjs'

const FILE = 'public/data/gmaps-candidates.json'
// A comunidade indígena não é ponto turístico. O rótulo e o tipo vêm daqui, na coleta, para que
// nenhuma passagem futura do coletor volte a publicá-la como "Ponto turístico", e para que o Jornal
// (que importa ALDEIA_RE) nunca a coloque em "Lugares para visitar".
// Um interruptor só: manter ou não a localização e o link de mapa das aldeias que já têm ponto.
export const ALDEIA_KEEP_LOCATION = true
export const ALDEIA_LABEL = 'Aldeia indígena'
export const ALDEIA_RE = /aldeia|terra ind[ií]gena|\bkiriri\b|\bkariri\b|xucuru/i
export const isAldeia = (name) => ALDEIA_RE.test(String(name || ''))
const EDITOR = 'public/data/editor-places.json'
const editor = () => (existsSync(EDITOR) ? JSON.parse(readFileSync(EDITOR, 'utf8')) : { places: [] })
export const FALLRE = /cachoeira|cascata|queda|salto |véu da noiva/i
// Nome de cachoeira pode conter "aldeia" ("Cachoeira da Aldeia", em Caldas): queda d'água não é aldeia.
const aldeiaName = (n) => isAldeia(n) && !FALLRE.test(String(n || ''))
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const STOP = new Set(['de', 'da', 'do', 'dos', 'das', 'e', 'a', 'o', 'municipal', 'cidade', 'parque', 'complexo', 'trilha'])
const toks = (s) => new Set(norm(s).split(' ').filter((w) => w.length > 2 && !STOP.has(w)))
const jac = (a, b) => { const A = toks(a), B = toks(b); let i = 0; for (const x of A) if (B.has(x)) i++; return A.size && B.size ? i / (A.size + B.size - i) : 0 }
const near = (a, b, m) => a.lat != null && b.lat != null && km(a, b) * 1000 <= m
export const isDup = (m, o) => norm(m.name) === norm(o.name) || (near(m, o, 400) && jac(m.name, o.name) >= 0.5) || (near(m, o, 60) && jac(m.name, o.name) > 0)

const cityKey = (n) => norm(n)
export function loadMaps(file = FILE) {
  if (!existsSync(file)) return { items: [], dropped: [] }
  const j = JSON.parse(readFileSync(file, 'utf8'))
  const items = [], dropped = []
  const merged = new Set(editor().places.flatMap((p) => p.merge_maps || []))
  for (const c of j.candidates ?? []) {
    if (merged.has(c.place_id)) { dropped.push({ name: c.name, city: c.city, why: 'unido a um lugar já listado (verificado pelo editor)' }); continue }
    if (!c.name || !c.place_id || c.lat == null || !c.source?.collected_at) { dropped.push({ name: c.name, why: 'sem nome, id, coordenada ou data' }); continue }
    const near = nearestCity({ lat: c.lat, lon: c.lon }, 30)
    if (!near || cityKey(near) !== cityKey(c.city)) { dropped.push({ name: c.name, city: c.city, nearest: near, why: 'cidade não confere com a coordenada' }); continue }
    items.push(c)
  }
  return { items, dropped }
}

/** For one city: waterfalls and other places from Maps, minus what OSM already lists. */
export function mapsForCity(city, osmItems = [], maps = loadMaps()) {
  const mine = maps.items.filter((c) => c.city_slug === city.slug)
  const toItem = (c) => {
    const aldeia = isAldeia(c.name)
    return {
      name: c.name,
      category: aldeia ? ALDEIA_LABEL : c.category_label,
      url: aldeia && !ALDEIA_KEEP_LOCATION ? null : c.source.url,
      source: 'Google Maps',
      collected_at: c.source.collected_at,
      lat: aldeia && !ALDEIA_KEEP_LOCATION ? null : c.lat,
      lon: aldeia && !ALDEIA_KEEP_LOCATION ? null : c.lon,
      place_id: c.place_id,
      ...(aldeia ? { kind: 'aldeia' } : {}),
    }
  }
  const falls = [], places = []
  const pool = [...osmItems]
  for (const c of mine.sort((a, b) => a.name.localeCompare(b.name, 'pt'))) {
    const it = toItem(c)
    if (pool.some((o) => isDup(it, o))) continue
    pool.push(it)
    ;(c.kind === 'nascente' && FALLRE.test(c.name) ? falls : places).push(it)
  }
  return { falls, places }
}

/** Candidates that passed the city check, for the client-side Acervo merge (public/data/gmaps-checked.json). */
export function writeChecked(maps = loadMaps(), out = 'public/data/gmaps-checked.json') {
  const j = JSON.parse(readFileSync(FILE, 'utf8'))
  const keep = new Set(maps.items.map((c) => c.place_id))
  // Duas regras saem daqui, e não da tela: aldeia nunca vai como ponto turístico, e aldeia que já
  // entrou no doc da cidade não volta como candidata. Era por essa segunda porta que a Aldeia Ibiramã
  // Kiriri aparecia duas vezes em /municipio/caldas - uma como "Ponto turístico", outra como "Aldeia indígena".
  const inCities = new Set()
  const dir = 'public/data/municipios'
  if (existsSync(dir)) {
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.json')) continue
      try {
        const doc = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))
        for (const b of Object.values(doc.blocks ?? {})) for (const it of b?.items ?? []) if (it?.place_id) inCities.add(it.place_id)
      } catch { /* doc quebrado não derruba a coleta */ }
    }
  }
  const candidates = (j.candidates ?? [])
    .filter((c) => keep.has(c.place_id) && !(aldeiaName(c.name) && inCities.has(c.place_id)))
    .map((c) => (aldeiaName(c.name) ? { ...c, category_label: ALDEIA_LABEL, kind: 'aldeia' } : c))
  writeFileSync(out, JSON.stringify({ ...j, candidates, checked: 'cidade confere com a coordenada' }))
}

/** Editor-verified places: rename by OSM url, keep aliases and the verification note. Walks every block of a city doc. */
export function applyEditor(doc) {
  const ed = editor(), by = new Map(ed.places.map((p) => [p.osm, p]))
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk)
    if (!o || typeof o !== 'object') return
    const p = typeof o.url === 'string' && o.name ? by.get(o.url) : null
    if (p) { if (p.name && o.name !== p.name) o.name = p.name; if (p.aliases) o.aliases = p.aliases; o.verified_by = 'editor'; o.verified_at = ed.verified_at; o.verified_basis = p.basis }
    Object.values(o).forEach(walk)
  }
  walk(doc.blocks)
  return doc
}
