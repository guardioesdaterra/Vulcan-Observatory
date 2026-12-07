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
async function getObject(env, k, req) {
  const r = req.method === 'GET' ? parseRange(req.headers.get('range')) : null;
  if (r === 'invalid') { const head = await env.BUCKET.head(k); return head ? { bad: head } : null; }
  if (!r) { const o = await env.BUCKET.get(k); return o ? { o, ranged: false } : null; }
  // R2 throws when the range starts past the end of the object: answer 416 like any HTTP server.
  let o;
  try { o = await env.BUCKET.get(k, { range: r }); } catch {
    const head = await env.BUCKET.head(k);
    return head ? { bad: head } : null;
  }
  return o ? { o, ranged: true } : null;
}
export default {
  // Cron Trigger (daily): runs the bulletin e-mail when a weekly/monthly period is open. Dry run unless BOLETIM_SEND=true.
  async scheduled(event, env, ctx) { ctx.waitUntil(runBoletim(env).catch((e) => console.error('boletim', e.message))); },
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api' || u.pathname.startsWith('/api/')) return handleApi(req, env);
    let p = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    const cands = p === '' ? ['index.html'] : p.endsWith('/') ? [p + 'index.html'] : [p, p + '/index.html', p + '.html'];
    for (const k of cands) {
      const g = await getObject(env, k, req);
      if (g?.bad) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${g.bad.size}`, 'accept-ranges': 'bytes' } });
      if (g) {
        const { o } = g;
        const h = new Headers(); o.writeHttpMetadata(h); h.set('etag', o.httpEtag);
        h.set('cache-control', 'no-cache'); h.set('x-robots-tag', 'noindex'); h.set('accept-ranges', 'bytes');
        if (g.ranged && o.range) {
          const start = o.range.suffix !== undefined ? o.size - o.range.suffix : (o.range.offset ?? 0);
          const len = o.range.length ?? (o.size - start);
          const end = start + len - 1;
          h.set('content-range', `bytes ${start}-${end}/${o.size}`); h.set('content-length', String(len));
          return new Response(o.body, { status: 206, headers: h });
        }
        return new Response(req.method === 'HEAD' ? null : o.body, { headers: h });
      }
    }
    const o = await env.BUCKET.get('200.html');
    if (o) return new Response(o.body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-robots-tag': 'noindex' } });
    return new Response('not found', { status: 404 });
  }
};
