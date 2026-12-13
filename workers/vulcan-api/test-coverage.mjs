// Coverage routes against a mock Supabase (PostgREST subset + Storage) and mock Turnstile. Run: node test-coverage.mjs
import { handleApi } from './api.mjs';

import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const b64u = (b) => Buffer.from(b).toString('base64url');
const rows = []; const stored = new Set(); let ts_ok = true;
const j = (x, s = 200, h = {}) => new Response(JSON.stringify(x), { status: s, headers: h });
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET';
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  if (u.includes('turnstile')) return j({ success: ts_ok });
  if (u.includes('/storage/v1/object/vulcan-coverage/')) { if (method === 'POST') stored.add(u); if (method === 'DELETE') stored.delete(u); return j({ Key: 'k' }); }
  if (u.includes('/vulcan_place_audit')) return j([], 201);
  if (u.includes('/vulcan_coverage')) {
    const q = (k) => decodeURIComponent((u.match(new RegExp('[?&]' + k + '=eq\\.([^&]+)')) || [])[1] || '');
    if (method === 'POST') { const r = { id: crypto.randomUUID(), status: 'pending', created_at: new Date().toISOString(), ...JSON.parse(init.body)[0] }; rows.push(r); return j([r], 201); }
    const f = rows.filter((r) => (!q('status') || r.status === q('status')) && (!q('id') || r.id === q('id')) && (!q('event') || r.event === q('event')));
    if (method === 'PATCH') { const r = rows.find((x) => x.id === q('id')); Object.assign(r, JSON.parse(init.body)); return j([r]); }
    if (method === 'DELETE') { const i = rows.findIndex((x) => x.id === q('id')); if (i >= 0) rows.splice(i, 1); return new Response(null, { status: 200 }); }
    const sel = ((u.match(/[?&]select=([^&]+)/) || [])[1] || '').split(',');
    const proj = (r) => (sel.length > 1 ? Object.fromEntries(sel.map((k) => [k, r[k]])) : r);
    return j(f.map(proj), 200, { 'content-range': `0-0/${f.length}` });
  }
  return j({}, 404);
};
const O = 'https://site.test'; let ipn = 0;
const call = (path, method = 'GET', body, cookie, ip = '9.9.9.' + (++ipn), origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': ip }, body: body === undefined ? undefined : JSON.stringify(body) }), env);
const form = (o, file, ip = '9.9.9.' + (++ipn)) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); if (file) f.set('file', file, 'a.jpg'); return handleApi(new Request(O + '/api/coverage', { method: 'POST', headers: { origin: O, 'cf-connecting-ip': ip }, body: f }), env); };
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const login = async (email) => { const r = await call('/api/auth/session', 'POST', { credential: await mk(email) }); return (r.headers.get('set-cookie') || '').split(';')[0]; };
const jpg = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...new Array(3000).fill(1)])], { type: 'image/jpeg' });
const exe = new Blob([new Uint8Array([0x4d, 0x5a, ...new Array(3000).fill(1)])], { type: 'image/jpeg' });
const base = { turnstile: 'tok', consent: 'true', author: 'Ana @ana', caption: 'Roda de abertura' };

let r = await (await call('/api/coverage/config')).json(); t('config', r.ready === true && r.max_bytes === 3145728);
r = await form({ ...base, kind: 'photo', width: '1600', height: '1200' }, jpg); t('photo upload 201 pending', r.status === 201 && (await r.json()).status === 'pending' && stored.size === 1);
t('stored row has no ip/token, consent true', rows[0].consent === true && !JSON.stringify(rows[0]).match(/9\.9\.9|token/i) && rows[0].media_url.includes('/public/vulcan-coverage/evento-12-dez/'));
r = await form({ ...base, kind: 'photo' }, exe); t('bad signature 415', r.status === 415);
r = await form({ ...base, kind: 'photo' }); t('photo without file 400', r.status === 400);
r = await form({ ...base, kind: 'photo', consent: 'false' }, jpg); t('no consent 400', r.status === 400);
ts_ok = false; r = await form({ ...base, kind: 'photo' }, jpg); t('captcha fail 400', r.status === 400); ts_ok = true;
r = await form({ ...base, kind: 'photo', website: 'x' }, jpg); t('honeypot looks ok but stores nothing', r.status === 201 && rows.length === 1);
r = await call('/api/coverage', 'POST', { ...base, consent: true, kind: 'reel', link_url: 'https://www.instagram.com/reel/abc123/?igsh=1', contact_email: 'ana@x.org' }); t('reel link 201', r.status === 201);
r = await call('/api/coverage', 'POST', { ...base, consent: true, kind: 'reel', link_url: 'https://evil.example/x' }); t('foreign host 400', r.status === 400);
r = await call('/api/coverage', 'POST', { ...base, consent: true, kind: 'post', link_url: 'javascript:alert(1)' }); t('js url 400', r.status === 400);
r = await call('/api/coverage', 'POST', { ...base, consent: true, kind: 'post', link_url: 'https://x.com/a/status/1', contact_email: 'not-an-email' }); t('bad email 400', r.status === 400);
r = await call('/api/coverage', 'POST', { ...base, consent: true, kind: 'post', link_url: 'https://x.com/a/status/1' }, undefined, '9.9.9.1', 'https://evil.test'); t('bad origin 403', r.status === 403);
let last; for (let i = 0; i < 4; i++) last = await call('/api/coverage', 'POST', { ...base, consent: true, kind: 'post', link_url: 'https://x.com/a/status/1' }, undefined, '7.7.7.7'); t('burst rate limit 429', last.status === 429);
r = await (await call('/api/coverage')).json(); t('public list empty before approval', r.items.length === 0);
t('admin list needs login', (await call('/api/admin/coverage')).status === 401 || (await call('/api/admin/coverage')).status === 403);
const ck = await login('boss@example.org');
r = await (await call('/api/admin/coverage?status=pending', 'GET', undefined, ck)).json(); t('admin sees pending + email', r.rows.length >= 2 && r.counts.pending >= 2 && r.rows.some((x) => x.contact_email === 'ana@x.org'));
const pid = rows.find((x) => x.kind === 'photo').id, rid = rows.find((x) => x.kind === 'reel').id;
r = await call(`/api/admin/coverage/${pid}/approve`, 'POST', { note: 'ok' }, ck); t('approve', r.status === 200 && rows.find((x) => x.id === pid).status === 'approved' && rows.find((x) => x.id === pid).reviewed_by === 'boss@example.org');
r = await call(`/api/admin/coverage/${rid}/reject`, 'POST', {}, ck); t('reject', r.status === 200);
r = await (await call('/api/coverage')).json(); t('public shows approved only, no email/consent fields', r.items.length === 1 && r.items[0].id === pid && !('contact_email' in r.items[0]) && !('status' in r.items[0]));
r = await call(`/api/admin/coverage/${pid}`, 'DELETE', undefined, ck); t('delete removes row and file', r.status === 200 && !rows.some((x) => x.id === pid) && stored.size === 0);
console.log(fails ? 'FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
