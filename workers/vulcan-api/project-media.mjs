// Incoming objects and re-encoded objects use separate, private buckets. Only this API
// can serve the latter, and every public read rechecks project approval and file selection.
export const MAX_PROJECT_BYTES = 500_000_000;
export const MAX_MEDIA_FILES = 20;
export const PART_BYTES = 8 * 1024 * 1024;
export const MAX_DERIVATIVE_BYTES = 48_000_000;
const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
export const mediaConfigured = e => !!(e.PROJECT_ORIGINALS && e.PROJECT_DERIVATIVES && e.PROJECT_MEDIA_PROCESSOR_SECRET?.length >= 32);
export const mediaEnabled = e => mediaConfigured(e) && e.PROJECT_MEDIA_ENABLED === 'true' &&
  Number.isSafeInteger(Number(e.PROJECT_MEDIA_DAILY_BYTES)) && Number(e.PROJECT_MEDIA_DAILY_BYTES) >= MAX_PROJECT_BYTES;
const fail = (status, code) => Object.assign(new Error(code), { status, code });
const rpc = (sbJson, env, name, body = {}) => sbJson(env, 'rpc/vulcan_' + name, { method: 'POST', body: JSON.stringify(body) });
const jobById = async (c, id) => (await c.sbJson(c.env, `vulcan_project_media_jobs?id=eq.${id}&select=id,status,files,results,lease,lease_until,expires_at&limit=1`))?.[0];
const pById = async (c, id) => (await c.sbJson(c.env, `vulcan_projects?id=eq.${id}&select=id,status,published_media&limit=1`))?.[0];
const sourceKey = (id, file) => `incoming/${id}/${file}`;
const outputKey = (id, file, lease) => `ready/${id}/${file}/${lease}`;
const mime = kind => kind === 'photo' ? 'image/jpeg' : 'video/mp4';
const patch = (c, url, values) => c.sbJson(c.env, url, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(values) });
const mediaError = (c, e) => { if (e.status && e.code) return c.err(e.status, e.code); throw e; };

export function mediaManifest(v) {
  if (!Array.isArray(v) || v.length < 1 || v.length > MAX_MEDIA_FILES) throw fail(400, 'media_files');
  let total = 0;
  const files = v.map(f => {
    if (!f || !['photo', 'video'].includes(f.kind) || !Number.isSafeInteger(f.size) || f.size < 1) throw fail(400, 'media_files');
    total += f.size;
    if (total > MAX_PROJECT_BYTES) throw fail(413, 'media_limit');
    return { id: crypto.randomUUID(), kind: f.kind, size: f.size };
  });
  return { files, total };
}

const enc = new TextEncoder();
const tokenKey = (secret) => crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const hex = bytes => [...new Uint8Array(bytes)].map(n => n.toString(16).padStart(2, '0')).join('');
const unhex = value => Uint8Array.from(value.match(/../g), s => parseInt(s, 16));
const uploadScope = (id) => enc.encode(`vulcan-project-upload:${id}`);
const signUpload = async (env, id) => hex(await crypto.subtle.sign('HMAC', await tokenKey(env.PROJECT_MEDIA_PROCESSOR_SECRET), uploadScope(id)));
const checkUpload = async (env, id, req) => {
  const cap = req.headers.get('authorization')?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
  return !!cap && crypto.subtle.verify('HMAC', await tokenKey(env.PROJECT_MEDIA_PROCESSOR_SECRET), unhex(cap), uploadScope(id));
};
async function checkProcessor(env, req) {
  const supplied = req.headers.get('authorization')?.match(/^Bearer ([\x21-\x7e]{32,256})$/)?.[1];
  if (!supplied) return false;
  const k = await tokenKey(env.PROJECT_MEDIA_PROCESSOR_SECRET);
  return crypto.subtle.verify('HMAC', k, await crypto.subtle.sign('HMAC', k, enc.encode(env.PROJECT_MEDIA_PROCESSOR_SECRET)), enc.encode(supplied));
}

export async function beginProjectMedia(c, row, manifest) {
  if (!mediaEnabled(c.env)) return c.err(503, 'media_unavailable');
  const { env } = c;
  const { files, total } = manifest;
  const ok = await rpc(c.sbJson, env, 'reserve_project_media', { p_id: row.id, p_project: row, p_files: files, p_bytes: total, p_daily_cap: Number(env.PROJECT_MEDIA_DAILY_BYTES) });
  if (!ok) return c.err(429, 'media_budget');
  const opened = [];
  try {
    for (const f of files) {
      const up = await env.PROJECT_ORIGINALS.createMultipartUpload(sourceKey(row.id, f.id));
      opened.push(up);
      f.upload = up.uploadId;
    }
    if (!(await patch(c, `vulcan_project_media_jobs?id=eq.${row.id}&status=eq.uploading`, { files }))?.length) throw new Error('media manifest not saved');
    return c.json({ id: row.id, status: 'uploading', token: await signUpload(env, row.id), partBytes: PART_BYTES, files: files.map(({ id }) => ({ id })) }, 201);
  } catch (e) {
    await Promise.allSettled(opened.map(up => up.abort()));
    throw e;
  }
}

async function readExact(req, size) {
  const len = req.headers.get('content-length');
  if (len !== null && len !== String(size)) throw fail(400, 'media_part_size');
  if (!req.body) throw fail(400, 'media_part_size');
  const result = new Uint8Array(size);
  const reader = req.body.getReader();
  let i = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > size - i) throw fail(413, 'media_part_size');
      result.set(value, i);
      i += value.byteLength;
    }
    if (i !== size) throw fail(400, 'media_part_size');
    return result;
  } catch (e) { await reader.cancel().catch(() => {}); throw e; }
  finally { reader.releaseLock(); }
}

export async function projectMediaUpload(c) {
  const { env, req, m, path } = c;
  if (!path.startsWith('/api/projects/media/upload/')) return null;
  if (!mediaEnabled(env)) return c.err(503, 'media_unavailable');
  const [id, op, file, rawPart, ...rest] = path.slice('/api/projects/media/upload/'.length).split('/');
  if (!UUID.test(id) || rest.length || !(await checkUpload(env, id, req))) return c.err(404, 'not_found');
  const j = await jobById(c, id);
  if (!j || Date.parse(j.expires_at) <= Date.now()) return c.err(410, 'media_expired');
  try {
    if (op === 'submit' && m === 'POST' && file === undefined) {
      if (j.status === 'uploading') {
        const heads = await Promise.all(j.files.map(f => env.PROJECT_ORIGINALS.head(sourceKey(id, f.id))));
        if (j.files.some((f, i) => heads[i]?.size !== f.size)) return c.err(409, 'media_incomplete');
        if (!(await rpc(c.sbJson, env, 'finish_project_media', { p_id: id }))) return c.err(410, 'media_expired');
      }
      return c.json({ id, status: 'pending' }, 201);
    }
    if (j.status !== 'uploading') return c.err(409, 'media_closed');
    const f = j.files.find(x => x.id === file);
    if (!f?.upload) return c.err(404, 'not_found');
    const key = sourceKey(id, f.id);
    const chunks = Math.ceil(f.size / PART_BYTES);
    const up = env.PROJECT_ORIGINALS.resumeMultipartUpload(key, f.upload);
    if (op === 'part' && m === 'PUT' && /^[1-9]\d{0,2}$/.test(rawPart || '')) {
      const n = Number(rawPart);
      if (n > chunks) return c.err(400, 'media_part');
      const data = await readExact(req, Math.min(PART_BYTES, f.size - (n - 1) * PART_BYTES));
      const partLimit = 4 * j.files.reduce((n, f) => n + Math.ceil(f.size / PART_BYTES), 0) + 12;
      if (!(await rpc(c.sbJson, env, 'consume_project_media_part', { p_id: id, p_limit: partLimit }))) return c.err(429, 'media_retry_limit');
      try { return c.json(await up.uploadPart(n, data)); }
      catch { return c.err(409, 'media_part_closed'); }
    }
    if (op === 'complete' && m === 'POST' && rawPart === undefined) {
      if ((await env.PROJECT_ORIGINALS.head(key))?.size === f.size) return c.json({ ok: true });
      const b = await c.readJson(req, 18000);
      if (!Array.isArray(b?.parts) || b.parts.length !== chunks || b.parts.some((p, i) =>
        p?.partNumber !== i + 1 || !/^[A-Za-z0-9_-]{1,256}$/.test(p.etag || ''))) return c.err(400, 'media_part');
      let o;
      try { o = await up.complete(b.parts.map(({ partNumber, etag }) => ({ partNumber, etag }))); }
      catch { o = await env.PROJECT_ORIGINALS.head(key); if (!o) return c.err(409, 'media_incomplete'); }
      return o.size === f.size ? c.json({ ok: true }) : c.err(409, 'media_part_size');
    }
    return c.err(404, 'not_found');
  } catch (e) { return mediaError(c, e); }
}

const allowedDerivative = (r) => r && UUID.test(r.id) && UUID.test(r.version) && ['photo', 'video'].includes(r.kind);
const cleanResults = (j) => (j.results || []).filter(allowedDerivative);

function byteRange(value, size) {
  if (!value) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!m || !(m[1] || m[2])) return false;
  if (!m[1]) {
    const suffix = Number(m[2]);
    return Number.isSafeInteger(suffix) && suffix > 0 ? { offset: Math.max(0, size - suffix), length: Math.min(size, suffix) } : false;
  }
  const offset = Number(m[1]), end = m[2] ? Number(m[2]) : size - 1;
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(end) || offset >= size || end < offset) return false;
  return { offset, length: Math.min(size - 1, end) - offset + 1 };
}

async function serveDerivative(c, id, d) {
  const { env, req, err } = c;
  const key = outputKey(id, d.id, d.version);
  const head = await env.PROJECT_DERIVATIVES.head(key);
  if (!head || head.size !== d.size) return err(404, 'not_found');
  const headers = { 'content-type': mime(d.kind), 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'accept-ranges': 'bytes' };
  const range = byteRange(req.headers.get('range'), head.size);
  if (range === false) return new Response(null, { status: 416, headers: { ...headers, 'content-range': `bytes */${head.size}` } });
  const o = req.method === 'HEAD' ? head : await env.PROJECT_DERIVATIVES.get(key, range ? { range } : undefined);
  if (!o) return err(404, 'not_found');
  headers['content-length'] = String(range?.length ?? o.size);
  if (range) headers['content-range'] = `bytes ${range.offset}-${range.offset + range.length - 1}/${o.size}`;
  return new Response(req.method === 'HEAD' ? null : o.body, { status: range ? 206 : 200, headers });
}

export async function projectMediaPublic(c) {
  const { path, m, env, err, json } = c;
  if (!path.startsWith('/api/projects/media/')) return null;
  const [id, file, ...rest] = path.slice('/api/projects/media/'.length).split('/');
  if (!mediaConfigured(env) || !UUID.test(id) || rest.length || (file && !UUID.test(file)) || !['GET', 'HEAD'].includes(m)) return err(404, 'not_found');
  const p = await pById(c, id);
  if (p?.status !== 'approved') return err(404, 'not_found');
  if (!p.published_media?.length) return file ? err(404, 'not_found') : json({ media: [] });
  const j = await jobById(c, id);
  if (j?.status !== 'ready') return err(404, 'not_found');
  const visible = cleanResults(j).filter(r => p.published_media.includes(r.id));
  if (!file) return json({ media: visible.map(({ id, kind }) => ({ id, kind })) });
  const d = visible.find(r => r.id === file);
  return d ? serveDerivative(c, id, d) : err(404, 'not_found');
}

export async function projectMediaAdmin(c) {
  const { path, m, env, err, json } = c;
  if (!path.startsWith('/api/admin/projects/media/')) return null;
  if (!c.isAdmin) return err(403, 'forbidden');
  const [id, file, ...rest] = path.slice('/api/admin/projects/media/'.length).split('/');
  if (!mediaConfigured(env) || !UUID.test(id) || rest.length || (file && !UUID.test(file)) || !['GET', 'HEAD'].includes(m)) return err(404, 'not_found');
  const p = await pById(c, id);
  if (!p || !['pending', 'approved'].includes(p.status)) return err(404, 'not_found');
  const j = await jobById(c, id);
  if (!file) return json({ status: j?.status || 'none', media: (j?.files || []).map(({ id, kind, size }) => {
    const r = j.results?.find(r => r.id === id);
    return { id, kind, size, result: !r ? 'waiting' : allowedDerivative(r) ? 'ready' : 'rejected', published: p.published_media?.includes(id) || false };
  }) });
  const d = j?.status === 'ready' && cleanResults(j).find(r => r.id === file);
  return d ? serveDerivative(c, id, d) : err(404, 'not_found');
}

export async function projectMediaApproval(c, project, wanted) {
  // Old clients can still edit existing projects without changing their selections.
  // A new approval with uploads requires an explicit list, even if empty.
  if (!mediaConfigured(c.env)) return wanted === undefined ? {} : { error: 'media_unavailable' };
  const j = await jobById(c, project.id);
  if (!j) return wanted?.length ? { error: 'media_selection' } : {};
  if (j.status !== 'ready') return { error: 'media_processing' };
  if (wanted === undefined && project.status === 'approved') return {};
  const permitted = new Set(cleanResults(j).map(r => r.id));
  if (!Array.isArray(wanted) || wanted.length > MAX_MEDIA_FILES || new Set(wanted).size !== wanted.length || wanted.some(id => !permitted.has(id))) return { error: 'media_selection' };
  return { published_media: wanted };
}

export async function projectMediaProcessor(c) {
  const { path, m, req, env, err, json, sbJson } = c;
  if (!path.startsWith('/api/internal/project-media/')) return null;
  if (!mediaConfigured(env) || !(await checkProcessor(env, req))) return err(404, 'not_found');
  const [op, id, file, ...rest] = path.slice('/api/internal/project-media/'.length).split('/');
  if (op === 'claim' && m === 'POST' && id === undefined) {
    const j = (await rpc(sbJson, env, 'claim_project_media'))?.[0];
    return json({ job: j ? { id: j.id, lease: j.lease, expiresAt: j.lease_until, files: j.files.map(({ id, kind, size }) => ({ id, kind, size })) } : null });
  }
  const lease = req.headers.get('x-media-lease') || '';
  if (!UUID.test(id || '') || !UUID.test(lease) || rest.length) return err(404, 'not_found');
  const j = await jobById(c, id);
  const p = await pById(c, id);
  if (op === 'result' && m === 'POST' && file === undefined && j?.status === 'ready' && j.lease === lease) return json({ ok: true });
  if (p?.status !== 'pending' || j?.status !== 'processing' || j.lease !== lease || Date.parse(j.lease_until) <= Date.now()) return err(409, 'media_lease');
  if (op === 'result' && m === 'POST' && file === undefined) {
    const b = await c.readJson(req, 6000);
    if (!Array.isArray(b?.files) || b.files.length !== j.files.length || b.files.some((f, i) => f?.id !== j.files[i].id || typeof f.ok !== 'boolean')) return err(400, 'media_result');
    const results = await Promise.all(j.files.map(async (f, i) => {
      if (!b.files[i].ok) return { id: f.id, error: 'file_rejected' };
      const o = await env.PROJECT_DERIVATIVES.head(outputKey(id, f.id, lease));
      return o && o.size > 0 && o.size <= MAX_DERIVATIVE_BYTES ? { id: f.id, version: lease, kind: f.kind, size: o.size } : null;
    }));
    if (results.some(r => !r)) return err(409, 'media_no_derivative');
    const rows = await patch(c, `vulcan_project_media_jobs?id=eq.${id}&status=eq.processing&lease=eq.${lease}&lease_until=gt.now`, { status: 'ready', results });
    if (!rows?.length) return err(409, 'media_lease');
    // The lifecycle still deletes originals if the final request is interrupted.
    await env.PROJECT_ORIGINALS.delete(j.files.map(f => sourceKey(id, f.id))).catch(() => {});
    return json({ ok: true });
  }
  const f = j.files.find(f => f.id === file);
  if (!f) return err(404, 'not_found');
  if (op === 'original' && m === 'GET') {
    const o = await env.PROJECT_ORIGINALS.get(sourceKey(id, f.id));
    if (!o || o.size !== f.size) return err(404, 'not_found');
    return new Response(o.body, { headers: { 'content-type': 'application/octet-stream', 'content-length': String(o.size), 'cache-control': 'no-store', 'content-disposition': 'attachment', 'x-content-type-options': 'nosniff' } });
  }
  if (op === 'derivative' && m === 'PUT') {
    const size = Number(req.headers.get('content-length'));
    if (!req.body || !Number.isSafeInteger(size) || size < 1 || size > MAX_DERIVATIVE_BYTES) return err(413, 'media_derivative_size');
    const key = outputKey(id, file, lease);
    // The runner authenticates and sends a known-length stream. The object is immutable for this lease.
    if (!(await env.PROJECT_DERIVATIVES.put(key, req.body, { onlyIf: { etagDoesNotMatch: '*' }, httpMetadata: { contentType: mime(f.kind) } }))) return err(409, 'media_derivative_exists');
    return json({ ok: true }, 201);
  }
  return err(404, 'not_found');
}
