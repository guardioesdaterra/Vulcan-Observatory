// Places published through the Vulcan API (Supabase view of approved rows). Loaded in the browser;
// the static JSON in public/data is the fallback until the API answers or when it is unreachable.
export type Place = {
  id: string; kind: string; name: string; city: string | null; scope: string; lat: number | null; lon: number | null
  url: string | null; description: string | null; tags: Record<string, any>; sources: { system: string; url?: string | null; license?: string | null; collected_at?: string | null }[]
  verified: boolean; audit: string; updated_at: string
  cover?: string | null; cover_credit?: string | null; featured_rank?: number | null
}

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
      .then((r) => { if (Array.isArray(r?.places) && r.places.length) { places.value = markRaw(r.places); loaded.value = true } })
      .catch(() => { /* keep the static fallback */ })
  }
  return { places, loaded }
}

export const AGENT_SUBTYPE_LABELS = ['cultural_center', 'artist_group', 'rural']
