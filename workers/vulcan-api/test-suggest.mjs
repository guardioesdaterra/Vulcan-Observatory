// Suggested edits against a mock Supabase (PostgREST subset) and a mock Turnstile. Run: node test-suggest.mjs
import { handleApi } from './api.mjs';
import { cleanFieldChanges, cleanLayoutSuggestion, plain, httpsUrl } from './suggest-core.mjs';
import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const PID = crypto.randomUUID();
const places = new Map([[PID, { id: PID, kind: 'espaco_cultural', name: 'Casa Velha', city: 'Caldas', scope: 'plateau', lat: -21.9, lon: -46.3, url: null, description: 'Antigo.', tags: { osm: { x: 1 } }, sources: [], status: 'approved', audit: 'reviewed', verified: false, merged_from: [] }]]);
const sugs = new Map(), layouts = new Map(), versions = [], audits = []; let ts_ok = true, failPatch = false;
const j = (x, s = 200, h = {}) => new Response(JSON.stringify(x), { status: s, headers: h });
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET'; const body = init.body && typeof init.body === 'string' && /^[[{]/.test(init.body) ? JSON.parse(init.body) : null;
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  if (u.includes('turnstile')) return j({ success: ts_ok });
  const q = (k) => decodeURIComponent((u.match(new RegExp('[?&]' + k + '=eq\\.([^&]+)')) || [])[1] || '');
  if (u.includes('/vulcan_place_audit')) { audits.push(body[0]); return j([], 201); }
  if (u.includes('/vulcan_observatory')) return j([], 201);
  if (u.includes('/vulcan_place_geo')) return j([{ address_source: 'none', endereco: 'Rua A, 1' }]);
  if (u.includes('/vulcan_places_public')) { const p = places.get(q('id')); return j(p && p.status === 'approved' ? [p] : []); }
  if (u.includes('/vulcan_places')) { const p = places.get(q('id')); if (method === 'PATCH') { Object.assign(p, body); return j([p]); } return j(p ? [p] : []); }
  if (u.includes('/vulcan_layout_versions')) { if (method === 'POST') { versions.push(body[0]); return j([], 201); } return j(versions); }
  if (u.includes('/vulcan_layouts')) {
    if (method === 'POST') { const r = { version: 0, published: null, ...(layouts.get(body[0].scope) || {}), ...body[0] }; layouts.set(r.scope, r); return j([r], 201); }
    const r = layouts.get(q('scope')); return j(r ? [r] : []);
  }
  if (u.includes('/vulcan_suggestions')) {
    if (method === 'POST') { const r = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...body[0] }; sugs.set(r.id, r); return j([r], 201); }
    if (method === 'PATCH') { if (failPatch && body.status === 'approved') return j({}, 500); const r = sugs.get(q('id')); if (u.includes('status=eq.pending') && r.status !== 'pending') return j([]); Object.assign(r, body); return j([r]); }
    let rows = [...sugs.values()]; const st = q('status'), id = q('id'), pid = q('place_id');
    if (st) rows = rows.filter((r) => r.status === st); if (id) rows = rows.filter((r) => r.id === id); if (pid) rows = rows.filter((r) => r.place_id === pid);
    return j(rows, 200, { 'content-range': `0-0/${rows.length}` });
  }
  return j({}, 404);
};
const O = 'https://site.test'; let ipn = 0;
const call = (path, method = 'GET', body, cookie, ip = '2.2.2.' + (++ipn), origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': ip }, body: body === undefined ? undefined : JSON.stringify(body) }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };

// ---- pure validation
t('plain strips tags and brackets', plain('<img src=x onerror=alert(1)>Oi <b>mundo</b> <script>', 100) === 'Oi mundo' || !/[<>]/.test(plain('<img src=x onerror=alert(1)>Oi <b>mundo</b> <script>', 100)));
t('https only', httpsUrl('javascript:alert(1)') === null && httpsUrl('http://a.org') === null && httpsUrl('https://a.org/x') === 'https://a.org/x' && httpsUrl('') === '' && httpsUrl('https://u:p@a.org') === null && httpsUrl('data:text/html,x') === null);
const cur = places.get(PID);
let v = cleanFieldChanges({ name: 'Casa Velha', city: 'Caldas' }, cur); t('unchanged values are no change', v.error === 'no_change');
v = cleanFieldChanges({ name: 'Casa Nova', lat: '-21.95', description: '<script>x</script>Texto' }, cur); t('diff keeps only changed fields, sanitised', !v.error && v.changes.name === 'Casa Nova' && v.changes.lat === -21.95 && !/[<>]/.test(v.changes.description) && v.base.name === 'Casa Velha' && !('city' in v.changes));
t('unknown community key refused', cleanFieldChanges({ community: { evil: 'x' } }, cur).error === 'bad_community');
t('phone and instagram normalised', (() => { const r = cleanFieldChanges({ community: { telefone: '(35) 3722-0000', instagram: 'https://instagram.com/casa.velha/?x=1' } }, cur); return r.changes.community.instagram === '@casa.velha' && r.changes.community.telefone === '(35) 3722-0000'; })());
t('bad phone refused', cleanFieldChanges({ community: { telefone: 'abc<script>' } }, cur).error === 'bad_phone');
t('bad coords refused', cleanFieldChanges({ lat: 200 }, cur).error === 'bad_coords' && cleanFieldChanges({ lat: 'x' }, cur).error === 'bad_coords');
// Multi-value community fields (site links, Instagrams, phones): arrays accepted, item rules per key, caps enforced.
t('multi list accepted and normalised', (() => { const r = cleanFieldChanges({ community: { instagram: ['casa.velha', 'https://instagram.com/coletivo.v/', '@tenda'], telefone: ['(35) 3722-0000', '35 99999-0000'], links: ['https://casa.org', 'https://blog.casa.org/sobre'] } }, cur); return !r.error && JSON.stringify(r.changes.community.instagram) === JSON.stringify(['@casa.velha', '@coletivo.v', '@tenda']) && r.changes.community.telefone.length === 2 && r.changes.community.links.length === 2; })());
t('multi single string still works', (() => { const r = cleanFieldChanges({ community: { instagram: 'casa.velha' } }, cur); return !r.error && r.changes.community.instagram === '@casa.velha'; })());
t('multi empties collapse to null', (() => { const r = cleanFieldChanges({ community: { links: ['', '  '] } }, { ...cur, tags: { community: { links: ['https://a.org'] } } }); return !r.error && r.changes.community.links === null; })());
t('multi identical list is no change', (() => { const c = { ...cur, tags: { community: { links: ['https://a.org/', 'https://b.org/'] } } }; return cleanFieldChanges({ community: { links: ['https://a.org', 'https://b.org/'] } }, c).error === 'no_change'; })());
t('multi cap enforced', cleanFieldChanges({ community: { telefone: ['1 23456', '2 23456', '3 23456', '4 23456', '5 23456', '6 23456'] } }, cur).error === 'too_many:telefone');
t('multi bad item refused', cleanFieldChanges({ community: { links: ['https://a.org', 'http://insecure.org'] } }, cur).error === 'bad_url' && cleanFieldChanges({ community: { instagram: ['ok_handle', 'not a handle!'] } }, cur).error === 'bad_instagram');
t('unknown top-level keys ignored', cleanFieldChanges({ status: 'approved', name: 'Outra' }, cur).changes.status === undefined);
const el = (extra) => ({ id: 'a1', type: 'html', name: 'h', z: 0, locked: false, d: { x: 1, y: 1, w: 20, h: 20 }, m: null, props: { html: '<b>oi</b>', ...extra } });
const doc = (els) => ({ v: 1, els, bg: { color: 'none', img: '', shade: 0, replace: false, hideCard: false } });
let l = cleanLayoutSuggestion(doc([el({})]), null); t('html layout flagged', !l.error && l.flags.includes('has_html'));
t('empty vs empty is no change', cleanLayoutSuggestion(doc([]), null).error === 'no_change');
t('huge html refused', cleanLayoutSuggestion(doc([el({ html: 'x'.repeat(25000) })]), null).error === 'html_too_large');
t('svg with script dropped by cleaner (empty svg)', cleanLayoutSuggestion(doc([{ ...el({}), type: 'svg', props: { svg: '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>' } }]), null).doc.els[0].props.svg === '');
t('javascript: href dropped', cleanLayoutSuggestion(doc([{ ...el({}), type: 'button', props: { href: 'javascript:alert(1)', text_pt: 'x' } }]), null).doc.els[0].props.href === '');

// ---- public routes
let r = await call('/api/place?id=' + PID); let pj = await r.json(); t('public place detail with geo, open CORS', r.status === 200 && pj.place.name === 'Casa Velha' && pj.geo.endereco === 'Rua A, 1' && pj.layout === null && !('contact' in pj.place) && !!r.headers.get('access-control-allow-origin'));
t('bad id 400, unknown 404', (await call('/api/place?id=zzz')).status === 400 && (await call('/api/place?id=' + crypto.randomUUID())).status === 404);
const sub = { place_id: PID, kind: 'fields', changes: { name: 'Casa Nova', community: { horario: 'Seg a sex 9h às 17h' } }, note: 'Placa na porta', contact: 'a@b.c', consent: true, turnstile: 'tok' };
r = await call('/api/suggest', 'POST', sub); t('public suggestion stored pending, place untouched', r.status === 201 && sugs.size === 1 && [...sugs.values()][0].status === 'pending' && places.get(PID).name === 'Casa Velha');
const SID = [...sugs.keys()][0];
ts_ok = false; r = await call('/api/suggest', 'POST', sub); t('bad captcha rejected', r.status === 400 && sugs.size === 1); ts_ok = true;
r = await call('/api/suggest', 'POST', { ...sub, consent: false }); t('consent required', r.status === 400);
r = await call('/api/suggest', 'POST', { ...sub, website: 'spam' }); t('honeypot fake success, nothing stored', r.status === 201 && sugs.size === 1);
r = await call('/api/suggest', 'POST', sub, undefined, undefined, 'https://evil.test'); t('cross-site origin blocked', r.status === 403);
r = await call('/api/suggest', 'POST', { ...sub, changes: { name: 'Casa Velha' } }); t('no-op suggestion refused', r.status === 400);
r = await call('/api/suggest', 'POST', { ...sub, changes: { url: 'javascript:alert(1)' } }); t('javascript url refused', r.status === 400);
r = await call('/api/suggest', 'POST', { ...sub, place_id: crypto.randomUUID() }); t('unknown place 404', r.status === 404);
{ const ip = '9.9.9.9'; let last; for (let i = 0; i < 5; i++) last = await call('/api/suggest', 'POST', { ...sub, changes: { name: 'N' + i + 'x' } }, undefined, ip); t('rate limit per IP', last.status === 429); }
r = await call('/api/suggest', 'POST', { place_id: PID, kind: 'layout', doc: doc([el({})]), consent: true, turnstile: 't' }); t('layout suggestion stored with flag', r.status === 201 && [...sugs.values()].some((s) => s.kind === 'layout' && s.flags.includes('has_html')));
t('stored suggestion has no ip in clear', ![...sugs.values()].some((s) => /2\.2\.2/.test(JSON.stringify(s))));

// ---- admin
t('anonymous cannot list suggestions', (await call('/api/admin/suggestions')).status === 401);
const lg = await call('/api/auth/session', 'POST', { credential: await mk('boss@example.org') }); const cookie = lg.headers.get('set-cookie').split(';')[0];
const rnd = await call('/api/auth/session', 'POST', { credential: await mk('rando@example.org') }); t('stranger signs in (open login)', rnd.status === 200);
{ const ncookie = rnd.headers.get('set-cookie').split(';')[0]; t('stranger blocked from admin routes', (await call('/api/admin/suggestions', 'GET', undefined, ncookie)).status === 403); }
r = await call('/api/admin/suggestions', 'GET', undefined, cookie); let lj = await r.json(); t('admin lists pending with counts', r.status === 200 && lj.rows.length >= 2 && lj.counts.pending >= 2);
r = await call('/api/admin/suggestions/' + SID, 'GET', undefined, cookie); let dj = await r.json(); t('detail returns before/after material, hides ip hash', r.status === 200 && dj.place.name === 'Casa Velha' && dj.suggestion.payload.changes.name === 'Casa Nova' && !('ip_hash' in dj.suggestion) && dj.stale.length === 0);
r = await call('/api/admin/suggestions/' + SID + '/approve', 'POST', {}, cookie); let aj = await r.json();
t('approve applies fields, community merged, audited', r.status === 200 && places.get(PID).name === 'Casa Nova' && places.get(PID).tags.community.horario === 'Seg a sex 9h às 17h' && places.get(PID).tags.osm.x === 1 && audits.some((a) => /suggestion_approve/.test(a.action) && a.actor === 'boss@example.org'));
r = await call('/api/admin/suggestions/' + SID + '/approve', 'POST', {}, cookie); t('cannot approve twice', r.status === 409);
r = await call('/api/admin/suggestions/' + SID + '/reject', 'POST', {}, cookie); t('cannot reject after decision', r.status === 409);
// stale: second suggestion made against old name, then page changed
await call('/api/suggest', 'POST', { ...sub, changes: { name: 'Casa Terceira' } }, undefined, '3.3.3.3');
const S2 = [...sugs.values()].find((s) => s.payload.changes && s.payload.changes.name === 'Casa Terceira').id;
places.get(PID).name = 'Mudou Por Fora';
r = await call('/api/admin/suggestions/' + S2 + '/approve', 'POST', {}, cookie); t('stale page needs explicit force', r.status === 409 && (await r.json()).error === 'stale' && places.get(PID).name === 'Mudou Por Fora' && sugs.get(S2).status === 'pending');
r = await call('/api/admin/suggestions/' + S2 + '/approve', 'POST', { force: true }, cookie); t('force applies', r.status === 200 && places.get(PID).name === 'Casa Terceira');
await call('/api/suggest', 'POST', { ...sub, changes: { name: 'Quarta Casa' } }, undefined, '4.4.4.4');
const S3 = [...sugs.values()].find((s) => s.payload.changes && s.payload.changes.name === 'Quarta Casa').id;
r = await call('/api/admin/suggestions/' + S3 + '/reject', 'POST', { note: 'Sem fonte' }, cookie); t('reject keeps record, page untouched', r.status === 200 && sugs.get(S3).status === 'rejected' && sugs.get(S3).decision_note === 'Sem fonte' && places.get(PID).name === 'Casa Terceira');
const LS = [...sugs.values()].find((s) => s.kind === 'layout').id;
r = await call('/api/admin/suggestions/' + LS + '/approve', 'POST', {}, cookie); t('approve layout publishes a numbered version', r.status === 200 && layouts.get('page:lugar:' + PID).version === 1 && versions.length === 1 && layouts.get('page:lugar:' + PID).published.els[0].type === 'html');
r = await call('/api/place?id=' + PID); pj = await r.json(); t('public page now carries the published layout', pj.layout && pj.layout.version === 1);
await call('/api/suggest', 'POST', { ...sub, changes: { name: 'Quinta Casa' } }, undefined, '5.5.5.5');
const S5 = [...sugs.values()].find((s) => s.payload.changes && s.payload.changes.name === 'Quinta Casa').id;
failPatch = true; r = await call('/api/admin/suggestions/' + S5 + '/approve', 'POST', {}, cookie); failPatch = false; t('failed apply leaves it pending', r.status >= 400 && sugs.get(S5).status !== 'approved');
r = await call('/api/admin/suggestions/not-a-uuid', 'GET', undefined, cookie); t('bad id 404', r.status === 404);
delete env.TURNSTILE_SECRET; t('503 when captcha not configured', (await call('/api/suggest', 'POST', sub)).status === 503);
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
