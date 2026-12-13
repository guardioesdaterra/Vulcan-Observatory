// Tests for the ECS node system (nodes.mjs): schema validation, style tokens, tiers,
// permissions, autosave drafts, revision conflicts, publish/rollback. Run: node test-nodes.mjs
import { handleApi } from './api.mjs';
import { validateAttrs, validateStyle, parsePage, NODE_TYPES, TIER_PROFILE, TIER_ENTITY, TIER_ADMIN } from './nodes.mjs';
import { webcrypto as crypto } from 'node:crypto';
if (!globalThis.crypto) globalThis.crypto = crypto;

let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };

// ---- pure validators ----
let a = validateAttrs('text', { text: '<b>Oi</b> <script>x</script>mundo', evil: 'drop-me' });
t('text node: tags stripped, unknown keys dropped', a.text === 'Oi x mundo' && !('evil' in a));
a = validateAttrs('links', { items: [{ label: 'Site', url: 'https://x.org' }, { label: 'Bad', url: 'javascript:x' }, { label: 'Rel', url: '/sobre' }] });
t('links: https and relative urls kept, javascript: dropped', a.items.length === 2 && a.items[0].url === 'https://x.org' && a.items[1].url === '/sobre');
a = validateAttrs('map', { lat: -22, lon: -46.5, zoom: 24, label: '<i>X</i>' });
t('map: zoom out of range dropped, label cleaned', a.lat === -22 && a.zoom === undefined && a.label === 'X');
a = validateAttrs('ficha_tecnica', { items: [{ role: '<b>Direção</b>', name: 'Ana' }] });
t('freeform type keeps deep-sanitized config', a.items[0].role === 'Direção' && a.items[0].name === 'Ana');
t('unknown node type rejected', validateAttrs('nope', {}) === null);
let st = validateStyle({ theme: 'neon', align: 'center', color: 'red', css: 'body{display:none}' });
t('style: allowlisted tokens only', st.theme === 'neon' && st.align === 'center' && !('color' in st) && !('css' in st));
t('bad theme token dropped', !('theme' in validateStyle({ theme: 'hacker' })));
t('tiers nest: profile < entity < admin', TIER_PROFILE.every((x) => TIER_ENTITY.includes(x)) && TIER_ENTITY.every((x) => TIER_ADMIN.includes(x)) && TIER_ADMIN.includes('custom') && !TIER_PROFILE.includes('custom'));
t('all tier types are known node types', [...TIER_ADMIN].every((x) => NODE_TYPES.has(x)));
t('parsePage entity', JSON.stringify(parsePage('entity:person:12345678-1234-1234-1234-123456789abc')) === JSON.stringify({ kind: 'entity', entityType: 'person', entityId: '12345678-1234-1234-1234-123456789abc' }));
t('parsePage site + rejects junk', parsePage('home').kind === 'site' && parsePage('entity:person:nope') === null && parsePage('../etc') === null && parsePage('') === null);

// ---- routes against a mock Supabase ----
const kv = new Map();
const ALLOW = { async get(k, ty) { const v = kv.get(k); if (v === undefined) return null; return ty === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const BUCKET_STORE = new Map();
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', ALLOWED_ORIGIN: 'https://site.test', BUCKET: { async put(k, v) { BUCKET_STORE.set(k, v); } } };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const PID = crypto.randomUUID(), LID = crypto.randomUUID();
const P1 = { id: PID, slug: 'ana-raiz', display_name: 'Ana Raiz', status: 'approved', claimed_by: 'ana@example.org' };
const PLACE = { id: LID, name: 'Casa Ninja', status: 'approved', claimed_by: null };
const nodes = new Map(); const drafts = new Map(); const snaps = []; const roles = new Map();
const j = (x, s = 200) => new Response(JSON.stringify(x), { status: s });
const PAGE = 'entity:person:' + PID, PPAGE = 'entity:place:' + LID;
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET'; const body = init.body && typeof init.body === 'string' && /^[[{]/.test(init.body) ? JSON.parse(init.body) : null;
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  const q = (k) => decodeURIComponent((u.match(new RegExp('[?&]' + k + '=eq\\.([^&]+)')) || [])[1] || '');
  if (u.includes('/rpc/vulcan_publish_page')) {
    const page = body.p_page;
    snaps.push({ id: crypto.randomUUID(), page, revision: 1, reason: 'pre-publish', created_by: body.p_actor, created_at: new Date().toISOString() });
    let n = 0;
    for (const [id, d] of [...drafts.entries()]) {
      if (d.page !== page) continue;
      if (d.op === 'delete') nodes.delete(id);
      else { const cur = nodes.get(id); nodes.set(id, { id, page, parent_id: d.parent_id, position: d.position, type: d.type, attrs: d.attrs, style: d.style, visible: d.visible, revision: (cur ? cur.revision : 0) + 1, updated_by: body.p_actor, updated_at: d.updated_at }); }
      drafts.delete(id); n++;
    }
    return j([{ published: n, snapshot_id: snaps[snaps.length - 1].id, revision: 2 }]);
  }
  if (u.includes('/rpc/vulcan_rollback_page')) return j(2);
  if (u.includes('/vulcan_page_snapshots')) return j(snaps.map((s) => ({ id: s.id, page: s.page, revision: s.revision, reason: s.reason, created_by: s.created_by, created_at: s.created_at })));
  if (u.includes('/vulcan_entity_roles')) {
    if (method === 'POST') { const r = body[0]; roles.set(r.entity_type + ':' + r.entity_id + ':' + r.email.toLowerCase(), r); return j([r], 201); }
    if (method === 'DELETE') { const em = decodeURIComponent((u.match(/email=ilike\.([^&]+)/) || [])[1] || ''); for (const [k, v] of roles) if (v.email === em.toLowerCase()) roles.delete(k); return j([]); }
    const em = decodeURIComponent((u.match(/email=ilike\.([^&]+)/) || [])[1] || '').toLowerCase();
    let rows = [...roles.values()];
    if (em) rows = rows.filter((r) => r.email.toLowerCase() === em);
    const et = q('entity_type'), eid = q('entity_id');
    if (et) rows = rows.filter((r) => r.entity_type === et);
    if (eid) rows = rows.filter((r) => r.entity_id === eid);
    return j(rows);
  }
  if (u.includes('/vulcan_node_drafts')) {
    if (method === 'POST') { const d = body[0]; drafts.set(d.node_id, d); return j([d], 201); }
    if (method === 'DELETE') { drafts.delete(q('node_id')); return j([]); }
    const pg = q('page'); let rows = [...drafts.values()]; if (pg) rows = rows.filter((d) => d.page === pg);
    return j(rows);
  }
  if (u.includes('/vulcan_nodes')) {
    if (method === 'POST') { const r = { revision: 1, ...body[0] }; nodes.set(r.id, r); return j([r], 201); }
    if (method === 'PATCH') { const n2 = nodes.get(q('id')); if (n2) Object.assign(n2, body); return j(n2 ? [n2] : []); }
    if (method === 'DELETE') { nodes.delete(q('id')); return j([]); }
    const id = q('id'), pg = q('page');
    if (id) return j(nodes.has(id) ? [nodes.get(id)] : []);
    let rows = [...nodes.values()];
    if (pg) rows = rows.filter((n) => n.page === pg);
    if (u.includes('id=in.')) { const ids = (u.match(/id=in\.\(([^)]+)\)/) || [])[1].split(','); rows = rows.filter((n) => ids.includes(n.id)); }
    if (u.includes('visible=is.true')) rows = rows.filter((n) => n.visible);
    return j(rows);
  }
  if (u.includes('/vulcan_people')) return j(u.includes(PID) || q('id') === PID ? [P1] : []);
  if (u.includes('/vulcan_places')) return j(q('id') === LID || u.includes(LID) ? [PLACE] : []);
  if (u.includes('/vulcan_admin_audit')) return j([], 201);
  if (u.includes('/vulcan_layouts')) return j([]);
  return j([], 200);
};
const O = 'https://site.test'; let ipn = 0;
const call = (path, method = 'GET', body, cookie, ip = '9.9.9.' + (++ipn)) => handleApi(new Request(O + path, { method, headers: { origin: O, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': ip }, body: body == null ? undefined : JSON.stringify(body) }), env);
const login = async (email) => (await call('/api/auth/session', 'POST', { credential: await mk(email) })).headers.get('set-cookie').split(';')[0];

const ana = await login('ana@example.org');
const fan = await login('fan@example.org');
const boss = await login('boss@example.org');

let r = await call('/api/editor/autosave', 'POST', { page: PAGE, ops: [{ type: 'text', attrs: { text: 'oi' } }] });
t('autosave without session 401', r.status === 401);
r = await call('/api/editor/autosave', 'POST', { page: PAGE, ops: [{ type: 'text', attrs: { text: 'oi' } }] }, fan);
t('non-owner cannot autosave profile page', r.status === 403);
r = await call('/api/editor/autosave', 'POST', { page: PAGE, ops: [{ type: 'text', attrs: { text: '<b>Oi</b>' }, position: 0 }] }, ana);
let pj = await r.json();
const nid = pj.saved && pj.saved[0] && pj.saved[0].node_id;
t('owner autosaves a draft (id assigned)', r.status === 200 && !!nid && drafts.get(nid).attrs.text === 'Oi');
t('draft is not published yet', nodes.size === 0);
r = await call('/api/editor/autosave', 'POST', { page: PAGE, ops: [{ type: 'cta', attrs: { label: 'x', url: 'https://x.org' } }] }, ana);
pj = await r.json();
t('profile tier rejects cta (entity-only type)', (r.status === 409 || r.status === 207) && pj.errors[0].error === 'type_not_allowed');
r = await call('/api/editor/autosave', 'POST', { page: PAGE, ops: [{ type: 'custom', attrs: {} }] }, ana);
pj = await r.json();
t('profile tier rejects custom (admin-only)', (r.status === 409 || r.status === 207) && pj.errors[0].error === 'type_not_allowed');

r = await call('/api/editor/publish', 'POST', { page: PAGE }, ana);
pj = await r.json();
t('owner publishes own entity page', r.status === 200 && pj.published === 1 && nodes.get(nid).revision === 1);
t('publish wrote an R2 snapshot', BUCKET_STORE.size === 1 && [...BUCKET_STORE.keys()][0].includes('snapshots/entity_person_'));
r = await call('/api/nodes?page=' + PAGE); pj = await r.json();
t('public reads published nodes', r.status === 200 && pj.count === 1 && pj.nodes[0].type === 'text');
r = await call('/api/editor/nodes?page=' + PAGE, 'GET', undefined, ana); pj = await r.json();
t('editor state shows published + permission', r.status === 200 && pj.published.length === 1 && pj.permission.level === 'owner' && pj.permission.types.includes('bio'));

// revision conflict
r = await call('/api/editor/autosave', 'POST', { page: PAGE, ops: [{ node_id: nid, base_revision: 99, type: 'text', attrs: { text: 'stale' } }] }, ana);
pj = await r.json();
t('stale base_revision conflicts (409)', r.status === 409 && pj.errors[0].error === 'revision_conflict' && pj.errors[0].current_revision === 1);
r = await call('/api/editor/autosave', 'POST', { page: PAGE, ops: [{ node_id: nid, base_revision: 1, type: 'text', attrs: { text: 'atualizado' } }] }, ana);
t('correct base_revision saves draft', r.status === 200 && drafts.get(nid).attrs.text === 'atualizado');

// site pages: admin only
t('owner cannot autosave a site page', (await call('/api/editor/autosave', 'POST', { page: 'home', ops: [{ type: 'text', attrs: { text: 'x' } }] }, ana)).status === 403);
r = await call('/api/editor/autosave', 'POST', { page: 'home', ops: [{ type: 'custom', attrs: { note: 'admin bloco' } }] }, boss);
t('admin editor autosaves site page with custom type', r.status === 200);
r = await call('/api/editor/publish', 'POST', { page: 'home' }, boss);
t('admin publishes site page', r.status === 200 && (await r.json()).published >= 1);

// entity roles (admin grants editor on a place; editor can then autosave, fan cannot)
t('non-admin cannot grant roles', (await call('/api/admin/entity-roles', 'POST', { entity_type: 'place', entity_id: LID, email: 'ed@example.org', role: 'editor' }, ana)).status === 403);
r = await call('/api/admin/entity-roles', 'POST', { entity_type: 'place', entity_id: LID, email: 'ed@example.org', role: 'editor' }, boss);
t('admin grants editor role', r.status === 200 && roles.size === 1);
const ed = await login('ed@example.org');
r = await call('/api/editor/autosave', 'POST', { page: PPAGE, ops: [{ type: 'cta', attrs: { label: 'Apoie', url: 'https://apoie.org' } }] }, ed);
t('granted editor autosaves place page (entity tier allows cta)', r.status === 200);
t('fan still cannot edit the place', (await call('/api/editor/autosave', 'POST', { page: PPAGE, ops: [{ type: 'text', attrs: { text: 'x' } }] }, fan)).status === 403);
r = await call('/api/my/entity-roles', 'GET', undefined, ed); pj = await r.json();
t('editor sees own roles', r.status === 200 && pj.count === 1 && pj.roles[0].role === 'editor');

// rollback: admin only
t('non-admin cannot rollback', (await call('/api/editor/rollback', 'POST', { page: PAGE, snapshot_id: snaps[0].id }, ana)).status === 403);
r = await call('/api/editor/rollback', 'POST', { page: PAGE, snapshot_id: snaps[0].id }, boss);
t('admin rolls back', r.status === 200 && (await r.json()).restored === 2);
r = await call('/api/editor/snapshots?page=' + PAGE, 'GET', undefined, ana); pj = await r.json();
t('snapshots list for page editor', r.status === 200 && pj.count >= 1 && pj.snapshots[0].reason === 'pre-publish');

console.log(fails ? fails + ' FAILURES' : 'ALL PASS');
process.exit(fails ? 1 : 0);
