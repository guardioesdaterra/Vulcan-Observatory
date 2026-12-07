// Painel de perguntas. Public: GET /api/questions (published only, with recipients). Admin: GET/POST/DELETE /api/admin/questions.
// Every question needs a date and an https document link. Recipients are institutions. No phone numbers in any text field.
const SLUG = /^[a-z0-9-]{1,60}$/;
const CHANNELS = ['audiencia', 'requerimento', 'lai', 'oficio', 'outro'], STATES = ['sem_resposta', 'parcial', 'respondida'];
const txt = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');
const hasPhone = (s) => typeof s === 'string' && (s.match(/\+?\d[\d\s().-]{7,}\d/g) || []).some((x) => x.replace(/\D/g, '').length >= 8 && !/^\d{4}-\d{2}-\d{2}/.test(x.trim()));
const httpsOk = (v) => { try { const u = new URL(String(v)); return u.protocol === 'https:' && !u.username && !/(^|\.)(wa\.me|whatsapp\.com)$/.test(u.hostname) ? u.toString().slice(0, 500) : ''; } catch { return ''; } };
const dateOk = (v) => { const s = txt(v, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : ''; };
const QCOLS = 'id,slug,asked_on,channel,question_pt,question_en,source_url,source_label,updated_at,vulcan_question_recipients(recipient,answer_status,answered_on,answer_url,note_pt,note_en)';

export function cleanRecipients(v) {
  if (!Array.isArray(v) || !v.length) return { error: 'missing_recipients' };
  const out = [], seen = new Set();
  for (const x of v.slice(0, 20)) {
    if (!x || typeof x !== 'object') continue;
    const recipient = txt(x.recipient, 120); if (!recipient) return { error: 'missing_recipient' };
    if (seen.has(recipient.toLowerCase())) return { error: 'duplicate_recipient' }; seen.add(recipient.toLowerCase());
    const answer_status = STATES.includes(x.answer_status) ? x.answer_status : 'sem_resposta';
    const answered_on = x.answered_on ? dateOk(x.answered_on) : null; if (x.answered_on && !answered_on) return { error: 'bad_date' };
    const answer_url = x.answer_url ? httpsOk(x.answer_url) : null; if (x.answer_url && !answer_url) return { error: 'bad_answer_url' };
    if (answer_status !== 'sem_resposta' && (!answered_on || !answer_url)) return { error: 'answer_needs_date_and_link' };
    if (answer_status === 'sem_resposta' && (answered_on || answer_url)) return { error: 'unanswered_has_answer' };
    const note_pt = txt(x.note_pt, 400) || null, note_en = txt(x.note_en, 400) || null;
    if ([recipient, note_pt, note_en].some(hasPhone)) return { error: 'phone_not_allowed' };
    out.push({ recipient, answer_status, answered_on: answered_on || null, answer_url: answer_url || null, note_pt, note_en });
  }
  return out.length ? { recipients: out } : { error: 'missing_recipients' };
}

export async function questionsPublic(c) {
  const { env, path, m, json, err, sbReady, sbJson } = c;
  if (path !== '/api/questions') return null;
  if (m !== 'GET') return err(405, 'method_not_allowed');
  if (!sbReady(env)) return err(503, 'not_configured');
  const rows = (await sbJson(env, `vulcan_questions?status=eq.published&select=${QCOLS}&order=asked_on.asc`)) || [];
  const questions = rows.map(({ vulcan_question_recipients, ...q }) => ({ ...q, recipients: (vulcan_question_recipients || []).sort((a, b) => a.recipient.localeCompare(b.recipient)) }));
  return json({ questions }, 200, { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' });
}

export async function questionsAdmin(c) {
  const { req, env, path, m, url, actor, json, err, readJson, sbJson, sbReady, placeAudit } = c;
  if (path !== '/api/admin/questions') return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  if (m === 'GET') {
    const one = url.searchParams.get('slug');
    if (one) { if (!SLUG.test(one)) return err(400, 'bad_slug'); return json({ question: ((await sbJson(env, `vulcan_questions?slug=eq.${one}&select=*,vulcan_question_recipients(*)`)) || [])[0] || null }); }
    return json({ questions: (await sbJson(env, `vulcan_questions?select=id,slug,status,asked_on,channel,question_pt,updated_by,updated_at,vulcan_question_recipients(recipient,answer_status)&order=asked_on.desc`)) || [] });
  }
  if (m === 'DELETE') {
    const slug = txt(url.searchParams.get('slug'), 60); if (!SLUG.test(slug)) return err(400, 'bad_slug');
    await sbJson(env, `vulcan_questions?slug=eq.${slug}`, { method: 'DELETE' });
    await placeAudit(env, null, actor, 'question_delete:' + slug, null, null);
    return json({ ok: true });
  }
  if (m !== 'POST') return err(405, 'method_not_allowed');
  const b = await readJson(req, 60_000); if (!b) return err(400, 'bad_request');
  const slug = txt(b.slug, 60).toLowerCase(); if (!SLUG.test(slug)) return err(400, 'bad_slug');
  const question_pt = txt(b.question_pt, 1200); if (!question_pt) return err(400, 'missing_fields');
  const asked_on = dateOk(b.asked_on); if (!asked_on) return err(400, 'bad_date');
  const source_url = httpsOk(b.source_url); if (!source_url) return err(400, 'source_required');
  const rc = cleanRecipients(b.recipients); if (rc.error) return err(400, rc.error);
  const row = { slug, status: ['draft', 'published', 'hidden'].includes(b.status) ? b.status : 'draft', asked_on, channel: CHANNELS.includes(b.channel) ? b.channel : 'outro', question_pt, question_en: txt(b.question_en, 1200) || null, source_url, source_label: txt(b.source_label, 200) || null, updated_by: actor, updated_at: new Date().toISOString() };
  if ([question_pt, row.question_en, row.source_label].some(hasPhone)) return err(400, 'phone_not_allowed');
  const before = ((await sbJson(env, `vulcan_questions?slug=eq.${slug}&select=status,question_pt`)) || [])[0] || null;
  const out = await sbJson(env, 'vulcan_questions?on_conflict=slug', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify([row]) });
  const id = out && out[0] && out[0].id; if (!id) return err(500, 'save_failed');
  await sbJson(env, `vulcan_question_recipients?question_id=eq.${id}`, { method: 'DELETE' });
  await sbJson(env, 'vulcan_question_recipients', { method: 'POST', headers: { prefer: 'return=minimal' }, body: JSON.stringify(rc.recipients.map((r) => ({ ...r, question_id: id }))) });
  await placeAudit(env, null, actor, 'question_upsert:' + slug, before, { status: row.status, question_pt });
  return json({ question: out[0] }, 200);
}
