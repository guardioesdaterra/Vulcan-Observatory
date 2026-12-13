// Event entity. Public: GET /api/events, GET /api/events/<slug>. Admin: GET/POST /api/admin/events.
// Links (organizers, partners, related) live in events.links and are resolved to people/places/posts on read.
// No phone numbers: text fields containing a phone-like number are rejected.
const SLUG = /^[a-z0-9-]{1,60}$/, ID = /^[A-Za-z0-9_.:-]{1,100}$/, UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const COLS = 'id,slug,status,kind,title_pt,title_en,summary_pt,summary_en,body_pt,body_en,event_date,starts_time,ends_time,venue_name,city,uf,lat,lon,meeting_point_pt,route_pt,cover,cover_alt_pt,cover_alt_en,cover_credit,tags,links,sources,coverage_open,coverage_closes_at,highlight,updated_at';
const ROLES = ['organizer', 'partner', 'related'], TYPES = ['person', 'place', 'post', 'external'];
const esc = (s) => encodeURIComponent(String(s));
const txt = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');
export const hasPhone = (s) => typeof s === 'string' && (s.match(/\+?\d[\d\s().-]{7,}\d/g) || []).some((x) => x.replace(/\D/g, '').length >= 8 && !/^\d{4}-\d{2}-\d{2}/.test(x.trim()));
const httpsOk = (v) => { try { const u = new URL(String(v)); return u.protocol === 'https:' && !u.username && !/(^|\.)(wa\.me|whatsapp\.com)$/.test(u.hostname) ? u.toString().slice(0, 500) : ''; } catch { return ''; } };
const cover = (v) => { const s = txt(v, 500); return /^(\/(img|videos|media)\/|up-[a-z0-9]{1,40}$|https:\/\/)/.test(s) ? s : ''; };

export function cleanLinks(v) {
  if (!Array.isArray(v)) return { links: [] };
  const out = [];
  for (const x of v.slice(0, 40)) {
    if (!x || typeof x !== 'object') continue;
    const role = ROLES.includes(x.role) ? x.role : 'related', type = TYPES.includes(x.type) ? x.type : 'external';
    const label = txt(x.label, 120), ref = txt(x.ref, 100), url = x.url ? httpsOk(x.url) : '';
    if (x.url && !url) return { error: 'bad_link_url' };
    if (hasPhone(label)) return { error: 'phone_not_allowed' };
    if (type !== 'external' && !ID.test(ref)) return { error: 'bad_link_ref' };
    if (!label && !ref && !url) continue;
    out.push({ role, type, ...(ref ? { ref } : {}), ...(label ? { label } : {}), ...(url ? { url } : {}) });
  }
  return { links: out };
}

async function resolveLinks(c, links) {
  const { env, sbJson } = c;
  return Promise.all((links || []).map(async (l) => {
    const base = { role: l.role, type: l.type, label: l.label || null, url: l.url || null, ref: l.ref || null, resolved: false };
    try {
      if (l.type === 'person') { const r = ((await sbJson(env, `vulcan_people_public?${UUID.test(l.ref) ? 'id' : 'slug'}=eq.${esc(l.ref)}&select=id,slug,display_name,photo&limit=1`)) || [])[0]; if (r) return { ...base, resolved: true, slug: r.slug, id: r.id, name: r.display_name, image: r.photo || null }; }
      if (l.type === 'place' && UUID.test(l.ref)) { const r = ((await sbJson(env, `vulcan_places_public?id=eq.${l.ref}&select=id,name,city,cover&limit=1`)) || [])[0]; if (r) return { ...base, resolved: true, id: r.id, name: r.name, city: r.city, image: r.cover || null }; }
      if (l.type === 'post') { const r = ((await sbJson(env, `vulcan_posts_public?slug=eq.${esc(l.ref)}&select=slug,title_pt,title_en,cover&limit=1`)) || [])[0]; if (r) return { ...base, resolved: true, slug: r.slug, name: r.title_pt, name_en: r.title_en, image: r.cover || null }; }
    } catch { /* keep unresolved */ }
    return base;
  }));
}

async function count(c, q) {
  const r = await c.sb(c.env, `vulcan_coverage?select=id&${q}&limit=1`, { headers: { prefer: 'count=exact', range: '0-0' } });
  return Number((r.headers.get('content-range') || '').split('/')[1]) || 0;
}
const coverageState = (e) => ({ open: e.status !== 'hidden' && e.coverage_open !== false && !(e.coverage_closes_at && Date.parse(e.coverage_closes_at) < Date.now()), closes_at: e.coverage_closes_at || null });

export async function eventsPublic(c) {
  const { env, path, m, json, err, sbReady, sbJson } = c;
  const mm = /^\/api\/events(?:\/([a-z0-9-]{1,60}))?$/.exec(path);
  if (!mm) return null;
  if (m !== 'GET') return err(405, 'method_not_allowed');
  if (!sbReady(env)) return err(503, 'not_configured');
  const hdr = { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' };
  if (!mm[1]) {
    const rows = (await sbJson(env, `vulcan_events?status=eq.published&select=${COLS}&order=event_date.desc`)) || [];
    return json({ events: rows.map(({ body_pt, body_en, links, sources, ...r }) => r) }, 200, hdr);
  }
  const e = ((await sbJson(env, `vulcan_events?slug=eq.${mm[1]}&status=eq.published&select=${COLS}`)) || [])[0];
  if (!e) return err(404, 'not_found');
  const [links, photo, reel, post] = await Promise.all([resolveLinks(c, e.links), count(c, `event=eq.${e.slug}&status=eq.approved&kind=eq.photo`), count(c, `event=eq.${e.slug}&status=eq.approved&kind=eq.reel`), count(c, `event=eq.${e.slug}&status=eq.approved&kind=eq.post`)]);
  return json({ event: { ...e, links }, coverage: { ...coverageState(e), counts: { photo, reel, post }, total: photo + reel + post, list_url: `/api/coverage?event=${e.slug}`, submit_url: '/api/coverage' } }, 200, hdr);
}

// Used by the coverage submit route: may this event take new submissions? Missing table or row: only the default event.
export async function coverageOpen(c, slug) {
  try {
    const e = ((await c.sbJson(c.env, `vulcan_events?slug=eq.${slug}&select=status,coverage_open,coverage_closes_at&limit=1`)) || [])[0];
    if (!e) return slug === 'evento-12-dez';
    return coverageState(e).open;
  } catch { return slug === 'evento-12-dez'; }
}

export async function eventsAdmin(c) {
  const { req, env, path, m, url, actor, json, err, readJson, sbJson, sbReady, placeAudit } = c;
  if (path !== '/api/admin/events') return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  if (m === 'GET') {
    const one = url.searchParams.get('slug');
    if (one) { if (!SLUG.test(one)) return err(400, 'bad_slug'); return json({ event: ((await sbJson(env, `vulcan_events?slug=eq.${one}&select=*`)) || [])[0] || null }); }
    return json({ events: (await sbJson(env, 'vulcan_events?select=id,slug,status,kind,title_pt,title_en,event_date,city,highlight,coverage_open,updated_by,updated_at&order=event_date.desc')) || [] });
  }
  if (m !== 'POST') return err(405, 'method_not_allowed');
  const b = await readJson(req, 60_000);
  if (!b) return err(400, 'bad_request');
  const slug = txt(b.slug, 60).toLowerCase(); if (!SLUG.test(slug)) return err(400, 'bad_slug');
  const title_pt = txt(b.title_pt, 200); if (!title_pt) return err(400, 'missing_fields');
  const date = txt(b.event_date, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return err(400, 'bad_date');
  const time = (v) => { const s = txt(v, 5); return /^[0-2][0-9]:[0-5][0-9]$/.test(s) ? s : null; };
  const lk = cleanLinks(b.links); if (lk.error) return err(400, lk.error);
  const num = (v, lo, hi) => { if (v === '' || v == null) return null; const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? n : NaN; };
  const lat = num(b.lat, -90, 90), lon = num(b.lon, -180, 180); if (Number.isNaN(lat) || Number.isNaN(lon)) return err(400, 'bad_coords');
  const T = { summary_pt: 500, summary_en: 500, body_pt: 20000, body_en: 20000, venue_name: 160, city: 100, uf: 2, meeting_point_pt: 300, route_pt: 1500, cover_alt_pt: 200, cover_alt_en: 200, cover_credit: 200, title_en: 200 };
  const row = { slug, status: ['draft', 'published', 'hidden'].includes(b.status) ? b.status : 'draft', kind: txt(b.kind, 30) || 'evento', title_pt, event_date: date, starts_time: time(b.starts_time), ends_time: time(b.ends_time), lat, lon, links: lk.links,
    cover: cover(b.cover) || null, tags: (Array.isArray(b.tags) ? b.tags : []).map((x) => txt(x, 40)).filter(Boolean).slice(0, 12), highlight: b.highlight === true,
    coverage_open: b.coverage_open !== false, coverage_closes_at: b.coverage_closes_at && !Number.isNaN(Date.parse(b.coverage_closes_at)) ? new Date(b.coverage_closes_at).toISOString() : null,
    sources: (Array.isArray(b.sources) ? b.sources : []).slice(0, 20).map((s) => ({ name: txt(s && s.name, 160), url: httpsOk(s && s.url) })).filter((s) => s.name), updated_by: actor, updated_at: new Date().toISOString() };
  for (const [k, n] of Object.entries(T)) { row[k] = txt(b[k], n) || null; if (hasPhone(row[k])) return err(400, 'phone_not_allowed'); }
  if (hasPhone(title_pt)) return err(400, 'phone_not_allowed');
  const before = ((await sbJson(env, `vulcan_events?slug=eq.${slug}&select=status,title_pt`)) || [])[0] || null;
  const out = await sbJson(env, 'vulcan_events?on_conflict=slug', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify([row]) });
  await placeAudit(env, null, actor, 'event_upsert:' + slug, before, { status: row.status, title_pt });
  return json({ event: out && out[0] }, 200);
}
