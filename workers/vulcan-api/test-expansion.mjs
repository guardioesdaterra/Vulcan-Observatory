// Expansion routes (opportunities, projects, entity messages) against a mock Supabase. Run: node test-expansion.mjs
import { handleApi } from './api.mjs';
import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const P1 = { id: crypto.randomUUID(), slug: 'ana-raiz', display_name: 'Ana Raiz', status: 'approved', claimed_by: 'ana@example.org' };
const PRJ = { id: crypto.randomUUID(), slug: 'prata-ativa', title: 'PRATA ATIVA', summary: 'doc', owner_type: 'person', owner_id: P1.id, areas: ['audiovisual'], city: 'Águas da Prata', blocks: [{ type: 'descricao', body: '<b>x</b> ok' }], sources: [], featured_rank: 1, status: 'approved' };
const OPP = { id: crypto.randomUUID(), title: 'Prêmio Funarte de Música 2026', kind: 'fomento_resultado', areas: ['música'], org: 'Funarte', city: 'Poços de Caldas', scope: 'plateau', url: 'https://secult.mg.gov.br/x', deadline: null, amount: 'R$ 10 mil', description: 'd', sources: [], verified: false, status: 'approved' };
const messages = new Map();
const j = (x, s = 200, h = {}) => new Response(JSON.stringify(x), { status: s, headers: h });
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET'; const body = init.body && typeof init.body === 'string' && /^[[{]/.test(init.body) ? JSON.parse(init.body) : null;
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  const q = (k) => decodeURIComponent((u.match(new RegExp('[?&]' + k + '=eq\\.([^&]+)')) || [])[1] || '');
  if (u.includes('/vulcan_people_public')) return j([{ id: P1.id, slug: P1.slug, display_name: P1.display_name }]);
  if (u.includes('/vulcan_people')) { const id = q('id'); return j(id === P1.id ? [P1] : []); }
  if (u.includes('/vulcan_projects') && !u.includes('/vulcan_projects_public')) {
    if (method === 'POST') { const r = { id: crypto.randomUUID(), status: 'pending', ...body[0] }; return j([r], 201); }
    if (method === 'PATCH') return j([body]);
    return j([]);
  }
  if (u.includes('/vulcan_projects_public')) { const slug = q('slug'), id = q('id'); let rows = [PRJ].filter((p) => p.status === 'approved'); if (slug) rows = rows.filter((p) => p.slug === slug); if (id) rows = rows.filter((p) => p.id === id); return j(rows); }
  if (u.includes('/vulcan_opportunities_public')) return j([OPP]);
  if (u.includes('/vulcan_person_cv_public')) return j([]);
  if (u.includes('/vulcan_person_area_settings')) { if (method === 'POST') return j([body[0]], 201); return j([]); }
  if (u.includes('/vulcan_entity_axes_public')) return j([{ place_id: 'pl-1', kind: 'frente', label: 'Agua', ord: 0 }, { place_id: 'pl-2', kind: 'frente', label: 'Agua', ord: 1 }]);
  if (u.includes('/vulcan_places_public')) return j([{ id: 'pl-1', name: 'Espaço Rizoma', city: 'Águas da Prata' }, { id: 'pl-2', name: 'Casa Ninja', city: 'Poços de Caldas' }]);
  if (u.includes('/vulcan_entity_messages')) {
    if (method === 'POST') { const r = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...body[0] }; messages.set(r.id, r); return j([r], 201); }
    if (method === 'PATCH') { const m2 = messages.get(q('id')); if (m2) Object.assign(m2, body); return j(m2 ? [m2] : []); }
    let rows = [...messages.values()]; const id = q('id'), tid = q('target_id'), st = q('status');
    if (id) rows = rows.filter((x) => x.id === id); if (tid) rows = rows.filter((x) => x.target_id === tid); if (st) rows = rows.filter((x) => x.status === st);
    return j(rows);
  }
  if (u.includes('/vulcan_layouts')) return j([]);
  return j([], 200);
};
const O = 'https://site.test'; let ipn = 0;
const call = (path, method = 'GET', body, cookie, ip = '9.9.9.' + (++ipn)) => handleApi(new Request(O + path, { method, headers: { origin: O, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': ip }, body: body == null ? undefined : JSON.stringify(body) }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const login = async (email) => (await call('/api/auth/session', 'POST', { credential: await mk(email) })).headers.get('set-cookie').split(';')[0];

let r = await call('/api/opportunities'); let pj = await r.json();
t('opportunities public list', r.status === 200 && pj.count === 1 && pj.opportunities[0].title.includes('Funarte'));
r = await call('/api/opportunities?kind=edital'); pj = await r.json();
t('opportunities kind filter reaches db (mock returns same)', r.status === 200);
r = await call('/api/projects'); pj = await r.json();
t('projects public list', r.status === 200 && pj.projects[0].slug === 'prata-ativa');
r = await call('/api/project?slug=prata-ativa'); pj = await r.json();
t('project detail by slug', r.status === 200 && pj.project.blocks[0].type === 'descricao');
t('project bad id 400', (await call('/api/project?slug=../x')).status === 400);

r = await call('/api/axes?label=Agua'); pj = await r.json();
t('axes returns places sharing an axis', r.status === 200 && pj.count === 2 && pj.axes[0].name === 'Espaço Rizoma' && pj.axes[1].kind === 'frente');
t('message without session 401', (await call('/api/entity-messages', 'POST', { target_type: 'person', target_id: P1.id, body: 'oi' })).status === 401);
const fan = await login('fan@example.org');
r = await call('/api/entity-messages', 'POST', { target_type: 'person', target_id: P1.id, kind: 'partnership', body: '<script>x</script>Quero propor parceria. Tel: 35 99999-0000', anchor: 'Projetos' }, fan);
pj = await r.json();
t('registered user sends message, sanitized, pending', r.status === 201 && pj.status === 'pending');
const stored = [...messages.values()][0];
t('stored message has no tags, kind kept', stored.body.indexOf('<') === -1 && stored.kind === 'partnership' && stored.author_email === 'fan@example.org');
t('fan cannot read the inbox', (await call('/api/my/messages?target_type=person&target_id=' + P1.id, 'GET', undefined, fan)).status === 403);
const ana = await login('ana@example.org');
r = await call('/api/my/messages?target_type=person&target_id=' + P1.id, 'GET', undefined, ana); pj = await r.json();
t('profile owner reads own inbox', r.status === 200 && pj.count === 1 && pj.messages[0].body.includes('parceria'));
r = await call('/api/my/messages/decide', 'POST', { id: stored.id, status: 'accepted', decision_note: 'vamos conversar' }, ana);
t('owner accepts message', r.status === 200 && messages.get(stored.id).status === 'accepted');
t('fan cannot moderate', (await call('/api/my/messages/decide', 'POST', { id: stored.id, status: 'rejected' }, fan)).status === 403);
const boss = await login('boss@example.org');
r = await call('/api/admin/entity-messages?status=accepted', 'GET', undefined, boss); pj = await r.json();
t('admin inbox lists across entities', r.status === 200 && pj.count === 1);
t('admin gate on opportunities upsert', (await call('/api/admin/opportunities', 'POST', { title: 'X' }, fan)).status === 403);
r = await call('/api/admin/projects', 'POST', { title: 'Novo <i>Projeto</i>', owner_type: 'person', owner_id: P1.id, areas: ['arte'], blocks: [{ type: 'ficha_tecnica', items: [{ role: 'Direção', name: 'Ana' }] }, { type: 'bogus' }] }, boss);
pj = await r.json();
t('admin creates project, slug made, blocks filtered', r.status === 201 && pj.project.slug === 'novo-projeto' && pj.project.blocks.length === 1 && pj.project.blocks[0].items[0].name === 'Ana');
r = await call('/api/my/area-settings', 'POST', { person_id: P1.id, area: 'Arte', theme: 'neo-brutal', showcase_projects: [PRJ.id, 'not-a-uuid'], ord: 1 }, ana);
t('owner sets area theme + showcase, bad uuid dropped', r.status === 200 && (await r.clone().json()).setting.theme === 'neo-brutal' && (await r.json()).setting.showcase_projects.length === 1);
t('fan cannot set area settings', (await call('/api/my/area-settings', 'POST', { person_id: P1.id, area: 'Arte', theme: 'neon' }, fan)).status === 403);
t('bad theme falls back to padrao', (await (await call('/api/my/area-settings', 'POST', { person_id: P1.id, area: 'Arte', theme: '<script>' }, ana)).json()).setting.theme === 'padrao');
r = await call('/api/my/default-area', 'POST', { person_id: P1.id, area: 'Arte' }, ana);
t('owner sets default area', r.status === 200 && (await r.json()).default_area === 'Arte');
r = await call('/api/admin/projects?status=pending', 'GET', undefined, boss); pj = await r.json();
t('admin projects list shape', r.status === 200 && Array.isArray(pj.projects) && typeof pj.total === 'number');
t('non-admin blocked from admin lists', (await call('/api/admin/opportunities?status=draft&kind=fomento_resultado&q=funarte', 'GET', undefined, fan)).status === 403);
r = await call('/api/admin/opportunities?status=draft&limit=50&offset=0', 'GET', undefined, boss); pj = await r.json();
t('admin opportunities list paginates', r.status === 200 && pj.limit === 50 && pj.offset === 0 && Array.isArray(pj.opportunities));
console.log(fails ? fails + ' FAILURES' : 'ALL PASS');
