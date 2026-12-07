// Bulletin preferences: city of residence, cities visited, weekly and monthly. Saved in this browser and, when signed in, on the account via PUT /api/me/prefs.
import { fetchVulcanMe, vulcanApi } from '~/composables/useVulcanAuth'
export type BoletimPrefs = { home: string; visits: string[]; weekly: boolean; monthly: boolean; email_consent: boolean }
const KEY = 'vo-boletim-prefs'
const EMPTY: BoletimPrefs = { home: '', visits: [], weekly: true, monthly: false, email_consent: false }
const clean = (p: any): BoletimPrefs => ({
  home: typeof p?.home === 'string' ? p.home : '',
  visits: Array.isArray(p?.visits) ? p.visits.filter((x: any) => typeof x === 'string') : [],
  weekly: p?.weekly !== false,
  monthly: !!p?.monthly,
  email_consent: !!p?.email_consent,
})
export const loadLocalPrefs = (): BoletimPrefs => { try { return clean(JSON.parse(localStorage.getItem(KEY) || 'null')) } catch { return { ...EMPTY } } }
export async function loadPrefs(): Promise<{ prefs: BoletimPrefs; signedIn: boolean; synced: boolean }> {
  const local = loadLocalPrefs()
  const me = await fetchVulcanMe()
  if (me.kind !== 'me') return { prefs: local, signedIn: false, synced: false }
  try { const r = await vulcanApi<any>('/me/prefs'); if (r && (r.home || (r.visits || []).length)) { const p = clean(r); localStorage.setItem(KEY, JSON.stringify(p)); return { prefs: p, signedIn: true, synced: true } } } catch { /* not available yet: keep local */ }
  return { prefs: local, signedIn: true, synced: false }
}
export async function savePrefs(p: BoletimPrefs): Promise<{ synced: boolean }> {
  const c = clean(p)
  try { localStorage.setItem(KEY, JSON.stringify(c)) } catch { /* private mode */ }
  const me = await fetchVulcanMe()
  if (me.kind !== 'me') return { synced: false }
  try { await vulcanApi('/me/prefs', { method: 'PUT', body: c }); return { synced: true } } catch { return { synced: false } }
}
