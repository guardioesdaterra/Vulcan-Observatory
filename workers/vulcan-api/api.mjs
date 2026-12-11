import { projectMediaUpload, projectMediaPublic, projectMediaAdmin, projectMediaProcessor } from './project-media.mjs';
import { handleMunicipios } from './municipios.mjs';
import { heroImages } from './hero-images.mjs';
import { onboardingPublic, onboardingAdmin } from './onboarding.mjs';
import { layoutsPublic, layoutsAdmin, siteConfigPublic, siteConfigAdmin } from './layouts.mjs';
import { handlePublic as suggestPublic, handleAdmin as suggestAdmin } from './suggestions.mjs';
import { postsPublic, postsAdmin } from './posts.mjs';
import { likesPublic } from './likes.mjs';
import { prefsSession, unsubscribePublic } from './prefs.mjs';
import { gmapsAdmin } from './gmaps.mjs';
import { coveragePublic, coverageAdmin } from './coverage.mjs';
import { leitorPublic, leitorAdmin } from './leitor.mjs';
import { eventsPublic, eventsAdmin } from './events.mjs';
import { questionsPublic, questionsAdmin } from './questions.mjs';
import { peoplePublic, peopleSession, peopleAdmin } from './people.mjs';
import { expansionPublic, expansionSession } from './expansion.mjs';
import { nodesPublic, nodesSession } from './nodes.mjs';
import { handleReels } from './reel-review.mjs';
import { handleLive } from './live.mjs';
// Vulcan platform API: Google sign-in session, admin allow-list, submissions.
// Places (Supabase, EG-Maps project): SUPABASE_URL (text), SUPABASE_SERVICE_KEY (secret), TURNSTILE_SECRET (secret) and TURNSTILE_SITE_KEY (text) for the public form.
// Bindings: LIKES_SALT (secret, optional; falls back to SESSION_SECRET), ALLOW (KV), GOOGLE_CLIENT_ID (text), SESSION_SECRET (secret), ADMIN_EMAILS (secret, comma list), ALLOWED_ORIGIN (text, optional).
const enc = new TextEncoder();
const COOKIE = 'vo_session';
const SESSION_TTL = 7 * 24 * 3600;
const CROSS_TTL = 12 * 3600;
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
  return { 'access-control-allow-origin': origin, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type, authorization, x-requested-with, range', 'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS', 'access-control-max-age': '86400', vary: 'Origin' };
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
  // Same-origin: HttpOnly cookie. Cross-origin front (GitHub Pages): the same signed token as a Bearer header.
  const bearer = (req.headers.get('authorization') || '').match(/^Bearer\s+([A-Za-z0-9_.-]+)$/);
  const m = bearer || (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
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
  if (!req.body || Number(req.headers.get('content-length')) > limit) return undefined;
  const reader = req.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let t = '', bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > limit) { await reader.cancel(); return undefined; }
      t += decoder.decode(value, { stream: true });
    }
    return JSON.parse(t + decoder.decode());
  } catch { return undefined; }
  finally { reader.releaseLock(); }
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
  const mutating = m === 'POST' || m === 'DELETE' || m === 'PATCH' || m === 'PUT';
  if (path === '/api/ingest/municipios' || path.startsWith('/api/municipios')) { const r = await handleMunicipios(req, env, url, path); if (r) return r; }
  if (path === '/api/me/unsubscribe') { const r = await unsubscribePublic({ req, env, path, m, url, err, sbJson, sbReady }); if (r) return r; }
  const mediaCtx = { req, env, path, m, json, err, sbJson, readJson };
  if (path.startsWith('/api/internal/project-media/')) return projectMediaProcessor(mediaCtx);
  if (mutating && !originOk(req, env)) return err(403, 'bad_origin');

  if (path.startsWith('/api/projects/media/upload/')) return projectMediaUpload(mediaCtx);
  if (path.startsWith('/api/projects/media/')) return projectMediaPublic(mediaCtx);

  // Public client config (Google client id is a public identifier). Both key spellings are
  // returned: the Nuxt front reads clientId, the standalone admin app reads googleClientId.
  if (path === '/api/auth/config' && m === 'GET') {
    if (!env.GOOGLE_CLIENT_ID) return err(503, 'not_configured');
    return json({ clientId: env.GOOGLE_CLIENT_ID, googleClientId: env.GOOGLE_CLIENT_ID }, 200, { 'cache-control': 'public, max-age=300', 'access-control-allow-origin': '*' });
  }

  if (path === '/api/auth/session' && m === 'POST') {
    if (!env.GOOGLE_CLIENT_ID || !env.SESSION_SECRET) return err(503, 'not_configured');
    if (await rateLimited(req, env, 'auth', 10)) return err(429, 'rate_limited');
    const body = await readJson(req, 6000);
    if (!body) return err(400, 'bad_request');
    const g = await verifyGoogleToken(body.credential, env);
    if (!g) return err(401, 'invalid_token');
    const role = await roleOf(env, g.email);
    // Open sign-in (user decision, 2026-12-06): any verified Google account gets a session.
    // The allow-list now only marks admins; admin routes stay gated by role.isAdmin below.
    // Cross-origin allowlisted front: no cookie (SameSite=Lax would not travel); return a shorter-lived bearer token instead.
    const origin = req.headers.get('origin');
    const cross = !!origin && origin !== new URL(req.url).origin;
    const ttl = cross ? CROSS_TTL : SESSION_TTL;
    const exp = Math.floor(Date.now() / 1000) + ttl;
    const cookie = await signSession(env, { email: g.email, exp });
    const info = { email: g.email, name: g.name, picture: g.picture, isAdmin: role.isAdmin };
    return cross ? json({ ...info, token: cookie, expiresIn: ttl }) : json(info, 200, { 'set-cookie': cookieStr(cookie, SESSION_TTL) });
  }
  if (path === '/api/auth/logout' && m === 'POST') return json({ ok: true }, 200, { 'set-cookie': cookieStr('', 0) });

  // ---- public places (approved only) and public contribution form ----
  if (path === '/api/places' && m === 'GET') return placesPublic(env, url);
  if (path === '/api/hero' && m === 'GET') return heroPublic(env);
  if (path === '/api/home-rails' && m === 'GET') return homeRailsPublic(env);
  if (path === '/api/layouts' && m === 'GET') return layoutsPublic(layoutCtx(req, env, path, m, url, null));
  if (path === '/api/onboarding' && m === 'POST') return onboardingPublic({ req, env, json, err, readJson, rateLimited, sb, sbReady });
  if (path === '/api/site-config' && m === 'GET') return siteConfigPublic(layoutCtx(req, env, path, m, url, null));
  if (path === '/api/contribute/config' && m === 'GET') return json({ siteKey: env.TURNSTILE_SITE_KEY || '', ready: !!(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET && sbReady(env)) }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  if (path === '/api/contribute' && m === 'POST') return contribute(req, env);
  if (path === '/api/place' || path === '/api/suggest') { const r = await suggestPublic({ req, env, path, m, url, json, err, sbReady, readJson, rateLimited, turnstileOk, sbJson, placeAudit }); if (r) return r; }
  if (path === '/api/events' || path.startsWith('/api/events/')) { const r = await eventsPublic({ req, env, path, m, url, json, err, sbReady, sb, sbJson }); if (r) return r; }
  if (path === '/api/questions') { const r = await questionsPublic({ req, env, path, m, url, json, err, sbReady, sbJson }); if (r) return r; }
  if (path === '/api/coverage' || path === '/api/coverage/config') { const r = await coveragePublic({ req, env, path, m, url, json, err, sbReady, sb, sbJson, readJson, turnstileOk }); if (r) return r; }
  if (path === '/api/leitor' || path === '/api/leitor/config') { const r = await leitorPublic({ req, env, path, m, url, json, err, sbReady, sb, sbJson, readJson, turnstileOk }); if (r) return r; }
  if (path.startsWith('/api/likes/')) { const r = await likesPublic({ req, env, path, m, url, json, err, sbReady, sb, readJson }); if (r) return r; }
  if (path === '/api/posts' && m === 'GET') return postsPublic({ env, json, err, sbReady, sbAll });
  { const r = await peoplePublic({ req, env, path, m, url, json, err, sbReady, readJson, rateLimited, turnstileOk, sbJson, sbAll, me: async () => { const s = await readSession(req, env).catch(() => null); if (!s) return null; const ro = await roleOf(env, s.email); return { email: s.email, isAdmin: !!ro.isAdmin }; } }); if (r) return r; }
  { const r = await expansionPublic({ req, env, path, m, url, json, err, sbReady, sbJson, sbAll, readJson, rateLimited, turnstileOk }); if (r) return r; }
  { const r = await nodesPublic({ req, env, path, m, url, json, err, sbReady, sbJson }); if (r) return r; }
  // Reel review does its own auth inside (public manifest; comments need an admin session or the agent's review key).
  { const r = await handleReels({ req, env, path, m, url, json, err, readJson, me: async () => { const s = await readSession(req, env).catch(() => null); if (!s) return null; const ro = await roleOf(env, s.email); return { email: s.email, isAdmin: !!ro.isAdmin }; } }); if (r) return r; }
  // Live panel (presence + change feed) does its own admin-only auth inside, same session pattern.
  { const r = await handleLive({ req, env, path, m, url, json, err, readJson, me: async () => { const s = await readSession(req, env).catch(() => null); if (!s) return null; const ro = await roleOf(env, s.email); return { email: s.email, isAdmin: !!ro.isAdmin }; } }); if (r) return r; }

  // everything below needs a valid session; roles come from storage on every call
  const sess = await readSession(req, env);
  if (!sess) return err(401, 'unauthenticated');
  // Any signed-in session may use member routes (profile claim/layout, submissions); admin routes gate on isAdmin.
  const role = await roleOf(env, sess.email);

  if (path.startsWith('/api/admin/projects/media/')) return projectMediaAdmin({ ...mediaCtx, isAdmin: role.isAdmin });

  if (path === '/api/auth/me' && m === 'GET') return json({ email: sess.email, name: '', isAdmin: role.isAdmin });

  // Profile owner (claimed_by, allowlisted member) or admin: save and publish the page layout.
  { const r = await peopleSession({ req, env, path, m, json, err, readJson, sb, sbJson, sbReady, placeAudit, actor: sess.email, isAdmin: role.isAdmin }); if (r) return r; }
  { const r = await prefsSession({ req, env, path, m, json, err, readJson, sbJson, sbReady, actor: sess.email }); if (r) return r; }
  { const r = await expansionSession({ req, env, path, m, url, json, err, readJson, sbJson, sbReady, rateLimited, actor: sess.email, isAdmin: role.isAdmin }); if (r) return r; }
  { const r = await nodesSession({ req, env, path, m, url, json, err, readJson, sbJson, sbReady, rateLimited, actor: sess.email, isAdmin: role.isAdmin }); if (r) return r; }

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
  {
    const pr = await adminPlaces(req, env, path, m, url, sess.email);
    if (pr) return pr;
  }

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

// =====================================================================================
// Places: one audited dataset in Supabase (tables vulcan_places, vulcan_place_candidates,
// vulcan_place_audit, view vulcan_places_public). Only this Worker writes, with the service key.
// =====================================================================================
const KINDS = ['agente_cultural', 'espaco_cultural', 'ponto_turistico', 'nascente', 'outro'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EDITABLE = ['name', 'kind', 'city', 'scope', 'lat', 'lon', 'url', 'description', 'verified', 'review_note', 'cover', 'cover_credit', 'featured_rank'];
const MIRROR_KINDS = new Set(['agente_cultural', 'espaco_cultural']);
const EG_SYSTEMS = new Set(['mapa_cultura', 'floresta_ativista', 'egmaps_db']);

function sbReady(env) { return !!(env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY); }
async function sb(env, path, init = {}) {
  const r = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: env.SUPABASE_SERVICE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`, 'content-type': 'application/json', ...(init.headers || {}) },
  });
  return r;
}
async function sbJson(env, path, init) {
  const r = await sb(env, path, init);
  if (!r.ok) throw new Error(`supabase ${r.status} ${path.split('?')[0]}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
// PostgREST caps a response at 1000 rows: page through with limit/offset until a short page.
async function sbAll(env, path, max = 20000) {
  const out = [];
  for (let off = 0; off < max; off += 1000) {
    const page = await sbJson(env, path + (path.includes('?') ? '&' : '?') + 'limit=1000&offset=' + off);
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}
const num = (v) => (v === '' || v === null || v === undefined ? null : Number.isFinite(Number(v)) ? Number(v) : NaN);
const esc = (s) => encodeURIComponent(String(s));

// ---- hero highlights (home slider): overrides and custom slides, edited in the admin ----
const HERO_COLS = 'id,position,hidden,img,kicker_pt,kicker_en,title_pt,title_en,text_pt,text_en,cta_pt,cta_en,to_url,ext,layout,reel_url,updated_at';
async function heroPublic(env) {
  if (!sbReady(env)) return json({ slides: [] }, 200, { 'cache-control': 'no-store' });
  try { const [slides, images] = await Promise.all([sbJson(env, `vulcan_hero_slides?select=${HERO_COLS}&order=position.asc.nullslast,id.asc`), sbJson(env, 'vulcan_hero_images?select=id,url,alt_pt,alt_en,credit')]); return json({ slides: slides || [], images: images || [] }, 200, { 'cache-control': 'public, max-age=60' }); } catch { return json({ slides: [] }, 200, { 'cache-control': 'no-store' }); }
}
async function adminHero(req, env, path, m, actor) {
  if (!sbReady(env)) return err(503, 'not_configured');
  if (path === '/api/admin/hero' && m === 'GET') return json({ slides: await sbJson(env, `vulcan_hero_slides?select=${HERO_COLS},updated_by&order=position.asc.nullslast,id.asc`) || [] });
  const mm = /^\/api\/admin\/hero\/([a-z0-9-]{1,40})(\/reset)?$/.exec(path);
  if (!mm) return err(404, 'not_found');
  const id = mm[1];
  if (mm[2] && m === 'POST') {
    const before = await sbJson(env, `vulcan_hero_slides?id=eq.${esc(id)}&select=*`);
    const r = await sb(env, `vulcan_hero_slides?id=eq.${esc(id)}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } });
    if (!r.ok) return err(502, 'upstream');
    await placeAudit(env, null, actor, 'hero_reset:' + id, before && before[0], null);
    return json({ ok: true });
  }
  if (!mm[2] && m === 'PUT') {
    const b = await readJson(req, 12000);
    if (!b) return err(400, 'bad_request');
    const to = clean(b.to_url, 500);
    if (to && !/^(#|\/|https?:\/\/)/.test(to)) return err(400, 'bad_link');
    const layout = b.layout === 'reel' ? 'reel' : 'default';
    const reel = clean(b.reel_url, 500);
    if (reel && !/^(https:\/\/|\/media\/|\/videos\/)/.test(reel)) return err(400, 'bad_reel');
    if (layout === 'reel' && !reel) return err(400, 'bad_reel');
    const img = clean(b.img, 60);
    if (img && !/^[a-z0-9-]{1,60}$/.test(img)) return err(400, 'bad_image');
    if (/^up-/.test(img) && !((await sbJson(env, `vulcan_hero_images?id=eq.${esc(img)}&select=id`)) || []).length) return err(400, 'bad_image');
    const pos = num(b.position);
    if (Number.isNaN(pos)) return err(400, 'bad_position');
    const t = (k, n) => clean(b[k], n) || null;
    const row = { id, position: pos === null ? null : Math.round(pos), hidden: b.hidden === true, img: img || null, kicker_pt: t('kicker_pt', 80), kicker_en: t('kicker_en', 80), title_pt: t('title_pt', 160), title_en: t('title_en', 160),
      text_pt: t('text_pt', 320), text_en: t('text_en', 320), cta_pt: t('cta_pt', 40), cta_en: t('cta_en', 40), to_url: to || null, ext: b.ext === true, layout, reel_url: reel || null, updated_by: actor, updated_at: new Date().toISOString() };
    const before = await sbJson(env, `vulcan_hero_slides?id=eq.${esc(id)}&select=*`);
    const out = await sbJson(env, 'vulcan_hero_slides?on_conflict=id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify([row]) });
    await placeAudit(env, null, actor, 'hero_save:' + id, before && before[0], row);
    return json({ slide: out[0] });
  }
  return err(405, 'method_not_allowed');
}

// ---- home rails (Acervo bento on the home page): order and width per rail, edited in the admin ----
const RAIL_IDS = ['espacos', 'pontos', 'agentes'];
const RAIL_COLS = 'id,position,span,updated_at';
async function homeRailsPublic(env) {
  if (!sbReady(env)) return json({ rails: [] }, 200, { 'cache-control': 'no-store' });
  try { return json({ rails: await sbJson(env, `vulcan_home_rails?select=${RAIL_COLS}&order=position.asc.nullslast,id.asc`) || [] }, 200, { 'cache-control': 'public, max-age=60' }); } catch { return json({ rails: [] }, 200, { 'cache-control': 'no-store' }); }
}
async function adminHomeRails(req, env, path, m, actor) {
  if (!sbReady(env)) return err(503, 'not_configured');
  if (path === '/api/admin/home-rails' && m === 'GET') return json({ rails: await sbJson(env, `vulcan_home_rails?select=${RAIL_COLS},updated_by&order=position.asc.nullslast,id.asc`) || [] });
  const mm = /^\/api\/admin\/home-rails\/([a-z0-9-]{1,40})(\/reset)?$/.exec(path);
  if (!mm) return err(404, 'not_found');
  const id = mm[1];
  if (!RAIL_IDS.includes(id)) return err(400, 'bad_rail');
  if (mm[2] && m === 'POST') {
    const before = await sbJson(env, `vulcan_home_rails?id=eq.${esc(id)}&select=*`);
    const r = await sb(env, `vulcan_home_rails?id=eq.${esc(id)}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } });
    if (!r.ok) return err(502, 'upstream');
    await placeAudit(env, null, actor, 'home_rail_reset:' + id, before && before[0], null);
    return json({ ok: true });
  }
  if (!mm[2] && m === 'PUT') {
    const b = await readJson(req, 4000);
    if (!b) return err(400, 'bad_request');
    const pos = num(b.position);
    if (Number.isNaN(pos)) return err(400, 'bad_position');
    const sp = num(b.span);
    if (Number.isNaN(sp)) return err(400, 'bad_span');
    const row = { id, position: pos === null ? null : Math.round(pos), span: sp === null ? 6 : Math.min(6, Math.max(1, Math.round(sp))), updated_by: actor, updated_at: new Date().toISOString() };
    const before = await sbJson(env, `vulcan_home_rails?id=eq.${esc(id)}&select=*`);
    const out = await sbJson(env, 'vulcan_home_rails?on_conflict=id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify([row]) });
    await placeAudit(env, null, actor, 'home_rail_save:' + id, before && before[0], row);
    return json({ rail: out[0] });
  }
  return err(405, 'method_not_allowed');
}

// Context handed to the layout routes (layouts.mjs): the helpers they need, so the module stays free of circular imports.
function layoutCtx(req, env, path, m, url, actor) { return { req, env, path, m, url, actor, json, err, readJson, sb, sbJson, sbReady, placeAudit }; }

async function placeAudit(env, placeId, actor, action, before, after) {
  try { await sb(env, 'vulcan_place_audit', { method: 'POST', headers: { prefer: 'return=minimal' }, body: JSON.stringify([{ place_id: placeId, actor, action, before, after }]) }); } catch (e) { console.error('[audit]', e && e.message); }
}

async function placesPublic(env, url) {
  if (!sbReady(env)) return err(503, 'not_configured');
  const q = ['select=id,kind,name,city,scope,lat,lon,url,description,tags,sources,verified,audit,cover,cover_credit,featured_rank,updated_at', 'order=featured_rank.asc.nullslast,name.asc,id.asc'];
  const kind = url.searchParams.get('kind'); if (kind && KINDS.includes(kind)) q.push('kind=eq.' + kind);
  const city = url.searchParams.get('city'); if (city) q.push('city=eq.' + esc(city.slice(0, 80)));
  const rows = await sbAll(env, 'vulcan_places_public?' + q.join('&'));
  return json({ generated_at: new Date().toISOString(), count: rows.length, places: rows }, 200, { 'cache-control': 'public, max-age=120', 'access-control-allow-origin': '*' });
}

async function turnstileOk(req, env, token) {
  if (!env.TURNSTILE_SECRET) return null; // not configured
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const f = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
  const ip = req.headers.get('cf-connecting-ip'); if (ip) f.set('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: f });
  if (!r.ok) return false;
  return (await r.json()).success === true;
}

async function contribute(req, env) {
  if (!sbReady(env) || !env.TURNSTILE_SECRET) return err(503, 'not_configured');
  const b = await readJson(req, 6000);
  if (!b) return err(400, 'bad_request');
  if (b.website) return json({ id: crypto.randomUUID(), status: 'pending' }, 201); // honeypot: pretend success
  if (await rateLimited(req, env, 'contrib', 5, 3600)) return err(429, 'rate_limited');
  if (!(await turnstileOk(req, env, b.turnstile))) return err(400, 'captcha_failed');
  if (b.consent !== true) return err(400, 'consent_required');
  const photo = b.kind === 'foto_especie'; // photo of a species: stored as a pending 'outro' row tagged species_photo, never mirrored (no coordinates)
  const kind = photo ? 'outro' : clean(b.kind, 40), name = clean(b.name, 160), city = photo ? clean(b.city, 120) || null : clean(b.city, 120);
  if (!KINDS.includes(kind) || name.length < 2 || (!photo && !city)) return err(400, 'missing_fields');
  if (photo && !b.url) return err(400, 'photo_url_required');
  const LICENSES = ['CC0', 'CC BY', 'CC BY-SA', 'author_cc_by'];
  const pAuthor = photo ? clean(b.author, 120) : '', pLicense = photo ? clean(b.license, 40) : '';
  if (photo && (!pAuthor || !LICENSES.includes(pLicense))) return err(400, 'photo_fields_required');
  let link = null;
  if (b.url) { try { const u = new URL(String(b.url)); if (u.protocol !== 'https:' && u.protocol !== 'http:') throw 0; link = u.toString().slice(0, 500); } catch { return err(400, 'bad_url'); } }
  const lat = num(b.lat), lon = num(b.lon);
  if (Number.isNaN(lat) || Number.isNaN(lon) || (lat !== null && (lat < -90 || lat > 90)) || (lon !== null && (lon < -180 || lon > 180))) return err(400, 'bad_coords');
  const contact = clean(b.contact, 200);
  const desc = clean(b.description, 1000);
  const licLabel = pLicense === 'author_cc_by' ? 'CC BY (o autor da foto autoriza)' : pLicense;
  const row = { kind, name: photo ? 'Foto: ' + name : name, city, scope: 'plateau', lat, lon, url: link, description: (photo ? `Foto da espécie ${name}. Autor: ${pAuthor}. Licença: ${licLabel}.${desc ? ' ' + desc : ''}` : desc) || null, contact: contact || null, status: 'pending', audit: 'unreviewed', origin: 'public_form', verified: false,
    tags: photo ? { contribution: 'species_photo', species: name, photo_author: pAuthor, photo_license: pLicense } : {},
    sources: [{ system: 'formulario_publico', external_id: null, url: link, license: photo ? licLabel : null, collected_at: new Date().toISOString() }] };
  const out = await sbJson(env, 'vulcan_places', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
  await placeAudit(env, out[0].id, 'public', 'submit', null, { kind: photo ? 'foto_especie' : kind, name, city });
  return json({ id: out[0].id, status: 'pending' }, 201);
}

function shouldMirror(p) {
  if (p.status !== 'approved' || !MIRROR_KINDS.has(p.kind) || p.lat == null || p.lon == null) return false;
  if (p.origin === 'import') return false;
  return !(p.sources || []).some((s) => EG_SYSTEMS.has(s.system));
}
async function mirror(env, p) {
  const id = 'vulcan-' + p.id;
  if (p.status === 'approved' && shouldMirror(p)) {
    const row = { id, type: 'cultural_agent', name: p.name, source: 'vulcan', external_id: p.id, latitude: p.lat, longitude: p.lon, single_url: p.url, status: 'active', synced_at: new Date().toISOString() };
    const r = await sb(env, 'vulcan_observatory?on_conflict=id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([row]) });
    return r.ok ? 'mirrored' : 'mirror_failed_' + r.status;
  }
  if (p.status !== 'approved') {
    const r = await sb(env, 'vulcan_observatory?id=eq.' + esc(id), { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ status: 'inactive' }) });
    return r.ok ? 'mirror_hidden' : 'mirror_failed_' + r.status;
  }
  return 'not_mirrored';
}

async function getPlace(env, id) {
  const rows = await sbJson(env, `vulcan_places?id=eq.${id}&select=*`);
  return rows && rows[0];
}
async function patchPlace(env, id, patch) {
  const rows = await sbJson(env, `vulcan_places?id=eq.${id}`, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(patch) });
  return rows && rows[0];
}

async function adminPlaces(req, env, path, m, url, actor) {
  if (path.startsWith('/api/admin/hero-images')) return sbReady(env) ? heroImages(req, env, path, m, actor, { sb, sbJson, placeAudit, json, err, clean, esc }) : err(503, 'not_configured');
  if (path === '/api/admin/questions') return questionsAdmin({ req, env, path, m, url, actor, json, err, readJson, sbJson, sbReady, placeAudit });
  if (path === '/api/admin/events') return eventsAdmin({ req, env, path, m, url, actor, json, err, readJson, sbJson, sbReady, placeAudit });
  if (path.startsWith('/api/admin/coverage')) return coverageAdmin({ req, env, path, m, url, actor, json, err, readJson, sb, sbJson, sbReady, placeAudit });
  if (path.startsWith('/api/admin/leitor')) return leitorAdmin({ req, env, path, m, url, actor, json, err, readJson, sb, sbJson, sbReady, placeAudit });
  if (path.startsWith('/api/admin/posts')) return postsAdmin({ url, req, env, path, m, actor, json, err, readJson, sbJson, sbReady, placeAudit });
  { const r = await peopleAdmin({ req, env, path, m, url, actor, json, err, readJson, sb, sbJson, sbReady }); if (r) return r; }
  if (path.startsWith('/api/admin/hero')) return adminHero(req, env, path, m, actor);
  if (path.startsWith('/api/admin/gmaps/')) return gmapsAdmin({ req, env, path, m, actor, json, err, readJson, sbJson, sbReady, placeAudit, mirror, clean, esc });
  if (path.startsWith('/api/admin/home-rails')) return adminHomeRails(req, env, path, m, actor);
  if (path === '/api/admin/onboarding' && m === 'GET') return onboardingAdmin({ env, json, err, sbJson, sbReady });
  if (path === '/api/admin/site-config' || path.startsWith('/api/admin/site-config/')) return siteConfigAdmin(layoutCtx(req, env, path, m, url, actor));
  if (path === '/api/admin/layout' || path.startsWith('/api/admin/layout/')) return layoutsAdmin(layoutCtx(req, env, path, m, url, actor));
  if (path.startsWith('/api/admin/suggestions')) return suggestAdmin({ ...layoutCtx(req, env, path, m, url, actor), mirror, patchPlace, getPlace });
  const isPlaces = path.startsWith('/api/admin/places') || path.startsWith('/api/admin/candidates') || path === '/api/admin/place-audit';
  if (!isPlaces) return null;
  if (!sbReady(env)) return err(503, 'not_configured');

  if (path === '/api/admin/places' && m === 'GET') {
    const sp = url.searchParams;
    const geosrc = sp.get('geosrc');
    const geoSel = (geosrc ? 'geo:vulcan_place_geo!inner' : 'geo:vulcan_place_geo') + '(address_source,endereco,logradouro,numero,bairro,municipio,uf,cep,note)';
    const q = ['select=id,kind,name,city,scope,lat,lon,url,description,tags,sources,status,audit,origin,verified,merged_from,contact,review_note,reviewed_by,reviewed_at,created_at,updated_at,cover,cover_credit,featured_rank,' + geoSel, 'order=updated_at.desc,name.asc'];
    if (geosrc && ['mapa_cultura_address', 'osm_reverse', 'polygon', 'none'].includes(geosrc)) q.push('vulcan_place_geo.address_source=eq.' + geosrc);
    if (sp.get('doubt') === '1') q.push('tags->osm->>doubt=not.is.null');
    for (const k of ['status', 'audit', 'kind', 'scope', 'origin']) { const v = sp.get(k); if (v) q.push(`${k}=eq.${esc(v.slice(0, 40))}`); }
    const city = sp.get('city'); if (city === '_none') q.push('city=is.null'); else if (city) q.push('city=eq.' + esc(city.slice(0, 80)));
    const text = clean(sp.get('q') || '', 80); if (text) q.push('name=ilike.' + esc('*' + text.replace(/[*,()]/g, ' ') + '*'));
    const src = sp.get('source'); if (src) q.push('sources=cs.' + esc(JSON.stringify([{ system: src.slice(0, 40) }])));
    if (sp.get('conflict') === '1') q.push('or=(tags->coord_conflict_m.not.is.null,tags->city_conflict.not.is.null)');
    const limit = Math.min(Number(sp.get('limit')) || 50, 200), offset = Math.max(Number(sp.get('offset')) || 0, 0);
    q.push('limit=' + limit, 'offset=' + offset);
    const r = await sb(env, 'vulcan_places?' + q.join('&'), { headers: { prefer: 'count=exact' } });
    if (!r.ok) return err(502, 'upstream');
    const total = Number((r.headers.get('content-range') || '').split('/')[1]) || 0;
    return json({ total, limit, offset, rows: await r.json() });
  }
  if (path === '/api/admin/places/stats' && m === 'GET') {
    const rows = await sbAll(env, 'vulcan_places?select=status,audit,kind,scope,origin,city&order=id.asc');
    const geoRows = await sbAll(env, 'vulcan_place_geo?select=address_source&order=place_id.asc');
    const doubt = await sbAll(env, 'vulcan_places?select=id&tags->osm->>doubt=not.is.null&order=id.asc');
    const by = (k) => rows.reduce((a, r) => { const v = r[k] || '_none'; a[v] = (a[v] || 0) + 1; return a; }, {});
    const cand = await sbJson(env, 'vulcan_place_candidates?select=id&state=eq.open&limit=10000');
    return json({ geo: geoRows.reduce((a, r) => ((a[r.address_source] = (a[r.address_source] || 0) + 1), a), {}), osm_doubtful: doubt.length, total: rows.length, status: by('status'), audit: by('audit'), kind: by('kind'), scope: by('scope'), origin: by('origin'), city: by('city'), open_candidates: cand.length });
  }
  if (path === '/api/admin/places' && m === 'POST') {
    const b = await readJson(req, 6000);
    if (!b) return err(400, 'bad_request');
    const kind = clean(b.kind, 40), name = clean(b.name, 160);
    if (!KINDS.includes(kind) || name.length < 2) return err(400, 'missing_fields');
    const lat = num(b.lat), lon = num(b.lon);
    if (Number.isNaN(lat) || Number.isNaN(lon)) return err(400, 'bad_coords');
    const row = { kind, name, city: clean(b.city, 120) || null, scope: 'plateau', lat, lon, url: clean(b.url, 500) || null, description: clean(b.description, 1000) || null, status: 'approved', audit: 'reviewed', origin: 'admin', verified: false, reviewed_by: actor, reviewed_at: new Date().toISOString(),
      sources: [{ system: 'admin', external_id: null, url: clean(b.url, 500) || null, license: null, collected_at: new Date().toISOString() }] };
    const out = await sbJson(env, 'vulcan_places', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    const mir = await mirror(env, out[0]);
    await placeAudit(env, out[0].id, actor, 'create', null, { ...row, mirror: mir });
    return json({ ...out[0], mirror: mir }, 201);
  }
  if (path === '/api/admin/places/merge' && m === 'POST') {
    const b = await readJson(req, 2000);
    if (!b || !UUID_RE.test(b.keep || '') || !UUID_RE.test(b.drop || '') || b.keep === b.drop) return err(400, 'bad_request');
    const [keep, drop] = await Promise.all([getPlace(env, b.keep), getPlace(env, b.drop)]);
    if (!keep || !drop) return err(404, 'not_found');
    const seen = new Set((keep.sources || []).map((s) => JSON.stringify(s)));
    const sources = [...(keep.sources || []), ...(drop.sources || []).filter((s) => !seen.has(JSON.stringify(s)))];
    const patch = { sources, merged_from: [...new Set([...(keep.merged_from || []), drop.id, ...(drop.merged_from || [])])], url: keep.url || drop.url, city: keep.city || drop.city, description: keep.description || drop.description, audit: 'reviewed', reviewed_by: actor, reviewed_at: new Date().toISOString() };
    const k2 = await patchPlace(env, keep.id, patch);
    const d2 = await patchPlace(env, drop.id, { status: 'hidden', audit: 'reviewed', review_note: 'mesclado em ' + keep.id, tags: { ...(drop.tags || {}), merged_into: keep.id }, reviewed_by: actor, reviewed_at: new Date().toISOString() });
    await sb(env, `vulcan_place_candidates?or=(and(a.eq.${keep.id},b.eq.${drop.id}),and(a.eq.${drop.id},b.eq.${keep.id}))`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ state: 'merged', decided_by: actor, decided_at: new Date().toISOString() }) });
    const mir = await mirror(env, d2);
    await placeAudit(env, keep.id, actor, 'merge', { keep, drop }, { keep: k2, dropped: drop.id, mirror: mir });
    return json({ keep: k2, dropped: d2.id });
  }
  const pm = path.match(/^\/api\/admin\/places\/([0-9a-f-]{36})(?:\/(approve|reject|hide|review))?$/);
  if (pm) {
    if (!UUID_RE.test(pm[1])) return err(400, 'bad_id');
    const cur = await getPlace(env, pm[1]);
    if (!cur) return err(404, 'not_found');
    const now = new Date().toISOString();
    if (m === 'GET' && !pm[2]) return json(cur);
    let patch = null, action = '';
    if (m === 'POST' && pm[2]) {
      const b = (await readJson(req, 2000)) || {};
      action = pm[2];
      patch = { reviewed_by: actor, reviewed_at: now, audit: 'reviewed' };
      if (action === 'approve') patch.status = 'approved'; else if (action === 'reject') patch.status = 'rejected'; else if (action === 'hide') patch.status = 'hidden';
      const note = clean(b.note, 500); if (note) patch.review_note = note;
    } else if (m === 'PATCH' && !pm[2]) {
      const b = await readJson(req, 6000);
      if (!b) return err(400, 'bad_request');
      patch = { reviewed_by: actor, reviewed_at: now, audit: 'reviewed' }; action = 'edit';
      for (const k of EDITABLE) {
        if (!(k in b)) continue;
        if (k === 'kind') { if (!KINDS.includes(b.kind)) return err(400, 'bad_kind'); patch.kind = b.kind; }
        else if (k === 'scope') { if (!['plateau', 'outside'].includes(b.scope)) return err(400, 'bad_scope'); patch.scope = b.scope; }
        else if (k === 'lat' || k === 'lon') { const v = num(b[k]); if (Number.isNaN(v)) return err(400, 'bad_coords'); patch[k] = v; }
        else if (k === 'verified') patch.verified = b.verified === true;
        else if (k === 'featured_rank') { const v = b.featured_rank; patch.featured_rank = (v === null || v === '' || v === undefined) ? null : (Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) < 100000 ? Number(v) : null); }
        else { const v = clean(b[k], k === 'description' || k === 'review_note' ? 1000 : 500); if (k === 'name' && v.length < 2) return err(400, 'bad_name'); patch[k] = v || null; }
      }
    } else return err(405, 'method_not_allowed');
    const next = await patchPlace(env, cur.id, patch);
    const mir = (patch.status || action === 'edit') ? await mirror(env, next) : 'not_mirrored';
    await placeAudit(env, cur.id, actor, action, cur, { ...next, mirror: mir });
    return json({ ...next, mirror: mir });
  }
  if (path === '/api/admin/candidates' && m === 'GET') {
    const state = url.searchParams.get('state') || 'open';
    const cols = 'id,name,city,kind,url,lat,lon,sources,status';
    const rows = await sbJson(env, `vulcan_place_candidates?select=id,reason,distance_m,state,pa:vulcan_places!vulcan_place_candidates_a_fkey(${cols}),pb:vulcan_places!vulcan_place_candidates_b_fkey(${cols})&state=eq.${esc(state.slice(0, 20))}&order=distance_m.asc.nullslast&limit=200`);
    return json({ rows });
  }
  const cm = path.match(/^\/api\/admin\/candidates\/([0-9a-f-]{36})\/dismiss$/);
  if (cm && m === 'POST') {
    const out = await sbJson(env, `vulcan_place_candidates?id=eq.${cm[1]}`, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify({ state: 'dismissed', decided_by: actor, decided_at: new Date().toISOString() }) });
    if (!out || !out[0]) return err(404, 'not_found');
    await placeAudit(env, null, actor, 'candidate.dismiss', null, { id: cm[1] });
    return json(out[0]);
  }
  if (path === '/api/admin/place-audit' && m === 'GET') {
    const pid = url.searchParams.get('place_id');
    const q = ['select=id,place_id,actor,action,ts', 'order=ts.desc', 'limit=' + Math.min(Number(url.searchParams.get('limit')) || 100, 500)];
    if (pid && UUID_RE.test(pid)) q.push('place_id=eq.' + pid);
    return json({ rows: await sbJson(env, 'vulcan_place_audit?' + q.join('&')) });
  }
  return err(404, 'not_found');
}
