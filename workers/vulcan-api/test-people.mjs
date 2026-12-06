// People profiles + posts routes against a mock Supabase (PostgREST subset) and mock Turnstile. Run: node test-people.mjs
import { handleApi } from './api.mjs';
import { slugify, cleanLinks } from './people.mjs';
import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const people = new Map(), audits = [], posts = new Map(), layouts = new Map(), versions = [];
const PA = { id: crypto.randomUUID(), slug: 'ana-raiz', display_name: 'Ana Raiz', bio_pt: 'Artista.', bio_en: null, photo: null, roles: ['artista'], city: 'Caldas', links: [], sources: [{ system: 'public_form', url: 'https://a.org' }], status: 'approved', origin: 'public_form', claimed_by: 'ana@example.org', merged_from: [], contact: '9 9999-0000' };
const PB = { id: crypto.randomUUID(), slug: 'bia-som', display_name: 'Bia Som', bio_pt: null, roles: [], city: null, links: [], sources: [], status: 'pending', origin: 'public_form', claimed_by: null, merged_from: [] };
people.set(PA.id, PA); people.set(PB.id, PB);
const j = (x, s = 200, h = {}) => new Response(JSON.stringify(x), { status: s, headers: h });
let ts_ok = true;
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET'; const body = init.body && typeof init.body === 'string' && /^[[{]/.test(init.body) ? JSON.parse(init.body) : null;
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  if (u.includes('turnstile')) return j({ success: ts_ok });
  const q = (k) => decodeURIComponent((u.match(new RegExp('[?&]' + k + '=eq\\.([^&]+)')) || [])[1] || '');
  if (u.includes('/vulcan_people_audit')) { audits.push(body[0]); return j([], 201); }
  if (u.includes('/vulcan_people_candidates')) return j([]);
  if (u.includes('/vulcan_people_public')) {
    let rows = [...people.values()].filter((p) => p.status === 'approved');
    const id = q('id'), slug = q('slug');
    if (id) rows = rows.filter((p) => p.id === id); if (slug) rows = rows.filter((p) => p.slug === slug);
    return j(rows.map(({ contact, claimed_by, merged_from, origin, status, ...pub }) => pub));
  }
  if (u.includes('/vulcan_people')) {
    if (method === 'POST') { const r = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...body[0] }; people.set(r.id, r); return j([r], 201); }
    if (method === 'PATCH') { const p = people.get(q('id')); if (p) Object.assign(p, body); return j(p ? [p] : []); }
    let rows = [...people.values()]; const id = q('id'), slug = q('slug'), st = q('status');
    if (id) rows = rows.filter((p) => p.id === id); if (slug) rows = rows.filter((p) => p.slug === slug); if (st) rows = rows.filter((p) => p.status === st);
    return j(rows);
  }
  if (u.includes('/vulcan_posts_public')) return j([...posts.values()].filter((p) => p.status === 'published'));
  if (u.includes('/vulcan_posts')) {
    if (method === 'POST') { const r = { id: crypto.randomUUID(), ...body[0] }; posts.set(r.slug, r); return j([r], 201); }
    const slug = q('slug'); return j(slug && posts.has(slug) ? [posts.get(slug)] : [...posts.values()]);
  }
  if (u.includes('/vulcan_layout_versions')) { if (method === 'POST') { versions.push(body[0]); return j([], 201); } return j(versions); }
  if (u.includes('/vulcan_layouts')) {
    if (method === 'POST') { const r = { version: 0, published: null, ...(layouts.get(body[0].scope) || {}), ...body[0] }; layouts.set(r.scope, r); return j([r], 201); }
    const r = layouts.get(q('scope')); return j(r ? [r] : []);
  }
  if (u.includes('/vulcan_place_audit')) return j([], 201);
  return j({}, 404);
};
const O = 'https://site.test'; let ipn = 0;
const call = (path, method = 'GET', body, cookie, ip = '9.9.9.' + (++ipn), origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': ip }, body: body === undefined ? undefined : JSON.stringify(body) }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const login = async (email) => { const r = await call('/api/auth/session', 'POST', { credential: await mk(email) }); return (r.headers.get('set-cookie') || '').split(';')[0]; };

// ---- pure helpers
t('slugify normalises accents and punctuation', slugify('José da Silva, Jr.!') === 'jose-da-silva-jr');
t('cleanLinks keeps https only', cleanLinks([{ label: 'x', url: 'https://a.org' }, { label: 'bad', url: 'javascript:alert(1)' }, { url: 'http://b.org' }]).length === 1);

// ---- public routes
let r = await call('/api/people'); let pj = await r.json();
t('public people list: approved only, open CORS', r.status === 200 && pj.count === 1 && pj.people[0].slug === 'ana-raiz' && !('contact' in pj.people[0]) && !('claimed_by' in pj.people[0]) && !!r.headers.get('access-control-allow-origin'));
r = await call('/api/person?slug=ana-raiz'); pj = await r.json();
t('public person by slug, no private fields', r.status === 200 && pj.person.display_name === 'Ana Raiz' && pj.layout === null && pj.person.contact === undefined && pj.person.claimed_by === undefined);
t('unknown person 404, bad id 400', (await call('/api/person?slug=nobody')).status === 404 && (await call('/api/person')).status === 400);
const sug = { name: 'Caio Vale', city: 'Caldas', roles: ['ativista'], bio: '<script>x</script>Texto', links: [{ label: 'site', url: 'https://c.org' }, { label: 'bad', url: 'javascript:x' }], source_url: 'https://fonte.org/a', consent: true, turnstile: 'tok' };
r = await call('/api/people/suggest', 'POST', sug);
t('person suggestion stored pending, sanitised', r.status === 201 && (() => { const p = [...people.values()].find((x) => x.display_name === 'Caio Vale'); return p && p.status === 'pending' && p.links.length === 1 && !/[<>]/.test(p.bio_pt) && p.slug === 'caio-vale'; })());
ts_ok = false; t('bad captcha rejected', (await call('/api/people/suggest', 'POST', sug)).status === 400); ts_ok = true;
t('consent required', (await call('/api/people/suggest', 'POST', { ...sug, consent: false })).status === 400);
t('honeypot pretends success, stores nothing', (await call('/api/people/suggest', 'POST', { ...sug, website: 'http://spam' })).status === 201 && ![...people.values()].some((p) => p.display_name === 'Caio Vale' && p.sources.length === 0 && p.origin === 'x'));
r = await call('/api/posts'); pj = await r.json();
t('posts public list empty before any post', r.status === 200 && pj.posts.length === 0);

// ---- session: owner publishes own layout, stranger cannot
await env.ALLOW.put('al:ana@example.org', JSON.stringify({ email: 'ana@example.org', admin: false }));
const ownerCookie = await login('ana@example.org');
const doc = { v: 1, els: [{ id: 'a1', type: 'text', name: 'T', z: 0, locked: false, d: { x: 1, y: 1, w: 20, h: 10 }, m: null, props: { text_pt: 'oi' } }], bg: { color: 'none', img: '', shade: 0, replace: false, hideCard: false } };
r = await call('/api/profile/layout', 'POST', { person_id: PA.id, doc }, ownerCookie);
t('claimed owner publishes own page layout', r.status === 200 && layouts.get('page:pessoa:' + PA.id)?.published?.els?.length === 1 && versions.some((v) => v.scope === 'page:pessoa:' + PA.id));
const memberCookie = await login('fan@example.org');
await env.ALLOW.put('al:fan@example.org', JSON.stringify({ email: 'fan@example.org', admin: false }));
const memberCookie2 = await login('fan@example.org');
t('signed-in stranger cannot publish someone else page', (await call('/api/profile/layout', 'POST', { person_id: PA.id, doc }, memberCookie2)).status === 403);
t('no session 401', (await call('/api/profile/layout', 'POST', { person_id: PA.id, doc })).status === 401);

// ---- admin
const boss = await login('boss@example.org');
t('pending profile cannot be published', (await call('/api/profile/layout', 'POST', { person_id: PB.id, doc }, boss)).status === 409);
r = await call('/api/admin/people?status=pending', 'GET', undefined, boss); pj = await r.json();
t('admin lists pending people', r.status === 200 && pj.people.some((p) => p.slug === 'bia-som'));
r = await call('/api/admin/people', 'POST', { id: PB.id, status: 'approved', claimed_by: 'bia@example.org' }, boss);
t('admin approves and claims', r.status === 200 && people.get(PB.id).status === 'approved' && people.get(PB.id).claimed_by === 'bia@example.org' && audits.some((a) => a.action === 'person_update'));
r = await call('/api/admin/people', 'POST', { display_name: 'Dup Ana', city: 'Caldas' }, boss);
t('admin creates person, unique slug', r.status === 201 && (await r.json()).person.slug.startsWith('dup-ana'));
r = await call('/api/admin/posts', 'POST', { slug: 'festa-casa', status: 'published', title_pt: 'Festa', body_pt: 'Corpo do post.', highlight: true }, boss);
t('admin saves post, shows in public list', r.status === 201 && (await (await call('/api/posts')).json()).posts.some((p) => p.slug === 'festa-casa'));
t('bad slug refused', (await call('/api/admin/posts', 'POST', { slug: 'Mau Slug!', status: 'draft', title_pt: 'x', body_pt: 'y' }, boss)).status === 400);
t('non-admin blocked from admin people', (await call('/api/admin/people', 'GET', undefined, memberCookie2)).status === 403);

// ---- merge
const dupId = [...people.values()].find((p) => p.slug.startsWith('dup-ana')).id;
r = await call('/api/admin/people/merge', 'POST', { keep: PA.id, drop: dupId }, boss);
t('merge keeps one, hides the other, records merged_from', r.status === 200 && people.get(dupId).status === 'hidden' && people.get(PA.id).merged_from.includes(dupId));

console.log(fails ? `\n${fails} FAILURES` : '\nall ok');
process.exit(fails ? 1 : 0);
