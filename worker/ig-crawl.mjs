// EXPERIMENT, not a supported route. Edge function: given an Instagram handle, try to read the public
// post links of that profile without login, cache the answer, and say honestly when Instagram blocks it.
// Instagram's terms forbid automated collection; this exists only for the owner's own profile as a test,
// behind a handle allow-list. Bindings: TOKENS (KV), SITE_URL (var, comma list of allowed site origins), ALLOWED_HANDLES (var, comma list).
// Be gentle: one upstream request per handle per cache window, global cap per hour, no retries, no header tricks.
const HANDLE = /^[a-z0-9._]{1,30}$/
const OK_TTL = 6 * 3600, FAIL_TTL = 3600, HOURLY_CAP = 20

export default {
  async fetch(req, env) {
    const u = new URL(req.url)
    const origins = env.SITE_URL.split(',').map((o) => new URL(o.trim()).origin)
    const o = req.headers.get('origin')
    const cors = { 'access-control-allow-origin': origins.includes(o) ? o : origins[0], vary: 'origin', 'content-type': 'application/json' }
    const handle = (u.searchParams.get('handle') ?? '').toLowerCase().replace(/^@/, '')
    if (!HANDLE.test(handle)) return new Response('{"ok":false,"reason":"bad_handle"}', { status: 400, headers: cors })
    if (!(env.ALLOWED_HANDLES ?? '').split(',').map((s) => s.trim().toLowerCase()).includes(handle)) return new Response('{"ok":false,"reason":"handle_not_allowed"}', { status: 403, headers: cors })

    const key = `crawl:${handle}`
    const hit = await env.TOKENS.get(key)
    if (hit) return new Response(hit, { headers: { ...cors, 'x-cache': 'hit' } })

    const hour = `crawlcap:${new Date().toISOString().slice(0, 13)}`
    const used = Number((await env.TOKENS.get(hour)) ?? 0)
    if (used >= HOURLY_CAP) return new Response('{"ok":false,"reason":"hourly_cap"}', { status: 429, headers: cors })
    await env.TOKENS.put(hour, String(used + 1), { expirationTtl: 7200 })

    let body
    try {
      const r = await fetch(`https://www.instagram.com/api/v1/users/web_profile_info/?username=${handle}`, { headers: { 'x-ig-app-id': '936619743392459' }, redirect: 'manual' })
      if (r.status >= 300 && r.status < 400) body = { ok: false, reason: 'login_wall', status: r.status }
      else if (!r.ok) body = { ok: false, reason: 'http_' + r.status }
      else {
        const j = await r.json().catch(() => null)
        const edges = j?.data?.user?.edge_owner_to_timeline_media?.edges ?? []
        const links = edges.map((e) => e.node?.shortcode).filter(Boolean).map((c) => `https://www.instagram.com/p/${c}/`)
        body = links.length ? { ok: true, handle, links, fetched_at: new Date().toISOString() } : { ok: false, reason: 'no_posts_returned' }
      }
    } catch (e) { body = { ok: false, reason: 'network_error' } }
    const out = JSON.stringify(body)
    await env.TOKENS.put(key, out, { expirationTtl: body.ok ? OK_TTL : FAIL_TTL })
    return new Response(out, { headers: { ...cors, 'x-cache': 'miss' } })
  },
}
