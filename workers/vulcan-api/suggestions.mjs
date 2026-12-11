// Place pages and suggested edits.
//   Public : GET /api/place?id=<uuid>   POST /api/suggest   (Turnstile, rate limit, honeypot, strict validation, nothing is applied)
//   Admin  : GET /api/admin/suggestions[?status=]   GET /api/admin/suggestions/<id>   POST /api/admin/suggestions/<id>/approve|reject
// A suggestion never changes a page by itself. Approval is the only way in, it runs with the admin session, is claimed atomically
// (pending -> approved) so it cannot apply twice, and writes the audit trail with the admin's e-mail.
import { cleanFieldChanges, cleanLayoutSuggestion, communityOf, placeScope, LIMITS, plain } from './suggest-core.mjs';
import { publishScope } from './layouts.mjs';
import { cleanDoc } from './layout-core.mjs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const esc = (s) => encodeURIComponent(String(s));
const PUB_COLS = 'id,kind,name,city,scope,lat,lon,url,description,tags,sources,verified,audit,cover,cover_credit,featured_rank,updated_at';
const GEO_COLS = 'address_source,endereco,logradouro,numero,bairro,municipio,uf,cep,note';
const MAX_PENDING_PLACE = 15, MAX_PENDING_ALL = 600;

async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24); }

async function livePlace(c, id) { return ((await c.sbJson(c.env, `vulcan_places_public?id=eq.${id}&select=${PUB_COLS}`)) || [])[0] || null; }
async function layoutRow(c, id) { return ((await c.sbJson(c.env, `vulcan_layouts?scope=eq.${esc(placeScope(id))}&select=published,version,published_at`)) || [])[0] || null; }

export async function handlePublic(c) {
  const { req, env, path, m, url, json, err, sbReady, readJson, rateLimited, turnstileOk, sbJson, placeAudit } = c;
  if (path === '/api/place' && m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const id = url.searchParams.get('id') || '';
    if (!UUID.test(id)) return err(400, 'bad_id');
    const place = await livePlace(c, id);
    if (!place) return err(404, 'not_found');
    const geo = ((await sbJson(env, `vulcan_place_geo?place_id=eq.${id}&select=${GEO_COLS}`)) || [])[0] || null;
    const axes = (await sbJson(env, `vulcan_entity_axes_public?place_id=eq.${id}&select=kind,label,description,ord&order=ord.asc,label.asc`).catch(() => [])) || [];
    const blocks = (await sbJson(env, `vulcan_entity_blocks_public?owner_type=eq.place&owner_id=eq.${id}&select=id,position,type,config,theme&order=position.asc`).catch(() => [])) || [];
    const lay = await layoutRow(c, id);
    return json({ place, geo, axes, blocks, layout: lay && lay.published ? { doc: lay.published, version: lay.version } : null }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  }
  if (path === '/api/suggest' && m === 'POST') {
    if (!sbReady(env) || !env.TURNSTILE_SECRET) return err(503, 'not_configured');
    const b = await readJson(req, LIMITS.layoutBytes + 6000);
    if (!b) return err(400, 'bad_request');
    if (b.website) return json({ id: crypto.randomUUID(), status: 'pending' }, 201); // honeypot: pretend success
    if (await rateLimited(req, env, 'suggest-burst', 3, 60)) return err(429, 'rate_limited');
    if (await rateLimited(req, env, 'suggest', 8, 3600)) return err(429, 'rate_limited');
    if (!(await turnstileOk(req, env, b.turnstile))) return err(400, 'captcha_failed');
    if (b.consent !== true) return err(400, 'consent_required');
    if (typeof b.place_id !== 'string' || !UUID.test(b.place_id)) return err(400, 'bad_id');
    if (b.kind !== 'fields' && b.kind !== 'layout') return err(400, 'bad_kind');
    const cur = await livePlace(c, b.place_id);
    if (!cur) return err(404, 'not_found');
    const pend = (await sbJson(env, `vulcan_suggestions?status=eq.pending&place_id=eq.${b.place_id}&select=id&limit=${MAX_PENDING_PLACE}`)) || [];
    if (pend.length >= MAX_PENDING_PLACE) return err(429, 'too_many_pending');
    const all = (await sbJson(env, `vulcan_suggestions?status=eq.pending&select=id&limit=${MAX_PENDING_ALL}`)) || [];
    if (all.length >= MAX_PENDING_ALL) return err(503, 'queue_full');
    let row;
    if (b.kind === 'fields') {
      const v = cleanFieldChanges(b.changes, cur);
      if (v.error) return err(400, v.error);
      row = { payload: { changes: v.changes }, base: v.base, flags: [] };
    } else {
      const lay = await layoutRow(c, b.place_id);
      const v = cleanLayoutSuggestion(b.doc, lay && lay.published);
      if (v.error) return err(400, v.error);
      row = { payload: { doc: v.doc }, base: { version: lay ? lay.version : 0, doc: v.base }, flags: v.flags };
    }
    const ip = req.headers.get('cf-connecting-ip') || 'unknown';
    const note = plain(String(b.note || ''), LIMITS.note, { multiline: true }), contact = plain(String(b.contact || ''), LIMITS.contact);
    const out = await sbJson(env, 'vulcan_suggestions', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([{ place_id: b.place_id, kind: b.kind, ...row, note: note || null, contact: contact || null, ip_hash: await sha(ip + '|' + (env.SESSION_SECRET || '')), status: 'pending' }]) });
    await placeAudit(env, b.place_id, 'public', 'suggest:' + b.kind, null, { id: out[0].id, flags: row.flags });
    return json({ id: out[0].id, status: 'pending' }, 201);
  }
  return null;
}

// Fields currently different from what the suggestion was made against (needs an explicit "apply anyway" from the admin).
function staleFields(s, place) {
  if (s.kind !== 'fields') return [];
  const eq = (a, b) => { const av = a ?? null, bv = b ?? null; if (av !== null && bv !== null && (typeof av === 'object' || typeof bv === 'object')) return JSON.stringify(av) === JSON.stringify(bv); return av === bv; };
  const out = [], ch = (s.payload && s.payload.changes) || {}, base = s.base || {};
  for (const k of Object.keys(ch)) {
    if (k === 'community') { const cur = communityOf(place); for (const ck of Object.keys(ch.community)) if (!eq(cur[ck], (base.community || {})[ck])) out.push('community.' + ck); }
    else if (!eq(place[k], base[k])) out.push(k);
  }
  return out;
}

export async function handleAdmin(c) {
  const { req, env, path, m, url, actor, json, err, readJson, sb, sbJson, sbReady, placeAudit, mirror, patchPlace, getPlace } = c;
  if (!path.startsWith('/api/admin/suggestions')) return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  if (path === '/api/admin/suggestions' && m === 'GET') {
    const st = url.searchParams.get('status') || 'pending';
    const q = ['select=id,place_id,kind,note,contact,flags,status,created_at,decided_by,decided_at,decision_note,changes:payload->changes,place:vulcan_places(id,name,city,kind)', 'order=created_at.desc', 'limit=' + Math.min(Number(url.searchParams.get('limit')) || 100, 200)];
    if (['pending', 'approved', 'rejected'].includes(st)) q.push('status=eq.' + st);
    const rows = await sbJson(env, 'vulcan_suggestions?' + q.join('&'));
    const counts = {};
    for (const s of ['pending', 'approved', 'rejected']) { const r = await sb(env, `vulcan_suggestions?status=eq.${s}&select=id`, { headers: { prefer: 'count=exact', range: '0-0' } }); counts[s] = Number((r.headers.get('content-range') || '').split('/')[1]) || 0; }
    return json({ rows: rows || [], counts });
  }
  const mm = /^\/api\/admin\/suggestions\/([0-9a-f-]{36})(?:\/(approve|reject))?$/.exec(path);
  if (!mm || !UUID.test(mm[1])) return err(404, 'not_found');
  const id = mm[1];
  const s = ((await sbJson(env, `vulcan_suggestions?id=eq.${id}&select=*`)) || [])[0];
  if (!s) return err(404, 'not_found');
  const place = await getPlace(env, s.place_id);
  if (!place) return err(404, 'place_not_found');
  const geo = ((await sbJson(env, `vulcan_place_geo?place_id=eq.${s.place_id}&select=${GEO_COLS}`)) || [])[0] || null;
  const lay = await layoutRow(c, s.place_id);
  const stale = s.kind === 'layout' ? (lay ? lay.version : 0) !== (s.base && s.base.version || 0) ? ['layout'] : [] : staleFields(s, place);
  if (m === 'GET' && !mm[2]) {
    const { ip_hash, ...pub } = s;
    return json({ suggestion: pub, place, geo, layout: lay && lay.published ? { doc: lay.published, version: lay.version } : { doc: null, version: 0 }, stale });
  }
  if (m !== 'POST' || !mm[2]) return err(405, 'method_not_allowed');
  if (s.status !== 'pending') return err(409, 'already_decided');
  const b = (await readJson(req, 3000)) || {};
  const note = plain(String(b.note || ''), 500, { multiline: true });
  const now = new Date().toISOString();
  if (mm[2] === 'approve' && stale.length && b.force !== true) return json({ error: 'stale', stale }, 409);
  // Claim first: only one request can move pending -> approved/rejected.
  const claim = await sbJson(env, `vulcan_suggestions?id=eq.${id}&status=eq.pending`, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify({ status: mm[2] === 'approve' ? 'approved' : 'rejected', decided_by: actor, decided_at: now, decision_note: note || null }) });
  if (!claim || !claim[0]) return err(409, 'already_decided');
  const revert = async () => { await sb(env, `vulcan_suggestions?id=eq.${id}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ status: 'pending', decided_by: null, decided_at: null, decision_note: null, applied: null }) }); };
  if (mm[2] === 'reject') { await placeAudit(env, s.place_id, actor, 'suggestion_reject:' + id, null, { kind: s.kind, note }); return json({ ok: true, status: 'rejected' }); }
  try {
    let applied;
    if (s.kind === 'fields') {
      const v = cleanFieldChanges(s.payload && s.payload.changes, place, { keepSame: true });
      if (v.error) { await revert(); return err(409, 'stored_changes_invalid'); }
      const ch = v.changes || {}, patch = { reviewed_by: actor, reviewed_at: now, audit: 'reviewed' };
      for (const k of ['name', 'kind', 'city', 'lat', 'lon', 'url', 'description']) if (k in ch) patch[k] = ch[k];
      if (ch.community) {
        const merged = { ...communityOf(place) };
        for (const [k, val] of Object.entries(ch.community)) { if (val === null) delete merged[k]; else merged[k] = val; }
        patch.tags = { ...(place.tags || {}), community: merged };
      }
      const next = await patchPlace(env, place.id, patch);
      const mir = await mirror(env, next);
      applied = { changes: ch, mirror: mir };
      await placeAudit(env, place.id, actor, 'suggestion_approve:' + id, place, { ...next, mirror: mir });
    } else {
      const doc = cleanDoc(s.payload && s.payload.doc);
      if (doc.error) { await revert(); return err(409, 'stored_changes_invalid'); }
      const r = await publishScope(c, placeScope(place.id), doc.doc, actor, 'suggestion');
      if (r.error) { await revert(); return err(r.status || 502, r.error); }
      applied = { layout_version: r.version };
    }
    await sb(env, `vulcan_suggestions?id=eq.${id}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ applied }) });
    return json({ ok: true, status: 'approved', applied });
  } catch (e) { console.error('[suggest-apply]', e && e.message); await revert(); return err(502, 'apply_failed'); }
}
