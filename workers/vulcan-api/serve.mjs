import { handleApi } from './api.mjs';
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api' || u.pathname.startsWith('/api/')) return handleApi(req, env);
    let p = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    const cands = p === '' ? ['index.html'] : p.endsWith('/') ? [p + 'index.html'] : [p, p + '/index.html', p + '.html'];
    for (const k of cands) {
      const o = await env.BUCKET.get(k);
      if (o) {
        const h = new Headers(); o.writeHttpMetadata(h); h.set('etag', o.httpEtag);
        h.set('cache-control', 'no-cache'); h.set('x-robots-tag', 'noindex');
        return new Response(o.body, { headers: h });
      }
    }
    const o = await env.BUCKET.get('200.html');
    if (o) return new Response(o.body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-robots-tag': 'noindex' } });
    return new Response('not found', { status: 404 });
  }
};
