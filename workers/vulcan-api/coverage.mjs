// Collaborative coverage of an event. Public: GET /api/coverage (approved only), GET /api/coverage/config,
// POST /api/coverage (multipart photo upload, or JSON link to a reel/post). Admin: list/approve/reject/delete.
// Nothing is public until approved. Abuse controls: Turnstile, honeypot, per-IP burst + hourly limits (KV, IP not stored
// raw in the DB), pending-queue cap, strict URL host allow-list, real file-signature check, size cap.
import { sniff } from './hero-images.mjs';
import { coverageOpen, hasPhone } from './events.mjs';
const BUCKET = 'vulcan-coverage', MAX_BYTES = 3145728, MAX_PENDING = 500;
const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const EVENT = /^[a-z0-9-]{1,40}$/, DEFAULT_EVENT = 'evento-12-dez', UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EMAIL = /^[^\s@<>]{1,64}@[^\s@<>]{1,60}\.[A-Za-z]{2,24}$/;
const HOSTS = { reel: ['instagram.com', 'tiktok.com', 'youtube.com', 'youtu.be', 'facebook.com', 'fb.watch', 'vimeo.com', 'kwai.com'], post: ['instagram.com', 'tiktok.com', 'youtube.com', 'youtu.be', 'facebook.com', 'fb.watch', 'x.com', 'twitter.com', 'threads.net', 'threads.com', 'bsky.app', 'flickr.com'] };
const PUB = 'id,event,kind,link_url,media_url,width,height,caption,author,created_at';
const ADMIN = PUB + ',mime,bytes,consent,consent_at,contact_email,status,review_note,reviewed_by,reviewed_at';
const clean = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '');
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
export function okLink(kind, v) {
  let u; try { u = new URL(String(v || '').trim()); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
  const h = u.hostname.toLowerCase().replace(/^(www|m|mobile|vm|vt)\./, '');
  if (!(HOSTS[kind] || []).some((d) => h === d || h.endsWith('.' + d))) return null;
  u.hash = ''; const s = u.toString(); return s.length <= 500 ? s : null;
}

export async function coveragePublic(c) {
  const { req, env, path, m, url, json, err, sbReady, sb, sbJson, readJson, turnstileOk } = c;
  if (path === '/api/coverage/config' && m === 'GET') return json({ event: DEFAULT_EVENT, siteKey: env.TURNSTILE_SITE_KEY || '', ready: !!(sbReady(env) && env.TURNSTILE_SECRET), max_bytes: MAX_BYTES, mimes: Object.keys(EXT), kinds: ['photo', 'reel', 'post'], hosts: HOSTS, caption_max: 300, author_max: 80 }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  if (path !== '/api/coverage') return null;
  if (m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const sp = url.searchParams, ev = sp.get('event') || DEFAULT_EVENT;
    if (!EVENT.test(ev)) return err(400, 'bad_event');
    const kind = sp.get('kind'), limit = Math.min(Math.max(Number(sp.get('limit')) || 60, 1), 100), before = sp.get('before');
    const q = [`select=${PUB}`, `event=eq.${ev}`, 'status=eq.approved', 'order=created_at.desc,id.asc', 'limit=' + limit];
    if (kind) { if (!['photo', 'reel', 'post'].includes(kind)) return err(400, 'bad_kind'); q.push('kind=eq.' + kind); }
    if (before) { if (Number.isNaN(Date.parse(before))) return err(400, 'bad_cursor'); q.push('created_at=lt.' + encodeURIComponent(new Date(before).toISOString())); }
    const rows = (await sbJson(env, 'vulcan_coverage?' + q.join('&'))) || [];
    return json({ event: ev, items: rows, next_before: rows.length === limit ? rows[rows.length - 1].created_at : null }, 200, { 'cache-control': 'public, max-age=30', 'access-control-allow-origin': '*' });
  }
  if (m !== 'POST') return err(405, 'method_not_allowed');
  if (!sbReady(env) || !env.TURNSTILE_SECRET) return err(503, 'not_configured');
  const salt = env.LIKES_SALT || env.SESSION_SECRET || '';
  const iph = (await sha(salt + ':cov:' + (req.headers.get('cf-connecting-ip') || 'unknown'))).slice(0, 32);
  const hit = async (bucket, max, win) => { const key = `rl:cov-${bucket}:${iph}:${Math.floor(Date.now() / 1000 / win)}`; const n = Number((await env.ALLOW.get(key)) || 0) + 1; if (n > max) return true; await env.ALLOW.put(key, String(n), { expirationTtl: Math.max(60, win * 2) }); return false; };
  const ct = (req.headers.get('content-type') || '').toLowerCase();
  let b, file = null;
  if (ct.startsWith('multipart/form-data')) {
    if (Number(req.headers.get('content-length') || 0) > MAX_BYTES + 30000) return err(413, 'too_large');
    let f; try { f = await req.formData(); } catch { return err(400, 'bad_request'); }
    b = Object.fromEntries([...f.entries()].filter(([, v]) => typeof v === 'string'));
    const x = f.get('file'); if (x && typeof x !== 'string') file = x;
    b.consent = b.consent === 'true' || b.consent === '1' || b.consent === 'on';
  } else { b = await readJson(req, 4000); if (!b) return err(400, 'bad_request'); }
  if (b.website) return json({ id: crypto.randomUUID(), status: 'pending' }, 201); // honeypot: pretend success
  if (await hit('burst', 3, 60) || await hit('hour', 10, 3600)) return err(429, 'rate_limited');
  if (!(await turnstileOk(req, env, b.turnstile))) return err(400, 'captcha_failed');
  if (b.consent !== true) return err(400, 'consent_required');
  const kind = String(b.kind || ''); if (!['photo', 'reel', 'post'].includes(kind)) return err(400, 'bad_kind');
  const event = b.event ? String(b.event) : DEFAULT_EVENT; if (!EVENT.test(event)) return err(400, 'bad_event');
  if (!(await coverageOpen(c, event))) return err(403, 'coverage_closed');
  const author = clean(b.author, 80); if (!author) return err(400, 'author_required');
  const caption = clean(b.caption, 300) || null;
  if (hasPhone(author) || hasPhone(caption)) return err(400, 'phone_not_allowed');
  const email = clean(b.contact_email, 120); if (email && !EMAIL.test(email)) return err(400, 'bad_email');
  const row = { event, kind, author, caption, consent: true, contact_email: email || null };
  let objPath = null;
  if (kind === 'photo') {
    if (!file) return err(400, 'file_required');
    if (file.size > MAX_BYTES) return err(413, 'too_large');
    if (file.size < 2000) return err(400, 'too_small');
    const buf = new Uint8Array(await file.arrayBuffer()); const mime = sniff(buf);
    if (!mime) return err(415, 'bad_type');
    const w = Math.round(Number(b.width)) || null, h = Math.round(Number(b.height)) || null;
    if ((w && (w < 100 || w > 8000)) || (h && (h < 100 || h > 8000))) return err(400, 'bad_dimensions');
    const cnt = await sb(env, 'vulcan_coverage?select=id&status=eq.pending&limit=1', { headers: { prefer: 'count=exact', range: '0-0' } });
    if (Number((cnt.headers.get('content-range') || '').split('/')[1]) >= MAX_PENDING) return err(503, 'queue_full');
    objPath = `${event}/${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}.${EXT[mime]}`;
    const base = env.SUPABASE_URL.replace(/\/$/, '');
    const up = await fetch(`${base}/storage/v1/object/${BUCKET}/${objPath}`, { method: 'POST', headers: { apikey: env.SUPABASE_SERVICE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`, 'content-type': mime, 'cache-control': 'max-age=31536000', 'x-upsert': 'false' }, body: buf });
    if (!up.ok) return err(502, 'storage');
    Object.assign(row, { media_path: objPath, media_url: `${base}/storage/v1/object/public/${BUCKET}/${objPath}`, mime, bytes: buf.length, width: w, height: h });
  } else {
    const link = okLink(kind, b.link_url); if (!link) return err(400, 'bad_link');
    row.link_url = link;
    const cnt = await sb(env, 'vulcan_coverage?select=id&status=eq.pending&limit=1', { headers: { prefer: 'count=exact', range: '0-0' } });
    if (Number((cnt.headers.get('content-range') || '').split('/')[1]) >= MAX_PENDING) return err(503, 'queue_full');
  }
  let out; try { out = await sbJson(env, 'vulcan_coverage', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) }); } catch (e) { out = null; }
  if (!out || !out[0]) { if (objPath) await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/${BUCKET}/${objPath}`, { method: 'DELETE', headers: { apikey: env.SUPABASE_SERVICE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` } }).catch(() => {}); return err(502, 'upstream'); }
  return json({ id: out[0].id, status: 'pending' }, 201);
}

export async function coverageAdmin(c) {
  const { req, env, path, m, url, actor, json, err, readJson, sb, sbJson, sbReady, placeAudit } = c;
  if (!path.startsWith('/api/admin/coverage')) return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  if (path === '/api/admin/coverage' && m === 'GET') {
    const st = url.searchParams.get('status') || 'pending', ev = url.searchParams.get('event') || DEFAULT_EVENT;
    if (!EVENT.test(ev) || !['pending', 'approved', 'rejected', 'all'].includes(st)) return err(400, 'bad_request');
    const q = [`select=${ADMIN}`, `event=eq.${ev}`, 'order=created_at.desc', 'limit=200']; if (st !== 'all') q.push('status=eq.' + st);
    const rows = (await sbJson(env, 'vulcan_coverage?' + q.join('&'))) || [];
    const counts = {}; for (const s of ['pending', 'approved', 'rejected']) { const r = await sb(env, `vulcan_coverage?select=id&event=eq.${ev}&status=eq.${s}&limit=1`, { headers: { prefer: 'count=exact', range: '0-0' } }); counts[s] = Number((r.headers.get('content-range') || '').split('/')[1]) || 0; }
    return json({ rows, counts });
  }
  const mm = /^\/api\/admin\/coverage\/([0-9a-f-]{36})(?:\/(approve|reject))?$/.exec(path);
  if (!mm || !UUID.test(mm[1])) return err(404, 'not_found');
  const id = mm[1], act = mm[2];
  const before = ((await sbJson(env, `vulcan_coverage?id=eq.${id}&select=*`)) || [])[0];
  if (!before) return err(404, 'not_found');
  if (act && m === 'POST') {
    const b = (await readJson(req, 2000)) || {};
    const patch = { status: act === 'approve' ? 'approved' : 'rejected', review_note: clean(b.note, 300) || null, reviewed_by: actor, reviewed_at: new Date().toISOString() };
    const out = await sbJson(env, `vulcan_coverage?id=eq.${id}`, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(patch) });
    await placeAudit(env, null, actor, 'coverage_' + act + ':' + id, { status: before.status }, patch);
    return json({ item: out && out[0] });
  }
  if (!act && m === 'DELETE') {
    if (before.media_path) await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/${BUCKET}/${before.media_path}`, { method: 'DELETE', headers: { apikey: env.SUPABASE_SERVICE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` } }).catch(() => {});
    await sb(env, `vulcan_coverage?id=eq.${id}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } });
    await placeAudit(env, null, actor, 'coverage_delete:' + id, { status: before.status, kind: before.kind }, null);
    return json({ deleted: true });
  }
  return err(405, 'method_not_allowed');
}
