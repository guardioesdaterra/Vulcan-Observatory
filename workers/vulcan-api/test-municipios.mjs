// Municipality routes against a mock Supabase and a mock GitHub JWKS. Run: node test-municipios.mjs
import { handleApi } from './api.mjs';
import { webcrypto as crypto } from 'node:crypto';
import assert from 'node:assert/strict';
const env = { SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', ALLOWED_ORIGIN: 'https://x.test', SESSION_SECRET: 'x'.repeat(40) };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
async function mk(over = {}) {
  const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' }));
  const pl = b64u(JSON.stringify({ iss: 'https://token.actions.githubusercontent.com', aud: 'vulcan-observatory-ingest', exp: Math.floor(Date.now() / 1000) + 300, repository: 'guardioesdaterra/Vulcan-Observatory', ref: 'refs/heads/master', job_workflow_ref: 'guardioesdaterra/Vulcan-Observatory/.github/workflows/collect-municipios.yml@refs/heads/master', run_id: '1', ...over }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl));
  return `${h}.${pl}.${b64u(sig)}`;
}
const store = new Map();
globalThis.fetch = async (u, init = {}) => {
  u = String(u);
  if (u.includes('token.actions.githubusercontent.com')) return new Response(JSON.stringify({ keys: [jwk] }));
  if (u.includes('/vulcan_city_items?on_conflict=import_key')) { for (const r of JSON.parse(init.body)) store.set(r.import_key, { ...(store.get(r.import_key) || { status: 'approved' }), ...r }); return new Response('', { status: 201 }); }
  if (u.includes('/vulcan_city_items_public')) {
    const slug = (u.match(/city_slug=eq\.([a-z-]+)/) || [])[1];
    const rows = [...store.values()].filter((r) => r.status === 'approved' && (!slug || r.city_slug === slug));
    return new Response(JSON.stringify(rows.map((r) => ({ ...r, id: r.import_key }))));
  }
  return new Response('{}', { status: 404 });
};
const post = (tok, body) => handleApi(new Request('https://w.test/api/ingest/municipios', { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify(body) }), env);
const item = (key, over = {}) => ({ block: 'news', key, title: 'Titulo', url: 'https://ex.org/a', date: '2026-12-05', sources: [{ system: 'rss', url: 'https://ex.org', license: null, collected_at: '2026-12-06' }], data: { source: 'X' }, ...over });
const good = { slug: 'andradas', city: 'Andradas', items: [item('a'), item('b'), item('c', { sources: [] }), item('d', { url: 'javascript:alert(1)' }), item('e', { block: 'evil' })] };
let r = await post(await mk(), good); let j = await r.json();
assert.equal(r.status, 200); assert.equal(j.stored, 2); assert.equal(j.rejected, 3);
assert.equal((await post('garbage', good)).status, 401);
assert.equal((await post(await mk({ repository: 'evil/repo' }), good)).status, 401);
assert.equal((await post(await mk({ aud: 'other' }), good)).status, 401);
assert.equal((await post(await mk({ exp: 1 }), good)).status, 401);
assert.equal((await post(await mk({ ref: 'refs/heads/pr-1' }), good)).status, 401);
assert.equal((await post(await mk({ job_workflow_ref: 'guardioesdaterra/Vulcan-Observatory/.github/workflows/other.yml@refs/heads/master' }), good)).status, 401);
assert.equal((await post(await mk(), { ...good, slug: 'nowhere' })).status, 400);
// admin-hidden item stays hidden after a re-ingest (status never sent by the Action)
store.get('city:andradas:news:a').status = 'hidden';
await post(await mk(), good);
assert.equal(store.get('city:andradas:news:a').status, 'hidden');
r = await handleApi(new Request('https://w.test/api/municipios/andradas'), env); j = await r.json();
assert.equal(r.status, 200); assert.equal(j.count, 1); assert.equal(j.blocks.news[0].title, 'Titulo');
r = await handleApi(new Request('https://w.test/api/municipios'), env); j = await r.json(); assert.equal(j.cities.andradas.news, 1);
assert.equal((await handleApi(new Request('https://w.test/api/municipios/xx'), env)).status, 404);
console.log('municipios ok');
