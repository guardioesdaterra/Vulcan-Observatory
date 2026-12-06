// Places routes against a mock Supabase (PostgREST subset) and a mock Turnstile. Run: node test-places.mjs
import { handleApi } from './api.mjs';
import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const places = new Map(); const calls = []; let ts_ok = true;
const hero = new Map();
const rows = () => [...places.values()];
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET'; const body = init.body && typeof init.body === 'string' && init.body.startsWith('[') || init.body && init.body.startsWith?.('{') ? JSON.parse(init.body) : null;
  if (u.includes('googleapis')) return new Response(JSON.stringify({ keys: [jwk] }));
  if (u.includes('turnstile')) return new Response(JSON.stringify({ success: ts_ok }));
  calls.push(method + ' ' + u.replace('https://sb.test/rest/v1/', ''));
  const j = (x, s = 200, h = {}) => new Response(JSON.stringify(x), { status: s, headers: h });
  if (u.includes('/vulcan_places_public')) return j(rows().filter((r) => r.status === 'approved'));
  if (u.includes('/vulcan_hero_slides')) {
    if (method === 'POST') { hero.set(body[0].id, body[0]); return j([body[0]], 201); }
    if (method === 'DELETE') { hero.delete((u.match(/id=eq\.([a-z0-9-]+)/) || [])[1]); return j([]); }
    return j([...hero.values()]);
  }
  if (u.includes('/vulcan_place_audit')) return j([], 201);
  if (u.includes('/vulcan_observatory')) { calls.push('MIRROR ' + JSON.stringify(body)); return j([], 201); }
  if (u.includes('/vulcan_place_candidates')) return j([]);
  if (u.includes('/vulcan_places')) {
    if (method === 'POST') { const r = { id: crypto.randomUUID(), sources: [], tags: {}, merged_from: [], ...body[0] }; places.set(r.id, r); return j([r], 201); }
    const id = (u.match(/id=eq\.([0-9a-f-]{36})/) || [])[1];
    if (method === 'PATCH' && id) { Object.assign(places.get(id), body); return j([places.get(id)]); }
    if (id) return j([places.get(id)].filter(Boolean));
    return j(rows(), 200, { 'content-range': `0-${rows().length - 1}/${rows().length}` });
  }
  return j({}, 404);
};
const O = 'https://site.test';
const call = (path, method = 'GET', body, cookie, origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': '1.1.1.1' }, body: body ? JSON.stringify(body) : undefined }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const form = { kind: 'espaco_cultural', name: 'Casa Teste', city: 'Poços de Caldas', url: 'https://ex.org', lat: -21.78, lon: -46.56, description: 'x', contact: 'a@b.c', consent: true, turnstile: 'tok' };
let r = await call('/api/contribute', 'POST', form); t('public form creates pending', r.status === 201 && rows()[0].status === 'pending' && rows()[0].origin === 'public_form');
const id = rows()[0].id;
ts_ok = false; r = await call('/api/contribute', 'POST', form); t('bad captcha rejected', r.status === 400 && rows().length === 1); ts_ok = true;
r = await call('/api/contribute', 'POST', { kind: 'foto_especie', name: 'Scinax ranki', url: 'https://example.org/p.jpg', author: 'Ana', license: 'CC BY', consent: true, turnstile: 'x' }); t('species photo accepted as pending tagged row', r.status === 201 && rows().at(-1).tags.contribution === 'species_photo' && rows().at(-1).name === 'Foto: Scinax ranki'); places.delete(rows().at(-1).id);
r = await call('/api/contribute', 'POST', { kind: 'foto_especie', name: 'Scinax ranki', author: 'Ana', license: 'CC BY', consent: true, turnstile: 'x' }); t('species photo needs a link', r.status === 400);
r = await call('/api/contribute', 'POST', { ...form, consent: false }); t('consent required', r.status === 400);
r = await call('/api/contribute', 'POST', { ...form, website: 'spam' }); t('honeypot fake success, nothing stored', r.status === 201 && rows().length === 1);
r = await call('/api/contribute', 'POST', form, undefined, 'https://evil.test'); t('cross-site origin blocked', r.status === 403);
r = await call('/api/places'); const pub = await r.json(); t('public list excludes pending, open CORS', pub.count === 0 && !!r.headers.get('access-control-allow-origin'));
t('anonymous cannot use admin places', (await call('/api/admin/places')).status === 401);
const lg = await call('/api/auth/session', 'POST', { credential: await mk('boss@example.org') }); const cookie = lg.headers.get('set-cookie').split(';')[0];
t('anonymous cannot edit hero', (await call('/api/admin/hero/agua', 'PUT', { title_pt: 'x' })).status === 401);
r = await call('/api/admin/hero/agua', 'PUT', { title_pt: 'Novo titulo', title_en: 'New title', position: 5, to_url: 'javascript:alert(1)' }, cookie); t('hero rejects unsafe link', r.status === 400);
r = await call('/api/admin/hero/agua', 'PUT', { title_pt: 'Novo titulo', title_en: 'New title', position: 5, to_url: '#cidades' }, cookie); t('admin saves hero override', r.status === 200 && hero.get('agua').title_en === 'New title' && hero.get('agua').updated_by === 'boss@example.org');
r = await call('/api/hero'); t('public hero readable without login', r.status === 200 && (await r.json()).slides.length === 1);
r = await call('/api/admin/hero/agua/reset', 'POST', {}, cookie); t('reset removes override', r.status === 200 && hero.size === 0);
r = await call('/api/admin/places', 'GET', undefined, cookie); t('admin lists places with total', r.status === 200 && (await r.json()).total === 1);
r = await call(`/api/admin/places/${id}/approve`, 'POST', {}, cookie); const ap = await r.json(); t('approve sets approved + reviewed + mirrors', ap.status === 'approved' && ap.audit === 'reviewed' && ap.mirror === 'mirrored' && calls.some((c) => c.startsWith('MIRROR') && c.includes('"source":"vulcan"') && c.includes('vulcan-' + id)));
r = await call('/api/places'); t('public list shows approved', (await r.json()).count === 1);
r = await call(`/api/admin/places/${id}`, 'PATCH', { name: 'Casa Teste 2', lat: 'abc' }, cookie); t('bad coords rejected', r.status === 400);
r = await call(`/api/admin/places/${id}`, 'PATCH', { name: 'Casa Teste 2', city: 'Caldas' }, cookie); t('edit works', (await r.json()).name === 'Casa Teste 2');
r = await call(`/api/admin/places/${id}/hide`, 'POST', {}, cookie); const hd = await r.json(); t('hide hides and unmirrors', hd.status === 'hidden' && hd.mirror === 'mirror_hidden');
const imp = (await (await call('/api/admin/places', 'POST', { kind: 'nascente', name: 'Fonte X' }, cookie)).json()); t('admin create (not mirrored kind)', imp.status === 'approved' && imp.mirror === 'not_mirrored');
const eg = { id: crypto.randomUUID(), kind: 'agente_cultural', name: 'Imp', status: 'approved', origin: 'import', lat: 1, lon: 1, sources: [{ system: 'mapa_cultura' }], tags: {}, merged_from: [] }; places.set(eg.id, eg);
r = await call(`/api/admin/places/${eg.id}/review`, 'POST', {}, cookie); t('review of imported EG row does not mirror', (await r.json()).mirror === 'not_mirrored');
r = await call('/api/admin/places/not-a-uuid/approve', 'POST', {}, cookie); t('bad id rejected', r.status === 404 || r.status === 400);
const nonadmin = await call('/api/auth/session', 'POST', { credential: await mk('rando@example.org') }); t('stranger not allowed', nonadmin.status === 403);
delete env.SUPABASE_SERVICE_KEY; t('503 when supabase not configured', (await call('/api/places')).status === 503);
// Cross-origin front (GitHub Pages): bearer token instead of cookie, strict origin allowlist.
const X = (path, method = 'GET', body, headers = {}, origin = 'https://site.test') => handleApi(new Request('https://api.test' + path, { method, headers: { origin, 'content-type': 'application/json', 'cf-connecting-ip': '2.2.2.2', ...headers }, body: body ? JSON.stringify(body) : undefined }), env);
const xl = await X('/api/auth/session', 'POST', { credential: await mk('boss@example.org') }); const xj = await xl.json();
t('cross-origin login returns a bearer token and no cookie', xl.status === 200 && typeof xj.token === 'string' && !xl.headers.get('set-cookie') && xj.expiresIn === 43200);
t('cross-origin CORS echoes the exact allowed origin and allows authorization', xl.headers.get('access-control-allow-origin') === 'https://site.test' && /authorization/.test(xl.headers.get('access-control-allow-headers') || ''));
r = await X('/api/admin/allowlist', 'GET', undefined, { authorization: 'Bearer ' + xj.token }); t('bearer token opens admin routes', r.status === 200);
r = await X('/api/admin/allowlist'); t('no token, no admin', r.status === 401);
r = await X('/api/admin/allowlist', 'GET', undefined, { authorization: 'Bearer ' + xj.token.slice(0, -2) + 'xx' }); t('tampered token rejected', r.status === 401);
r = await X('/api/admin/allowlist', 'GET', undefined, { authorization: 'Bearer ' + xj.token }, 'https://evil.test'); t('evil origin gets no CORS headers', !r.headers.get('access-control-allow-origin'));
r = await X('/api/auth/session', 'POST', { credential: await mk('boss@example.org') }, {}, 'https://evil.test'); t('login from non-allowlisted origin refused', r.status === 403);
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
