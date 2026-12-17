// FOCOUS vault sync + npub index against a mock Supabase. Run: node test-focous.mjs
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
  if (u.includes('vulcan_focous_identities')) {
    if (method === 'POST') { const r = JSON.parse(init.body)[0]; rows.set(r.email, { ...(rows.get(r.email) || {}), ...r }); return new Response(null, { status: 201 }); }
    if (method === 'PATCH') { const tk = (u.match(/unsub_token=eq\.([^&]+)/) || [])[1]; for (const r of rows.values()) if (r.unsub_token === tk) Object.assign(r, JSON.parse(init.body)); return new Response(null, { status: 204 }); }
    if (method === 'DELETE') { const e = decodeURIComponent((u.match(/email=eq\.([^&]+)/) || [])[1] || ''); rows.delete(e); return new Response(null, { status: 204 }); }
    const e = decodeURIComponent((u.match(/email=eq\.([^&]+)/) || [])[1] || ''); if (e) return j(rows.has(e) ? [rows.get(e)] : []);
    return j([...rows.values()]);
  }
  return j({}, 404);
};

const O = 'https://site.test'; let ipn = 0;
const call = (path, method = 'GET', body, cookie, origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': '9.9.9.' + (++ipn) }, body: body === undefined ? undefined : JSON.stringify(body) }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const login = async (email) => { const r = await call('/api/auth/session', 'POST', { credential: await mk(email) }); return (r.headers.get('set-cookie') || '').split(';')[0]; };
const NPUB = 'npub1' + 'q'.repeat(58);
const vault = { v: 1, salt: 'c2FsdA==', iv: 'aXY=', data: 'Y2lwaGVy' };
t('anon vault GET 401', (await call('/api/me/focous-vault')).status === 401);
const A = await login('Ana@Example.org'), B = await login('bia@example.org');
let r = await call('/api/me/focous-vault', 'GET', undefined, A); let b = await r.json();
t('empty vault', r.status === 200 && b.npub === null);
r = await call('/api/me/focous-vault', 'GET', undefined, B); b = await r.json();
t('accounts isolated', b.npub === null);
r = await call('/api/me/focous-vault', 'PUT', { npub: NPUB, pubkey: 'a'.repeat(64), vault, profile: { name: 'Ana', about: 'caldeira', picture: 'https://x.test/a.png', listed: true }, person_slug: 'ana' }, A); b = await r.json();
t('put vault', r.status === 200 && b.npub === NPUB && b.profile.name === 'Ana');
r = await call('/api/me/focous-vault', 'PUT', { npub: 'npub1' + 'p'.repeat(58), pubkey: 'b'.repeat(64), vault, profile: { name: 'Bia', about: 'fora do diretorio' } }, B); b = await r.json();
t('put unlisted vault', r.status === 200 && b.profile.listed === false);
r = await call('/api/me/focous-vault', 'GET', undefined, B); b = await r.json();
t('unlisted vault still syncs for its owner', b.npub === 'npub1' + 'p'.repeat(58) && b.profile.name === 'Bia');
r = await call('/api/focous/npubs'); b = await r.json();
t('public index lists only opted-in', r.status === 200 && b.total === 1 && b.npubs[0].name === 'Ana');
r = await call('/api/focous/npubs?q=bia'); b = await r.json();
t('unlisted hidden from search', b.npubs.length === 0);
r = await call('/api/me/focous-vault', 'GET', undefined, A); b = await r.json();
t('get own vault back', b.vault.data === vault.data && b.person_slug === 'ana');
t('plaintext nsec rejected', (await call('/api/me/focous-vault', 'PUT', { npub: NPUB, pubkey: 'a'.repeat(64), vault, nsec: 'nsec1qq' }, A)).status === 400);
t('bad npub 400', (await call('/api/me/focous-vault', 'PUT', { npub: 'npub1short', pubkey: 'a'.repeat(64), vault }, A)).status === 400);
t('bad vault 400', (await call('/api/me/focous-vault', 'PUT', { npub: NPUB, pubkey: 'a'.repeat(64), vault: { v: 2 } }, A)).status === 400);
r = await call('/api/focous/npubs'); b = await r.json();
t('public index lists npub', r.status === 200 && b.total === 1 && b.npubs[0].name === 'Ana');
t('public index leaks no email or vault', !JSON.stringify(b).includes('ana@example.org') && !JSON.stringify(b).includes(vault.data));
r = await call('/api/focous/npubs?q=ana'); b = await r.json();
t('index search', b.npubs.length === 1);
r = await call('/api/focous/npubs?q=zzz'); b = await r.json();
t('index search empty', b.npubs.length === 0 && b.total === 1);
r = await call('/api/me/focous-vault', 'DELETE', undefined, A);
t('delete vault', r.status === 200);
r = await call('/api/me/focous-vault', 'DELETE', undefined, B);
t('delete unlisted vault', r.status === 200);
r = await call('/api/focous/npubs'); b = await r.json();
t('index empty after delete', b.total === 0);
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
