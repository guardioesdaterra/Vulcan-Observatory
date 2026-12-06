import type { HeroRow } from '~/content/hero-defaults'
// Admin-edited hero highlights. Loaded in the browser; the built-in slides stay when the API is unreachable or has no rows.
let started = false
export function useHeroRows() {
  const rows = useState<HeroRow[]>('vo-hero-rows', () => [])
  if (import.meta.client && !started) {
    started = true
    $fetch<{ slides: HeroRow[] }>(`${useApiBase()}/api/hero`).then((r) => { if (Array.isArray(r?.slides)) rows.value = r.slides }).catch(() => { /* keep defaults */ })
  }
  return rows
}
