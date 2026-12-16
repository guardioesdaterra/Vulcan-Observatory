// Local dev API: the real Worker code (handleApi) on top of an in-memory Supabase mock and a throwaway admin session.
// Used to try the admin editors in a browser without the production Google login. NEVER deployed. Run: node dev-mock.mjs [port]
import http from 'node:http';
import { webcrypto as crypto } from 'node:crypto';
import { handleApi } from './api.mjs';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'dev-admin@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', TURNSTILE_SITE_KEY: '1x00000000000000000000AA' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email: 'dev-admin@example.org', email_verified: true, exp: Math.floor(Date.now() / 1000) + 36000 }));
const cred = h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl)));
const projects = new Map();
const projectCols = ['id','slug','title','summary','owner_type','owner_id','areas','city','blocks','sources','featured_rank','updated_at'];
const layouts = new Map(), versions = [], audits = [];
// FOCOUS identities (dev only): one row per email, like migration 059.
const focousIds = new Map();

// ---- places and suggestions (dev only)
const PL = [
  { id: '11111111-1111-4111-8111-111111111111', kind: 'espaco_cultural', name: 'Casa de Cultura Pedro Zangrandi', city: 'Poços de Caldas', scope: 'plateau', lat: -21.7871, lon: -46.5613, url: 'https://example.org/casa', description: 'Casarão histórico no centro da cidade que abriga exposições, oficinas e o arquivo de memória local.\nFunciona como ponto de encontro de coletivos de artes visuais, teatro e música.', tags: { subtype: 'cultural_center', community: { horario: 'Seg a sex, 9h às 17h' }, osm: { building: 'yes', heritage: 'municipal' } }, cover: '/media/perfis/mapa_cultura-1006822.jpg', cover_credit: 'Mapa Cultura BR (perfil público)\nhttps://mapa.cultura.gov.br/agente/1006822/', featured_rank: 1, sources: [{ system: 'mapa_cultura', url: 'https://mapacultural.mg.gov.br/espaco/1', license: 'CC BY 4.0', collected_at: '2026-12-01T10:00:00Z' }, { system: 'osm', url: 'https://www.openstreetmap.org/way/1', license: 'ODbL', collected_at: '2026-12-02T10:00:00Z' }], verified: true, audit: 'reviewed', status: 'approved', merged_from: [], updated_at: '2026-12-04T10:00:00Z' },
  { id: '22222222-2222-4222-8222-222222222222', kind: 'nascente', name: 'Fonte dos Amores', city: 'Poços de Caldas', scope: 'plateau', lat: -21.7952, lon: -46.5698, url: null, description: 'Nascente de água mineral no parque urbano.', tags: {}, sources: [{ system: 'osm', url: 'https://www.openstreetmap.org/node/2', license: 'ODbL', collected_at: '2026-12-02T10:00:00Z' }], verified: false, audit: 'unreviewed', status: 'approved', merged_from: [], updated_at: '2026-12-04T10:00:00Z' },
  { id: '33333333-3333-4333-8333-333333333333', kind: 'espaco_cultural', name: 'Teatro Municipal', featured_rank: 0, city: 'Poços de Caldas', scope: 'plateau', lat: -21.7879, lon: -46.5622, url: null, description: null, tags: {}, sources: [], verified: false, audit: 'unreviewed', status: 'approved', merged_from: [], updated_at: '2026-12-04T10:00:00Z' },
];
const places = new Map(PL.map((p) => [p.id, p])), sugs = new Map();
const mkDoc = (els) => ({ v: 1, els, bg: { color: 'none', img: '', shade: 0.2, replace: false, hideCard: false } });
const bx = (x, y, w, h, fs = 2) => ({ x, y, w, h, r: 0, fs, hide: false });
const sample = mkDoc([
  { id: 'a1', type: 'shape', name: 'Faixa', z: 0, locked: false, d: bx(0, 70, 100, 30), m: null, props: { shape: 'rect', bg: 'lava', opacity: 0.9, anim: 'none', delay: 0 } },
  { id: 'a2', type: 'text', name: 'Chamada', z: 1, locked: false, d: bx(6, 14, 60, 22, 5.2), m: null, props: { text_pt: 'Aqui a cidade conta a sua história', text_en: 'Here the city tells its story', font: 'serif', color: 'ink', weight: 400, align: 'left', anim: 'none', delay: 0, opacity: 1 } },
  { id: 'a3', type: 'html', name: 'Bloco HTML', z: 2, locked: false, d: bx(60, 40, 34, 26), m: null, props: { html: '<div style="font:700 28px system-ui;color:#fff;padding:16px;background:#1f7a4d;height:100%;box-sizing:border-box">Programação<br>de domingo</div><script>document.body.style.opacity=.95</script>', anim: 'none', delay: 0, opacity: 1 } },
]);
const sid = (n) => `aaaaaaaa-0000-4000-8000-00000000000${n}`;
sugs.set(sid(1), { id: sid(1), place_id: PL[0].id, kind: 'fields', payload: { changes: { description: 'Casarão histórico no centro de Poços de Caldas que abriga exposições, oficinas, saraus e o arquivo de memória local. Entrada gratuita.', url: 'https://casadecultura.example.org', community: { horario: 'Ter a dom, 10h às 18h', telefone: '(35) 3722-0000', instagram: '@casadecultura' } } }, base: { description: PL[0].description, url: 'https://example.org/casa', community: { horario: 'Seg a sex, 9h às 17h', telefone: null, instagram: null } }, note: 'Atualizei com as informações da placa na porta e do perfil oficial.', contact: 'maria@example.org', flags: [], status: 'pending', created_at: '2026-12-06T15:00:00Z' });
sugs.set(sid(2), { id: sid(2), place_id: PL[0].id, kind: 'layout', payload: { doc: sample }, base: { version: 0, doc: mkDoc([]) }, note: 'Proposta de página com chamada e programação.', contact: null, flags: ['has_html'], status: 'pending', created_at: '2026-12-06T15:30:00Z' });
sugs.set(sid(3), { id: sid(3), place_id: PL[1].id, kind: 'fields', payload: { changes: { name: 'Fonte dos Amores (Parque José Affonso Junqueira)', community: { acessibilidade: 'Piso tátil até a fonte' } } }, base: { name: PL[1].name, community: { acessibilidade: null } }, note: null, contact: null, flags: [], status: 'pending', created_at: '2026-12-06T16:10:00Z' });
const pid = (u) => decodeURIComponent((u.match(/[?&]id=eq\.([^&]+)/) || [])[1] || '');
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET'; let body = null; try { body = init.body ? JSON.parse(init.body) : null; } catch {}
  const j = (x, s = 200, hd = {}) => new Response(JSON.stringify(x), { status: s, headers: hd });
  if (u.includes('googleapis')) return j({ keys: [jwk] });
  if (u.includes('turnstile')) return j({ success: true });
  if (new URL(u).pathname.match(/\/vulcan_projects(?:_public)?$/)) {
    const parsed = new URL(u);
    const isPublic = parsed.pathname.endsWith('_public');
    const matches = (r) => (!isPublic || r.status === 'approved') && ['id', 'slug', 'origin', 'status', 'updated_at'].every((key) => {
      const v = parsed.searchParams.get(key);
      return !v || v === 'eq.' + r[key];
    });
    if (method === 'POST') {
      const now = new Date().toISOString();
      const row = { id: crypto.randomUUID(), origin: 'admin', created_at: now, updated_at: now, ...body[0] };
      projects.set(row.id, row); return j([row], 201);
    }
    const rows = [...projects.values()].filter(matches);
    if (method === 'PATCH') { rows.forEach((r) => Object.assign(r, body)); return j(rows); }
    return j(isPublic ? rows.map((r) => Object.fromEntries(projectCols.map((k) => [k, r[k]]))) : rows);
  }
  if (u.includes('/vulcan_place_geo')) return j([{ address_source: 'mapa_cultura_address', endereco: 'Rua Assis Figueiredo, 100', bairro: 'Centro', municipio: 'Poços de Caldas', uf: 'MG', cep: '37701-001' }]);
  if (u.includes('/vulcan_places_public')) { const id = pid(u); const rows = [...places.values()].filter((p) => p.status === 'approved' && (!id || p.id === id)); return j(rows, 200, { 'content-range': `0-0/${rows.length}` }); }
  if (u.includes('/vulcan_observatory')) return j([], 201);
  if (u.includes('/vulcan_places')) { const p = places.get(pid(u)); if (method === 'PATCH') { Object.assign(p, body); return j([p]); } return j(p ? [p] : [...places.values()]); }
  if (u.includes('/vulcan_suggestions')) {
    if (method === 'POST') { const r = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...body[0] }; sugs.set(r.id, r); return j([r], 201); }
    const qq = (k) => decodeURIComponent((u.match(new RegExp('[?&]' + k + '=eq\\.([^&]+)')) || [])[1] || '');
    if (method === 'PATCH') { const r = sugs.get(qq('id')); if (u.includes('status=eq.pending') && r.status !== 'pending') return j([]); Object.assign(r, body); return j([r]); }
    let rows = [...sugs.values()]; const st = qq('status'), id = qq('id'), pi = qq('place_id');
    if (st) rows = rows.filter((r) => r.status === st); if (id) rows = rows.filter((r) => r.id === id); if (pi) rows = rows.filter((r) => r.place_id === pi);
    rows = rows.map((r) => ({ ...r, changes: r.payload.changes || null, place: (({ id, name, city, kind }) => ({ id, name, city, kind }))(places.get(r.place_id)) }));
    return j(rows, 200, { 'content-range': `0-0/${rows.length}` });
  }
  if (u.includes('/vulcan_place_audit')) { audits.push(body?.[0]); return j([], 201); }
  if (u.includes('/vulcan_layout_versions')) {
    if (method === 'POST') { const b = body[0]; if (versions.some((v) => v.scope === b.scope && v.version === b.version)) return j({}, 409); versions.push({ ...b, at: new Date().toISOString() }); return j([], 201); }
    const sc = decodeURIComponent((u.match(/scope=eq\.([^&]+)/) || [])[1] || ''); const n = (u.match(/version=eq\.(\d+)/) || [])[1];
    return j(versions.filter((v) => v.scope === sc && (!n || v.version === Number(n))).sort((a, b) => b.version - a.version));
  }
  if (u.includes('/vulcan_layouts')) {
    if (method === 'POST') { const b = body[0]; layouts.set(b.scope, { draft: null, base_version: 0, version: 0, published: null, ...(layouts.get(b.scope) || {}), ...b }); return j([layouts.get(b.scope)], 201); }
    const sc = (u.match(/scope=eq\.([^&]+)/) || [])[1];
    if (sc) return j([layouts.get(decodeURIComponent(sc))].filter(Boolean));
    return j([...layouts.values()].filter((r) => !u.includes('published=not.is.null') || r.published));
  }
  if (u.includes('/vulcan_focous_identities')) {
    const sel = decodeURIComponent((u.match(/select=([^&]+)/) || [])[1] || '*');
    const emailQ = decodeURIComponent((u.match(/email=eq\.([^&]+)/) || [])[1] || '');
    const project = (r) => sel === '*' ? r : Object.fromEntries(sel.split(',').map((c) => [c.trim(), r[c.trim()]]));
    if (method === 'POST') { const row = body[0]; focousIds.set(row.email, row); return j([project(row)], 201); }
    if (method === 'DELETE') { if (emailQ) focousIds.delete(emailQ); return j([]); }
    let rows = [...focousIds.values()];
    if (emailQ) rows = rows.filter((r) => r.email === emailQ);
    return j(rows.map(project));
  }
  if (u.includes('/vulcan_hero_slides')) return j([]);
  return j([]);
};
let cookie = '';
const first = await handleApi(new Request('http://localhost/api/auth/session', { method: 'POST', headers: { origin: 'http://localhost', 'content-type': 'application/json', 'cf-connecting-ip': '9.9.9.9' }, body: JSON.stringify({ credential: cred }) }), env);
cookie = first.headers.get('set-cookie').split(';')[0];
const port = Number(process.argv[2]) || 8788;
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const origin = `http://${req.headers.host}`;
  const hd = new Headers(); for (const [k, v] of Object.entries(req.headers)) if (v && !['host', 'connection', 'content-length'].includes(k)) hd.set(k, String(v));
  if (process.env.VO_MOCK_ADMIN_ONLY_HEADER !== '1' || hd.get('x-dev-admin') === '1') hd.set('cookie', cookie); hd.set('origin', origin); hd.set('cf-connecting-ip', '9.9.9.9');
  const r = await handleApi(new Request(origin + req.url, { method: req.method, headers: hd, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), env);
  res.writeHead(r.status, Object.fromEntries([...r.headers].filter(([k]) => k !== 'set-cookie'))); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(port, '127.0.0.1', () => console.log('dev mock api on', port));
