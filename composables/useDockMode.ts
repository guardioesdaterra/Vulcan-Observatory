// Navigation style chosen in the onboarding: 'dock' (bottom dock, auto-hides) or 'vulcao' (top header plus the sections button).
// Empty means no choice yet: the dock shows on narrow screens only, as before.
export type DockMode = '' | 'dock' | 'vulcao'
const KEY = 'vo-dock-mode'
export const useDockMode = () => {
  const mode = useState<DockMode>('dock-mode', () => '')
  const load = () => { try { const v = localStorage.getItem(KEY); mode.value = v === 'dock' || v === 'vulcao' ? v : '' } catch {} }
  const set = (v: DockMode) => { mode.value = v; try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch {} }
  return { mode, load, set }
}
