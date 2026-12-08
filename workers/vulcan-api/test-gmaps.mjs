// Google Maps review routes against a mock Supabase. Run: node test-gmaps.mjs
import { handleApi } from './api.mjs';

import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const b64u = (b) => Buffer.from(b).toString('base64url');
const j = (x, s = 200) => new Response(JSON.stringify(x), { status: s });
const places = new Map(), dec = new Map(), audits = [];
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET';
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  if (u.includes('/vulcan_place_audit')) { audits.push(...JSON.parse(init.body)); return j([], 201); }
  if (u.includes('/vulcan_gmaps_decisions')) {
    const pid = decodeURIComponent((u.match(/place_id=eq\.([^&]+)/) || [])[1] || '');
    if (method === 'POST') { const r = JSON.parse(init.body)[0]; dec.set(r.place_id, r); return new Response(null, { status: 201 }); }
    if (method === 'DELETE') { dec.delete(pid); return new Response(null, { status: 204 }); }
    return j(pid ? (dec.has(pid) ? [dec.get(pid)] : []) : [...dec.values()]);
  }
  if (u.includes('/vulcan_places')) {
    if (method === 'POST') { const r = JSON.parse(init.body)[0]; const old = places.get(r.import_key); const row = { id: old?.id || crypto.randomUUID(), ...r }; places.set(r.import_key, row); return j([row], 201); }
    if (method === 'PATCH') { const id = decodeURIComponent((u.match(/id=eq\.([^&]+)/) || [])[1]); const r = [...places.values()].find((x) => x.id === id); Object.assign(r, JSON.parse(init.body)); return j([r]); }
  }
  if (u.includes('/vulcan_observatory')) return new Response(null, { status: 204 });
  return j({}, 404);
};
const O = 'https://site.test'; let ipn = 0;
const call = (path, method = 'GET', body, cookie, origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': '9.9.9.' + (++ipn) }, body: body === undefined ? undefined : JSON.stringify(body) }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const login = async (email) => { const r = await call('/api/auth/session', 'POST', { credential: await mk(email) }); return (r.headers.get('set-cookie') || '').split(';')[0]; };
const A = await login('boss@example.org'), U = await login('user@example.org');
const C = { place_id: 'ChIJabc123', name: 'Cachoeira Teste', kind: 'nascente', city: 'Andradas', lat: -22.05, lon: -46.57, url: 'https://www.google.com/maps/search/?api=1&query=x&query_place_id=ChIJabc123', gmaps_category: 'Atração turística', collected_at: '2026-12-08' };
t('anon 401', (await call('/api/admin/gmaps/decisions')).status === 401);
t('non-admin 403', (await call('/api/admin/gmaps/decisions', 'GET', undefined, U)).status === 403);
t('approve needs site Origin', (await call('/api/admin/gmaps/approve', 'POST', C, A, 'https://evil.test')).status === 403);
let r = await call('/api/admin/gmaps/approve', 'POST', C, A); let b = await r.json();
const p = places.get('gmaps:ChIJabc123');
t('approve creates place', r.status === 201 && p && p.status === 'approved' && p.kind === 'nascente' && p.city === 'Andradas');
t('source is Google Maps with link and date', p.sources[0].system === 'Google Maps' && p.sources[0].url.includes('query_place_id=ChIJabc123') && p.sources[0].collected_at === '2026-12-08');
t('not verified, no scraped extras', p.verified === false && !('phone' in p) && p.description === null);
t('decision stored', dec.get('ChIJabc123').decision === 'approved' && dec.get('ChIJabc123').decided_by === 'boss@example.org');
t('audit written', audits.some((a) => a.action === 'gmaps_approve'));
await call('/api/admin/gmaps/approve', 'POST', { ...C, kind: 'ponto_turistico' }, A);
t('approve twice = one place, kind adjusted', places.size === 1 && places.get('gmaps:ChIJabc123').kind === 'ponto_turistico');
t('bad kind 400', (await call('/api/admin/gmaps/approve', 'POST', { ...C, place_id: 'ChIJzzz999', kind: 'agente_cultural' }, A)).status === 400);
t('bad city 400', (await call('/api/admin/gmaps/approve', 'POST', { ...C, place_id: 'ChIJzzz999', city: 'Paris' }, A)).status === 400);
t('non-maps link 400', (await call('/api/admin/gmaps/approve', 'POST', { ...C, place_id: 'ChIJzzz999', url: 'https://evil.test/maps' }, A)).status === 400);
r = await call('/api/admin/gmaps/discard', 'POST', { place_id: 'ChIJdis555' }, A); t('discard', r.status === 200 && dec.get('ChIJdis555').decision === 'discarded');
r = await call('/api/admin/gmaps/decisions', 'GET', undefined, A); b = await r.json(); t('list decisions', b.rows.length === 2);
r = await call('/api/admin/gmaps/undo', 'POST', { place_id: 'ChIJabc123' }, A); t('undo hides place and clears decision', r.status === 200 && places.get('gmaps:ChIJabc123').status === 'hidden' && !dec.has('ChIJabc123'));
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
