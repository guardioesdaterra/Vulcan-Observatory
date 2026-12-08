// Home "Acervo" bento rails: admin-set order and width per rail. Loaded in the browser; rows are validated before use.
// When the API is down or the table is empty, the site keeps its built-in defaults (see RAIL_DEFS in pages/index.vue).
export type HomeRailRow = { id: string; position: number | null; span: number }
let started = false
export function useHomeRails() {
  const map = useState<Record<string, HomeRailRow>>('vo-home-rails', () => ({}))
  if (import.meta.client && !started) {
    started = true
    $fetch<{ rails: unknown[] }>(`${useApiBase()}/api/home-rails`).then((r) => {
      const out: Record<string, HomeRailRow> = {}
      for (const row of r?.rails || []) {
        const o = row as Record<string, unknown>
        if (!o || typeof o.id !== 'string') continue
        const pos = o.position === null || o.position === undefined ? null : Number(o.position)
        const span = Number(o.span)
        out[o.id] = { id: o.id, position: pos !== null && Number.isFinite(pos) ? Math.round(pos) : null, span: Number.isFinite(span) ? Math.min(6, Math.max(1, Math.round(span))) : 6 }
      }
      map.value = out
    }).catch(() => { /* keep the built-in defaults */ })
  }
  return map
}
