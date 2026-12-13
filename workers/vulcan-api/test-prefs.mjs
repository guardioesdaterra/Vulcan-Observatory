// Bulletin prefs route against a mock Supabase. Run: node test-prefs.mjs
import { handleApi } from './api.mjs';
import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const j = (x, s = 200) => new Response(JSON.stringify(x), { status: s });
const rows = new Map();
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET';
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  if (u.includes('vulcan_user_prefs')) {
    if (method === 'POST') { const r = JSON.parse(init.body)[0]; rows.set(r.email, { unsub_token: 'f'.repeat(64), ...(rows.get(r.email) || {}), ...r }); return new Response(null, { status: 201 }); }
    if (method === 'PATCH') { const tk = (u.match(/unsub_token=eq\.([^&]+)/) || [])[1]; for (const r of rows.values()) if (r.unsub_token === tk) Object.assign(r, JSON.parse(init.body)); return new Response(null, { status: 204 }); }
    const tk = (u.match(/unsub_token=eq\.([^&]+)/) || [])[1]; if (tk) return j([...rows.values()].filter((r) => r.unsub_token === tk));
    const e = decodeURIComponent((u.match(/email=eq\.([^&]+)/) || [])[1] || ''); return j(rows.has(e) ? [rows.get(e)] : []);
  }
  return j({}, 404);
};
const O = 'https://site.test'; let ipn = 0;
const call = (path, method = 'GET', body, cookie, origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': '9.9.9.' + (++ipn) }, body: body === undefined ? undefined : JSON.stringify(body) }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const login = async (email) => { const r = await call('/api/auth/session', 'POST', { credential: await mk(email) }); return (r.headers.get('set-cookie') || '').split(';')[0]; };
t('anon GET 401', (await call('/api/me/prefs')).status === 401);
t('anon PUT 401', (await call('/api/me/prefs', 'PUT', { home: 'caldas' })).status === 401);
const A = await login('Ana@Example.org'), B = await login('bia@example.org');
let r = await call('/api/me/prefs', 'GET', undefined, A); let b = await r.json(); t('default', r.status === 200 && b.home === '' && b.weekly === true && b.monthly === false);
r = await call('/api/me/prefs', 'PUT', { home: 'caldas', visits: ['andradas', 'andradas', 'pocos-de-caldas'], weekly: true, monthly: true }, A); b = await r.json(); t('put', r.status === 200 && b.visits.length === 2 && b.monthly === true);
r = await call('/api/me/prefs', 'GET', undefined, A); b = await r.json(); t('get back', b.home === 'caldas' && b.monthly === true);
r = await call('/api/me/prefs', 'GET', undefined, B); b = await r.json(); t('other user isolated', b.home === '');
t('stored by lowercase email', rows.has('ana@example.org'));
t('bad home 400', (await call('/api/me/prefs', 'PUT', { home: 'x;drop' }, A)).status === 400);
t('bad visit 400', (await call('/api/me/prefs', 'PUT', { home: '', visits: ['nope'] }, A)).status === 400);
t('foreign origin 403', (await call('/api/me/prefs', 'PUT', { home: 'caldas' }, A, 'https://evil.test')).status === 403);
t('delete 405', (await call('/api/me/prefs', 'DELETE', undefined, A)).status === 405);
r = await call('/api/me/prefs', 'PUT', { home: 'caldas', visits: [], weekly: true, monthly: false, email_consent: true }, A); b = await r.json(); t('consent saved', b.email_consent === true && !!rows.get('ana@example.org').consent_at);
r = await call('/api/me/prefs', 'PUT', { home: 'caldas', visits: [], weekly: true, monthly: false }, A); t('omitted consent unchanged', rows.get('ana@example.org').email_consent === true);
r = await call('/api/me/prefs', 'GET', undefined, A); b = await r.json(); t('GET never leaks token', !JSON.stringify(b).includes('ffff') && b.email_consent === true);
const TK = 'f'.repeat(64);
r = await call('/api/me/unsubscribe?t=' + TK); t('unsub GET confirm page, no change', r.status === 200 && (await r.text()).includes('<form') && rows.get('ana@example.org').email_consent === true);
t('unsub bad token 400', (await call('/api/me/unsubscribe?t=zz')).status === 400);
t('unsub unknown token 404', (await call('/api/me/unsubscribe?t=' + 'a'.repeat(64))).status === 404);
r = await handleApi(new Request(O + '/api/me/unsubscribe?t=' + TK, { method: 'POST', headers: { 'cf-connecting-ip': '8.8.8.8' }, body: 'List-Unsubscribe=One-Click' }), env);
t('unsub POST without Origin works', r.status === 200 && rows.get('ana@example.org').email_consent === false && rows.get('ana@example.org').weekly === false);
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
