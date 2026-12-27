// The 44 Prata Ativa documentary cuts, shared by the chapter televisions.
// The catalog (utils/prataCuts.mjs) is the authority when it carries the collection; while the
// manifest does not publish it yet, the cut is built from the media host and the publication digest,
// so a television plays the same file the film page will serve. No re-encode, no local copy.
import { PRATA_CATALOG, prataCutId, parsePrataCuts } from '~/utils/prataCuts.mjs'
export function usePrataCuts() {
  const cfg = useRuntimeConfig()
  const publication = cfg.public.prataPublication
  const root = String(cfg.public.prataMediaRoot || '')
  const { data } = useFetch<unknown>(publication ? PRATA_CATALOG : '', {
    immediate: !!publication, key: 'prata-cuts-home-v1', server: false, lazy: true,
    credentials: 'omit', redirect: 'error', timeout: 8000, retry: 0,
  })
  const rows = computed(() => parsePrataCuts(data.value, publication))
  const urlFor = (n: number) => {
    if (!(n > 0) || !publication) return ''
    const fromCatalog = rows.value[n - 1]?.url
    if (fromCatalog) return fromCatalog.replace('https://vulcan-preview.earthguardians-host.workers.dev/api/reels/archive/', root)
    return root + prataCutId(n) + '.mp4'
  }
  return { rows, urlFor }
}
