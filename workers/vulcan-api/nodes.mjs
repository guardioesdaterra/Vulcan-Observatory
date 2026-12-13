// ECS-style node system (editor 07/12/2026 00:40): entities = nodes with stable ids,
// components = typed attribute sets validated here, systems = renderers (UI) + validators (here).
// No raw HTML/CSS/JS anywhere: attrs are plain sanitized values, style is an allowlisted
// token set only. Drafts autosave to vulcan_node_drafts; publish is the vulcan_publish_page
// RPC (transactional, snapshots for rollback). See docs/editor-ecs-architecture.md.
const esc = (v) => encodeURIComponent(String(v));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const PAGE_ENTITY = /^entity:(person|place):([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
const PAGE_SITE = /^[a-z0-9][a-z0-9/-]{0,80}$/;

const THEMES = new Set(['padrao', 'neo-brutal', 'editorial', 'velvet', 'neon', 'terra']);
const STYLE_SCHEMA = {
  theme: [...THEMES],
  align: ['left', 'center', 'right', 'wide'],
  variant: ['default', 'card', 'outline', 'minimal'],
  size: ['sm', 'md', 'lg'],
  tone: ['default', 'muted', 'accent'],
};

// Free-form configs (existing 030 block types) keep the deep sanitizer; new generic node
// types get strict typed schemas. Both paths forbid raw markup and non-https/relative urls.
const FREEFORM_TYPES = new Set(['cv', 'projects', 'axes', 'opportunities', 'ficha_tecnica', 'cronograma', 'contribuicao', 'custom']);
const cleanT = (v, n) => String(v ?? '').replace(/<[^>]*>/g, ' ').replace(/[-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) || '';
const cleanUrl = (v, relative = true) => {
  const u = String(v ?? '').trim().slice(0, 500);
  if (/^https:\/\//.test(u)) return u;
  if (relative && u.startsWith('/') && !u.startsWith('//')) return u;
  return '';
};
const cleanConfig = (v, key, depth) => {
  if (v === null || v === undefined) return null;
  if (typeof v === 'string') {
    if (key && /url|href|src/i.test(key)) return cleanUrl(v);
    return cleanT(v, 2000);
  }
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  if (Array.isArray(v)) return v.slice(0, 60).map((x) => cleanConfig(x, '', (depth || 0) + 1));
  if (typeof v === 'object' && (depth || 0) < 6) {
    const o = {};
    for (const [k, val] of Object.entries(v).slice(0, 40)) o[cleanT(k, 60) || 'k'] = cleanConfig(val, k, (depth || 0) + 1);
    return o;
  }
  return null;
};

const s = (max) => (v) => cleanT(v, max);
const u = (v) => cleanUrl(v);
const i = (min, max) => (v) => { const n = Number(v); return Number.isInteger(n) && n >= min && n <= max ? n : null; };
const e = (values) => (v) => (values.includes(v) ? v : null);
const list = (max, itemSchema, required = []) => (v) => {
  if (!Array.isArray(v)) return [];
  return v.slice(0, max).map((it) => {
    if (!it || typeof it !== 'object') return null;
    const o = {};
    for (const [k, fn] of Object.entries(itemSchema)) { const val = fn(it[k]); if (val !== null && val !== '') o[k] = val; }
    if (required.some((k) => !(k in o))) return null;
    return Object.keys(o).length ? o : null;
  }).filter(Boolean);
};

// Strict attribute schemas for the generic node types. Unknown keys are dropped.
export const ATTR_SCHEMAS = {
  bio: { text: s(5000) },
  text: { text: s(5000) },
  heading: { text: s(200), level: i(1, 3) },
  image: { url: u, alt: s(300), credit: s(200) },
  video: { url: u, caption: s(300) },
  quote: { text: s(1000), cite: s(200) },
  links: { items: list(20, { label: s(80), url: u }, ['label', 'url']) },
  gallery: { items: list(30, { url: u, alt: s(300), credit: s(200) }, ['url']) },
  cta: { label: s(80), url: u, text: s(300) },
  map: { lat: (v) => { const n = Number(v); return Number.isFinite(n) && n >= -90 && n <= 90 ? n : null; }, lon: (v) => { const n = Number(v); return Number.isFinite(n) && n >= -180 && n <= 180 ? n : null; }, zoom: i(1, 19), label: s(120) },
  divider: {},
  spacer: { size: e(['sm', 'md', 'lg']) },
  section: { title: s(200) },
};
export const NODE_TYPES = new Set([...Object.keys(ATTR_SCHEMAS), ...FREEFORM_TYPES]);

// Sandbox tiers: what each permission level may place on a page.
export const TIER_PROFILE = ['bio', 'cv', 'gallery', 'links', 'text', 'image', 'quote', 'divider', 'spacer', 'heading'];
export const TIER_ENTITY = [...TIER_PROFILE, 'projects', 'axes', 'opportunities', 'ficha_tecnica', 'cronograma', 'contribuicao', 'video', 'map', 'cta', 'section'];
export const TIER_ADMIN = [...TIER_ENTITY, 'custom'];

export function validateAttrs(type, attrs) {
  if (FREEFORM_TYPES.has(type)) return cleanConfig(attrs && typeof attrs === 'object' ? attrs : {}, '', 0) || {};
  const schema = ATTR_SCHEMAS[type];
  if (!schema) return null;
  const out = {};
  const src = attrs && typeof attrs === 'object' ? attrs : {};
  for (const [k, fn] of Object.entries(schema)) {
    const val = fn(src[k]);
    if (val !== null && val !== '' && !(Array.isArray(val) && !val.length)) out[k] = val;
  }
  return out;
}

export function validateStyle(style) {
  const out = {};
  const src = style && typeof style === 'object' ? style : {};
  for (const [k, values] of Object.entries(STYLE_SCHEMA)) if (values.includes(src[k])) out[k] = src[k];
  return out;
}

export function parsePage(page) {
  const p = String(page || '');
  const ent = p.match(PAGE_ENTITY);
  if (ent) return { kind: 'entity', entityType: ent[1], entityId: ent[2] };
  if (PAGE_SITE.test(p) && !p.includes('..')) return { kind: 'site' };
  return null;
}

// Permission levels: anon (no session, public reads) < user (own profile) < entity
// owner/editor (vulcan_entity_roles, separate from membership) < admin (site editor mode).
// claimed_by remains as a legacy fallback for owners.
export async function entityRole(env, sbJson, actor, entityType, entityId) {
  const email = String(actor || '').toLowerCase();
  if (!email) return null;
  const rows = (await sbJson(env, `vulcan_entity_roles?entity_type=eq.${entityType}&entity_id=eq.${entityId}&email=ilike.${esc(email)}&select=role&limit=1`).catch(() => [])) || [];
  if (rows[0] && (rows[0].role === 'owner' || rows[0].role === 'editor')) return rows[0].role;
  const t = entityType === 'person' ? 'vulcan_people' : 'vulcan_places';
  const owner = ((await sbJson(env, `${t}?id=eq.${entityId}&select=claimed_by`).catch(() => [])) || [])[0];
  if (owner && (owner.claimed_by || '').toLowerCase() === email) return 'owner';
  return null;
}

// What the actor may do on a page: { edit: bool, publish: bool, types: [...] }.
export async function pagePermission(env, sbJson, actor, isAdmin, page) {
  const parsed = parsePage(page);
  if (!parsed) return null;
  if (isAdmin) return { edit: true, publish: true, types: TIER_ADMIN, level: 'admin' };
  if (parsed.kind === 'site') return { edit: false, publish: false, types: [], level: 'user' };
  const role = await entityRole(env, sbJson, actor, parsed.entityType, parsed.entityId);
  if (!role) return { edit: false, publish: false, types: [], level: 'user' };
  const types = parsed.entityType === 'person' ? TIER_PROFILE : TIER_ENTITY;
  return { edit: true, publish: true, types, level: role, entityType: parsed.entityType, entityId: parsed.entityId };
}

const nodeOut = (n) => ({ id: n.id, page: n.page, parent_id: n.parent_id, position: n.position, type: n.type, attrs: n.attrs, style: n.style, visible: n.visible, revision: n.revision, updated_by: n.updated_by, updated_at: n.updated_at });

export async function nodesPublic(c) {
  const { req, env, path, m, url, json, err, sbReady, sbJson } = c;
  if (path !== '/api/nodes' || m !== 'GET') return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  const page = url.searchParams.get('page') || '';
  const parsed = parsePage(page);
  if (!parsed) return err(400, 'bad_page');
  if (parsed.kind === 'entity') {
    const t = parsed.entityType === 'person' ? 'vulcan_people' : 'vulcan_places';
    const ent = ((await sbJson(env, `${t}?id=eq.${parsed.entityId}&select=status`).catch(() => [])) || [])[0];
    if (!ent || ent.status !== 'approved') return err(404, 'not_found');
  }
  const rows = (await sbJson(env, `vulcan_nodes?page=eq.${esc(page)}&visible=is.true&order=position.asc&limit=500`).catch(() => [])) || [];
  return json({ count: rows.length, nodes: rows.map(nodeOut) }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
}

export async function nodesSession(c) {
  const { req, env, path, m, url, json, err, readJson, sbJson, sbReady, rateLimited, actor, isAdmin } = c;
  const PATHS = new Set(['/api/editor/nodes', '/api/editor/autosave', '/api/editor/publish', '/api/editor/rollback', '/api/editor/snapshots', '/api/my/entity-roles', '/api/admin/entity-roles']);
  if (!PATHS.has(path)) return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  const audit = (action, entityType, entityId, detail) =>
    sbJson(env, 'vulcan_admin_audit', { method: 'POST', headers: { prefer: 'return=minimal' }, body: JSON.stringify([{ actor, action, entity_type: entityType || null, entity_id: entityId || null, detail: detail || {} }]) }).catch(() => null);

  // Roles do actor (para o cliente saber o que pode editar).
  if (path === '/api/my/entity-roles' && m === 'GET') {
    const rows = (await sbJson(env, 'vulcan_entity_roles?email=ilike.' + esc(actor.toLowerCase()) + '&order=created_at.desc&limit=200').catch(() => [])) || [];
    return json({ count: rows.length, roles: rows, isAdmin });
  }

  // Admin concede/revoga owner/editor de uma entidade. Separado de membership.
  if (path === '/api/admin/entity-roles' && (m === 'GET' || m === 'POST')) {
    if (!isAdmin) return err(403, 'forbidden');
    if (m === 'GET') {
      const et = url.searchParams.get('entity_type') || '', eid = url.searchParams.get('entity_id') || '';
      const q = ['order=created_at.asc', 'limit=500'];
      if (et === 'person' || et === 'place') q.push('entity_type=eq.' + et);
      if (UUID.test(eid)) q.push('entity_id=eq.' + eid);
      const rows = (await sbJson(env, 'vulcan_entity_roles?' + q.join('&')).catch(() => [])) || [];
      return json({ count: rows.length, roles: rows });
    }
    const b = await readJson(req, 4000);
    if (!b) return err(400, 'bad_request');
    const et = b.entity_type === 'place' ? 'place' : (b.entity_type === 'person' ? 'person' : '');
    const eid = String(b.entity_id || '');
    const email = String(b.email || '').toLowerCase().trim().slice(0, 200);
    if (!et || !UUID.test(eid) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err(400, 'bad_fields');
    const exists = ((await sbJson(env, (et === 'person' ? 'vulcan_people' : 'vulcan_places') + '?id=eq.' + eid + '&select=id').catch(() => [])) || [])[0];
    if (!exists) return err(404, 'not_found');
    if (b.action === 'revoke') {
      await sbJson(env, `vulcan_entity_roles?entity_type=eq.${et}&entity_id=eq.${eid}&email=ilike.${esc(email)}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } }).catch(() => null);
      await audit('entity_role.revoke', et, eid, { email });
      return json({ revoked: email });
    }
    const role = b.role === 'editor' ? 'editor' : 'owner';
    const out = await sbJson(env, 'vulcan_entity_roles?on_conflict=entity_type,entity_id,email', {
      method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify([{ entity_type: et, entity_id: eid, email, role, granted_by: actor, updated_at: new Date().toISOString() }]),
    });
    await audit('entity_role.grant', et, eid, { email, role });
    return json({ role: out && out[0] });
  }

  // Estado completo da pagina para o editor (publicado + rascunhos do autosave).
  if (path === '/api/editor/nodes' && m === 'GET') {
    const page = url.searchParams.get('page') || '';
    const perm = await pagePermission(env, sbJson, actor, isAdmin, page);
    if (!perm) return err(400, 'bad_page');
    if (!perm.edit) return err(403, 'forbidden');
    const published = (await sbJson(env, `vulcan_nodes?page=eq.${esc(page)}&order=position.asc&limit=500`).catch(() => [])) || [];
    const drafts = (await sbJson(env, `vulcan_node_drafts?page=eq.${esc(page)}&order=position.asc&limit=500`).catch(() => [])) || [];
    return json({ page, permission: { level: perm.level, types: perm.types, publish: perm.publish }, published: published.map(nodeOut), drafts });
  }

  // Autosave (cliente manda com debounce de 5s): grava rascunhos, nao publica.
  // Conflito: base_revision diferente da revisao publicada atual -> 409 com o estado atual.
  if (path === '/api/editor/autosave' && m === 'POST') {
    if (await rateLimited(req, env, 'autosave:' + actor, 120, 300)) return err(429, 'rate_limited');
    const b = await readJson(req, 60000);
    if (!b || !Array.isArray(b.ops)) return err(400, 'bad_request');
    const page = String(b.page || '');
    const perm = await pagePermission(env, sbJson, actor, isAdmin, page);
    if (!perm) return err(400, 'bad_page');
    if (!perm.edit) return err(403, 'forbidden');
    const allowed = new Set(perm.types);
    const ops = b.ops.slice(0, 100);
    const now = new Date().toISOString();
    const saved = [], errors = [];
    const ids = ops.map((o) => String((o && o.node_id) || '')).filter((x) => UUID.test(x));
    const current = new Map();
    if (ids.length) {
      const inList = '(' + ids.join(',') + ')';
      const rows = (await sbJson(env, `vulcan_nodes?id=in.${inList}&select=id,revision`).catch(() => [])) || [];
      for (const r of rows) current.set(r.id, r.revision);
    }
    for (const o of ops) {
      const op = o && o.op === 'delete' ? 'delete' : 'upsert';
      let nodeId = String((o && o.node_id) || '');
      if (op === 'delete') {
        if (!UUID.test(nodeId)) { errors.push({ node_id: nodeId, error: 'bad_id' }); continue; }
        if (!current.has(nodeId)) { saved.push({ node_id: nodeId, op: 'delete', skipped: true }); continue; }
        const base = Number(o.base_revision);
        if (!Number.isInteger(base) || base !== current.get(nodeId)) { errors.push({ node_id: nodeId, error: 'revision_conflict', current_revision: current.get(nodeId) }); continue; }
        await sbJson(env, 'vulcan_node_drafts?on_conflict=node_id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ node_id: nodeId, page, op: 'delete', type: 'text', base_revision: base, updated_by: actor, updated_at: now }]) });
        saved.push({ node_id: nodeId, op: 'delete' });
        continue;
      }
      const type = String((o && o.type) || '');
      if (!NODE_TYPES.has(type)) { errors.push({ node_id: nodeId, error: 'bad_type' }); continue; }
      if (!allowed.has(type)) { errors.push({ node_id: nodeId, error: 'type_not_allowed', type }); continue; }
      if (!nodeId) nodeId = crypto.randomUUID();
      if (!UUID.test(nodeId)) { errors.push({ node_id: '', error: 'bad_id' }); continue; }
      const parent = String((o && o.parent_id) || '');
      const exists = current.has(nodeId);
      const base = Number(o.base_revision);
      if (exists && (!Number.isInteger(base) || base !== current.get(nodeId))) { errors.push({ node_id: nodeId, error: 'revision_conflict', current_revision: current.get(nodeId) }); continue; }
      if (!exists && current.size && nodeId && base > 0) { errors.push({ node_id: nodeId, error: 'revision_conflict', current_revision: 0 }); continue; }
      const row = {
        node_id: nodeId, page,
        parent_id: UUID.test(parent) ? parent : null,
        position: Number.isInteger(Number(o.position)) ? Number(o.position) : 0,
        type, attrs: validateAttrs(type, o.attrs), style: validateStyle(o.style),
        visible: o.visible !== false, op: 'upsert', base_revision: exists ? current.get(nodeId) : 0,
        updated_by: actor, updated_at: now,
      };
      await sbJson(env, 'vulcan_node_drafts?on_conflict=node_id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([row]) });
      saved.push({ node_id: nodeId, op: 'upsert', revision: row.base_revision });
    }
    if (errors.length && !saved.length) return json({ errors }, 409);
    await audit('nodes.autosave', perm.entityType, perm.entityId, { page, saved: saved.length, errors: errors.length });
    return json({ page, saved, errors }, errors.length ? 207 : 200);
  }

  // Publish: admin (qualquer pagina) ou owner/editor da entidade (so a propria pagina).
  // Transacional no banco (RPC), depois snapshot best-effort no R2.
  if (path === '/api/editor/publish' && m === 'POST') {
    if (await rateLimited(req, env, 'publish:' + actor, 30, 3600)) return err(429, 'rate_limited');
    const b = await readJson(req, 2000);
    const page = String((b && b.page) || '');
    const perm = await pagePermission(env, sbJson, actor, isAdmin, page);
    if (!perm) return err(400, 'bad_page');
    if (!perm.publish) return err(403, 'forbidden');
    const out = (await sbJson(env, 'rpc/vulcan_publish_page', { method: 'POST', body: JSON.stringify({ p_page: page, p_actor: actor }) }).catch(() => null)) || [];
    const res = Array.isArray(out) ? out[0] : out;
    if (!res) return err(500, 'publish_failed');
    await audit('nodes.publish', perm.entityType, perm.entityId, { page, published: res.published, snapshot_id: res.snapshot_id, revision: res.revision });
    if (env.BUCKET) {
      try {
        const nodes = (await sbJson(env, `vulcan_nodes?page=eq.${esc(page)}&order=position.asc&limit=500`).catch(() => [])) || [];
        const key = 'snapshots/' + page.replace(/[^a-z0-9-]+/gi, '_') + '/' + now() + '-r' + res.revision + '.json';
        await env.BUCKET.put(key, JSON.stringify({ page, revision: res.revision, published_by: actor, at: new Date().toISOString(), nodes }));
      } catch (e2) { console.error('[r2]', e2 && e2.message); }
    }
    return json({ page, published: res.published, snapshot_id: res.snapshot_id, revision: res.revision });
  }

  if (path === '/api/editor/snapshots' && m === 'GET') {
    const page = url.searchParams.get('page') || '';
    const perm = await pagePermission(env, sbJson, actor, isAdmin, page);
    if (!perm) return err(400, 'bad_page');
    if (!perm.edit) return err(403, 'forbidden');
    const rows = (await sbJson(env, `vulcan_page_snapshots?page=eq.${esc(page)}&select=id,page,revision,reason,created_by,created_at&order=created_at.desc&limit=20`).catch(() => [])) || [];
    return json({ count: rows.length, snapshots: rows });
  }

  // Rollback: admin only.
  if (path === '/api/editor/rollback' && m === 'POST') {
    if (!isAdmin) return err(403, 'forbidden');
    const b = await readJson(req, 2000);
    const page = String((b && b.page) || '');
    const snap = String((b && b.snapshot_id) || '');
    if (!parsePage(page) || !UUID.test(snap)) return err(400, 'bad_request');
    const out = (await sbJson(env, 'rpc/vulcan_rollback_page', { method: 'POST', body: JSON.stringify({ p_page: page, p_snapshot: snap, p_actor: actor }) }).catch(() => null));
    const n = typeof out === 'number' ? out : (Array.isArray(out) ? out[0] : null);
    if (n === -1 || n === null || n === undefined) return err(404, 'snapshot_not_found');
    await audit('nodes.rollback', null, null, { page, snapshot_id: snap, restored: n });
    return json({ page, restored: n });
  }

  return null;
}

function now() { return Date.now(); }
