// Claims routes against a mock Supabase (PostgREST subset + Storage) and mock Turnstile. Run: node test-leitor.mjs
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
  if (u.includes('/vulcan_place_audit')) return j([], 201);
  if (u.includes('/vulcan_leitor_claims')) {
    const q = (k) => decodeURIComponent((u.match(new RegExp('[?&]' + k + '=eq\\.([^&]+)')) || [])[1] || '');
    if (method === 'POST') { const r = { id: crypto.randomUUID(), status: 'pending', claim_status: 'open', created_at: new Date().toISOString(), ...JSON.parse(init.body)[0] }; rows.push(r); return j([r], 201); }
    const f = rows.filter((r) => (!q('status') || r.status === q('status')) && (!q('id') || r.id === q('id')) && (!q('doc') || r.doc === q('doc')));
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
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const login = async (email) => { const r = await call('/api/auth/session', 'POST', { credential: await mk(email) }); return (r.headers.get('set-cookie') || '').split(';')[0]; };
const ok = { turnstile: 'tok', consent: true, doc: 'eia-colossus-1', page: 40, quote: 'o residual deles na argila lavada', claim: 'Afirmacao de teste', who_says: 'EIA', check_how: 'Ver o volume II', author: 'Ana' };

let r = await (await call('/api/leitor/config')).json(); t('config ready', r.ready === true && r.quote_max === 700);
r = await call('/api/leitor', 'POST', ok); t('claim 201 pending', r.status === 201 && (await r.json()).status === 'pending' && rows.length === 1);
t('row has no ip/token', !JSON.stringify(rows[0]).match(/9\.9\.9|tok/i) && rows[0].consent === true);
r = await call('/api/leitor', 'POST', { ...ok, consent: false }); t('no consent 400', r.status === 400);
r = await call('/api/leitor', 'POST', { ...ok, page: 0 }); t('bad page 400', r.status === 400);
r = await call('/api/leitor', 'POST', { ...ok, doc: 'Bad Doc!' }); t('bad doc 400', r.status === 400);
r = await call('/api/leitor', 'POST', { ...ok, quote: '' }); t('empty quote 400', r.status === 400);
r = await call('/api/leitor', 'POST', { ...ok, claim: 'ligue 35 99914 8596' }); t('phone 400', r.status === 400);
r = await call('/api/leitor', 'POST', { ...ok, check_url: 'http://x.org/a' }); t('http link 400', r.status === 400);
r = await call('/api/leitor', 'POST', { ...ok, check_url: 'javascript:alert(1)' }); t('js link 400', r.status === 400);
r = await call('/api/leitor', 'POST', { ...ok, contact_email: 'nope' }); t('bad email 400', r.status === 400);
ts_ok = false; r = await call('/api/leitor', 'POST', ok); t('captcha fail 400', r.status === 400); ts_ok = true;
r = await call('/api/leitor', 'POST', { ...ok, website: 'x' }); t('honeypot stores nothing', r.status === 201 && rows.length === 1);
r = await call('/api/leitor', 'POST', ok, undefined, '9.9.9.1', 'https://evil.test'); t('bad origin 403', r.status === 403);
let last; for (let i = 0; i < 4; i++) last = await call('/api/leitor', 'POST', ok, undefined, '7.7.7.7'); t('burst rate limit 429', last.status === 429);
r = await (await call('/api/leitor')).json(); t('public empty before approval', r.claims.length === 0 && r.replies.length === 0);
t('admin needs login', [401, 403].includes((await call('/api/admin/leitor')).status));
const ck = await login('boss@example.org');
r = await call('/api/admin/leitor', 'POST', { kind: 'claim', doc: 'x' }, undefined); t('admin create needs login', [401, 403].includes(r.status));
r = await (await call('/api/admin/leitor?status=pending', 'GET', undefined, ck)).json(); t('admin sees pending', r.rows.length >= 1 && r.counts.pending >= 1);
const id = rows[0].id;
r = await call(`/api/admin/leitor/${id}/approve`, 'POST', { note: 'ok' }, ck); t('approve', r.status === 200 && rows[0].status === 'approved' && rows[0].reviewed_by === 'boss@example.org');
r = await call(`/api/admin/leitor/${id}/status`, 'POST', { claim_status: 'diverge' }, ck); t('set claim_status', r.status === 200 && rows[0].claim_status === 'diverge');
r = await call(`/api/admin/leitor/${id}/status`, 'POST', { claim_status: 'whatever' }, ck); t('bad claim_status 400', r.status === 400);
r = await call('/api/admin/leitor', 'POST', { kind: 'reply', doc: 'eia-colossus-1', ref: id, quote: 'Resposta', reply_by: 'Viridis', reply_url: 'https://example.org/n', reply_date: '2026-08-14' }, ck); t('admin reply 201', r.status === 201);
r = await call('/api/admin/leitor', 'POST', { kind: 'reply', doc: 'eia-colossus-1', ref: id, quote: 'Resposta', reply_by: 'Viridis', reply_url: 'http://example.org/n', reply_date: '2026-08-14' }, ck); t('reply needs https 400', r.status === 400);
r = await call('/api/admin/leitor', 'POST', { kind: 'reply', doc: 'eia-colossus-1', ref: id, quote: 'Resposta', reply_by: 'Viridis', reply_url: 'https://example.org/n' }, ck); t('reply needs date 400', r.status === 400);
r = await (await call('/api/leitor?doc=eia-colossus-1')).json(); t('public shows approved claim + reply, no email/consent/status', r.claims.length === 1 && r.replies.length === 1 && !('contact_email' in r.claims[0]) && !('consent' in r.claims[0]) && !('status' in r.claims[0]));
r = await call(`/api/admin/leitor/${id}`, 'DELETE', undefined, ck); t('delete', r.status === 200 && !rows.some((x) => x.id === id));
console.log(fails ? 'FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
