// Reel review routes against an in-memory R2 bucket. Run: node test-reels.mjs
import { handleReels } from './reel-review.mjs';
import assert from 'node:assert/strict';

const store = new Map();
const VIDEOS = {
  async get(k) { const v = store.get(k); return v === undefined ? null : { json: async () => JSON.parse(v), text: async () => v }; },
  async put(k, v) { store.set(k, String(v)); },
  async list({ prefix }) { return { objects: [...store.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
};
const env = { VIDEOS, REEL_REVIEW_KEY: 'test-key-123' };
const json = (b, s = 200, x = {}) => new Response(JSON.stringify(b), { status: s, headers: x });
const err = (s, c) => json({ error: c }, s);
const admin = { email: 'boss@example.org', isAdmin: true };
const member = { email: 'user@example.org', isAdmin: false };

const call = (path, m = 'GET', body, { me = async () => admin, key = '' } = {}) => {
  const full = 'https://w.test' + path + (key ? (path.includes('?') ? '&' : '?') + 'key=' + key : '');
  const u = new URL(full);
  return handleReels({ req: new Request(full, { method: m, body: body ? JSON.stringify(body) : undefined }), env, path: u.pathname, m, url: u, json, err, readJson: async (r) => JSON.parse(await r.text()), me });
};

let n = 0; const t = async (name, fn) => { await fn(); console.log('PASS', name); n++; };

await t('unrelated path passes through', async () => assert.equal(await call('/api/other'), null));
await t('empty manifest when none stored', async () => { const r = await (await call('/api/reels/manifest')).json(); assert.deepEqual(r.reels, []); });
store.set('reels/manifest.json', JSON.stringify({ session: 'camara-2026-12-10', reels: [{ id: 'teste', file: 't.mp4', title: 'T' }] }));
await t('manifest public without auth', async () => { const r = await (await call('/api/reels/manifest', 'GET', null, { me: async () => null })).json(); assert.equal(r.reels[0].id, 'teste'); });
await t('comments need auth', async () => { assert.equal((await call('/api/reels/comments?reel=teste', 'GET', null, { me: async () => null })).status, 401); });
await t('member non-admin forbidden', async () => { assert.equal((await call('/api/reels/comments?reel=teste', 'GET', null, { me: async () => member })).status, 403); });
await t('admin posts comment', async () => { const r = await (await call('/api/reels/comments', 'POST', { reel: 'teste', text: 'cortar o início' })).json(); assert.equal(r.count, 1); });
await t('admin reads thread', async () => { const r = await (await call('/api/reels/comments?reel=teste')).json(); assert.equal(r.comments[0].author, 'boss@example.org'); assert.equal(r.comments[0].text, 'cortar o início'); });
await t('agent key reads and posts as agent', async () => {
  const r = await (await call('/api/reels/comments', 'POST', { reel: 'teste', text: 'ok, cortado' }, { me: async () => null, key: 'test-key-123' })).json();
  assert.equal(r.count, 2);
  const th = await (await call('/api/reels/comments?reel=teste', 'GET', null, { me: async () => null, key: 'test-key-123' })).json();
  assert.equal(th.comments[1].author, 'agent');
});
await t('wrong key rejected', async () => { assert.equal((await call('/api/reels/comments?reel=teste', 'GET', null, { me: async () => null, key: 'nope' })).status, 401); });
await t('bad reel id rejected', async () => { assert.equal((await call('/api/reels/comments?reel=../x', 'GET')).status, 400); });
await t('all-threads listing for polling', async () => { const r = await (await call('/api/reels/comments')).json(); assert.equal(r.threads.length, 1); assert.equal(r.threads[0].comments.length, 2); });
await t('html stripped from comments', async () => { await call('/api/reels/comments', 'POST', { reel: 'teste', text: 'tirar <script>alert(1)</script> legenda' }); const th = await (await call('/api/reels/comments?reel=teste')).json(); assert.ok(!/[<>]/.test(th.comments.at(-1).text)); });
await t('caption needs auth', async () => { assert.equal((await call('/api/reels/caption', 'POST', { reel: 'teste', caption: 'x' }, { me: async () => null })).status, 401); });
await t('admin saves caption into manifest', async () => {
  const r = await (await call('/api/reels/caption', 'POST', { reel: 'teste', caption: 'Legenda nova\ncom quebra @terraviva_aguarara' })).json();
  assert.equal(r.ok, true);
  const m = JSON.parse(store.get('reels/manifest.json'));
  assert.equal(m.reels[0].caption, 'Legenda nova\ncom quebra @terraviva_aguarara');
});
await t('agent key saves caption', async () => { const r = await (await call('/api/reels/caption', 'POST', { reel: 'teste', caption: 'via agente' }, { me: async () => null, key: 'test-key-123' })).json(); assert.equal(r.caption, 'via agente'); });
await t('caption for unknown reel 404', async () => { assert.equal((await call('/api/reels/caption', 'POST', { reel: 'fantasma', caption: 'x' })).status, 404); });
await t('empty caption rejected', async () => { assert.equal((await call('/api/reels/caption', 'POST', { reel: 'teste', caption: '  ' })).status, 400); });
await t('caption html stripped', async () => { await call('/api/reels/caption', 'POST', { reel: 'teste', caption: 'oi <b>negrito</b>' }); const m = JSON.parse(store.get('reels/manifest.json')); assert.ok(!/[<>]/.test(m.reels[0].caption)); });

console.log(n + ' PASS — reel review OK');
