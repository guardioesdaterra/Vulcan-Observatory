// Live panel routes against an in-memory R2 bucket. Run: node test-live.mjs
import { handleLive, liveEvent } from './live.mjs';
import assert from 'node:assert/strict';

const store = new Map();
const VIDEOS = {
  async get(k) { const v = store.get(k); return v === undefined ? null : { json: async () => JSON.parse(v), text: async () => v }; },
  async put(k, v) { store.set(k, String(v)); },
  async list({ prefix }) { return { objects: [...store.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
};
const env = { VIDEOS };
const json = (b, s = 200, x = {}) => new Response(JSON.stringify(b), { status: s, headers: x });
const err = (s, c) => json({ error: c }, s);
const admin = { email: 'boss@example.org', isAdmin: true };
const member = { email: 'user@example.org', isAdmin: false };

const call = (path, m = 'GET', body, { me = async () => admin } = {}) => {
  const full = 'https://w.test' + path;
  const u = new URL(full);
  return handleLive({ req: new Request(full, { method: m, body: body ? JSON.stringify(body) : undefined }), env, path: u.pathname, m, url: u, json, err, readJson: async (r) => JSON.parse(await r.text()), me });
};

let n = 0; const t = async (name, fn) => { await fn(); console.log('PASS', name); n++; };

await t('unrelated path passes through', async () => assert.equal(await call('/api/other'), null));
await t('beat needs auth', async () => assert.equal((await call('/api/panel/beat', 'POST', { clientId: 'a' }, { me: async () => null })).status, 401));
await t('member non-admin forbidden', async () => assert.equal((await call('/api/panel/beat', 'POST', { clientId: 'a' }, { me: async () => member })).status, 403));
await t('beat upserts presence and returns roster', async () => {
  const r = await (await call('/api/panel/beat', 'POST', { clientId: 'a', tab: 'videos', editing: 'reinaldo' })).json();
  assert.equal(r.presence.length, 1);
  assert.equal(r.presence[0].who, 'boss@example.org');
  assert.equal(r.presence[0].tab, 'videos');
  assert.equal(r.presence[0].editing, 'reinaldo');
});
await t('second client joins roster', async () => {
  const r = await (await call('/api/panel/beat', 'POST', { clientId: 'b', tab: 'projetos' }, { me: async () => ({ email: 'two@example.org', isAdmin: true }) })).json();
  assert.equal(r.presence.length, 2);
});
await t('stale presence pruned', async () => {
  const p = JSON.parse(store.get('panel/presence.json'));
  p.old = { who: 'ghost@example.org', tab: 'x', ts: Date.now() - 60_000 };
  store.set('panel/presence.json', JSON.stringify(p));
  const r = await (await call('/api/panel/pulse?since=0')).json();
  assert.ok(!r.presence.some((x) => x.who === 'ghost@example.org'));
});
await t('event appends with seq and pulse filters by since', async () => {
  const r1 = await (await call('/api/panel/event', 'POST', { kind: 'reels', target: 'reinaldo', summary: 'caption' })).json();
  assert.equal(r1.seq, 1);
  await call('/api/panel/event', 'POST', { kind: 'projects', target: 'p1', summary: 'save' });
  const all = await (await call('/api/panel/pulse?since=0')).json();
  assert.equal(all.seq, 2);
  assert.equal(all.events.length, 2);
  const newer = await (await call('/api/panel/pulse?since=1')).json();
  assert.equal(newer.events.length, 1);
  assert.equal(newer.events[0].kind, 'projects');
  assert.equal(newer.events[0].who, 'boss@example.org');
});
await t('beat returns events too', async () => {
  const r = await (await call('/api/panel/beat', 'POST', { clientId: 'a', tab: 'videos', since: 1 })).json();
  assert.equal(r.events.length, 1);
  assert.equal(r.events[0].target, 'p1');
});
await t('event needs kind', async () => assert.equal((await call('/api/panel/event', 'POST', { target: 'x' })).status, 400));
await t('liveEvent helper is best-effort and bumps seq', async () => {
  await liveEvent(env, 'agent', 'reels', 'mel-omissao', 'comment');
  const d = JSON.parse(store.get('panel/events.json'));
  assert.equal(d.events.at(-1).who, 'agent');
  assert.equal(d.events.at(-1).summary, 'comment');
});
await t('event list capped at 150', async () => {
  for (let i = 0; i < 160; i++) await liveEvent(env, 'agent', 'x', 'y', 'z');
  const d = JSON.parse(store.get('panel/events.json'));
  assert.equal(d.events.length, 150);
});
console.log(n, 'PASS — live panel OK');
