// Vulcan platform API: Google sign-in session, admin allow-list, submissions.
// Bindings: ALLOW (KV), GOOGLE_CLIENT_ID (text), SESSION_SECRET (secret), ADMIN_EMAILS (secret, comma list), ALLOWED_ORIGIN (text, optional).
const enc = new TextEncoder();
const COOKIE = 'vo_session';
const SESSION_TTL = 7 * 24 * 3600;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const GOOGLE_ISS = new Set(['https://accounts.google.com', 'accounts.google.com']);

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const parseJwtPart = (s) => JSON.parse(new TextDecoder().decode(unb64u(s)));

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
}
const err = (status, code) => json({ error: code }, status);

function corsHeaders(req, env) {
  const origin = req.headers.get('origin');
  if (!origin) return {};
  const allowed = (env.ALLOWED_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
  const same = origin === new URL(req.url).origin;
  if (!same && !allowed.includes(origin)) return {};
  return { 'access-control-allow-origin': origin, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS', vary: 'Origin' };
}

// ---- Google ID token verification (RS256 against Google's JWKS) ----
let jwksCache = { at: 0, keys: null };
async function googleKeys(force = false) {
  if (!force && jwksCache.keys && Date.now() - jwksCache.at < 3600_000) return jwksCache.keys;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs');
  if (!r.ok) throw new Error('jwks');
  jwksCache = { at: Date.now(), keys: (await r.json()).keys };
  return jwksCache.keys;
}
export async function verifyGoogleToken(token, env, now = Date.now()) {
  if (typeof token !== 'string' || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  let header, payload;
  try { header = parseJwtPart(parts[0]); payload = parseJwtPart(parts[1]); } catch { return null; }
  if (header.alg !== 'RS256' || !header.kid) return null;
  let keys = await googleKeys();
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) { keys = await googleKeys(true); jwk = keys.find((k) => k.kid === header.kid); }
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64u(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
  if (!ok) return null;
  if (!GOOGLE_ISS.has(payload.iss)) return null;
  if (!env.GOOGLE_CLIENT_ID || payload.aud !== env.GOOGLE_CLIENT_ID) return null;
  if (typeof payload.exp !== 'number' || payload.exp * 1000 < now) return null;
  if (payload.email_verified !== true && payload.email_verified !== 'true') return null;
  if (typeof payload.email !== 'string' || !EMAIL_RE.test(payload.email)) return null;
  return { email: payload.email.toLowerCase(), name: String(payload.name || ''), picture: String(payload.picture || '') };
}

// ---- session cookie: base64url(json).hmac ----
async function hmac(secret, data) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return k;
}
async function signSession(env, s) {
  const body = b64u(enc.encode(JSON.stringify(s)));
  const sig = await crypto.subtle.sign('HMAC', await hmac(env.SESSION_SECRET), enc.encode(body));
  return body + '.' + b64u(sig);
}
async function readSession(req, env, now = Date.now()) {
  if (!env.SESSION_SECRET) return null;
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  if (!m) return null;
  const [body, sig] = m[1].split('.');
  if (!body || !sig) return null;
  let ok = false;
  try { ok = await crypto.subtle.verify('HMAC', await hmac(env.SESSION_SECRET), unb64u(sig), enc.encode(body)); } catch { return null; }
  if (!ok) return null;
  let s; try { s = parseJwtPart(body); } catch { return null; }
  if (!s || typeof s.exp !== 'number' || s.exp * 1000 < now || typeof s.email !== 'string') return null;
  return s;
}
const cookieStr = (value, maxAge) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

// ---- roles (re-evaluated on every request, never cached in the cookie) ----
const seedAdmins = (env) => new Set((env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
async function roleOf(env, email) {
  if (seedAdmins(env).has(email)) return { allowed: true, isAdmin: true, seed: true };
  const row = await env.ALLOW.get('al:' + email, 'json');
  if (!row) return { allowed: false, isAdmin: false };
  return { allowed: true, isAdmin: row.admin === true };
}
async function audit(env, actor, action, target) {
  const ts = new Date().toISOString();
  await env.ALLOW.put(`audit:${ts}:${crypto.randomUUID().slice(0, 8)}`, JSON.stringify({ actor, action, target, ts }), { expirationTtl: 400 * 24 * 3600 });
}
async function listPrefix(env, prefix, max = 1000) {
  const out = []; let cursor;
  do {
    const r = await env.ALLOW.list({ prefix, cursor, limit: 1000 });
    for (const k of r.keys) { out.push(k.name); if (out.length >= max) return out; }
    cursor = r.list_complete ? undefined : r.cursor;
  } while (cursor);
  return out;
}

async function rateLimited(req, env, bucket, max, windowSec = 60) {
  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  const win = Math.floor(Date.now() / 1000 / windowSec);
  const key = `rl:${bucket}:${ip}:${win}`;
  const n = Number((await env.ALLOW.get(key)) || 0) + 1;
  if (n > max) return true;
  await env.ALLOW.put(key, String(n), { expirationTtl: Math.max(60, windowSec * 2) });
  return false;
}

async function readJson(req, limit = 8192) {
  if (!(req.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return undefined;
  const t = await req.text();
  if (t.length > limit) return undefined;
  try { return JSON.parse(t); } catch { return undefined; }
}
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');

// Mutations must come from the site (or same origin): block cross-site form posts.
function originOk(req, env) {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  if (origin === new URL(req.url).origin) return true;
  return (env.ALLOWED_ORIGIN || '').split(',').map((s) => s.trim()).includes(origin);
}

export async function handleApi(req, env) {
  const cors = corsHeaders(req, env);
  const wrap = (res) => { for (const [k, v] of Object.entries(cors)) res.headers.set(k, v); return res; };
  if (req.method === 'OPTIONS') return wrap(new Response(null, { status: 204, headers: { 'access-control-max-age': '600' } }));
  try { return wrap(await route(req, env)); } catch (e) { console.error('[api]', e && e.message); return wrap(err(500, 'server_error')); }
}

async function route(req, env) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '');
  const m = req.method;
  const mutating = m === 'POST' || m === 'DELETE';
  if (mutating && !originOk(req, env)) return err(403, 'bad_origin');

  if (path === '/api/auth/config' && m === 'GET') {
    if (!env.GOOGLE_CLIENT_ID) return err(503, 'not_configured');
    return json({ clientId: env.GOOGLE_CLIENT_ID });
  }

  if (path === '/api/auth/session' && m === 'POST') {
    if (!env.GOOGLE_CLIENT_ID || !env.SESSION_SECRET) return err(503, 'not_configured');
    if (await rateLimited(req, env, 'auth', 10)) return err(429, 'rate_limited');
    const body = await readJson(req, 6000);
    if (!body) return err(400, 'bad_request');
    const g = await verifyGoogleToken(body.credential, env);
    if (!g) return err(401, 'invalid_token');
    const role = await roleOf(env, g.email);
    if (!role.allowed) return err(403, 'not_allowed');
    const exp = Math.floor(Date.now() / 1000) + SESSION_TTL;
    const cookie = await signSession(env, { email: g.email, exp });
    return json({ email: g.email, name: g.name, picture: g.picture, isAdmin: role.isAdmin }, 200, { 'set-cookie': cookieStr(cookie, SESSION_TTL) });
  }
  if (path === '/api/auth/logout' && m === 'POST') return json({ ok: true }, 200, { 'set-cookie': cookieStr('', 0) });

  // everything below needs a valid session; roles come from storage on every call
  const sess = await readSession(req, env);
  if (!sess) return err(401, 'unauthenticated');
  const role = await roleOf(env, sess.email);
  if (!role.allowed) return err(403, 'not_allowed');

  if (path === '/api/auth/me' && m === 'GET') return json({ email: sess.email, name: '', isAdmin: role.isAdmin });

  if (path === '/api/submissions' && m === 'POST') {
    if (await rateLimited(req, env, 'sub:' + sess.email, 10, 3600)) return err(429, 'rate_limited');
    const b = await readJson(req);
    if (!b) return err(400, 'bad_request');
    const kind = clean(b.kind, 40), name = clean(b.name, 120), city = clean(b.city, 120);
    if (!kind || !name || !city) return err(400, 'missing_fields');
    let link = '';
    if (b.url !== undefined && b.url !== '') {
      try { const u = new URL(String(b.url)); if (u.protocol !== 'https:' && u.protocol !== 'http:') throw 0; link = u.toString().slice(0, 500); } catch { return err(400, 'bad_url'); }
    }
    const id = crypto.randomUUID();
    const row = { id, kind, name, city, url: link, notes: clean(b.notes, 1000), status: 'pending', submittedBy: sess.email, submittedAt: new Date().toISOString() };
    await env.ALLOW.put('sub:' + id, JSON.stringify(row));
    return json({ id, status: 'pending' }, 201);
  }

  if (!path.startsWith('/api/admin/')) return err(404, 'not_found');
  if (!role.isAdmin) return err(403, 'forbidden');

  if (path === '/api/admin/allowlist' && m === 'GET') {
    const rows = [];
    for (const k of await listPrefix(env, 'al:')) { const r = await env.ALLOW.get(k, 'json'); if (r) rows.push(r); }
    rows.sort((a, b) => a.email.localeCompare(b.email));
    return json(rows);
  }
  if (path === '/api/admin/allowlist' && m === 'POST') {
    const b = await readJson(req);
    const email = b && typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(email)) return err(400, 'bad_email');
    const row = { email, addedBy: sess.email, addedAt: new Date().toISOString(), admin: b.admin === true };
    await env.ALLOW.put('al:' + email, JSON.stringify(row));
    await audit(env, sess.email, row.admin ? 'allowlist.add.admin' : 'allowlist.add', email);
    return json(row, 201);
  }
  if (path.startsWith('/api/admin/allowlist/') && m === 'DELETE') {
    let email; try { email = decodeURIComponent(path.slice('/api/admin/allowlist/'.length)).toLowerCase(); } catch { return err(400, 'bad_email'); }
    if (!EMAIL_RE.test(email)) return err(400, 'bad_email');
    if (seedAdmins(env).has(email)) return err(409, 'seed_admin');
    const had = await env.ALLOW.get('al:' + email);
    if (!had) return err(404, 'not_found');
    await env.ALLOW.delete('al:' + email);
    await audit(env, sess.email, 'allowlist.remove', email);
    return json({ ok: true });
  }
  if (path === '/api/admin/audit' && m === 'GET') {
    const names = (await listPrefix(env, 'audit:', 2000)).slice(-200).reverse();
    const rows = []; for (const k of names) { const r = await env.ALLOW.get(k, 'json'); if (r) rows.push(r); }
    return json(rows);
  }
  if (path === '/api/admin/submissions' && m === 'GET') {
    const rows = []; for (const k of await listPrefix(env, 'sub:')) { const r = await env.ALLOW.get(k, 'json'); if (r) rows.push(r); }
    const st = url.searchParams.get('status');
    rows.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    return json(st ? rows.filter((r) => r.status === st) : rows);
  }
  const sm = path.match(/^\/api\/admin\/submissions\/([0-9a-f-]{36})\/(approve|reject)$/);
  if (sm && m === 'POST') {
    const row = await env.ALLOW.get('sub:' + sm[1], 'json');
    if (!row) return err(404, 'not_found');
    if (row.status !== 'pending') return err(409, 'already_decided');
    row.status = sm[2] === 'approve' ? 'approved' : 'rejected';
    row.decidedBy = sess.email; row.decidedAt = new Date().toISOString();
    await env.ALLOW.put('sub:' + row.id, JSON.stringify(row));
    await audit(env, sess.email, 'submission.' + sm[2], row.id);
    return json(row);
  }
  return err(404, 'not_found');
}
