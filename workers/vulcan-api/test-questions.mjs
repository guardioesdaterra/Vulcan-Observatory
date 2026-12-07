// Questions routes against a mock Supabase. Run: node test-questions.mjs
import { handleApi } from './api.mjs';

import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
const b64u = (b) => Buffer.from(b).toString('base64url');
const Q = new Map(); const R = [];
const j = (x, s = 200, h = {}) => new Response(JSON.stringify(x), { status: s, headers: h });
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET';
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  if (u.includes('/vulcan_place_audit')) return j([], 201);
  if (u.includes('/vulcan_question_recipients')) {
    const qid = (u.match(/question_id=eq\.([^&]+)/) || [])[1];
    if (method === 'DELETE') { for (let i = R.length - 1; i >= 0; i--) if (R[i].question_id === qid) R.splice(i, 1); return new Response(null, { status: 200 }); }
    if (method === 'POST') { R.push(...JSON.parse(init.body)); return new Response(null, { status: 201 }); }
  }
  if (u.includes('/vulcan_questions')) {
    const sl = (u.match(/slug=eq\.([^&]+)/) || [])[1], st = (u.match(/status=eq\.(\w+)/) || [])[1];
    if (method === 'POST') { const b = JSON.parse(init.body)[0]; Q.set(b.slug, { id: 'q-' + b.slug, ...(Q.get(b.slug) || {}), ...b }); return j([Q.get(b.slug)], 201); }
    if (method === 'DELETE') { Q.delete(sl); return new Response(null, { status: 200 }); }
    return j([...Q.values()].filter((e) => (!sl || e.slug === sl) && (!st || e.status === st)).map((q) => ({ ...q, vulcan_question_recipients: R.filter((r) => r.question_id === q.id) })));
  }
  return j({}, 404);
};
const O = 'https://site.test'; let ipn = 0;
const call = (path, method = 'GET', body, cookie, ip = '9.9.9.' + (++ipn), origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': ip }, body: body === undefined ? undefined : JSON.stringify(body) }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const login = async (email) => { const r = await call('/api/auth/session', 'POST', { credential: await mk(email) }); return (r.headers.get('set-cookie') || '').split(';')[0]; };

const ck = await login('boss@example.org');
const q = { slug: 'ibama-lacunas', status: 'draft', asked_on: '2026-06-10', channel: 'requerimento', question_pt: 'Quando sai o parecer?', source_url: 'https://example.org/doc.pdf', recipients: [{ recipient: 'Ibama' }, { recipient: 'ANSN', answer_status: 'parcial', answered_on: '2026-07-01', answer_url: 'https://example.org/r.pdf' }] };
let r = await call('/api/admin/questions', 'POST', q); t('admin needs login', r.status === 401 || r.status === 403);
r = await call('/api/admin/questions', 'POST', q, ck); t('upsert 200', r.status === 200 && R.length === 2 && Q.get('ibama-lacunas').updated_by === 'boss@example.org');
r = await call('/api/admin/questions', 'POST', { ...q, source_url: '' }, ck); t('source required', r.status === 400 && (await r.json()).error === 'source_required');
r = await call('/api/admin/questions', 'POST', { ...q, source_url: 'http://x.org/a' }, ck); t('http link rejected', r.status === 400);
r = await call('/api/admin/questions', 'POST', { ...q, asked_on: 'ontem' }, ck); t('bad date', r.status === 400);
r = await call('/api/admin/questions', 'POST', { ...q, question_pt: 'Ligue (35) 99999-1234' }, ck); t('phone rejected', r.status === 400 && (await r.json()).error === 'phone_not_allowed');
r = await call('/api/admin/questions', 'POST', { ...q, question_pt: 'Prazo de 2026-06-10 a 2026-07-01, edição 2026' }, ck); t('dates not phones', r.status === 200);
r = await call('/api/admin/questions', 'POST', { ...q, recipients: [] }, ck); t('recipients required', r.status === 400);
r = await call('/api/admin/questions', 'POST', { ...q, recipients: [{ recipient: 'A', answer_status: 'respondida' }] }, ck); t('answer needs date and link', r.status === 400);
r = await call('/api/admin/questions', 'POST', { ...q, recipients: [{ recipient: 'A', answered_on: '2026-07-01', answer_url: 'https://e.org/x' }] }, ck); t('unanswered cannot carry answer', r.status === 400);
r = await call('/api/admin/questions', 'POST', { ...q, recipients: [{ recipient: 'A' }, { recipient: 'a' }] }, ck); t('duplicate recipient', r.status === 400);
r = await call('/api/questions'); t('draft hidden', (await r.json()).questions.length === 0);
await call('/api/admin/questions', 'POST', { ...q, status: 'published' }, ck);
r = await (await call('/api/questions')).json();
t('public list with recipients', r.questions.length === 1 && r.questions[0].recipients.length === 2 && r.questions[0].recipients[0].recipient === 'ANSN' && r.questions[0].source_url);
r = await call('/api/admin/questions?slug=ibama-lacunas', 'DELETE', undefined, ck); t('delete', r.status === 200 && Q.size === 0);
console.log(fails ? 'FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
