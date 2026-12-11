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

await t('posted needs auth', async () => assert.equal((await call('/api/reels/posted', 'POST', { reel: 'teste', posted: true }, { me: async () => null })).status, 401));
await t('posted sets flag and instagram link', async () => {
  const r = await (await call('/api/reels/posted', 'POST', { reel: 'teste', posted: true, instagram_url: 'https://www.instagram.com/reel/ABC123/' })).json();
  assert.equal(r.posted, true);
  assert.equal(r.instagram_url, 'https://www.instagram.com/reel/ABC123/');
  const m = JSON.parse(store.get('reels/manifest.json'));
  assert.equal(m.reels[0].posted, true);
});
await t('non-instagram url rejected', async () => assert.equal((await call('/api/reels/posted', 'POST', { reel: 'teste', posted: true, instagram_url: 'https://evil.example.com/x' })).status, 400));
await t('http url rejected', async () => assert.equal((await call('/api/reels/posted', 'POST', { reel: 'teste', posted: true, instagram_url: 'http://instagram.com/x' })).status, 400));
await t('empty link clears instagram_url and unposts', async () => {
  const r = await (await call('/api/reels/posted', 'POST', { reel: 'teste', posted: false, instagram_url: '' })).json();
  assert.equal(r.posted, false);
  assert.equal(r.instagram_url, null);
  const m = JSON.parse(store.get('reels/manifest.json'));
  assert.ok(!('instagram_url' in m.reels[0]));
});
await t('posted on unknown reel 404', async () => assert.equal((await call('/api/reels/posted', 'POST', { reel: 'nope', posted: true })).status, 404));
console.log(n + ' PASS — reel review OK');

// ---- multi-version support
await t('version endpoint needs auth', async () => assert.equal((await call('/api/reels/version', 'POST', { reel: 'teste', key: 'B', file: 'teste-B.mp4' }, { me: async () => null })).status, 401));
await t('register version B keeps A and flat fields on active', async () => {
  const r = await (await call('/api/reels/version', 'POST', { reel: 'teste', key: 'B', file: 'teste-B.mp4', label: 'manchete NINJA' })).json();
  assert.equal(r.ok, true);
  assert.equal(r.version.key, 'B');
  assert.equal(r.active_version, 'A');
  const m = JSON.parse(store.get('reels/manifest.json'));
  const e = m.reels[0];
  assert.equal(e.versions.length, 2);
  assert.equal(e.versions[0].key, 'A');
  assert.equal(e.versions[0].file, 't.mp4');
  assert.equal(e.versions[1].file, 'teste-B.mp4');
  assert.equal(e.file, 't.mp4');
});
await t('bad version key rejected', async () => assert.equal((await call('/api/reels/version', 'POST', { reel: 'teste', key: 'b!', file: 'x.mp4' })).status, 400));
await t('bad file name rejected', async () => assert.equal((await call('/api/reels/version', 'POST', { reel: 'teste', key: 'C', file: '../evil.mp4' })).status, 400));
await t('version on unknown reel 404', async () => assert.equal((await call('/api/reels/version', 'POST', { reel: 'fantasma', key: 'B', file: 'x.mp4' })).status, 404));
await t('re-register same key refreshes file and bumps v (re-render)', async () => {
  const before = JSON.parse(store.get('reels/manifest.json')).reels[0].versions.find((x) => x.key === 'B').v;
  await new Promise((r) => setTimeout(r, 5));
  const r = await (await call('/api/reels/version', 'POST', { reel: 'teste', key: 'B', file: 'teste-B.mp4', label: 'manchete NINJA v2' })).json();
  assert.ok(r.version.v > before);
  assert.equal(r.version.label, 'manchete NINJA v2');
  assert.equal(JSON.parse(store.get('reels/manifest.json')).reels[0].versions.length, 2);
});
await t('active-version switches flat mirror fields', async () => {
  const r = await (await call('/api/reels/active-version', 'POST', { reel: 'teste', key: 'B' })).json();
  assert.equal(r.active_version, 'B');
  assert.equal(r.file, 'teste-B.mp4');
  const m = JSON.parse(store.get('reels/manifest.json'));
  assert.equal(m.reels[0].file, 'teste-B.mp4');
  assert.equal(m.reels[0].v, m.reels[0].versions[1].v);
});
await t('active-version back to A restores mirror', async () => {
  await call('/api/reels/active-version', 'POST', { reel: 'teste', key: 'A' });
  const m = JSON.parse(store.get('reels/manifest.json'));
  assert.equal(m.reels[0].file, 't.mp4');
  assert.equal(m.reels[0].active_version, 'A');
});
await t('active-version unknown version 404', async () => assert.equal((await call('/api/reels/active-version', 'POST', { reel: 'teste', key: 'Z' })).status, 404));
await t('active-version needs auth', async () => assert.equal((await call('/api/reels/active-version', 'POST', { reel: 'teste', key: 'A' }, { me: async () => null })).status, 401));
await t('comment carries optional version tag', async () => {
  await call('/api/reels/comments', 'POST', { reel: 'teste', text: 'a legenda da B saiu do rosto', version: 'b' });
  const th = await (await call('/api/reels/comments?reel=teste')).json();
  assert.equal(th.comments.at(-1).version, 'B');
});
await t('comment with bad version tag rejected', async () => assert.equal((await call('/api/reels/comments', 'POST', { reel: 'teste', text: 'x', version: 'nope!' })).status, 400));
await t('manifest GET exposes versions publicly', async () => {
  const r = await (await call('/api/reels/manifest', 'GET', null, { me: async () => null })).json();
  assert.equal(r.reels[0].versions.length, 2);
  assert.equal(r.reels[0].active_version, 'A');
});
console.log(n + ' PASS TOTAL — reel review + versions OK');
