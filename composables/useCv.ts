// Curriculum entries per area. The API sends either an array of entries or an object keyed by area;
// both shapes (and a missing field) are normalised here so pages only deal with CvGroup[].
export type CvEntry = { id?: string; area: string; title: string; org?: string; start_year?: number | null; end_year?: number | null; description?: string; source?: string }
export type CvGroup = { area: string; entries: CvEntry[] }

const num = (v: unknown): number | null => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : null }
function clean(e: any, area: string): CvEntry | null {
  const title = String(e?.title || '').trim()
  if (!title) return null
  return { id: e?.id ? String(e.id) : undefined, area: String(e?.area || area || '').trim(), title, org: e?.org ? String(e.org) : undefined, start_year: num(e?.start_year), end_year: num(e?.end_year), description: e?.description ? String(e.description) : undefined, source: e?.source ? String(e.source) : undefined }
}
export function normalizeCv(raw: unknown): CvGroup[] {
  const map = new Map<string, CvEntry[]>()
  const add = (e: CvEntry | null) => { if (!e || !e.area) return; (map.get(e.area) || map.set(e.area, []).get(e.area)!).push(e) }
  if (Array.isArray(raw)) {
    for (const x of raw as any[]) {
      if (x && Array.isArray(x.entries)) x.entries.forEach((e: any) => add(clean(e, String(x.area || ''))))
      else add(clean(x, ''))
    }
  } else if (raw && typeof raw === 'object') {
    for (const [area, list] of Object.entries(raw as Record<string, unknown>)) if (Array.isArray(list)) list.forEach((e) => add(clean(e, area)))
  }
  const sortKey = (e: CvEntry) => e.end_year ?? (e.start_year ? 9999 : 0)
  return [...map.entries()].map(([area, entries]) => ({ area, entries: entries.sort((a, b) => sortKey(b) - sortKey(a) || (b.start_year || 0) - (a.start_year || 0)) })).sort((a, b) => a.area.localeCompare(b.area, 'pt'))
}
export function cvPeriod(e: CvEntry, nowLabel: string): string {
  if (e.start_year && e.end_year) return e.start_year === e.end_year ? String(e.start_year) : `${e.start_year}–${e.end_year}`
  if (e.start_year) return `${e.start_year}–${nowLabel}`
  return e.end_year ? String(e.end_year) : ''
}
export function safeHttp(u?: string): string { return u && /^https?:\/\//.test(u) ? u : '' }
