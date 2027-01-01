// Shared session probe for the worker API. Module-level cache + in-flight
// dedupe: a locale switch remounts the page, which would otherwise fire
// duplicate /api/auth/me requests per visit. Explicitly invalidated on
// login and logout; the "offline" result is never cached so a transient
// failure retries on the next mount.
export type VulcanMe = { email: string; name: string; picture?: string; isAdmin: boolean }
export type VulcanMeResult = { kind: 'me'; me: VulcanMe } | { kind: 'out' } | { kind: 'offline' }

// The API lives on the Worker. On the Worker origin the HttpOnly cookie is used. On GitHub Pages (static, cross-origin)
// the front calls the Worker with a Bearer token kept in sessionStorage for the tab.
const TOK = 'vo_tok'
export const vulcanBase = () => (typeof location !== 'undefined' && (/github\.io$/.test(location.hostname) || /(^|\.)vulcao\.org$/.test(location.hostname)) ? 'https://vulcan-preview.earthguardians-host.workers.dev' : '')
export const setVulcanToken = (t: string | null) => { try { t ? sessionStorage.setItem(TOK, t) : sessionStorage.removeItem(TOK) } catch { /* private mode */ } }
export const vulcanToken = (): string | null => { try { return sessionStorage.getItem(TOK) } catch { return null } }
export async function vulcanApi<T>(path: string, opts: any = {}): Promise<T> {
  const base = vulcanBase()
  const tok: string | null = base ? vulcanToken() : null
  const r = await $fetch<T>(`${base}/api${path}`, { credentials: base ? 'omit' : 'include', ...opts, headers: { ...(opts.body instanceof FormData ? {} : { 'content-type': 'application/json' }), ...(tok ? { authorization: `Bearer ${tok}` } : {}), ...(opts.headers || {}) } })
  return r
}

let cached: VulcanMeResult | null = null
let inflight: Promise<VulcanMeResult> | null = null

export function invalidateVulcanMe() { cached = null }

export function fetchVulcanMe(force = false): Promise<VulcanMeResult> {
  if (!force && cached) return Promise.resolve(cached)
  if (!force && inflight) return inflight
  inflight = (async () => {
    // Visitante anônimo no site estático (GitHub Pages/vulcao.org): a chamada vai para o
    // Worker de outra origem, sem cookie e sem token, então a resposta é sempre 401 — e o
    // navegador registra isso como erro no console de TODAS as páginas. Sem token não há o
    // que perguntar: já sabemos que está fora. No origin do Worker (mesma origem, cookie)
    // a chamada continua acontecendo.
    if (vulcanBase() && !vulcanToken()) { cached = { kind: 'out' }; return cached }
    try {
      const m = await vulcanApi<VulcanMe>('/auth/me')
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

// Runtime Google client ID from the worker. Cached for 60s: it changes once
// (when OAuth is configured), and the page remounts on locale switches.
let cfgCached: { id: string; at: number } | null = null
let cfgInflight: Promise<string> | null = null

export function fetchVulcanConfig(): Promise<string> {
  if (cfgCached && Date.now() - cfgCached.at < 60_000) return Promise.resolve(cfgCached.id)
  if (cfgInflight) return cfgInflight
  cfgInflight = (async () => {
    try {
      const c = await vulcanApi<{ clientId?: string }>('/auth/config')
      const id = c && typeof c.clientId === 'string' && c.clientId ? c.clientId : ''
      cfgCached = { id, at: Date.now() }
      return id
    } catch {
      cfgCached = { id: '', at: Date.now() }
      return ''
    } finally {
      cfgInflight = null
    }
  })()
  return cfgInflight
}
