import { cleanDoc, isEmptyDoc, type LayoutDoc } from '~/composables/layoutDoc'
// Published visual layouts (hero shell and one per highlight). Loaded in the browser; every document is re-validated before use.
// When the API is down or a scope has nothing published, the site keeps its current hero.
export type PublishedLayouts = Record<string, { doc: LayoutDoc; version: number }>
let started = false
export function useLayouts() {
  const map = useState<PublishedLayouts>('vo-layouts', () => ({}))
  if (import.meta.client && !started) {
    started = true
    $fetch<{ layouts: Record<string, { doc: unknown; version: number }> }>(`${useApiBase()}/api/layouts`).then((r) => {
      const out: PublishedLayouts = {}
      for (const [k, v] of Object.entries(r?.layouts || {})) { const c = cleanDoc(v?.doc); if (c.doc && !isEmptyDoc(c.doc)) out[k] = { doc: c.doc, version: v.version } }
      map.value = out
    }).catch(() => { /* keep the current hero */ })
  }
  return map
}
