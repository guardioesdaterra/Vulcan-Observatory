// Tier A: each coletivo connects its own Instagram professional account (Instagram Login).
// Cloudflare Worker. Holds the app secret and the long-lived tokens, so the static site never does.
// Bindings: IG_APP_ID (var), IG_APP_SECRET (secret), REDIRECT_URI (var, this worker's /callback),
//           SITE_URL (var), STATE_SECRET (secret, random), TOKENS (KV namespace).
// Routes: GET /connect?id=<entity id>  ->  redirect to Instagram authorization
//         GET /callback                ->  exchange code, store long-lived token, send user back to the site
//         GET /media?id=<entity id>    ->  JSON list of recent media (cached 15 min), CORS limited to SITE_URL
//         POST /deauthorize, POST /delete -> Meta signed_request callbacks, remove the stored token
//         GET /cron (scheduled)        ->  refresh tokens older than 30 days (valid 60 days)
// Docs: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/business-login
const SCOPE = 'instagram_business_basic'
const GRAPH = 'https://graph.instagram.com'

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
async function sign(env, text) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.STATE_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return b64(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)))
}
const cors = (env) => ({ 'access-control-allow-origin': new URL(env.SITE_URL).origin, 'content-type': 'application/json' })
const validId = (id) => /^[a-z0-9][a-z0-9-]{1,80}$/.test(id ?? '')

export default {
  async fetch(req, env) {
    const u = new URL(req.url)
    if (u.pathname === '/connect') {
      const id = u.searchParams.get('id')
      if (!validId(id)) return new Response('bad id', { status: 400 })
      const payload = `${id}.${Date.now()}`
      const state = `${payload}.${await sign(env, payload)}`
      const a = new URL('https://www.instagram.com/oauth/authorize')
      a.search = new URLSearchParams({ client_id: env.IG_APP_ID, redirect_uri: env.REDIRECT_URI, response_type: 'code', scope: SCOPE, state, enable_fb_login: '0', force_reauth: 'true' })
      return Response.redirect(a.toString(), 302)
    }
    if (u.pathname === '/callback') {
      const code = u.searchParams.get('code')?.replace(/#_$/, '')
      const state = u.searchParams.get('state') ?? ''
      const [id, ts, mac] = state.split('.')
      const back = (q) => Response.redirect(`${env.SITE_URL}?ig=${q}`, 302)
      if (!code || !validId(id) || mac !== (await sign(env, `${id}.${ts}`)) || Date.now() - Number(ts) > 3600_000) return back('erro')
      const short = await (await fetch('https://api.instagram.com/oauth/access_token', { method: 'POST', body: new URLSearchParams({ client_id: env.IG_APP_ID, client_secret: env.IG_APP_SECRET, grant_type: 'authorization_code', redirect_uri: env.REDIRECT_URI, code }) })).json()
      if (!short.access_token) return back('erro')
      const long = await (await fetch(`${GRAPH}/access_token?${new URLSearchParams({ grant_type: 'ig_exchange_token', client_secret: env.IG_APP_SECRET, access_token: short.access_token })}`)).json()
      if (!long.access_token) return back('erro')
      const me = await (await fetch(`${GRAPH}/me?fields=user_id,username,account_type&access_token=${long.access_token}`)).json()
      if (me.user_id) await env.TOKENS.put(`ig:${me.user_id}`, id)
      await env.TOKENS.put(`tok:${id}`, JSON.stringify({ token: long.access_token, username: me.username, account_type: me.account_type, refreshed_at: Date.now() }))
      return back('ok')
    }
    if (u.pathname === '/media') {
      const id = u.searchParams.get('id')
      if (!validId(id)) return new Response('[]', { status: 400, headers: cors(env) })
      const rec = JSON.parse((await env.TOKENS.get(`tok:${id}`)) ?? 'null')
      if (!rec) return new Response('{"connected":false,"posts":[]}', { headers: cors(env) })
      const cached = await env.TOKENS.get(`media:${id}`)
      if (cached) return new Response(cached, { headers: cors(env) })
      const r = await fetch(`${GRAPH}/me/media?${new URLSearchParams({ fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp', limit: '24', access_token: rec.token })}`)
      if (!r.ok) return new Response('{"connected":true,"posts":[],"error":"token"}', { headers: cors(env) })
      const posts = (await r.json()).data ?? []
      const body = JSON.stringify({ connected: true, username: rec.username, posts })
      await env.TOKENS.put(`media:${id}`, body, { expirationTtl: 900 })
      return new Response(body, { headers: cors(env) })
    }
    // Meta calls these with a POST signed_request when a user removes the app or asks for deletion.
    if (u.pathname === '/deauthorize' || u.pathname === '/delete') {
      if (req.method !== 'POST') return new Response('method not allowed', { status: 405 })
      const sr = String((await req.formData()).get('signed_request') ?? '')
      const [sig, payload] = sr.split('.')
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.IG_APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
      const good = b64(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload ?? '')))
      if (!payload || sig !== good) return new Response('bad signature', { status: 400 })
      const data = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
      const id = await env.TOKENS.get(`ig:${data.user_id}`)
      if (id) { await env.TOKENS.delete(`tok:${id}`); await env.TOKENS.delete(`media:${id}`); await env.TOKENS.delete(`ig:${data.user_id}`) }
      const code = crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      await env.TOKENS.put(`del:${code}`, String(Date.now()), { expirationTtl: 90 * 86400 })
      return new Response(JSON.stringify({ url: `${env.SITE_URL}exclusao-de-dados/?codigo=${code}`, confirmation_code: code }), { headers: { 'content-type': 'application/json' } })
    }
    return new Response('not found', { status: 404 })
  },
  // Long-lived tokens last 60 days; refresh those older than 30.
  async scheduled(_e, env) {
    const list = await env.TOKENS.list({ prefix: 'tok:' })
    for (const k of list.keys) {
      const rec = JSON.parse(await env.TOKENS.get(k.name))
      if (Date.now() - rec.refreshed_at < 30 * 86400_000) continue
      const r = await fetch(`${GRAPH}/refresh_access_token?grant_type=ig_refresh_token&access_token=${rec.token}`)
      if (r.ok) { const j = await r.json(); await env.TOKENS.put(k.name, JSON.stringify({ ...rec, token: j.access_token, refreshed_at: Date.now() })) }
    }
  },
}
