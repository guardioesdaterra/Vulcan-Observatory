// Leitor coletivo: afirmacoes extraidas de documentos publicos, com citacao literal e pagina.
// Public: GET /api/leitor (approved only: claims + replies), GET /api/leitor/config, POST /api/leitor (volunteer claim).
// Admin: list, create (claim or reply, already approved), approve/reject, set claim_status, delete. Replies are admin-only.
// Nothing is public until approved. Abuse controls: Turnstile, honeypot, per-IP burst + hourly limits (KV, IP hashed), pending cap.
import { hasPhone } from './events.mjs';
const MAX_PENDING = 300;
const SLUG = /^[a-z0-9-]{1,40}$/, REF = /^[A-Za-z0-9-]{1,60}$/, UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EMAIL = /^[^\s@<>]{1,64}@[^\s@<>]{1,60}\.[A-Za-z]{2,24}$/, DATE = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = ['open', 'match', 'diverge'];
const PUB = 'id,kind,doc,page,quote,claim,who_says,check_how,check_url,ref,reply_by,reply_url,reply_date,claim_status,author,created_at';
const ADMIN = PUB + ',consent,consent_at,contact_email,status,review_note,reviewed_by,reviewed_at';
const clean = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '');
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
export function okUrl(v) {
  let u; try { u = new URL(String(v || '').trim()); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port || !u.hostname.includes('.')) return null;
  u.hash = ''; const s = u.toString(); return s.length <= 500 ? s : null;
}
const count = async (c, q) => { const r = await c.sb(c.env, `vulcan_leitor_claims?select=id&${q}&limit=1`, { headers: { prefer: 'count=exact', range: '0-0' } }); return Number((r.headers.get('content-range') || '').split('/')[1]) || 0; };

export async function leitorPublic(c) {
  const { req, env, path, m, url, json, err, sbReady, sbJson, readJson, turnstileOk } = c;
  if (path === '/api/leitor/config' && m === 'GET') return json({ siteKey: env.TURNSTILE_SITE_KEY || '', ready: !!(sbReady(env) && env.TURNSTILE_SECRET), quote_max: 700, claim_max: 300, check_max: 300, author_max: 80 }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
  if (path !== '/api/leitor') return null;
  if (m === 'GET') {
    if (!sbReady(env)) return err(503, 'not_configured');
    const doc = url.searchParams.get('doc');
    if (doc && !SLUG.test(doc)) return err(400, 'bad_doc');
    const q = [`select=${PUB}`, 'status=eq.approved', 'order=created_at.asc,id.asc', 'limit=500']; if (doc) q.push('doc=eq.' + doc);
    const rows = (await sbJson(env, 'vulcan_leitor_claims?' + q.join('&'))) || [];
    return json({ claims: rows.filter((r) => r.kind === 'claim'), replies: rows.filter((r) => r.kind === 'reply') }, 200, { 'cache-control': 'public, max-age=30', 'access-control-allow-origin': '*' });
  }
  if (m !== 'POST') return err(405, 'method_not_allowed');
  if (!sbReady(env) || !env.TURNSTILE_SECRET) return err(503, 'not_configured');
  const salt = env.LIKES_SALT || env.SESSION_SECRET || '';
  const iph = (await sha(salt + ':clm:' + (req.headers.get('cf-connecting-ip') || 'unknown'))).slice(0, 32);
  const hit = async (bucket, max, win) => { const key = `rl:clm-${bucket}:${iph}:${Math.floor(Date.now() / 1000 / win)}`; const n = Number((await env.ALLOW.get(key)) || 0) + 1; if (n > max) return true; await env.ALLOW.put(key, String(n), { expirationTtl: Math.max(60, win * 2) }); return false; };
  const b = await readJson(req, 6000); if (!b) return err(400, 'bad_request');
  if (b.website) return json({ id: crypto.randomUUID(), status: 'pending' }, 201); // honeypot: pretend success
  if (await hit('burst', 3, 60) || await hit('hour', 10, 3600)) return err(429, 'rate_limited');
  if (!(await turnstileOk(req, env, b.turnstile))) return err(400, 'captcha_failed');
  if (b.consent !== true) return err(400, 'consent_required');
  const doc = String(b.doc || ''); if (!SLUG.test(doc)) return err(400, 'bad_doc');
  const page = Math.round(Number(b.page)); if (!(page >= 1 && page <= 2000)) return err(400, 'bad_page');
  const quote = clean(b.quote, 700), claim = clean(b.claim, 300), who = clean(b.who_says, 120), how = clean(b.check_how, 300), author = clean(b.author, 80) || null;
  if (!quote) return err(400, 'quote_required'); if (!claim) return err(400, 'claim_required'); if (!who) return err(400, 'who_required'); if (!how) return err(400, 'check_required');
  if ([quote, claim, who, how, author].some((x) => hasPhone(x))) return err(400, 'phone_not_allowed');
  let checkUrl = null; if (b.check_url) { checkUrl = okUrl(b.check_url); if (!checkUrl) return err(400, 'bad_link'); }
  const email = clean(b.contact_email, 120); if (email && !EMAIL.test(email)) return err(400, 'bad_email');
  if ((await count(c, 'status=eq.pending')) >= MAX_PENDING) return err(503, 'queue_full');
  const row = { kind: 'claim', doc, page, quote, claim, who_says: who, check_how: how, check_url: checkUrl, author, consent: true, consent_at: new Date().toISOString(), contact_email: email || null };
  let out; try { out = await sbJson(env, 'vulcan_leitor_claims', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) }); } catch (e) { out = null; }
  if (!out || !out[0]) return err(502, 'upstream');
  return json({ id: out[0].id, status: 'pending' }, 201);
}

export async function leitorAdmin(c) {
  const { req, env, path, m, url, actor, json, err, readJson, sb, sbJson, sbReady, placeAudit } = c;
  if (!path.startsWith('/api/admin/leitor')) return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  if (path === '/api/admin/leitor' && m === 'GET') {
    const st = url.searchParams.get('status') || 'pending';
    if (!['pending', 'approved', 'rejected', 'all'].includes(st)) return err(400, 'bad_request');
    const q = [`select=${ADMIN}`, 'order=created_at.desc', 'limit=200']; if (st !== 'all') q.push('status=eq.' + st);
    const rows = (await sbJson(env, 'vulcan_leitor_claims?' + q.join('&'))) || [];
    const counts = {}; for (const s of ['pending', 'approved', 'rejected']) counts[s] = await count(c, 'status=eq.' + s);
    return json({ rows, counts });
  }
  if (path === '/api/admin/leitor' && m === 'POST') { // admin creates an approved claim or a reply
    const b = await readJson(req, 6000); if (!b) return err(400, 'bad_request');
    const kind = b.kind === 'reply' ? 'reply' : 'claim', doc = String(b.doc || ''); if (!SLUG.test(doc)) return err(400, 'bad_doc');
    const quote = clean(b.quote, 700); if (!quote) return err(400, 'quote_required');
    const row = { kind, doc, quote, status: 'approved', consent: false, reviewed_by: actor, reviewed_at: new Date().toISOString(), author: clean(b.author, 80) || null };
    if (b.page != null && b.page !== '') { const p = Math.round(Number(b.page)); if (!(p >= 1 && p <= 2000)) return err(400, 'bad_page'); row.page = p; }
    if (kind === 'claim') {
      Object.assign(row, { claim: clean(b.claim, 300), who_says: clean(b.who_says, 120), check_how: clean(b.check_how, 300) });
      if (!row.page || !row.claim || !row.who_says || !row.check_how) return err(400, 'claim_fields_required');
      if (b.check_url) { row.check_url = okUrl(b.check_url); if (!row.check_url) return err(400, 'bad_link'); }
      if (b.claim_status) { if (!STATUSES.includes(b.claim_status)) return err(400, 'bad_status'); row.claim_status = b.claim_status; }
    } else {
      const ref = String(b.ref || ''); if (!REF.test(ref)) return err(400, 'bad_ref');
      const by = clean(b.reply_by, 120), ru = okUrl(b.reply_url), rd = String(b.reply_date || '');
      if (!by || !ru || !DATE.test(rd) || Number.isNaN(Date.parse(rd))) return err(400, 'reply_fields_required');
      Object.assign(row, { ref, reply_by: by, reply_url: ru, reply_date: rd });
    }
    if ([row.quote, row.claim, row.who_says, row.check_how, row.reply_by].some((x) => hasPhone(x))) return err(400, 'phone_not_allowed');
    const out = await sbJson(env, 'vulcan_leitor_claims', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    if (!out || !out[0]) return err(502, 'upstream');
    await placeAudit(env, null, actor, 'leitor_create:' + out[0].id, null, { kind, doc });
    return json({ item: out[0] }, 201);
  }
  const mm = /^\/api\/admin\/leitor\/([0-9a-f-]{36})(?:\/(approve|reject|status))?$/.exec(path);
  if (!mm || !UUID.test(mm[1])) return err(404, 'not_found');
  const id = mm[1], act = mm[2];
  const before = ((await sbJson(env, `vulcan_leitor_claims?id=eq.${id}&select=*`)) || [])[0];
  if (!before) return err(404, 'not_found');
  if (act && m === 'POST') {
    const b = (await readJson(req, 2000)) || {};
    let patch;
    if (act === 'status') { if (!STATUSES.includes(b.claim_status) || before.kind !== 'claim') return err(400, 'bad_status'); patch = { claim_status: b.claim_status, reviewed_by: actor, reviewed_at: new Date().toISOString() }; }
    else patch = { status: act === 'approve' ? 'approved' : 'rejected', review_note: clean(b.note, 300) || null, reviewed_by: actor, reviewed_at: new Date().toISOString() };
    const out = await sbJson(env, `vulcan_leitor_claims?id=eq.${id}`, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(patch) });
    await placeAudit(env, null, actor, 'leitor_' + act + ':' + id, { status: before.status, claim_status: before.claim_status }, patch);
    return json({ item: out && out[0] });
  }
  if (!act && m === 'DELETE') {
    await sb(env, `vulcan_leitor_claims?id=eq.${id}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } });
    await placeAudit(env, null, actor, 'leitor_delete:' + id, { status: before.status, kind: before.kind }, null);
    return json({ deleted: true });
  }
  return err(405, 'method_not_allowed');
}
