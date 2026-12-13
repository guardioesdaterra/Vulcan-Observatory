// Municipality pages: public read of the items collected per city, and a secret-free ingest for the daily GitHub Action.
// Ingest auth is the GitHub Actions OIDC token (no shared secret to store): signature checked against GitHub's JWKS,
// audience, expiry, repository and workflow file must all match. Only items are upserted; status and audit are never overwritten.
const SLUGS = new Set(['caldas', 'pocos-de-caldas', 'aguas-da-prata', 'andradas', 'santa-rita-de-caldas', 'sao-joao-da-boa-vista', 'ibitiura-de-minas', 'bandeira-do-sul', 'divinolandia', 'santo-antonio-do-jardim', 'botelhos', 'sao-sebastiao-da-grama', 'vargem-grande-do-sul']);
const BLOCKS = new Set(['summary', 'news', 'camara', 'photo', 'species', 'pnab', 'munic', 'protected', 'osm', 'culture_ref']);
const REPO = 'guardioesdaterra/Vulcan-Observatory';
const WORKFLOW = `${REPO}/.github/workflows/collect-municipios.yml@`;
const AUD = 'vulcan-observatory-ingest';
const REFS = new Set(['refs/heads/master', 'refs/heads/main', 'refs/heads/platform']);
const JWKS = 'https://token.actions.githubusercontent.com/.well-known/jwks';
const enc = new TextEncoder();
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const J = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });
const E = (status, code) => J({ error: code }, status);
const ready = (env) => !!(env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY);
async function sb(env, path, init = {}) {
  return fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${path}`, { ...init, headers: { apikey: env.SUPABASE_SERVICE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`, 'content-type': 'application/json', ...(init.headers || {}) } });
}
let jwksCache = null, jwksAt = 0;
async function ghKeys(force) {
  if (!force && jwksCache && Date.now() - jwksAt < 3600e3) return jwksCache;
  const r = await fetch(JWKS); if (!r.ok) throw new Error('jwks');
  jwksCache = (await r.json()).keys || []; jwksAt = Date.now(); return jwksCache;
}
export async function verifyActionsToken(token, now = Date.now()) {
  if (typeof token !== 'string' || token.length > 6000) return null;
  const p = token.split('.'); if (p.length !== 3) return null;
  let h, c; try { h = JSON.parse(new TextDecoder().decode(unb64u(p[0]))); c = JSON.parse(new TextDecoder().decode(unb64u(p[1]))); } catch { return null; }
  if (h.alg !== 'RS256' || !h.kid) return null;
  let keys = await ghKeys(); let jwk = keys.find((k) => k.kid === h.kid);
  if (!jwk) { keys = await ghKeys(true); jwk = keys.find((k) => k.kid === h.kid); }
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64u(p[2]), enc.encode(p[0] + '.' + p[1])))) return null;
  if (c.iss !== 'https://token.actions.githubusercontent.com' || c.aud !== AUD) return null;
  if (typeof c.exp !== 'number' || c.exp * 1000 < now) return null;
  if (c.repository !== REPO || !REFS.has(c.ref) || typeof c.job_workflow_ref !== 'string' || !c.job_workflow_ref.startsWith(WORKFLOW)) return null;
  return { repository: c.repository, ref: c.ref, run_id: c.run_id };
}
const httpUrl = (u) => { try { const x = new URL(u); return x.protocol === 'http:' || x.protocol === 'https:' ? x.href.slice(0, 1000) : null; } catch { return null; } };
function cleanItem(slug, city, it) {
  if (!it || typeof it !== 'object' || !BLOCKS.has(it.block) || typeof it.key !== 'string' || it.key.length > 200) return null;
  const data = it.data && typeof it.data === 'object' ? it.data : {};
  if (JSON.stringify(data).length > 40000) return null;
  const url = it.url ? httpUrl(it.url) : null; if (it.url && !url) return null;
  const date = typeof it.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(it.date) ? it.date : null;
  const sources = (Array.isArray(it.sources) ? it.sources : []).slice(0, 5).map((s) => ({ system: String(s.system || '').slice(0, 60), external_id: s.external_id ? String(s.external_id).slice(0, 120) : null, url: s.url ? httpUrl(s.url) : null, license: s.license ? String(s.license).slice(0, 120) : null, collected_at: s.collected_at ? String(s.collected_at).slice(0, 30) : null }));
  if (!sources.length || !sources.every((s) => s.system)) return null; // an item without a source is not stored
  return { import_key: `city:${slug}:${it.block}:${it.key}`, city_slug: slug, city, block: it.block, title: it.title ? String(it.title).slice(0, 400) : null, url, item_date: date, data, sources, updated_at: new Date().toISOString() };
}
export async function handleMunicipios(req, env, url, path) {
  const m = req.method;
  if (path === '/api/ingest/municipios' && m === 'POST') {
    if (!ready(env)) return E(503, 'not_configured');
    const auth = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
    if (!(await verifyActionsToken(auth))) return E(401, 'invalid_token');
    const raw = await req.text(); if (raw.length > 3_000_000) return E(413, 'too_large');
    let body; try { body = JSON.parse(raw); } catch { return E(400, 'bad_request'); }
    if (!SLUGS.has(body?.slug) || typeof body.city !== 'string' || !Array.isArray(body.items) || body.items.length > 3000) return E(400, 'bad_request');
    const rows = body.items.map((i) => cleanItem(body.slug, body.city.slice(0, 80), i)); const ok = rows.filter(Boolean);
    let n = 0;
    for (let i = 0; i < ok.length; i += 200) {
      const r = await sb(env, 'vulcan_city_items?on_conflict=import_key', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(ok.slice(i, i + 200)) });
      if (!r.ok) return E(502, 'store_failed');
      n += Math.min(200, ok.length - i);
    }
    return J({ ok: true, stored: n, rejected: rows.length - ok.length });
  }
  if (path === '/api/municipios' && m === 'GET') {
    if (!ready(env)) return E(503, 'not_configured');
    const r = await sb(env, 'vulcan_city_items_public?select=city_slug,block&limit=20000');
    if (!r.ok) return E(502, 'store_failed');
    const counts = {}; for (const x of await r.json()) { const c = (counts[x.city_slug] ||= {}); c[x.block] = (c[x.block] || 0) + 1; }
    return J({ generated_at: new Date().toISOString(), cities: counts }, 200, { 'cache-control': 'public, max-age=120', 'access-control-allow-origin': '*' });
  }
  const mm = path.match(/^\/api\/municipios\/([a-z-]+)$/);
  if (mm && m === 'GET') {
    if (!SLUGS.has(mm[1])) return E(404, 'not_found');
    if (!ready(env)) return E(503, 'not_configured');
    const block = url.searchParams.get('block');
    const q = ['select=id,block,title,url,item_date,data,sources,audit,updated_at', `city_slug=eq.${mm[1]}`, 'order=item_date.desc.nullslast,title.asc', 'limit=5000'];
    if (block && BLOCKS.has(block)) q.push('block=eq.' + block);
    const r = await sb(env, 'vulcan_city_items_public?' + q.join('&'));
    if (!r.ok) return E(502, 'store_failed');
    const items = await r.json(); const by = {}; for (const i of items) (by[i.block] ||= []).push(i);
    return J({ slug: mm[1], generated_at: new Date().toISOString(), count: items.length, blocks: by }, 200, { 'cache-control': 'public, max-age=120', 'access-control-allow-origin': '*' });
  }
  return null;
}
