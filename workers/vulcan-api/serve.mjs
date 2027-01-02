import { handleClimaPocos } from './camera-clima-pocos.mjs';
import { handleApi } from './api.mjs';
import { runBoletim } from './boletim.mjs';
// Parse a single-range "bytes=a-b" header. Returns an R2 range option, 'invalid', or null when absent/multi-range (serve whole file).
export function parseRange(h) {
  if (!h) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(h.trim());
  if (!m || (m[1] === '' && m[2] === '')) return h.trim().startsWith('bytes=') && !h.includes(',') ? 'invalid' : null;
  if (m[1] === '') return { suffix: Number(m[2]) };
  const a = Number(m[1]);
  return m[2] === '' ? { offset: a } : Number(m[2]) < a ? 'invalid' : { offset: a, length: Number(m[2]) - a + 1 };
}
async function getObject(bucket, k, req) {
  const r = req.method === 'GET' ? parseRange(req.headers.get('range')) : null;
  if (r === 'invalid') { const head = await bucket.head(k); return head ? { bad: head } : null; }
  if (!r) { const o = await bucket.get(k); return o ? { o, ranged: false } : null; }
  // R2 throws when the range starts past the end of the object: answer 416 like any HTTP server.
  let o;
  try { o = await bucket.get(k, { range: r }); } catch {
    const head = await bucket.head(k);
    return head ? { bad: head } : null;
  }
  return o ? { o, ranged: true } : null;
}
function objectResponse(g, req, cacheControl, noindex) {
  if (g.bad) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${g.bad.size}`, 'accept-ranges': 'bytes' } });
  const { o } = g;
  const h = new Headers(); o.writeHttpMetadata(h); h.set('etag', o.httpEtag);
  h.set('cache-control', cacheControl); if (noindex) h.set('x-robots-tag', 'noindex'); h.set('accept-ranges', 'bytes');
  if (g.ranged && o.range) {
    const start = o.range.suffix !== undefined ? o.size - o.range.suffix : (o.range.offset ?? 0);
    const len = o.range.length ?? (o.size - start);
    const end = start + len - 1;
    h.set('content-range', `bytes ${start}-${end}/${o.size}`); h.set('content-length', String(len));
    return new Response(o.body, { status: 206, headers: h });
  }
  return new Response(req.method === 'HEAD' ? null : o.body, { headers: h });
}
export default {
  // Cron Trigger (daily): runs the bulletin e-mail when a weekly/monthly period is open. Dry run unless BOLETIM_SEND=true.
  async scheduled(event, env, ctx) { ctx.waitUntil(runBoletim(env).catch((e) => console.error('boletim', e.message))); },
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'GET' && u.pathname === '/api/cameras/clima-pocos') return handleClimaPocos();
    if (u.pathname === '/api' || u.pathname.startsWith('/api/')) return handleApi(req, env);
    // Public videos (e.g. Câmara sessions) live in the VIDEOS bucket, outside the site mirror that r2-sync manages.
    if (u.pathname === '/videos' || u.pathname.startsWith('/videos/')) {
      const k = decodeURIComponent(u.pathname).replace(/^\/videos\/?/, '');
      if (!k || k.includes('..')) return new Response('not found', { status: 404 });
      const g = await getObject(env.VIDEOS, k, req);
      return g ? objectResponse(g, req, 'public, max-age=86400', false) : new Response('not found', { status: 404 });
    }
    let p = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    const cands = p === '' ? ['index.html'] : p.endsWith('/') ? [p + 'index.html'] : [p, p + '/index.html', p + '.html'];
    for (const k of cands) {
      const g = await getObject(env.BUCKET, k, req);
      if (g?.bad) return objectResponse(g, req, 'no-cache', true);
      if (g) return objectResponse(g, req, 'no-cache', true);
    }
    const o = await env.BUCKET.get('200.html');
    if (o) return new Response(o.body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-robots-tag': 'noindex' } });
    return new Response('not found', { status: 404 });
  }
};
