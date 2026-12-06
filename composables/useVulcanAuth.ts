// Shared session probe for the worker API. Module-level cache + in-flight
// dedupe: a locale switch remounts the page, which would otherwise fire
// duplicate /api/auth/me requests per visit. Explicitly invalidated on
// login and logout; the "offline" result is never cached so a transient
// failure retries on the next mount.
export type VulcanMe = { email: string; name: string; isAdmin: boolean }
export type VulcanMeResult = { kind: 'me'; me: VulcanMe } | { kind: 'out' } | { kind: 'offline' }

let cached: VulcanMeResult | null = null
let inflight: Promise<VulcanMeResult> | null = null

export function invalidateVulcanMe() { cached = null }

export function fetchVulcanMe(force = false): Promise<VulcanMeResult> {
  if (!force && cached) return Promise.resolve(cached)
  if (!force && inflight) return inflight
  inflight = (async () => {
    try {
      const m = await $fetch<VulcanMe>('/api/auth/me', { credentials: 'include' })
      const r: VulcanMeResult = m && typeof (m as any).email === 'string' ? { kind: 'me', me: m } : { kind: 'offline' }
      if (r.kind !== 'offline') cached = r
      return r
    } catch (e: any) {
      const r: VulcanMeResult = e?.response?.status === 401 ? { kind: 'out' } : { kind: 'offline' }
      if (r.kind === 'out') cached = r
      return r
    } finally {
      inflight = null
    }
  })()
  return inflight
}
