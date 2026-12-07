// People profiles (perfis do Observatório).
//   Public  : GET /api/people   GET /api/person?slug=|id=   POST /api/people/suggest (Turnstile, rate limit, honeypot)
//   Session : POST /api/profile/layout — the claimed owner (or an admin) saves/publishes the page layout.
//   Admin   : GET /api/admin/people   POST /api/admin/people (upsert / approve / reject / claim)
//             GET /api/admin/people-candidates   POST /api/admin/people/merge   POST /api/admin/people-candidates/<id>/dismiss
// A profile is public only after an admin approves it. The page layout lives in vulcan_layouts under
// scope page:pessoa:<id>, goes through the same cleanDoc validation, and custom HTML/JS stays sandboxed.
import { cleanDoc } from './layout-core.mjs';
import { publishScope } from './layouts.mjs';
import { plain } from './suggest-core.mjs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const SLUG = /^[a-z0-9-]{1,80}$/;
const esc = (s) => encodeURIComponent(String(s));
const PUB_COLS = 'id,slug,display_name,bio_pt,bio_en,photo,roles,city,links,sources,projects,featured_rank,default_area,updated_at';
const MAX_PENDING = 100;

export const cleanText = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');
const cleanMultiline = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');
export const slugify = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const cleanRoles = (v) => (Array.isArray(v) ? v.map((x) => cleanText(x, 40)).filter(Boolean).slice(0, 12) : []);
export const cleanLinks = (v) => (Array.isArray(v) ? v.slice(0, 12).map((l) => ({ label: cleanText(l && l.label, 80), url: String((l && l.url) || '') }))
  .filter((l) => /^https:\/\//.test(l.url)).map((l) => ({ label: l.label || l.url.replace(/^https:\/\//, '').slice(0, 60), url: l.url.slice(0, 500) })) : []);
const cleanProjects = (v) => (Array.isArray(v) ? v.slice(0, 30).map((pr) => ({
  name: cleanText(pr && pr.name, 160),
  role: cleanText(pr && pr.role, 80) || null,
  source: (() => { const u = String((pr && pr.source) || ''); return /^https:\/\//.test(u) ? u.slice(0, 400) : (cleanText(pr && pr.source, 160) || null); })(),
})).filter((pr) => pr.name) : []);
const cleanSources = (v) => (Array.isArray(v) ? v.slice(0, 20).map((s) => ({
  system: cleanText(s && (s.system || s.name), 80), external_id: cleanText(s && s.external_id, 120),
  url: /^https:\/\//.test(String((s && s.url) || '')) ? String(s.url).slice(0, 500) : '',
  license: cleanText(s && s.license, 120), collected_at: cleanText(s && s.collected_at, 40),
})).filter((s) => s.system) : []);
const cleanPhoto = (v) => { const s = cleanText(v, 500); return /^(\/img\/|up-[a-z0-9]{1,40}$|https:\/\/)/.test(s) ? s : ''; };

async function personAudit(c, personId, actor, action, before, after) {
  try { await c.sbJson(c.env, 'vulcan_people_audit', { method: 'POST', headers: { prefer: 'return=minimal' }, body: JSON.stringify([{ person_id: personId, actor, action, before, after }]) }); } catch (e) { console.error('[people audit]', e && e.message); }
}

const scopeOf = (id) => 'page:pessoa:' + id;

// ---------- public ----------
export async function peoplePublic(c) {
  const { req, env, path, m, url, json, err, sbReady, readJson, rateLimited, turnstileOk, sbJson, sbAll } = c;
  if (path === '/api/people' && m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const rows = await sbAll(env, 'vulcan_people_public?select=' + PUB_COLS + '&order=featured_rank.asc.nullslast,display_name.asc');
    return json({ generated_at: new Date().toISOString(), count: rows.length, people: rows }, 200, { 'cache-control': 'public, max-age=120', 'access-control-allow-origin': '*' });
  }
  if (path === '/api/person' && m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const id = url.searchParams.get('id') || '', slug = url.searchParams.get('slug') || '';
    let rows;
    if (UUID.test(id)) rows = await sbJson(env, `vulcan_people_public?id=eq.${id}&select=` + PUB_COLS);
    else if (SLUG.test(slug)) rows = await sbJson(env, `vulcan_people_public?slug=eq.${esc(slug)}&select=` + PUB_COLS);
    else return err(400, 'bad_id');
    const person = rows && rows[0];
    if (!person) return err(404, 'not_found');
    const lay = ((await sbJson(env, `vulcan_layouts?scope=eq.${esc(scopeOf(person.id))}&select=published,version,published_at`)) || [])[0] || null;
    const cv = (await sbJson(env, `vulcan_person_cv_public?person_id=eq.${person.id}&select=area,title,org,start_year,end_year,description,source&order=area.asc,start_year.desc.nullslast`).catch(() => [])) || [];
    const areas = [...new Set(cv.map((x) => x.area).filter(Boolean))];
    const area_settings = (await sbJson(env, `vulcan_person_area_settings_public?person_id=eq.${person.id}&select=area,theme,showcase_projects,ord&order=ord.asc,area.asc`).catch(() => [])) || [];
    const blocks = (await sbJson(env, `vulcan_entity_blocks_public?owner_type=eq.person&owner_id=eq.${person.id}&select=id,position,type,config,theme&order=position.asc`).catch(() => [])) || [];
    return json({ person, cv, areas, area_settings, blocks, layout: lay && lay.published ? { doc: lay.published, version: lay.version } : null }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  }
  if (path === '/api/people/suggest' && m === 'POST') {
    if (!sbReady(env) || !env.TURNSTILE_SECRET) return err(503, 'not_configured');
    const b = await readJson(req, 20000);
    if (!b) return err(400, 'bad_request');
    if (b.website) return json({ id: crypto.randomUUID(), status: 'pending' }, 201); // honeypot: pretend success
    if (await rateLimited(req, env, 'person-burst', 3, 60)) return err(429, 'rate_limited');
    if (await rateLimited(req, env, 'person', 5, 3600)) return err(429, 'rate_limited');
    if (!(await turnstileOk(req, env, b.turnstile))) return err(400, 'captcha_failed');
    if (b.consent !== true) return err(400, 'consent_required');
    const name = cleanText(b.name, 120);
    if (!name) return err(400, 'missing_fields');
    const pend = (await sbJson(env, `vulcan_people?status=eq.pending&select=id&limit=${MAX_PENDING}`)) || [];
    if (pend.length >= MAX_PENDING) return err(503, 'queue_full');
    let slug = slugify(b.slug || name) || 'pessoa';
    if ((await sbJson(env, `vulcan_people?slug=eq.${esc(slug)}&select=id&limit=1`) || []).length) slug = (slug + '-' + crypto.randomUUID().slice(0, 6)).slice(0, 80);
    const srcUrl = String(b.source_url || '');
    const row = {
      slug, display_name: name,
      bio_pt: cleanMultiline(plain(String(b.bio || ''), 2000, { multiline: true }), 2000) || null,
      photo: cleanPhoto(b.photo) || null,
      roles: cleanRoles(b.roles), city: cleanText(b.city, 120) || null,
      links: cleanLinks(b.links),
      sources: srcUrl && /^https:\/\//.test(srcUrl) ? [{ system: 'public_form', url: srcUrl.slice(0, 500), collected_at: new Date().toISOString().slice(0, 10) }] : [],
      status: 'pending', origin: 'public_form',
      contact: cleanText(b.contact, 200) || null, submitted_by: cleanText(b.submitted_by, 120) || null,
    };
    const out = await sbJson(env, 'vulcan_people', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    await personAudit(c, out[0].id, 'public', 'person_suggest', null, { slug, name });
    return json({ id: out[0].id, status: 'pending' }, 201);
  }
  return null;
}

// ---------- signed-in profile owner (or admin, checked by the caller via isAdmin) ----------
export async function peopleSession(c) {
  const { req, env, path, m, json, err, readJson, sbJson, sbReady, actor, isAdmin } = c;
  if (path !== '/api/profile/layout') return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  if (m !== 'POST') return err(405, 'method_not_allowed');
  const b = await readJson(req, 300_000);
  if (!b) return err(400, 'bad_request');
  const id = String(b.person_id || '');
  if (!UUID.test(id)) return err(400, 'bad_id');
  const person = ((await sbJson(env, `vulcan_people?id=eq.${id}&select=id,slug,display_name,status,claimed_by`)) || [])[0];
  if (!person) return err(404, 'not_found');
  if (person.status !== 'approved') return err(409, 'not_approved');
  if (!isAdmin && person.claimed_by !== actor) return err(403, 'not_owner');
  const v = cleanDoc(b.doc);
  if (v.error) return err(400, v.error);
  const r = await publishScope(c, scopeOf(id), v.doc, actor, 'profile_publish');
  if (r.error) return err(r.status || 400, r.error);
  await personAudit(c, id, actor, 'profile_layout_publish', null, { version: r.version });
  return json({ ok: true, version: r.version });
}

// ---------- admin ----------
export async function peopleAdmin(c) {
  const { req, env, path, m, url, json, err, readJson, sb, sbJson, sbReady, actor } = c;
  if (!path.startsWith('/api/admin/people')) return null;
  if (!sbReady(env)) return err(503, 'not_configured');

  if (path === '/api/admin/people' && m === 'GET') {
    const st = url.searchParams.get('status') || 'pending';
    const q = ['select=*', 'order=updated_at.desc', 'limit=' + Math.min(Number(url.searchParams.get('limit')) || 200, 500)];
    if (['pending', 'approved', 'rejected', 'hidden'].includes(st)) q.push('status=eq.' + st);
    const rows = await sbJson(env, 'vulcan_people?' + q.join('&'));
    return json({ people: rows || [] });
  }

  if (path === '/api/admin/people-candidates' && m === 'GET') {
    const rows = await sbJson(env, `vulcan_people_candidates?state=eq.open&select=*,a_person:vulcan_people!a(id,slug,display_name,city,sources),b_person:vulcan_people!b(id,slug,display_name,city,sources)&order=created_at.desc&limit=200`);
    return json({ candidates: rows || [] });
  }

  if (path === '/api/admin/people' && m === 'POST') {
    const b = await readJson(req, 40000);
    if (!b) return err(400, 'bad_request');
    const id = String(b.id || '');
    const before = UUID.test(id) ? ((await sbJson(env, `vulcan_people?id=eq.${id}&select=*`)) || [])[0] : null;
    if (UUID.test(id) && !before) return err(404, 'not_found');
    const name = cleanText(b.display_name, 120) || (before && before.display_name);
    if (!name) return err(400, 'missing_fields');
    let slug = slugify(b.slug || (before && before.slug) || name) || 'pessoa';
    const clash = (await sbJson(env, `vulcan_people?slug=eq.${esc(slug)}&select=id&limit=1`) || [])[0];
    if (clash && (!before || clash.id !== before.id)) slug = (slug + '-' + crypto.randomUUID().slice(0, 6)).slice(0, 80);
    const st = ['pending', 'approved', 'rejected', 'hidden'].includes(b.status) ? b.status : (before ? before.status : 'pending');
    const row = {
      slug, display_name: name,
      bio_pt: b.bio_pt !== undefined ? cleanMultiline(plain(String(b.bio_pt), 4000, { multiline: true }), 4000) || null : before?.bio_pt ?? null,
      bio_en: b.bio_en !== undefined ? cleanMultiline(plain(String(b.bio_en), 4000, { multiline: true }), 4000) || null : before?.bio_en ?? null,
      photo: b.photo !== undefined ? cleanPhoto(b.photo) || null : before?.photo ?? null,
      roles: b.roles !== undefined ? cleanRoles(b.roles) : before?.roles ?? [],
      city: b.city !== undefined ? cleanText(b.city, 120) || null : before?.city ?? null,
      links: b.links !== undefined ? cleanLinks(b.links) : before?.links ?? [],
      sources: b.sources !== undefined ? cleanSources(b.sources) : before?.sources ?? [],
      projects: b.projects !== undefined ? cleanProjects(b.projects) : before?.projects ?? [],
      status: st, origin: before ? before.origin : 'admin',
      claimed_by: b.claimed_by !== undefined ? (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(b.claimed_by)) ? String(b.claimed_by).toLowerCase().slice(0, 200) : null) : before?.claimed_by ?? null,
      review_note: b.review_note !== undefined ? cleanText(b.review_note, 500) || null : before?.review_note ?? null,
      featured_rank: b.featured_rank !== undefined ? ((b.featured_rank === null || b.featured_rank === '') ? null : (Number.isInteger(Number(b.featured_rank)) && Number(b.featured_rank) >= 0 && Number(b.featured_rank) < 100000 ? Number(b.featured_rank) : null)) : before?.featured_rank ?? null,
      updated_at: new Date().toISOString(),
    };
    if (st !== (before && before.status)) { row.reviewed_by = actor; row.reviewed_at = new Date().toISOString(); }
    let out;
    if (before) out = await sbJson(env, `vulcan_people?id=eq.${before.id}`, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(row) });
    else out = await sbJson(env, 'vulcan_people', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    await personAudit(c, out[0].id, actor, before ? 'person_update' : 'person_create', before, row);
    return json({ person: out[0] }, before ? 200 : 201);
  }

  if (path === '/api/admin/people/merge' && m === 'POST') {
    const b = await readJson(req, 4000);
    const keep = String((b && b.keep) || ''), drop = String((b && b.drop) || '');
    if (!UUID.test(keep) || !UUID.test(drop) || keep === drop) return err(400, 'bad_id');
    const k = ((await sbJson(env, `vulcan_people?id=eq.${keep}&select=*`)) || [])[0];
    const d = ((await sbJson(env, `vulcan_people?id=eq.${drop}&select=*`)) || [])[0];
    if (!k || !d) return err(404, 'not_found');
    const merged = {
      roles: [...new Set([...(k.roles || []), ...(d.roles || [])])].slice(0, 12),
      links: [...(k.links || []), ...(d.links || [])].filter((l, i, arr) => arr.findIndex((x) => x.url === l.url) === i).slice(0, 12),
      sources: [...(k.sources || []), ...(d.sources || [])].filter((s, i, arr) => arr.findIndex((x) => (x.system + '|' + x.url) === (s.system + '|' + s.url)) === i).slice(0, 20),
      merged_from: [...new Set([...(k.merged_from || []), drop, ...(d.merged_from || [])])],
      bio_pt: k.bio_pt || d.bio_pt, bio_en: k.bio_en || d.bio_en, photo: k.photo || d.photo,
      updated_at: new Date().toISOString(),
    };
    await sbJson(env, `vulcan_people?id=eq.${keep}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify(merged) });
    await sbJson(env, `vulcan_people?id=eq.${drop}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ status: 'hidden', review_note: 'merged into ' + keep, updated_at: new Date().toISOString() }) });
    await sb(env, `vulcan_people_candidates?or=(a.eq.${drop},b.eq.${drop},a.eq.${keep},b.eq.${keep})&state=eq.open`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ state: 'merged', decided_by: actor, decided_at: new Date().toISOString() }) });
    await personAudit(c, keep, actor, 'person_merge', { keep: k, drop: d }, merged);
    return json({ ok: true, keep, drop });
  }

  const dm = /^\/api\/admin\/people-candidates\/([0-9a-f-]{36})\/dismiss$/.exec(path);
  if (dm && m === 'POST') {
    await sb(env, `vulcan_people_candidates?id=eq.${dm[1]}&state=eq.open`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ state: 'dismissed', decided_by: actor, decided_at: new Date().toISOString() }) });
    return json({ ok: true });
  }

  return err(404, 'not_found');
}
