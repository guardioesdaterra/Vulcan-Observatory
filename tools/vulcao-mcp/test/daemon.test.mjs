/* Transport test: daemon <-> page socket <-> CLI-style HTTP call. */
import { createDaemon } from '../src/daemon.mjs';
import { WebSocket } from 'ws';
import assert from 'node:assert/strict';

const PORT = 8899;
const token = 'vk_test_' + Math.random().toString(36).slice(2);
const d = createDaemon({ port: PORT, token, log: () => {} });
await d.listen();
const base = `http://127.0.0.1:${PORT}`;
const results = [];
const ok = (m) => { results.push('ok ' + m); console.log('  ok', m); };

// 1. HTTP without the token is refused
let r = await fetch(base + '/status');
assert.equal(r.status, 401);
ok('http without token -> 401');

// 2. health is open
r = await fetch(base + '/health');
assert.equal(r.status, 200);
ok('health open');

// 3. a page from a foreign origin is refused at upgrade
const bad = new WebSocket(`ws://127.0.0.1:${PORT}/ws`, { origin: 'https://evil.example' });
const badClosed = await new Promise((res) => { bad.on('close', () => res(true)); bad.on('error', () => res(true)); setTimeout(() => res(false), 1500); });
assert.equal(badClosed, true);
ok('foreign origin refused');

// 4. a page with a bad token is closed
const wrong = new WebSocket(`ws://127.0.0.1:${PORT}/ws`, { origin: 'https://vulcao.org' });
await new Promise((res) => wrong.on('open', res));
wrong.send(JSON.stringify({ type: 'hello', token: 'nope', scopes: [], tool: 'slides' }));
const wrongClosed = await new Promise((res) => { wrong.on('close', () => res(true)); setTimeout(() => res(false), 1500); });
assert.equal(wrongClosed, true);
ok('bad token refused');

// 5. a paired page receives a call and answers it
const page = new WebSocket(`ws://127.0.0.1:${PORT}/ws`, { origin: 'https://vulcao.org' });
const welcome = await new Promise((res) => {
  page.on('open', () => page.send(JSON.stringify({ type: 'hello', token, scopes: ['slides:deck:write'], tool: 'slides' })));
  page.on('message', (raw) => { const m = JSON.parse(String(raw)); if (m.type === 'welcome') res(m); });
});
assert.deepEqual(welcome.scopes, ['slides:deck:write']);
ok('welcome with granted scopes');

page.on('message', (raw) => {
  const m = JSON.parse(String(raw));
  if (m.type !== 'call') return;
  page.send(JSON.stringify({ type: 'result', id: m.id, ok: true, result: { echoed: m.name, args: m.args, deck: 'd1' } }));
});

r = await fetch(base + '/call', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-vulcao-token': token },
  body: JSON.stringify({ name: 'slides.deck.create', args: { title: 'Teste' } })
});
const out = await r.json();
assert.equal(out.ok, true);
assert.equal(out.result.echoed, 'slides.deck.create');
assert.equal(out.result.args.title, 'Teste');
ok('call routed to the page and answered');

// 6. a command with no tab is a clear 409
r = await fetch(base + '/call', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-vulcao-token': token },
  body: JSON.stringify({ name: 'excalidraw.scene.get' })
});
assert.equal(r.status, 409);
const missing = await r.json();
assert.equal(missing.code, 'no_page');
ok('no tab for a tool -> 409 no_page');

// 7. unknown command
r = await fetch(base + '/call', {
  method: 'POST', headers: { 'content-type': 'application/json', 'x-vulcao-token': token },
  body: JSON.stringify({ name: 'nope.nothing' })
});
assert.equal(r.status, 400);
ok('unknown command -> 400');

// 8. status lists the page
r = await fetch(base + '/status', { headers: { 'x-vulcao-token': token } });
const st = await r.json();
assert.equal(st.pages.length, 1);
assert.equal(st.pages[0].tool, 'slides');
ok('status lists the connected tab');

page.close();
d.close();
console.log('\ndaemon: ' + results.length + '/8 passed');
