// Per-person customization of the area switcher (backend contract):
//   GET /api/person -> person.default_area, person.area_settings: [{ area, theme, showcase_projects: [project uuid], ord }]
//   POST /api/my/area-settings {person_id, area, theme, showcase_projects (max 12, ordered), ord}
//   POST /api/my/default-area {person_id, area|null}
// A missing or unknown value falls back to defaults ("padrao").
export const THEMES = ['padrao', 'neo-brutal', 'editorial', 'velvet', 'neon', 'terra'] as const
export type ThemeKey = (typeof THEMES)[number]
export const THEME_LABEL: Record<ThemeKey, string> = { padrao: 'Padrão', 'neo-brutal': 'Neo-brutal', editorial: 'Editorial', velvet: 'Velvet', neon: 'Neon', terra: 'Terra' }
export type AreaShow = { theme: ThemeKey; project_ids: string[]; ord: number | null }
export type Showcase = { default_area?: string; areas: Record<string, AreaShow> }
export function normalizeShowcase(person: any, settings?: unknown): Showcase {
  const areas: Record<string, AreaShow> = {}
  const list = Array.isArray(settings) ? settings : Array.isArray(person?.area_settings) ? person.area_settings : []
  for (const s of list) {
    const area = String(s?.area || '').trim()
    if (!area) continue
    const theme = (THEMES as readonly string[]).includes(s?.theme) ? (s.theme as ThemeKey) : 'padrao'
    const ord = Number.isFinite(Number(s?.ord)) && s?.ord !== null && s?.ord !== '' ? Number(s.ord) : null
    areas[area] = { theme, project_ids: Array.isArray(s?.showcase_projects) ? s.showcase_projects.map(String).slice(0, 12) : [], ord }
  }
  return { default_area: person?.default_area ? String(person.default_area) : undefined, areas }
}
// Visual key (CSS data-th) for a theme. "padrao" cycles through flat colour blocks so neighbouring areas differ.
const CYCLE = ['brut', 'lime', 'paper', 'ink']
const VIS: Record<string, string> = { 'neo-brutal': 'brut', editorial: 'paper', velvet: 'ink', neon: 'lime', terra: 'terra' }
export function themeFor(sc: Showcase, area: string, i: number): string {
  const t = sc.areas?.[area]?.theme
  return t && t !== 'padrao' ? VIS[t]! : CYCLE[i % CYCLE.length]!
}
