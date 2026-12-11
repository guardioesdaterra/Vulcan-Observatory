// Place pages (/lugar?id=...) and suggested edits: labels, helpers and the "after" view of a suggestion.
import type { Place } from '~/composables/usePlaces'
import type { LayoutDoc } from '~/composables/layoutDoc'

export type PlaceGeo = { address_source?: string; endereco?: string | null; logradouro?: string | null; numero?: string | null; bairro?: string | null; municipio?: string | null; uf?: string | null; cep?: string | null; note?: string | null } | null
export type PlaceDetail = { place: Place; geo: PlaceGeo; layout: { doc: LayoutDoc; version: number } | null }
export type FieldChanges = { name?: string; kind?: string; city?: string | null; lat?: number | null; lon?: number | null; url?: string | null; description?: string | null; community?: Record<string, string | string[] | null> }

export const KIND_LABEL: Record<string, string> = { agente_cultural: 'Agente cultural', espaco_cultural: 'Espaço cultural', ponto_turistico: 'Ponto turístico', nascente: 'Nascente', outro: 'Outro' }
// `multi`: the contributor can add as many values as they need ("+ adicionar"); stored as a string array in tags.community.
export const COMMUNITY_FIELDS: { k: string; l: string; max: number; ph: string; multi?: boolean }[] = [
  { k: 'endereco', l: 'Endereço', max: 200, ph: 'Rua, número, bairro' },
  { k: 'horario', l: 'Horário', max: 200, ph: 'Seg a sex, 9h às 17h' },
  { k: 'telefone', l: 'Telefone', max: 40, ph: '(35) 0000-0000', multi: true },
  { k: 'instagram', l: 'Instagram', max: 60, ph: '@perfil', multi: true },
  { k: 'links', l: 'Links', max: 500, ph: 'https://…', multi: true },
  { k: 'acessibilidade', l: 'Acessibilidade', max: 200, ph: 'Rampa, banheiro adaptado, piso tátil' },
  { k: 'como_chegar', l: 'Como chegar', max: 300, ph: 'Referência, transporte, estacionamento' },
  { k: 'atividades', l: 'Atividades', max: 300, ph: 'Oficinas, shows, visitas guiadas' },
]
export const COMMUNITY_MULTI = new Set(COMMUNITY_FIELDS.filter((f) => f.multi).map((f) => f.k))
export const SYSTEM_LABEL: Record<string, string> = { mapa_cultura: 'Mapa da Cultura MG', floresta_ativista: 'Floresta Ativista', egmaps_db: 'EG-Maps', formulario_publico: 'Formulário público', admin: 'Equipe do Observatório', osm: 'OpenStreetMap', wikidata: 'Wikidata', geoparque: 'Projeto Geoparque' }
export const FIELD_LABEL: Record<string, string> = { name: 'Nome', kind: 'Tipo', city: 'Cidade', lat: 'Latitude', lon: 'Longitude', url: 'Site', description: 'Descrição', 'community.endereco': 'Endereço', 'community.horario': 'Horário', 'community.telefone': 'Telefone', 'community.instagram': 'Instagram', 'community.links': 'Links', 'community.acessibilidade': 'Acessibilidade', 'community.como_chegar': 'Como chegar', 'community.atividades': 'Atividades' }

export const communityOf = (p: { tags?: Record<string, any> } | null | undefined): Record<string, string | string[]> => {
  const c = p?.tags?.community
  return c && typeof c === 'object' && !Array.isArray(c) ? c : {}
}
// A multi-value community field as a list, whatever its stored shape (string, array or empty).
export const listOf = (v: string | string[] | null | undefined): string[] => (Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : []).filter((s) => typeof s === 'string' && s.trim())
// Same value comparison that treats lists by content, not reference (arrays from JSON are never the same object).
export const sameVal = (a: any, b: any): boolean => {
  const av = a ?? null, bv = b ?? null
  if (av !== null && bv !== null && (typeof av === 'object' || typeof bv === 'object')) return JSON.stringify(av) === JSON.stringify(bv)
  return av === bv
}
// Only http(s) links are ever rendered as links.
export const safeHttp = (u?: string | null) => { try { const x = new URL(String(u || '')); return x.protocol === 'https:' || x.protocol === 'http:' ? x.toString() : '' } catch { return '' } }
export const igUrl = (h?: string | null) => (/^@[A-Za-z0-9._]{1,30}$/.test(String(h || '')) ? 'https://www.instagram.com/' + String(h).slice(1) + '/' : '')
export const telDigits = (v?: string | null) => (/^[0-9 ()+.\-]{6,40}$/.test(String(v || '')) ? String(v).replace(/[^0-9+]/g, '') : '')
export const osmEmbed = (lat?: number | null, lon?: number | null) => {
  const a = Number(lat), o = Number(lon)
  if (lat == null || lon == null || !Number.isFinite(a) || !Number.isFinite(o) || Math.abs(a) > 90 || Math.abs(o) > 180) return ''
  return `https://www.openstreetmap.org/export/embed.html?bbox=${o - 0.012},${a - 0.008},${o + 0.012},${a + 0.008}&layer=mapnik&marker=${a},${o}`
}
export const osmLink = (lat?: number | null, lon?: number | null) => (lat == null || lon == null || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon)) ? '' : `https://www.openstreetmap.org/?mlat=${Number(lat)}&mlon=${Number(lon)}#map=17/${Number(lat)}/${Number(lon)}`)

// The page as it would look once a field suggestion is approved (used by the admin "after" view).
export function applyChanges(place: Place, ch: FieldChanges): Place {
  const next: any = { ...place, tags: { ...(place.tags || {}) } }
  for (const k of ['name', 'kind', 'city', 'lat', 'lon', 'url', 'description'] as const) if (k in ch) next[k] = (ch as any)[k]
  if (ch.community) {
    const merged: Record<string, string | string[]> = { ...communityOf(place) }
    for (const [k, v] of Object.entries(ch.community)) { if (v === null || v === '' || (Array.isArray(v) && v.length === 0)) delete merged[k]; else merged[k] = v }
    next.tags.community = merged
  }
  return next
}
// Keys of a changes object in the same dotted form the page uses to highlight them.
export const changedKeys = (ch?: FieldChanges | null): string[] => Object.keys(ch || {}).flatMap((k) => (k === 'community' ? Object.keys(ch!.community || {}).map((c) => 'community.' + c) : [k]))

// Raw source tags, flattened to "path: value" for the "dados da fonte" list. Objects are walked, nothing is rendered as markup.
export function flatTags(tags: Record<string, any> | null | undefined, max = 40): { k: string; v: string }[] {
  const out: { k: string; v: string }[] = []
  const walk = (o: any, pre: string) => {
    for (const [k, v] of Object.entries(o || {})) {
      if (!pre && k === 'community') continue
      if (out.length >= max) return
      const key = pre ? pre + '.' + k : k
      if (v === null || v === undefined || v === '') continue
      if (Array.isArray(v)) { const s = v.filter((x) => typeof x !== 'object').join(', '); if (s) out.push({ k: key, v: s.slice(0, 240) }) }
      else if (typeof v === 'object') walk(v, key)
      else out.push({ k: key, v: String(v).slice(0, 240) })
    }
  }
  walk(tags, '')
  return out
}
