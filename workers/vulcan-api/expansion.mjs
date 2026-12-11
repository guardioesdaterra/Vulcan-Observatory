import { beginProjectMedia, mediaManifest, mediaEnabled, projectMediaApproval } from './project-media.mjs';
// Expansion: opportunities, projects (typed blocks), entity messages (private to the entity).
// Public reads come from the *_public views (approved only). Messages have NO public view:
// they are readable only by the profile owner/editor (entity_roles, 032) or an admin, via session.
import { entityRole } from './nodes.mjs';
const esc = (v) => encodeURIComponent(String(v));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const SLUG = /^[a-z0-9-]{1,80}$/;
const cleanT = (v, n) => String(v ?? '').replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) || '';
const cleanStrArr = (v, max, n) => (Array.isArray(v) ? v.map((x) => cleanT(x, n)).filter(Boolean).slice(0, max) : []);
const cleanBlocks = (v) => {
  if (!Array.isArray(v)) return [];
  const TYPES = new Set(['descricao', 'texto', 'ficha_tecnica', 'cronograma', 'contribuicao', 'links', 'galeria']);
  return v.slice(0, 30).map((b) => {
    const type = cleanT(b && b.type, 20);
    if (!TYPES.has(type)) return null;
    const out = { type, title: cleanT(b.title, 120) || undefined };
    if (b.body !== undefined) out.body = cleanT(b.body, 4000);
    if (Array.isArray(b.items)) {
      out.items = b.items.slice(0, 60).map((it) => {
        const o = {};
        for (const k of ['role', 'name', 'when', 'what', 'status', 'kind', 'label', 'detail', 'alt', 'credit']) if (it && it[k] !== undefined) o[k] = cleanT(it[k], 200);
        if (it && it.url !== undefined) { const u = String(it.url || ''); if (/^https:\/\//.test(u) || u.startsWith('/')) o.url = u.slice(0, 500); }
        return o;
      });
    }
    return out;
  }).filter(Boolean);
};
const cleanSources = (v) => (Array.isArray(v) ? v.slice(0, 20).map((s) => ({
  system: cleanT(s && (s.system || s.name), 80),
  url: /^https:\/\//.test(String((s && s.url) || '')) ? String(s.url).slice(0, 500) : undefined,
  license: cleanT(s && s.license, 160) || undefined,
  collected_at: cleanT(s && s.collected_at, 40) || undefined,
})).filter((s) => s.system) : []);
const slugify = (v) => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

const OPP_COLS = 'id,title,kind,areas,org,city,scope,place_id,person_id,url,deadline,amount,description,sources,verified,updated_at';
const UNLINKED_OWNER = '00000000-0000-0000-0000-000000000000';
const projectOwnerView = (type) => type === 'person' ? 'vulcan_people_public' : 'vulcan_places_public';
const validProjectOwner = async (env, sbJson, type, id) => !!(await sbJson(env, `${projectOwnerView(type)}?id=eq.${id}&select=id&limit=1`))?.some((row) => row.id === id);
const normalizeProjectSource = (value) => {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > 500) return null;
  try {
    const u = new URL(value.trim());
    return u.protocol === 'https:' && !u.username && !u.password && u.href.length <= 500 ? u.href : null;
  } catch { return null; }
};
const PROJ_COLS = 'id,slug,title,summary,owner_type,owner_id,areas,city,blocks,sources,featured_rank,updated_at';

export async function expansionPublic(c) {
  const { req, env, path, m, url, json, err, sbReady, sbJson, sbAll, readJson, rateLimited, turnstileOk } = c;

  if (path === '/api/opportunities' && m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const q = ['select=' + OPP_COLS, 'order=deadline.asc.nullslast,updated_at.desc', 'limit=500'];
    const kind = url.searchParams.get('kind') || ''; if (/^[a-z_]{1,24}$/.test(kind)) q.push('kind=eq.' + kind);
    const city = url.searchParams.get('city') || ''; if (city) q.push('city=eq.' + esc(city.slice(0, 80)));
    const area = url.searchParams.get('area') || ''; if (area) q.push('areas=cs.' + encodeURIComponent('{"' + area.replace(/["{}\\]/g, '').slice(0, 60) + '"}'));
    const rows = await sbAll(env, 'vulcan_opportunities_public?' + q.join('&'));
    return json({ generated_at: new Date().toISOString(), count: rows.length, opportunities: rows }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  }

  if (path === '/api/projects/suggest/config' && m === 'GET') {
    const ready = !!(sbReady(env) && env.ALLOW && env.TURNSTILE_SECRET && env.TURNSTILE_SITE_KEY);
    return json({ ready, siteKey: ready ? env.TURNSTILE_SITE_KEY : '', mediaReady: ready && mediaEnabled(env) }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  }

  if (path === '/api/projects/suggest' && m === 'POST') {
    if (!sbReady(env) || !env.ALLOW || !env.TURNSTILE_SECRET || !env.TURNSTILE_SITE_KEY) return err(503, 'not_configured');
    const b = await readJson(req, 12000);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return err(400, 'bad_request');
    if (b.website) return json({ id: crypto.randomUUID(), status: 'pending' }, 201);
    if (await rateLimited(req, env, 'project-suggest', 5, 3600)) return err(429, 'rate_limited');
    if (b.consent !== true) return err(400, 'consent_required');
    const field = (v, max) => typeof v === 'string' ? cleanT(v, max) : '';
    const title = field(b.title, 160), summary = field(b.summary, 500), city = field(b.city, 120);
    const name = field(b.responsible, 160), owner_type = b.owner_type;
    if (title.length < 3 || summary.length < 10 || city.length < 2 || name.length < 2 || !['person', 'place'].includes(owner_type)) return err(400, 'missing_fields');
    const source = normalizeProjectSource(b.source_url);
    if (!source) return err(400, 'bad_source');
    let manifest;
    if (b.media !== undefined) {
      try { manifest = mediaManifest(b.media); }
      catch (e) { if (e.status && e.code) return err(e.status, e.code); throw e; }
      if (!mediaEnabled(env)) return err(503, 'media_unavailable');
    }
    if (!(await turnstileOk(req, env, b.turnstile))) return err(400, 'captcha_failed');
    const pending = await sbJson(env, 'vulcan_projects?status=eq.pending&origin=eq.public_form&select=id&limit=200');
    if (pending?.length >= 200) return err(503, 'queue_full');
    const id = crypto.randomUUID();
    const detail = field(b.detail, 2500);
    const row = {
      id, slug: `${(slugify(title) || 'projeto').slice(0, 66)}-${id.replace(/-/g, '').slice(0, 12)}`,
      title, summary, city, owner_type, owner_id: UNLINKED_OWNER,
      areas: [...new Set(cleanStrArr(typeof b.areas === 'string' ? b.areas.split(',') : [], 6, 60))],
      blocks: detail ? [{ type: 'descricao', body: detail }] : [],
      sources: [{ system: 'public_form', url: source, collected_at: new Date().toISOString().slice(0, 10) }],
      review_note: name, origin: 'public_form', status: 'pending',
    };
    if (manifest) return beginProjectMedia(c, row, manifest);
    const saved = await sbJson(env, 'vulcan_projects?select=id,status', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    if (saved?.[0]?.id !== id) return err(502, 'save_failed');
    return json({ id, status: 'pending' }, 201);
  }

  if (path === '/api/projects' && m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const q = ['select=' + PROJ_COLS, 'order=featured_rank.asc.nullslast,title.asc', 'limit=300'];
    const ot = url.searchParams.get('owner_type') || ''; if (ot === 'person' || ot === 'place') q.push('owner_type=eq.' + ot);
    const oid = url.searchParams.get('owner_id') || ''; if (UUID.test(oid)) q.push('owner_id=eq.' + oid);
    const area = url.searchParams.get('area') || ''; if (area) q.push('areas=cs.' + encodeURIComponent('{"' + area.replace(/["{}\\]/g, '').slice(0, 60) + '"}'));
    const rows = await sbAll(env, 'vulcan_projects_public?' + q.join('&'));
    return json({ generated_at: new Date().toISOString(), count: rows.length, projects: rows }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  }

  if (path === '/api/project' && m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const id = url.searchParams.get('id') || '', slug = url.searchParams.get('slug') || '';
    let rows;
    if (UUID.test(id)) rows = await sbJson(env, 'vulcan_projects_public?id=eq.' + id + '&select=' + PROJ_COLS);
    else if (SLUG.test(slug)) rows = await sbJson(env, 'vulcan_projects_public?slug=eq.' + esc(slug) + '&select=' + PROJ_COLS);
    else return err(400, 'bad_id');
    const project = rows && rows[0];
    if (!project) return err(404, 'not_found');
    return json({ project }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  }

  // Public: visible showcase blocks of an approved entity, ordered.
  if (path === '/api/entity-blocks' && m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const ot = url.searchParams.get('owner_type') || '';
    const oid = url.searchParams.get('owner_id') || '';
    if ((ot !== 'person' && ot !== 'place') || !UUID.test(oid)) return err(400, 'bad_owner');
    const rows = (await sbAll(env, `vulcan_entity_blocks_public?owner_type=eq.${ot}&owner_id=eq.${oid}&select=id,position,type,config,theme,updated_at&order=position.asc`).catch(() => [])) || [];
    return json({ count: rows.length, blocks: rows }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  }

  // Places that share an axis (frente/eixo/tematica): cross-entity connections on place pages.
  if (path === '/api/axes' && m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const q = ['select=place_id,kind,label,ord', 'order=label.asc,ord.asc', 'limit=500'];
    const kind = url.searchParams.get('kind') || ''; if (['frente', 'eixo', 'tematica'].includes(kind)) q.push('kind=eq.' + kind);
    const label = url.searchParams.get('label') || ''; if (label) q.push('label=eq.' + esc(cleanT(label, 120)));
    const axes = (await sbAll(env, 'vulcan_entity_axes_public?' + q.join('&')).catch(() => [])) || [];
    const ids = [...new Set(axes.map((a) => a.place_id))];
    let places = [];
    if (ids.length) {
      const inList = '(' + ids.map(encodeURIComponent).join(',') + ')';
      places = (await sbAll(env, 'vulcan_places_public?select=id,name,city&id=in.' + inList).catch(() => [])) || [];
    }
    const byId = Object.fromEntries(places.map((p) => [p.id, p]));
    const rows = axes.filter((a) => byId[a.place_id]).map((a) => ({ place_id: a.place_id, name: byId[a.place_id].name, city: byId[a.place_id].city, kind: a.kind, label: a.label }));
    return json({ generated_at: new Date().toISOString(), count: rows.length, axes: rows }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  }

  return null;
}

const SESSION_PATHS = new Set(['/api/entity-messages', '/api/my/messages', '/api/my/messages/decide', '/api/admin/entity-messages', '/api/admin/cv', '/api/admin/axes', '/api/admin/opportunities', '/api/admin/projects', '/api/admin/projects/reject', '/api/my/area-settings', '/api/my/default-area', '/api/claims', '/api/my/claims', '/api/admin/claims', '/api/admin/claims/review', '/api/my/entity-blocks', '/api/my/entity-blocks/reorder', '/api/my/entity-blocks/delete', '/api/admin/audit-log']);
const audit = (env, sbJson, actor, action, entityType, entityId, detail) =>
  sbJson(env, 'vulcan_admin_audit', { method: 'POST', headers: { prefer: 'return=minimal' }, body: JSON.stringify([{ actor, action, entity_type: entityType || null, entity_id: entityId || null, detail: detail || {} }]) }).catch(() => null);
const THEMES = new Set(['padrao', 'neo-brutal', 'editorial', 'velvet', 'neon', 'terra']);
const BLOCK_TYPES = new Set(['bio', 'cv', 'projects', 'gallery', 'links', 'axes', 'opportunities', 'ficha_tecnica', 'cronograma', 'contribuicao', 'text', 'custom']);
const cleanConfig = (v, key, depth) => {
  if (v === null || v === undefined) return null;
  if (typeof v === 'string') {
    if (key && /url|href|src/i.test(key)) { const u = v.trim().slice(0, 500); return (/^https:\/\//.test(u) || u.startsWith('/')) ? u : ''; }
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
// (the /api/admin/* GET list variants share these same paths)

export async function expansionSession(c) {
  const { req, env, path, m, url, json, err, readJson, sbJson, sbReady, rateLimited, actor, isAdmin } = c;
  if (!SESSION_PATHS.has(path)) return null;
  if (!sbReady(env)) return err(503, 'not_configured');

  // Registered user (any Google session) sends a private message to a person or entity.
  if (path === '/api/entity-messages' && m === 'POST') {
    if (await rateLimited(req, env, 'msg:' + actor, 10, 3600)) return err(429, 'rate_limited');
    const b = await readJson(req, 8000);
    if (!b) return err(400, 'bad_request');
    const targetType = b.target_type === 'place' ? 'place' : (b.target_type === 'person' ? 'person' : '');
    const targetId = String(b.target_id || '');
    if (!targetType || !UUID.test(targetId)) return err(400, 'bad_target');
    const kind = b.kind === 'partnership' ? 'partnership' : 'comment';
    const body = cleanT(b.body, 2000);
    if (body.length < 2) return err(400, 'missing_body');
    const exists = targetType === 'person'
      ? ((await sbJson(env, 'vulcan_people_public?id=eq.' + targetId + '&select=id')) || [])[0]
      : ((await sbJson(env, 'vulcan_places_public?id=eq.' + targetId + '&select=id')) || [])[0];
    if (!exists) return err(404, 'not_found');
    const row = {
      target_type: targetType, target_id: targetId,
      author_email: actor, author_name: cleanT(b.author_name, 120) || null,
      anchor: cleanT(b.anchor, 200) || null,
      kind, body, status: 'pending',
    };
    const out = await sbJson(env, 'vulcan_entity_messages', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    return json({ id: out && out[0] && out[0].id, status: 'pending' }, 201);
  }

  // Owner/editor of an entity (entity_roles, claimed_by legacy) or admin reads its inbox.
  if (path === '/api/my/messages' && m === 'GET') {
    const tt = url.searchParams.get('target_type') || '', tid = url.searchParams.get('target_id') || '';
    if ((tt !== 'person' && tt !== 'place') || !UUID.test(tid)) return err(400, 'bad_target');
    const allowed = isAdmin || !!(await entityRole(env, sbJson, actor, tt, tid));
    if (!allowed) return err(403, 'forbidden');
    const rows = (await sbJson(env, `vulcan_entity_messages?target_type=eq.${tt}&target_id=eq.${tid}&order=created_at.desc&limit=200`)) || [];
    return json({ count: rows.length, messages: rows });
  }

  // Owner or admin moderates one message (accept/reject/archive). Nothing is auto-published.
  if (path === '/api/my/messages/decide' && m === 'POST') {
    const b = await readJson(req, 2000);
    const id = String((b && b.id) || '');
    const st = ['accepted', 'rejected', 'archived'].includes(b && b.status) ? b.status : '';
    if (!UUID.test(id) || !st) return err(400, 'bad_request');
    const msg = ((await sbJson(env, 'vulcan_entity_messages?id=eq.' + id + '&select=id,target_type,target_id,status')) || [])[0];
    if (!msg) return err(404, 'not_found');
    const allowed = isAdmin || !!(await entityRole(env, sbJson, actor, msg.target_type, msg.target_id));
    if (!allowed) return err(403, 'forbidden');
    const out = await sbJson(env, 'vulcan_entity_messages?id=eq.' + id, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify({ status: st, decided_by: actor, decided_at: new Date().toISOString(), decision_note: cleanT(b.decision_note, 500) || null, updated_at: new Date().toISOString() }) });
    await audit(env, sbJson, actor, 'message.' + st, msg.target_type, msg.target_id, { message_id: id });
    return json({ message: out && out[0] });
  }

  // Owner/editor (entity_roles, claimed_by legacy) or admin: personalize a person profile.
  if ((path === '/api/my/area-settings' || path === '/api/my/default-area') && m === 'POST') {
    const b = await readJson(req, 6000);
    if (!b) return err(400, 'bad_request');
    const personId = String(b.person_id || '');
    if (!UUID.test(personId)) return err(400, 'bad_person');
    const p = ((await sbJson(env, 'vulcan_people?id=eq.' + personId + '&select=id,claimed_by,status')) || [])[0];
    if (!p) return err(404, 'not_found');
    if (!isAdmin && !(await entityRole(env, sbJson, actor, 'person', personId))) return err(403, 'forbidden');
    if (path === '/api/my/default-area') {
      const area = cleanT(b.area, 80) || null;
      await sbJson(env, 'vulcan_people?id=eq.' + personId, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ default_area: area, updated_at: new Date().toISOString() }) });
      return json({ person_id: personId, default_area: area });
    }
    const area = cleanT(b.area, 80);
    if (!area) return err(400, 'missing_fields');
    const row = {
      person_id: personId, area,
      theme: THEMES.has(b.theme) ? b.theme : 'padrao',
      showcase_projects: (Array.isArray(b.showcase_projects) ? b.showcase_projects : []).filter((x) => UUID.test(String(x))).slice(0, 12),
      ord: Number.isInteger(Number(b.ord)) ? Number(b.ord) : 0,
      updated_at: new Date().toISOString(),
    };
    const out = await sbJson(env, 'vulcan_person_area_settings?on_conflict=person_id,area', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify([row]) });
    return json({ setting: out && out[0] });
  }

  // Entity claims: a signed-in user claims a person/entity as responsible; admin reviews.
  if (path === '/api/claims' && m === 'POST') {
    if (await rateLimited(req, env, 'claim:' + actor, 5, 3600)) return err(429, 'rate_limited');
    const b = await readJson(req, 6000);
    if (!b) return err(400, 'bad_request');
    const et = b.entity_type === 'place' ? 'place' : (b.entity_type === 'person' ? 'person' : '');
    const eid = String(b.entity_id || '');
    if (!et || !UUID.test(eid)) return err(400, 'bad_target');
    const relationship = cleanT(b.relationship, 200);
    if (!relationship) return err(400, 'missing_fields');
    const exists = et === 'person'
      ? ((await sbJson(env, 'vulcan_people?id=eq.' + eid + '&select=id')) || [])[0]
      : ((await sbJson(env, 'vulcan_places?id=eq.' + eid + '&select=id')) || [])[0];
    if (!exists) return err(404, 'not_found');
    const pend = (await sbJson(env, `vulcan_entity_claims?entity_type=eq.${et}&entity_id=eq.${eid}&claimant_email=ilike.${esc(actor)}&status=eq.pending&select=id&limit=1`)) || [];
    if (pend.length) return err(409, 'already_pending');
    const evUrl = String(b.evidence_url || '');
    const row = {
      entity_type: et, entity_id: eid, claimant_email: actor.toLowerCase(),
      relationship,
      evidence_url: /^https:\/\//.test(evUrl) ? evUrl.slice(0, 500) : null,
      evidence_text: cleanT(b.evidence_text, 2000) || null,
      message: cleanT(b.message, 1000) || null,
      status: 'pending',
    };
    const out = await sbJson(env, 'vulcan_entity_claims', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    return json({ id: out && out[0] && out[0].id, status: 'pending' }, 201);
  }

  if (path === '/api/my/claims' && m === 'GET') {
    const rows = (await sbJson(env, 'vulcan_entity_claims?claimant_email=ilike.' + esc(actor) + '&order=created_at.desc&limit=100')) || [];
    return json({ count: rows.length, claims: rows });
  }

  if (path === '/api/admin/claims' && m === 'GET') {
    if (!isAdmin) return err(403, 'forbidden');
    const st = url.searchParams.get('status') || 'pending';
    const q = ['order=created_at.asc', 'limit=200'];
    if (['pending', 'approved', 'rejected'].includes(st)) q.push('status=eq.' + st);
    const rows = (await sbJson(env, 'vulcan_entity_claims?' + q.join('&'))) || [];
    const pIds = [...new Set(rows.filter((r) => r.entity_type === 'person').map((r) => r.entity_id))];
    const plIds = [...new Set(rows.filter((r) => r.entity_type === 'place').map((r) => r.entity_id))];
    const names = {};
    if (pIds.length) for (const r of (await sbJson(env, 'vulcan_people?select=id,display_name&id=in.(' + pIds.join(',') + ')').catch(() => [])) || []) names[r.id] = r.display_name;
    if (plIds.length) for (const r of (await sbJson(env, 'vulcan_places?select=id,name&id=in.(' + plIds.join(',') + ')').catch(() => [])) || []) names[r.id] = r.name;
    return json({ count: rows.length, claims: rows.map((r) => ({ ...r, entity_name: names[r.entity_id] || null })) });
  }

  if (path === '/api/admin/claims/review' && m === 'POST') {
    if (!isAdmin) return err(403, 'forbidden');
    const b = await readJson(req, 2000);
    const id = String((b && b.id) || '');
    const decision = b && (b.decision === 'approve' ? 'approved' : (b.decision === 'reject' ? 'rejected' : ''));
    if (!UUID.test(id) || !decision) return err(400, 'bad_request');
    const claim = ((await sbJson(env, 'vulcan_entity_claims?id=eq.' + id + '&select=*')) || [])[0];
    if (!claim) return err(404, 'not_found');
    if (claim.status !== 'pending') return err(409, 'already_decided');
    const now = new Date().toISOString();
    if (decision === 'approved') {
      const t = claim.entity_type === 'person' ? 'vulcan_people' : 'vulcan_places';
      await sbJson(env, t + '?id=eq.' + claim.entity_id, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ claimed_by: claim.claimant_email, updated_at: now }) });
      // 032: ownership also lands in entity_roles (edit rights are separate from membership).
      await sbJson(env, 'vulcan_entity_roles?on_conflict=entity_type,entity_id,email', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ entity_type: claim.entity_type, entity_id: claim.entity_id, email: claim.claimant_email.toLowerCase(), role: 'owner', granted_by: actor, updated_at: now }]) }).catch(() => null);
    }
    const out = await sbJson(env, 'vulcan_entity_claims?id=eq.' + id + '&status=eq.pending', { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify({ status: decision, admin_note: cleanT(b.note, 500) || null, decided_by: actor, decided_at: now, updated_at: now }) });
    if (!out || !out[0]) return err(409, 'already_decided');
    await audit(env, sbJson, actor, decision === 'approved' ? 'claim.approve' : 'claim.reject', claim.entity_type, claim.entity_id, { claim_id: id, claimant: claim.claimant_email });
    return json({ claim: out[0] });
  }

  // Showcase blocks (Squarespace-like): owner/editor (entity_roles) or admin edits; public
  // sees visible only. Compat layer of 030: rows live in vulcan_nodes (033) as page
  // 'entity:<type>:<id>'; writes here publish immediately (entity-page owners self-publish).
  if (path === '/api/my/entity-blocks' && m === 'POST') {
    const b = await readJson(req, 30000);
    if (!b) return err(400, 'bad_request');
    const ot = b.owner_type === 'place' ? 'place' : (b.owner_type === 'person' ? 'person' : '');
    const oid = String(b.owner_id || '');
    if (!ot || !UUID.test(oid)) return err(400, 'bad_owner');
    const owner = ((await sbJson(env, (ot === 'person' ? 'vulcan_people' : 'vulcan_places') + '?id=eq.' + oid + '&select=id,claimed_by')) || [])[0];
    if (!owner) return err(404, 'not_found');
    if (!isAdmin && !(await entityRole(env, sbJson, actor, ot, oid))) return err(403, 'forbidden');
    const type = BLOCK_TYPES.has(b.type) ? b.type : '';
    if (!type) return err(400, 'bad_type');
    const page = 'entity:' + ot + ':' + oid;
    const id = String(b.id || '');
    const nowIso = new Date().toISOString();
    const row = {
      page, type,
      position: Number.isInteger(Number(b.position)) ? Number(b.position) : 0,
      attrs: cleanConfig(b.config && typeof b.config === 'object' ? b.config : {}, '', 0) || {},
      style: { theme: THEMES.has(b.theme) ? b.theme : 'padrao' },
      visible: b.visible !== false,
      updated_by: actor, updated_at: nowIso,
    };
    let out, code = 201;
    if (UUID.test(id)) {
      const cur = ((await sbJson(env, 'vulcan_nodes?id=eq.' + id + '&select=id,page,revision')) || [])[0];
      if (!cur || cur.page !== page) return err(404, 'not_found');
      row.revision = (cur.revision || 0) + 1;
      out = await sbJson(env, 'vulcan_nodes?id=eq.' + id, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(row) });
      code = 200;
    } else {
      row.id = crypto.randomUUID();
      row.created_by = actor;
      out = await sbJson(env, 'vulcan_nodes', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    }
    const n = out && out[0];
    return json({ block: n && { id: n.id, owner_type: ot, owner_id: oid, position: n.position, type: n.type, config: n.attrs, visible: n.visible, theme: (n.style && n.style.theme) || 'padrao', updated_at: n.updated_at } }, code);
  }

  if (path === '/api/my/entity-blocks/reorder' && m === 'POST') {
    const b = await readJson(req, 6000);
    const ot = b && (b.owner_type === 'place' ? 'place' : (b.owner_type === 'person' ? 'person' : ''));
    const oid = String((b && b.owner_id) || '');
    if (!ot || !UUID.test(oid) || !Array.isArray(b.order)) return err(400, 'bad_request');
    const owner = ((await sbJson(env, (ot === 'person' ? 'vulcan_people' : 'vulcan_places') + '?id=eq.' + oid + '&select=id,claimed_by')) || [])[0];
    if (!owner) return err(404, 'not_found');
    if (!isAdmin && !(await entityRole(env, sbJson, actor, ot, oid))) return err(403, 'forbidden');
    const now = new Date().toISOString();
    const page = 'entity:' + ot + ':' + oid;
    let i = 0;
    for (const bid of b.order.slice(0, 60)) {
      if (!UUID.test(String(bid))) continue;
      await sbJson(env, `vulcan_nodes?id=eq.${bid}&page=eq.${esc(page)}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ position: i++, updated_by: actor, updated_at: now }) });
    }
    return json({ reordered: i });
  }

  if (path === '/api/my/entity-blocks/delete' && m === 'POST') {
    const b = await readJson(req, 2000);
    const id = String((b && b.id) || '');
    if (!UUID.test(id)) return err(400, 'bad_request');
    const blk = ((await sbJson(env, 'vulcan_nodes?id=eq.' + id + '&select=id,page')) || [])[0];
    if (!blk || !String(blk.page || '').startsWith('entity:')) return err(404, 'not_found');
    const ot = blk.page.split(':')[1], oid = blk.page.split(':')[2];
    if (!isAdmin && !(await entityRole(env, sbJson, actor, ot, oid))) return err(403, 'forbidden');
    await sbJson(env, 'vulcan_nodes?id=eq.' + id, { method: 'DELETE', headers: { prefer: 'return=minimal' } }).catch(() => null);
    await sbJson(env, 'vulcan_node_drafts?node_id=eq.' + id, { method: 'DELETE', headers: { prefer: 'return=minimal' } }).catch(() => null);
    return json({ deleted: id });
  }

  // Admin audit log (031): every admin action recorded, admin-only read.
  if (path === '/api/admin/audit-log' && m === 'GET') {
    if (!isAdmin) return err(403, 'forbidden');
    const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') || '100', 10) || 100, 1), 500);
    const rows = (await sbJson(env, 'vulcan_admin_audit?select=*&order=created_at.desc&limit=' + limit).catch(() => [])) || [];
    return json({ count: rows.length, audit: rows });
  }

  // Admin list endpoints (drafts included, for the admin tabs).
  if (m === 'GET' && (path === '/api/admin/projects' || path === '/api/admin/cv' || path === '/api/admin/axes' || path === '/api/admin/opportunities')) {
    if (!isAdmin) return err(403, 'forbidden');
    const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') || '100', 10) || 100, 1), 500);
    const offset = Math.max(parseInt(url.searchParams.get('offset') || '0', 10) || 0, 0);
    const st = url.searchParams.get('status') || '';
    const pg = (v) => String(v || '').replace(/[*.,()"\\%_]/g, ' ').trim().slice(0, 80);
    const filters = [];
    let table = '', order = 'updated_at.desc', key = '';
    if (path === '/api/admin/projects') {
      table = 'vulcan_projects'; key = 'projects';
      if (['draft', 'pending', 'approved', 'hidden'].includes(st)) filters.push('status=eq.' + st);
      const ot = url.searchParams.get('owner_type') || ''; if (ot === 'person' || ot === 'place') filters.push('owner_type=eq.' + ot);
      const oid = url.searchParams.get('owner_id') || ''; if (UUID.test(oid)) filters.push('owner_id=eq.' + oid);
    } else if (path === '/api/admin/cv') {
      table = 'vulcan_person_cv'; key = 'cv';
      if (['pending', 'approved', 'hidden'].includes(st)) filters.push('status=eq.' + st);
      const pid = url.searchParams.get('person_id') || ''; if (UUID.test(pid)) filters.push('person_id=eq.' + pid);
    } else if (path === '/api/admin/axes') {
      table = 'vulcan_entity_axes'; key = 'axes'; order = 'place_id.asc,ord.asc';
      if (['pending', 'approved', 'hidden'].includes(st)) filters.push('status=eq.' + st);
      const pid = url.searchParams.get('place_id') || ''; if (UUID.test(pid)) filters.push('place_id=eq.' + pid);
    } else {
      table = 'vulcan_opportunities'; key = 'opportunities';
      if (['draft', 'pending', 'approved', 'rejected', 'hidden'].includes(st)) filters.push('status=eq.' + st);
      const kind = url.searchParams.get('kind') || ''; if (/^[a-z_]{1,24}$/.test(kind)) filters.push('kind=eq.' + kind);
      const city = pg(url.searchParams.get('city')); if (city) filters.push('city=eq.' + esc(city));
      const area = pg(url.searchParams.get('area')); if (area) filters.push('areas=cs.' + encodeURIComponent('{"' + area + '"}'));
      const q2 = pg(url.searchParams.get('q')); if (q2) filters.push('or=(title.ilike.*' + esc(q2) + '*,org.ilike.*' + esc(q2) + '*)');
    }
    const where = filters.length ? '&' + filters.join('&') : '';
    const idRows = (await sbJson(env, table + '?select=id' + where + '&limit=20000').catch(() => [])) || [];
    const rows = (await sbJson(env, table + '?select=*' + where + '&order=' + order + '&limit=' + limit + '&offset=' + offset)) || [];
    return json({ total: idRows.length, count: rows.length, limit, offset, [key]: rows });
  }

  // Admin inbox across all entities.
  if (path === '/api/admin/entity-messages' && m === 'GET') {
    if (!isAdmin) return err(403, 'forbidden');
    const st = url.searchParams.get('status') || 'pending';
    const q = ['order=created_at.desc', 'limit=200'];
    if (['pending', 'accepted', 'rejected', 'archived'].includes(st)) q.push('status=eq.' + st);
    const rows = (await sbJson(env, 'vulcan_entity_messages?' + q.join('&'))) || [];
    return json({ count: rows.length, messages: rows });
  }

  // Admin upserts: cv entries, entity axes, opportunities, projects.
  if (path === '/api/admin/cv' && m === 'POST') {
    if (!isAdmin) return err(403, 'forbidden');
    const b = await readJson(req, 10000);
    const personId = String((b && b.person_id) || '');
    if (!UUID.test(personId)) return err(400, 'bad_person');
    const row = {
      person_id: personId,
      area: cleanT(b.area, 80), title: cleanT(b.title, 200),
      org: cleanT(b.org, 160) || null,
      start_year: Number.isInteger(Number(b.start_year)) && Number(b.start_year) > 1800 && Number(b.start_year) < 2200 ? Number(b.start_year) : null,
      end_year: Number.isInteger(Number(b.end_year)) && Number(b.end_year) > 1800 && Number(b.end_year) < 2200 ? Number(b.end_year) : null,
      description: cleanT(b.description, 2000) || null,
      source: (() => { const u = String(b.source || ''); return /^https:\/\//.test(u) ? u.slice(0, 500) : (cleanT(b.source, 200) || null); })(),
      status: ['pending', 'approved', 'hidden'].includes(b.status) ? b.status : 'approved',
      updated_at: new Date().toISOString(),
    };
    if (!row.area || !row.title) return err(400, 'missing_fields');
    const id = String(b.id || '');
    const out = UUID.test(id)
      ? await sbJson(env, 'vulcan_person_cv?id=eq.' + id, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(row) })
      : await sbJson(env, 'vulcan_person_cv', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    await audit(env, sbJson, actor, UUID.test(id) ? 'cv.update' : 'cv.create', 'person', personId, { cv_id: out && out[0] && out[0].id, status: row.status });
    return json({ entry: out && out[0] }, UUID.test(id) ? 200 : 201);
  }

  if (path === '/api/admin/axes' && m === 'POST') {
    if (!isAdmin) return err(403, 'forbidden');
    const b = await readJson(req, 6000);
    const placeId = String((b && b.place_id) || '');
    if (!UUID.test(placeId)) return err(400, 'bad_place');
    const row = {
      place_id: placeId,
      kind: ['frente', 'eixo', 'tematica'].includes(b.kind) ? b.kind : 'frente',
      label: cleanT(b.label, 120), description: cleanT(b.description, 1000) || null,
      ord: Number.isInteger(Number(b.ord)) ? Number(b.ord) : 0,
      status: ['pending', 'approved', 'hidden'].includes(b.status) ? b.status : 'approved',
      updated_at: new Date().toISOString(),
    };
    if (!row.label) return err(400, 'missing_fields');
    const id = String(b.id || '');
    const out = UUID.test(id)
      ? await sbJson(env, 'vulcan_entity_axes?id=eq.' + id, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(row) })
      : await sbJson(env, 'vulcan_entity_axes', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    await audit(env, sbJson, actor, UUID.test(id) ? 'axes.update' : 'axes.create', 'place', placeId, { axis_id: out && out[0] && out[0].id, status: row.status });
    return json({ axis: out && out[0] }, UUID.test(id) ? 200 : 201);
  }

  if (path === '/api/admin/opportunities' && m === 'POST') {
    if (!isAdmin) return err(403, 'forbidden');
    const b = await readJson(req, 12000);
    const KINDS = ['edital', 'vaga', 'oficina', 'chamada', 'residencia', 'parceria', 'fomento_resultado'];
    const row = {
      title: cleanT(b.title, 200),
      kind: KINDS.includes(b.kind) ? b.kind : 'edital',
      areas: cleanStrArr(b.areas, 12, 60),
      org: cleanT(b.org, 160) || null, city: cleanT(b.city, 120) || null,
      scope: b.scope === 'outside' ? 'outside' : 'plateau',
      url: /^https:\/\//.test(String(b.url || '')) ? String(b.url).slice(0, 500) : null,
      deadline: /^\d{4}-\d{2}-\d{2}$/.test(String(b.deadline || '')) ? String(b.deadline) : null,
      amount: cleanT(b.amount, 60) || null,
      description: cleanT(b.description, 3000) || null,
      sources: cleanSources(b.sources),
      verified: b.verified === true,
      status: ['draft', 'pending', 'approved', 'rejected', 'hidden'].includes(b.status) ? b.status : 'pending',
      review_note: before?.origin === 'public_form' ? before.review_note : cleanT(b.review_note, 500) || null,
      updated_at: new Date().toISOString(),
    };
    if (!row.title) return err(400, 'missing_fields');
    if (row.status === 'approved') { row.reviewed_by = actor; row.reviewed_at = new Date().toISOString(); }
    const id = String(b.id || '');
    const out = UUID.test(id)
      ? await sbJson(env, 'vulcan_opportunities?id=eq.' + id, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(row) })
      : await sbJson(env, 'vulcan_opportunities', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    await audit(env, sbJson, actor, (UUID.test(id) ? 'opportunity.update' : 'opportunity.create') + (row.status === 'approved' ? ':approve' : ''), 'opportunity', (out && out[0] && out[0].id) || null, { status: row.status, verified: row.verified, title: row.title });
    return json({ opportunity: out && out[0] }, UUID.test(id) ? 200 : 201);
  }

  if (path === '/api/admin/projects/reject' && m === 'POST') {
    if (!isAdmin) return err(403, 'forbidden');
    const b = await readJson(req, 3000);
    if (typeof b?.id !== 'string' || !UUID.test(b.id)) return err(400, 'bad_id');
    const when = typeof b.expected_updated_at === 'string' && Number.isFinite(Date.parse(b.expected_updated_at)) ? '&updated_at=eq.' + esc(b.expected_updated_at) : '';
    const [project] = (await sbJson(env, `vulcan_projects?id=eq.${b.id}&status=eq.pending&origin=eq.public_form${when}&select=id`, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify({ status: 'hidden', updated_at: new Date().toISOString() }) })) || [];
    if (!project) return err(409, 'already_reviewed');
    await audit(env, sbJson, actor, 'project.reject', 'project', b.id);
    return json({ project });
  }

  if (path === '/api/admin/projects' && m === 'POST') {
    if (!isAdmin) return err(403, 'forbidden');
    const b = await readJson(req, 30000);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return err(400, 'bad_request');
    const ownerType = b.owner_type === 'place' ? 'place' : (b.owner_type === 'person' ? 'person' : '');
    const ownerId = String((b && b.owner_id) || '');
    if (!ownerType || !UUID.test(ownerId)) return err(400, 'bad_owner');
    const id = String(b.id || '');
    if (id && !UUID.test(id)) return err(400, 'bad_id');
    const before = id ? ((await sbJson(env, 'vulcan_projects?id=eq.' + id + '&select=id,slug,status,origin,review_note,updated_at')) || [])[0] : null;
    if (id && !before) return err(404, 'not_found');
    if (before?.origin === 'public_form' && b.expected_updated_at && String(b.expected_updated_at) !== before.updated_at) return err(409, 'already_reviewed');
    let slug = slugify(cleanT(b.slug, 80) || (before && before.slug) || cleanT(b.title, 200)) || 'projeto';
    const clash = ((await sbJson(env, 'vulcan_projects?slug=eq.' + esc(slug) + '&select=id&limit=1')) || [])[0];
    if (clash && (!before || clash.id !== String(b.id))) slug = slug.slice(0, 73) + '-' + crypto.randomUUID().slice(0, 6);
    const row = {
      slug, title: cleanT(b.title, 200), summary: cleanT(b.summary, 500) || null,
      owner_type: ownerType, owner_id: ownerId,
      areas: cleanStrArr(b.areas, 12, 60), city: cleanT(b.city, 120) || null,
      blocks: cleanBlocks(b.blocks), sources: cleanSources(b.sources),
      featured_rank: (b.featured_rank === null || b.featured_rank === '' || b.featured_rank === undefined) ? null : (Number.isInteger(Number(b.featured_rank)) ? Number(b.featured_rank) : null),
      status: ['draft', 'pending', 'approved', 'hidden'].includes(b.status) ? b.status : 'pending',
      review_note: before?.origin === 'public_form' ? before.review_note : cleanT(b.review_note, 500) || null,
      updated_at: new Date().toISOString(),
    };
    if (!row.title) return err(400, 'missing_fields');
    if (row.status === 'approved' && !(await validProjectOwner(env, sbJson, ownerType, ownerId))) return err(400, 'bad_owner');
    if (row.status === 'approved' && before?.origin === 'public_form' && !row.sources.some((s) => normalizeProjectSource(s.url))) return err(400, 'bad_source');
    if (row.status === 'approved' && before?.origin === 'public_form') {
      const selection = await projectMediaApproval(c, before, b.media_ids);
      if (selection.error) return err(409, selection.error);
      Object.assign(row, selection);
    }
    const guard = before?.origin === 'public_form' ? '&updated_at=eq.' + esc(before.updated_at) : '';
    const out = id
      ? await sbJson(env, 'vulcan_projects?id=eq.' + id + guard, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(row) })
      : await sbJson(env, 'vulcan_projects', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    if (!out?.[0]) return err(id ? 409 : 502, id ? 'already_reviewed' : 'save_failed');
    await audit(env, sbJson, actor, UUID.test(id) ? 'project.update' : 'project.create', row.owner_type, ownerId, { project_id: out && out[0] && out[0].id, slug, status: row.status });
    return json({ project: out && out[0] }, UUID.test(id) ? 200 : 201);
  }

  return null;
}
