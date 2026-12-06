// Local dev API: the real Worker code (handleApi) on top of an in-memory Supabase mock and a throwaway admin session.
// Used to try the admin editors in a browser without the production Google login. NEVER deployed. Run: node dev-mock.mjs [port]
import http from 'node:http';
import { webcrypto as crypto } from 'node:crypto';
import { handleApi } from './api.mjs';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'dev-admin@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email: 'dev-admin@example.org', email_verified: true, exp: Math.floor(Date.now() / 1000) + 36000 }));
const cred = h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl)));
const layouts = new Map(), versions = [], audits = [];
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET'; const body = init.body ? JSON.parse(init.body) : null;
  const j = (x, s = 200, hd = {}) => new Response(JSON.stringify(x), { status: s, headers: hd });
  if (u.includes('googleapis')) return j({ keys: [jwk] });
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
  hd.set('cookie', cookie); hd.set('origin', origin); hd.set('cf-connecting-ip', '9.9.9.9');
  const r = await handleApi(new Request(origin + req.url, { method: req.method, headers: hd, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), env);
  res.writeHead(r.status, Object.fromEntries([...r.headers].filter(([k]) => k !== 'set-cookie'))); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(port, () => console.log('dev mock api on', port));
