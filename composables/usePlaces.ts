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
  const base = String(useRuntimeConfig().app.baseURL || '/').replace(/\/$/, '')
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
  if (import.meta.client && /github\.io$/.test(location.hostname)) return WORKER
  return ''
}

let started = false
export function usePlaces() {
  const places = useState<Place[]>('vo-places', () => [])
  const loaded = useState<boolean>('vo-places-loaded', () => false)
  if (import.meta.client && !started) {
    started = true
    $fetch<{ places: Place[] }>(`${useApiBase()}/api/places`)
      // markRaw: the 1.4 MB list is read-only here, so it skips deep reactive proxies
      .then(async (r) => {
        if (!Array.isArray(r?.places) || !r.places.length) return
        r.places = r.places.filter((p) => !isUnnamed(p.name)).map((p) => (p.cover ? { ...p, cover: mediaUrl(p.cover) } : p))
        const extra = await mapsExtra(r.places).catch(() => [] as Place[])
        places.value = markRaw(extra.length ? [...r.places, ...extra] : r.places); loaded.value = true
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
const _t = (s: string) => new Set(_n(s).split(' ').filter((w) => w.length > 2 && !_STOP.has(w)))
const _j = (a: string, b: string) => { const A = _t(a), B = _t(b); let i = 0; A.forEach((x) => { if (B.has(x)) i++ }); return A.size && B.size ? i / (A.size + B.size - i) : 0 }
const _m = (a: { lat: number | null; lon: number | null }, b: { lat: number | null; lon: number | null }) => {
  if (a.lat == null || b.lat == null || a.lon == null || b.lon == null) return 1e9
  const R = 6371000, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
async function mapsExtra(api: Place[]): Promise<Place[]> {
  const base = useRuntimeConfig().app.baseURL
  const j = await $fetch<any>(`${base}data/gmaps-checked.json`)
  const ids = new Set(api.flatMap((p) => (p.sources || []).map((s) => s.url || '')).concat(api.map((p) => String((p.tags as any)?.gmaps_place_id || ''))))
  const out: Place[] = []
  for (const c of j?.candidates ?? []) {
    if (!c.name || c.lat == null || !c.source?.url) continue
    if (ids.has(c.source.url) || ids.has(c.place_id)) continue
    const it = { lat: c.lat as number, lon: c.lon as number }
    const dup = (p: Place) => _n(p.name) === _n(c.name) || (_m(p, it) <= 400 && _j(p.name, c.name) >= 0.5) || (_m(p, it) <= 60 && _j(p.name, c.name) > 0)
    if (api.some(dup) || out.some(dup)) continue
    out.push({
      id: `gmaps-${c.place_id}`, kind: c.kind, name: c.name, city: c.city, scope: 'plateau', lat: c.lat, lon: c.lon, url: c.source.url, description: null,
      tags: { category: c.category_label, gmaps_place_id: c.place_id },
      sources: [{ system: 'Google Maps', url: c.source.url, collected_at: c.source.collected_at }],
      verified: false, audit: 'candidate', updated_at: c.source.collected_at,
    } as Place)
  }
  return out
}
