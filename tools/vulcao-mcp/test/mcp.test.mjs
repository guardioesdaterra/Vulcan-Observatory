/* Real MCP client against the real server, with a paired page socket. */
import { createDaemon } from '../src/daemon.mjs';
import { WebSocket } from 'ws';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = 8898;
const token = 'vk_test_' + Math.random().toString(36).slice(2);
const d = createDaemon({ port: PORT, token, log: () => {} });
await d.listen();

// A page that behaves like the in-page surface for slides.
const page = new WebSocket(`ws://127.0.0.1:${PORT}/ws`, { origin: 'https://vulcao.org' });
const decks = [{ id: 'd1', title: 'Existente', slides: 2 }];
await new Promise((res) => {
  page.on('open', () => page.send(JSON.stringify({ type: 'hello', token, scopes: ['slides:deck:write'], tool: 'slides' })));
  page.on('message', (raw) => {
    const m = JSON.parse(String(raw));
    if (m.type === 'welcome') return res();
    if (m.type !== 'call') return;
    let result;
    if (m.name === 'slides.deck.list') result = { decks };
    else if (m.name === 'slides.deck.create') { const deck = { id: 'd' + (decks.length + 1), title: m.args.title, slides: 1 }; decks.push(deck); result = deck; }
    else result = { echoed: m.name };
    page.send(JSON.stringify({ type: 'result', id: m.id, ok: true, result }));
  });
});

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [join(HERE, '..', 'src', 'server.mjs')],
  env: { ...process.env, VULCAO_PORT: String(PORT), VULCAO_TOKEN_LOCAL: token },
  stderr: 'pipe'
});
const client = new Client({ name: 'vulcao-test', version: '1.0.0' }, { capabilities: {} });
await client.connect(transport);

const { tools } = await client.listTools();
const names = tools.map((t) => t.name).sort();
console.log('  tools:', names.join(', '));
assert.ok(names.includes('vulcao_list'));
assert.ok(names.includes('vulcao_slides'));
assert.ok(names.includes('vulcao_excalidraw'));
assert.ok(names.includes('vulcao_api'));
console.log('  ok tools/list');

const list = await client.callTool({ name: 'vulcao_list', arguments: {} });
const listed = JSON.parse(list.content[0].text);
assert.ok(listed.commands.length >= 20);
assert.equal(listed.connected[0].tool, 'slides');
console.log('  ok vulcao_list -> ' + listed.commands.length + ' commands, ' + listed.connected.length + ' tab');

const got = await client.callTool({ name: 'vulcao_slides', arguments: { command: 'deck.list', args: {} } });
const decksOut = JSON.parse(got.content[0].text);
assert.equal(decksOut.decks[0].title, 'Existente');
console.log('  ok vulcao_slides deck.list -> ' + decksOut.decks.length + ' deck');

const made = await client.callTool({ name: 'vulcao_slides', arguments: { command: 'deck.create', args: { title: 'Do agente' } } });
assert.equal(JSON.parse(made.content[0].text).title, 'Do agente');
console.log('  ok vulcao_slides deck.create -> id ' + JSON.parse(made.content[0].text).id);

const refused = await client.callTool({ name: 'vulcao_slides', arguments: { command: 'deck.remove', args: { id: 'd1' } } });
assert.equal(refused.isError, true);
assert.match(refused.content[0].text, /confirm/);
console.log('  ok destructive command refused without confirm');

const scopes = await client.callTool({ name: 'vulcao_api', arguments: { command: 'scopes' } });
const scopesOut = JSON.parse(scopes.content[0].text);
const scopeList = Array.isArray(scopesOut) ? scopesOut : (scopesOut.escopos || scopesOut.scopes || scopesOut.data || []);
assert.ok(scopeList.length >= 10, 'expected the live scope catalogue, got ' + JSON.stringify(scopesOut).slice(0, 200));
console.log('  ok vulcao_api scopes -> ' + scopeList.length + ' scopes from the live API: ' + scopeList.map((s) => s.scope + ':' + s.status).slice(0, 4).join(', '));

page.close();
await client.close();
d.close();
console.log('\nmcp: 6/6 passed');
process.exit(0);
