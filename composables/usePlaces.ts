// Places published through the Vulcan API (Supabase view of approved rows). Loaded in the browser;
// the static JSON in public/data is the fallback until the API answers or when it is unreachable.
export type Place = {
  id: string; kind: string; name: string; city: string | null; scope: string; lat: number | null; lon: number | null
  url: string | null; description: string | null; tags: Record<string, any>; sources: { system: string; url?: string | null; license?: string | null; collected_at?: string | null }[]
  verified: boolean; audit: string; updated_at: string
  cover?: string | null; cover_credit?: string | null; featured_rank?: number | null
}

// Profile photos are stored as site paths (/media/perfis/...). The site lives under a base URL on GitHub Pages, so they need that prefix.
export function mediaUrl(c: string | null | undefined): string | null {
  if (typeof c !== 'string' || !c) return null
  if (!c.startsWith('/') || c.startsWith('//')) return c
  return placeMediaUrl(c, useRuntimeConfig().app.baseURL)
}
function placeMediaUrl(c: string, baseURL: string) {
  if (!c.startsWith('/') || c.startsWith('//')) return c
  const base = baseURL.replace(/\/$/, '')
  return c.startsWith(base + '/') ? c : base + c
}
// A thumbnail that fails to load is removed instead of showing a broken-image icon.
export function hideImg(e: Event) { const el = e.target as HTMLElement | null; if (el) el.style.display = 'none' }
// Unnamed imports ("(sem nome) mapa_cultura #123") carry no information and are never listed.
export const isUnnamed = (n: unknown) => typeof n !== 'string' || !n.trim() || /sem nome/i.test(n)

const WORKER = 'https://vulcan-preview.earthguardians-host.workers.dev'

export function useApiBase(): string {
  const cfg = useRuntimeConfig().public as any
  if (cfg.apiBase) return String(cfg.apiBase).replace(/\/$/, '')
  if (import.meta.client && (/github\.io$/.test(location.hostname) || /(^|\.)vulcao\.org$/.test(location.hostname))) return WORKER
  return ''
}

let started = false
export function usePlaces() {
  const places = useState<Place[]>('vo-places', () => [])
  const loaded = useState<boolean>('vo-places-loaded', () => false)
  if (import.meta.client && !started) {
    started = true
    const base = useRuntimeConfig().app.baseURL
    $fetch<{ places: Place[] }>(`${useApiBase()}/api/places`)
      // markRaw: the 1.4 MB list is read-only here, so it skips deep reactive proxies
      .then(async (r) => {
        if (!Array.isArray(r?.places) || !r.places.length) return
        const official = r.places.filter((p) => p && !isUnnamed(p.name)).map((p) => (p.cover ? { ...p, cover: placeMediaUrl(p.cover, base) } : p))
        if (!official.length) return
        places.value = markRaw(official); loaded.value = true
        // A slow or unavailable secondary catalog must not delay the approved places.
        try { const extra = await mapsExtra(official, base); if (extra.length) places.value = markRaw([...official, ...extra]) } catch { /* keep approved places */ }
      })
      .catch(() => { /* keep the static fallback */ })
  }
  return { places, loaded }
}

export const AGENT_SUBTYPE_LABELS = ['cultural_center', 'artist_group', 'rural']


// Google Maps candidates (public/data/gmaps-checked.json, automatic scrape with source and date). Shown as
// unverified places. Skipped when the API already has the same place (same Maps id, same name, or same
// name tokens close by), so an admin approval later does not duplicate them.
const _n = (s: string) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const _STOP = new Set(['de', 'da', 'do', 'dos', 'das', 'e', 'a', 'o', 'municipal', 'cidade', 'parque', 'complexo', 'trilha'])
const tokens = (name: string) => new Set(name.split(' ').filter((w) => w.length > 2 && !_STOP.has(w)))
const matchesTokens = (a: Set<string>, b: Set<string>) => {
  let common = 0
  for (const word of a) if (b.has(word)) common++
  return common ? common / (a.size + b.size - common) : 0
}
const RAD = Math.PI / 180, EARTH = 6371000
const signature = (p: { name: string; lat: number | null; lon: number | null }) => {
  const name = _n(p.name), lat = p.lat == null ? null : p.lat * RAD, lon = p.lon == null ? null : p.lon * RAD
  return { name, words: tokens(name), lat, lon, cos: lat == null ? 0 : Math.cos(lat) }
}
type Signature = ReturnType<typeof signature>
const isDuplicate = (a: Signature, b: Signature) => {
  if (a.lat == null || b.lat == null || a.lon == null || b.lon == null) return false
  const dlat = a.lat - b.lat
  if (Math.abs(dlat) * EARTH > 400) return false
  const similarity = matchesTokens(a.words, b.words)
  if (!similarity) return false
  const h = Math.sin(dlat / 2) ** 2 + a.cos * b.cos * Math.sin((a.lon - b.lon) / 2) ** 2
  // Haversine threshold comparisons, without acos/asin for every candidate pair.
  return h <= (similarity >= 0.5 ? WITHIN_400 : WITHIN_60)
}
const WITHIN_400 = Math.sin(400 / (2 * EARTH)) ** 2, WITHIN_60 = Math.sin(60 / (2 * EARTH)) ** 2
async function mapsExtra(api: Place[], base: string): Promise<Place[]> {
  const j = await $fetch<any>(`${base}data/gmaps-checked.json`)
  const ids = new Set(api.flatMap((p) => (p.sources || []).map((s) => s.url || '')).concat(api.map((p) => String((p.tags as any)?.gmaps_place_id || ''))))
  const indexed = api.map(signature)
  const names = new Set(indexed.map((p) => p.name))
  const out: Place[] = []
  for (const c of j?.candidates ?? []) {
    if (!c?.name || !Number.isFinite(c.lat) || !Number.isFinite(c.lon) || !c.source?.url) continue
    if (ids.has(c.source.url) || ids.has(c.place_id)) continue
    const candidate = signature(c)
    if (names.has(candidate.name) || indexed.some((p) => isDuplicate(p, candidate))) continue
    names.add(candidate.name); indexed.push(candidate)
    out.push({
      id: `gmaps-${c.place_id}`, kind: c.kind, name: c.name, city: c.city, scope: 'plateau', lat: c.lat, lon: c.lon, url: c.source.url, description: null,
      tags: { category: c.category_label, gmaps_place_id: c.place_id },
      sources: [{ system: 'Google Maps', url: c.source.url, collected_at: c.source.collected_at }],
      verified: false, audit: 'candidate', updated_at: c.source.collected_at,
    } as Place)
  }
  return out
}
