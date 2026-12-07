import { handleApi } from './api.mjs';
import { webcrypto as crypto } from 'node:crypto';
const store = new Map();
const ALLOW = { async get(k, t) { const v = store.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { store.set(k, v); }, async delete(k) { store.delete(k); },
  async list({ prefix }) { return { keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid.apps.googleusercontent.com', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'Boss@example.org' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
globalThis.fetch = async () => new Response(JSON.stringify({ keys: [jwk] }));
const b64u = (b) => Buffer.from(b).toString('base64url');
async function mk(p, o = {}) {
  const h = b64u(JSON.stringify({ alg: o.alg || 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: env.GOOGLE_CLIENT_ID, exp: Math.floor(Date.now() / 1000) + 600, email_verified: true, name: 'N', ...p }));
  const k = o.key || kp.privateKey;
  const s = b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, new TextEncoder().encode(h + '.' + pl)));
  return h + '.' + pl + '.' + s;
}
const O = 'https://site.test';
const call = (path, method = 'GET', body, cookie, origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
async function login(email) { const r = await call('/api/auth/session', 'POST', { credential: await mk({ email }) }); const c = r.headers.get('set-cookie'); return { r, cookie: c && c.split(';')[0] }; }
{ const cfg = await (await call('/api/auth/config')).json(); t('config returns client id (both spellings)', cfg.clientId === env.GOOGLE_CLIENT_ID && cfg.googleClientId === env.GOOGLE_CLIENT_ID); }
const saved = env.GOOGLE_CLIENT_ID; delete env.GOOGLE_CLIENT_ID; t('config 503 when unset', (await call('/api/auth/config')).status === 503); env.GOOGLE_CLIENT_ID = saved;
const wrong = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign']);
t('forged signature rejected', (await call('/api/auth/session', 'POST', { credential: await mk({ email: 'boss@example.org' }, { key: wrong.privateKey }) })).status === 401);
t('wrong aud rejected', (await call('/api/auth/session', 'POST', { credential: await mk({ email: 'boss@example.org', aud: 'other' }) })).status === 401);
t('expired rejected', (await call('/api/auth/session', 'POST', { credential: await mk({ email: 'boss@example.org', exp: 1 }) })).status === 401);
t('unverified email rejected', (await call('/api/auth/session', 'POST', { credential: await mk({ email: 'boss@example.org', email_verified: false }) })).status === 401);
t('alg none rejected', (await call('/api/auth/session', 'POST', { credential: await mk({ email: 'boss@example.org' }, { alg: 'none' }) })).status === 401);
{ const rando = await login('rando@example.org'); const rj = await rando.r.clone().json();
t('stranger signs in (open login), not admin', rando.r.status === 200 && rj.isAdmin === false);
t('stranger blocked from admin routes', (await call('/api/admin/allowlist', 'GET', null, rando.cookie)).status === 403); }
const admin = await login('BOSS@example.org'); const ab = await admin.r.clone().json();
t('seed admin session + isAdmin', admin.r.status === 200 && ab.isAdmin === true && ab.email === 'boss@example.org');
t('cookie flags', /HttpOnly/.test(admin.r.headers.get('set-cookie')) && /Secure/.test(admin.r.headers.get('set-cookie')) && /SameSite=Lax/.test(admin.r.headers.get('set-cookie')));
t('me ok', (await call('/api/auth/me', 'GET', null, admin.cookie)).status === 200);
t('me without cookie 401', (await call('/api/auth/me')).status === 401);
t('tampered cookie 401', (await call('/api/auth/me', 'GET', null, admin.cookie.slice(0, -3) + 'abc')).status === 401);
t('allowlist POST 201', (await call('/api/admin/allowlist', 'POST', { email: 'Ana@Example.org' }, admin.cookie)).status === 201);
t('bad email 400', (await call('/api/admin/allowlist', 'POST', { email: 'nope' }, admin.cookie)).status === 400);
t('allowlist POST no cookie 401', (await call('/api/admin/allowlist', 'POST', { email: 'x@example.org' })).status === 401);
t('bad origin 403', (await call('/api/admin/allowlist', 'POST', { email: 'x@example.org' }, admin.cookie, 'https://evil.test')).status === 403);
const list = await (await call('/api/admin/allowlist', 'GET', null, admin.cookie)).json();
t('list lowercase row', list.length === 1 && list[0].email === 'ana@example.org' && list[0].addedBy === 'boss@example.org');
const ana = await login('ana@example.org');
t('allowlisted user login not admin', ana.r.status === 200 && (await ana.r.clone().json()).isAdmin === false);
t('non-admin GET allowlist 403', (await call('/api/admin/allowlist', 'GET', null, ana.cookie)).status === 403);
t('non-admin POST allowlist 403', (await call('/api/admin/allowlist', 'POST', { email: 'z@example.org' }, ana.cookie)).status === 403);
t('non-admin DELETE 403', (await call('/api/admin/allowlist/ana%40example.org', 'DELETE', null, ana.cookie)).status === 403);
await call('/api/admin/allowlist', 'POST', { email: 'ana@example.org', admin: true }, admin.cookie);
t('flagged admin works at once', (await call('/api/admin/allowlist', 'GET', null, ana.cookie)).status === 200);
t('delete seed admin 409', (await call('/api/admin/allowlist/boss%40example.org', 'DELETE', null, admin.cookie)).status === 409);
t('delete ana 200', (await call('/api/admin/allowlist/ana%40example.org', 'DELETE', null, admin.cookie)).status === 200);
{ const me = await call('/api/auth/me', 'GET', null, ana.cookie); const mej = await me.json();
t('removed user keeps session (open login), loses admin', me.status === 200 && mej.isAdmin === false);
t('removed user blocked from admin routes', (await call('/api/admin/allowlist', 'GET', null, ana.cookie)).status === 403); }
t('delete missing 404', (await call('/api/admin/allowlist/ghost%40example.org', 'DELETE', null, admin.cookie)).status === 404);
await call('/api/admin/allowlist', 'POST', { email: 'bia@example.org' }, admin.cookie); const bia = await login('bia@example.org');
const sub = await call('/api/submissions', 'POST', { kind: 'agente', name: 'Casa X', city: 'Caldas', url: 'https://x.org' }, bia.cookie);
t('submission 201', sub.status === 201); const sid = (await sub.json()).id;
t('submission bad url 400', (await call('/api/submissions', 'POST', { kind: 'a', name: 'b', city: 'c', url: 'javascript:alert(1)' }, bia.cookie)).status === 400);
t('submission missing 400', (await call('/api/submissions', 'POST', { kind: 'a' }, bia.cookie)).status === 400);
t('non-admin list submissions 403', (await call('/api/admin/submissions', 'GET', null, bia.cookie)).status === 403);
t('non-admin approve 403', (await call(`/api/admin/submissions/${sid}/approve`, 'POST', null, bia.cookie)).status === 403);
t('admin list pending', (await (await call('/api/admin/submissions?status=pending', 'GET', null, admin.cookie)).json()).length === 1);
t('approve 200', (await call(`/api/admin/submissions/${sid}/approve`, 'POST', null, admin.cookie)).status === 200);
t('approve again 409', (await call(`/api/admin/submissions/${sid}/reject`, 'POST', null, admin.cookie)).status === 409);
t('audit rows', (await (await call('/api/admin/audit', 'GET', null, admin.cookie)).json()).length >= 5);
let n429 = 0; for (let i = 0; i < 12; i++) if ((await call('/api/auth/session', 'POST', { credential: 'x' })).status === 429) n429++;
t('auth rate limit kicks in', n429 > 0);
t('logout clears', /Max-Age=0/.test((await call('/api/auth/logout', 'POST')).headers.get('set-cookie')));
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
