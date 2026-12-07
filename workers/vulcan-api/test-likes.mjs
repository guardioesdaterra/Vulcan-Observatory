// Likes route against a mock PostgREST. Run: node test-likes.mjs
import { handleApi } from './api.mjs';
const kv = new Map();
const ALLOW = { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); } };
const env = { ALLOW, SESSION_SECRET: 'x'.repeat(40), SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', ALLOWED_ORIGIN: 'https://site.test' };
const rows = [];
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const m = init.method || 'GET'; const g = (k) => decodeURIComponent((u.match(new RegExp('[?&]' + k + '=eq\\.([^&]+)')) || [])[1] || '');
  const match = (r) => r.kind === g('kind') && r.ref === g('ref') && (!g('token_hash') || r.token_hash === g('token_hash'));
  if (m === 'POST') { const b = JSON.parse(init.body); if (!rows.some((r) => r.kind === b.kind && r.ref === b.ref && r.token_hash === b.token_hash)) rows.push(b); return new Response(null, { status: 201 }); }
  if (m === 'DELETE') { for (let i = rows.length - 1; i >= 0; i--) if (match(rows[i])) rows.splice(i, 1); return new Response(null, { status: 204 }); }
  const f = rows.filter(match);
  return new Response(JSON.stringify(f.slice(0, 1)), { status: 200, headers: { 'content-range': `0-0/${f.length}` } });
};
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const call = async (method, path, body, origin = 'https://site.test', ip = '1.1.1.1') => {
  const r = await handleApi(new Request('https://api.test' + path, { method, headers: { origin, 'cf-connecting-ip': ip, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }), env);
  return { s: r.status, b: await r.json() };
};
const T1 = 'a'.repeat(20), T2 = 'b'.repeat(20);
let r = await call('GET', '/api/likes/story/abc'); t('get empty', r.s === 200 && r.b.count === 0 && r.b.liked === false);
r = await call('POST', '/api/likes/story/abc', { token: T1 }); t('like', r.s === 200 && r.b.count === 1 && r.b.liked === true);
r = await call('POST', '/api/likes/story/abc', { token: T1 }); t('idempotent', r.b.count === 1);
r = await call('POST', '/api/likes/story/abc', { token: T2 }); t('second browser', r.b.count === 2);
r = await call('GET', '/api/likes/story/abc?token=' + T1); t('get liked', r.b.count === 2 && r.b.liked === true);
r = await call('POST', '/api/likes/story/abc', { token: T1, liked: false }); t('unlike', r.b.count === 1 && r.b.liked === false);
r = await call('POST', '/api/likes/profile/ana-raiz', { token: T1 }); t('profile separate', r.b.count === 1);
t('no raw token stored', rows.every((x) => /^[0-9a-f]{64}$/.test(x.token_hash) && !JSON.stringify(x).includes(T1)));
r = await call('POST', '/api/likes/post/abc', { token: T1 }); t('bad kind 400', r.s === 400);
r = await call('POST', '/api/likes/story/abc', { token: 'short' }); t('bad token 400', r.s === 400);
r = await call('POST', '/api/likes/story/abc', { token: T1 }, 'https://evil.test'); t('bad origin 403', r.s === 403);
let last; for (let i = 0; i < 32; i++) last = await call('POST', '/api/likes/story/x' + i, { token: T1 }, 'https://site.test', '9.9.9.9'); t('rate limit 429', last.s === 429);
t('kv key has no raw ip', [...kv.keys()].every((k) => !k.includes('9.9.9.9')));
console.log(fails ? 'FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
