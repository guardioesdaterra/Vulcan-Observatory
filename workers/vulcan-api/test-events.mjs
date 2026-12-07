// Events routes against a mock Supabase (PostgREST subset + Storage) and mock Turnstile. Run: node test-events.mjs
import { handleApi } from './api.mjs';

import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const b64u = (b) => Buffer.from(b).toString('base64url');
const rows = []; const events = new Map(); const people = [{ id: crypto.randomUUID(), slug: 'ana-raiz', display_name: 'Ana Raiz', photo: '/img/a.webp' }]; const stored = new Set(); let ts_ok = true;
const j = (x, s = 200, h = {}) => new Response(JSON.stringify(x), { status: s, headers: h });
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET';
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  if (u.includes('turnstile')) return j({ success: ts_ok });
  if (u.includes('/storage/v1/object/vulcan-coverage/')) { if (method === 'POST') stored.add(u); if (method === 'DELETE') stored.delete(u); return j({ Key: 'k' }); }
  if (u.includes('/vulcan_place_audit')) return j([], 201);
  if (u.includes('/vulcan_people_public')) { const sl = (u.match(/slug=eq\.([^&]+)/) || [])[1]; return j(people.filter((p) => p.slug === sl)); }
  if (u.includes('/vulcan_posts_public')) return j([]);
  if (u.includes('/vulcan_events')) {
    const sl = (u.match(/slug=eq\.([^&]+)/) || [])[1], st = (u.match(/status=eq\.(\w+)/) || [])[1];
    if (method === 'POST') { const b = JSON.parse(init.body)[0]; events.set(b.slug, { id: 'e1', ...(events.get(b.slug) || {}), ...b }); return j([events.get(b.slug)], 201); }
    const f = [...events.values()].filter((e) => (!sl || e.slug === sl) && (!st || e.status === st)); return j(f);
  }
  if (u.includes('/vulcan_coverage')) {
    const q = (k) => decodeURIComponent((u.match(new RegExp('[?&]' + k + '=eq\\.([^&]+)')) || [])[1] || '');
    if (method === 'POST') { const r = { id: crypto.randomUUID(), status: 'pending', created_at: new Date().toISOString(), ...JSON.parse(init.body)[0] }; rows.push(r); return j([r], 201); }
    const f = rows.filter((r) => (!q('status') || r.status === q('status')) && (!q('id') || r.id === q('id')) && (!q('event') || r.event === q('event')) && (!q('kind') || r.kind === q('kind')));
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

const ck = await login('boss@example.org');
const ev = { slug: 'evento-12-dez', status: 'draft', title_pt: 'Passeata em Poços de Caldas', event_date: '2026-12-12', city: 'Poços de Caldas', uf: 'MG', links: [{ role: 'organizer', type: 'external', label: 'Rara é a Vida Zona Sul' }, { role: 'organizer', type: 'person', ref: 'ana-raiz' }, { role: 'related', type: 'person', ref: 'ninguem' }] };
let r = await call('/api/admin/events', 'POST', ev); t('admin needs login', r.status === 401 || r.status === 403);
r = await call('/api/admin/events', 'POST', ev, ck); t('admin upsert 200', r.status === 200 && events.get('evento-12-dez').updated_by === 'boss@example.org');
r = await call('/api/admin/events', 'POST', { ...ev, summary_pt: 'Fale com a gente: (35) 99999-1234' }, ck); t('phone in text rejected', r.status === 400 && (await r.json()).error === 'phone_not_allowed');
r = await call('/api/admin/events', 'POST', { ...ev, links: [{ type: 'external', label: 'Zap +55 35 99999 1234' }] }, ck); t('phone in link label rejected', r.status === 400);
r = await call('/api/admin/events', 'POST', { ...ev, links: [{ type: 'external', label: 'x', url: 'https://wa.me/5535999991234' }] }, ck); t('whatsapp link rejected', r.status === 400);
r = await call('/api/admin/events', 'POST', { ...ev, summary_pt: 'Dia 12/12/2026 e 2026-12-12 às 15:00, edição 2026' }, ck); t('dates are not phones', r.status === 200);
r = await call('/api/admin/events', 'POST', { ...ev, event_date: 'amanha' }, ck); t('bad date 400', r.status === 400);
r = await call('/api/events/evento-12-dez'); t('draft not public 404', r.status === 404);
r = await (await call('/api/events')).json(); t('list excludes draft', r.events.length === 0);
r = await call('/api/admin/events', 'POST', { ...ev, status: 'published' }, ck); t('publish', r.status === 200);
rows.push({ id: 'c1', event: 'evento-12-dez', kind: 'photo', status: 'approved' }, { id: 'c2', event: 'evento-12-dez', kind: 'reel', status: 'approved' }, { id: 'c3', event: 'evento-12-dez', kind: 'reel', status: 'pending' });
r = await (await call('/api/events/evento-12-dez')).json();
t('public event with resolved links', r.event.title_pt && r.event.links.length === 3 && r.event.links[1].resolved === true && r.event.links[1].name === 'Ana Raiz' && r.event.links[2].resolved === false && r.event.links[0].label === 'Rara é a Vida Zona Sul');
t('coverage counts approved only', r.coverage.open === true && r.coverage.counts.photo === 1 && r.coverage.counts.reel === 1 && r.coverage.total === 2);
t('no phone/contact keys anywhere', !/phone|telefone|contact/i.test(JSON.stringify(r)));
r = await (await call('/api/events')).json(); t('list has published, light', r.events.length === 1 && !('body_pt' in r.events[0]) && !('links' in r.events[0]));
r = await call('/api/coverage', 'POST', { turnstile: 't', consent: true, kind: 'post', link_url: 'https://x.com/a/status/1', author: 'Ana', caption: 'Ligue 35 99999-1234' }); t('coverage caption phone 400', r.status === 400 && (await r.json()).error === 'phone_not_allowed');
r = await call('/api/coverage', 'POST', { turnstile: 't', consent: true, kind: 'post', link_url: 'https://x.com/a/status/1', author: 'Ana', caption: 'Linda passeata' }); t('coverage open 201', r.status === 201);
await call('/api/admin/events', 'POST', { ...ev, status: 'published', coverage_open: false }, ck);
r = await call('/api/coverage', 'POST', { turnstile: 't', consent: true, kind: 'post', link_url: 'https://x.com/a/status/1', author: 'Ana' }); t('coverage closed 403', r.status === 403 && (await r.json()).error === 'coverage_closed');
r = await (await call('/api/events/evento-12-dez')).json(); t('state shows closed', r.coverage.open === false);
console.log(fails ? 'FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
