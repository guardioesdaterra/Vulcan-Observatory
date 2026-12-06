import type { HeroRow } from '~/content/hero-defaults'
// Admin-edited hero highlights. Loaded in the browser; the built-in slides stay when the API is unreachable or has no rows.
let started = false
export function useHeroRows() {
  const rows = useState<HeroRow[]>('vo-hero-rows', () => [])
  const up = useHeroUploads()
  if (import.meta.client && !started) {
    started = true
    $fetch<{ slides: HeroRow[]; images?: HeroUp[] }>(`${useApiBase()}/api/hero`).then((r) => { if (Array.isArray(r?.images)) up.value = Object.fromEntries(r.images.map((i) => [i.id, i])); if (Array.isArray(r?.slides)) rows.value = r.slides }).catch(() => { /* keep defaults */ })
  }
  return rows
}
