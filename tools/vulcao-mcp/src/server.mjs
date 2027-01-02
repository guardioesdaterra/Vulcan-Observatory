/* vulcao-mcp — MCP server (stdio) over the Vulcão tools.
 *
 * Thin layer: the browser commands go to the local daemon, which forwards them
 * to the paired tab; the server-side calls go to the API with the vk_ token.
 * Nothing here opens a port and nothing writes to stdout except MCP frames.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { TOOLS, NOT_YET, DESTRUCTIVE, allCommands } from './catalog.mjs';
import { ensureToken } from './daemon.mjs';
import { api } from './api.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.VULCAO_PORT || 8787);
const BASE = `http://127.0.0.1:${PORT}`;
const TOKEN = process.env.VULCAO_TOKEN_LOCAL || ensureToken();

const log = (m) => process.stderr.write(`[vulcao-mcp] ${m}\n`);

async function health() {
  try {
    const r = await fetch(BASE + '/health', { signal: AbortSignal.timeout(700) });
    return r.ok;
  } catch { return false; }
}

async function ensureDaemon() {
  if (await health()) return true;
  const cli = join(HERE, 'cli.mjs');
  if (!existsSync(cli)) return false;
  log('starting the local daemon');
  const child = spawn(process.execPath, [cli, 'serve', '--port', String(PORT)], {
    detached: true, stdio: 'ignore', env: { ...process.env }
  });
  child.unref();
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 100));
    if (await health()) return true;
  }
  return false;
}

async function local(path, body) {
  const res = await fetch(BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', 'x-vulcao-token': TOKEN },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) {
    const e = new Error(data.error || `HTTP ${res.status}`);
    e.code = data.code || 'http_' + res.status;
    throw e;
  }
  return data;
}

function text(obj) {
  return { content: [{ type: 'text', text: typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2) }] };
}
function errorText(message, extra = {}) {
  return { isError: true, content: [{ type: 'text', text: JSON.stringify({ error: message, ...extra }, null, 2) }] };
}

async function runBrowser(name, args, confirm) {
  if (DESTRUCTIVE.has(name) && confirm !== true) {
    return errorText('this command deletes or replaces existing work; call it again with confirm=true after the person agreed', { command: name, needs: 'confirm' });
  }
  if (!(await ensureDaemon())) return errorText('the local daemon did not start; run `vulcao serve` once');
  try {
    const out = await local('/call', { name, args: args || {}, timeoutMs: 90000 });
    return text(out.result !== undefined ? out.result : out);
  } catch (e) {
    return errorText(e.message, { code: e.code, command: name });
  }
}

const server = new McpServer({ name: 'vulcao-tools', version: '1.0.0' });

server.registerTool('vulcao_list', {
  title: 'List Vulcão tool commands',
  description: 'Every command an agent can run on the Vulcão tools, with the scope it needs, plus which tools have a tab connected and which have no command surface yet.',
  inputSchema: {}
}, async () => {
  let status = null;
  if (await health()) {
    try { status = await local('/status'); } catch { status = null; }
  }
  return text({
    commands: allCommands(),
    notYet: NOT_YET,
    connected: status ? status.pages : [],
    daemon: status ? 'running' : 'not running (it starts on the first command)',
    api: { configured: api.configured, base: api.base }
  });
});

server.registerTool('vulcao_run', {
  title: 'Run a Vulcão tool command',
  description: 'Run one command in the page, e.g. name="slides.deck.create", args={"title":"Relatório"}. Commands that delete or replace work need confirm=true.',
  inputSchema: {
    name: z.string().describe('tool.command, e.g. slides.deck.create'),
    args: z.record(z.string(), z.any()).optional(),
    confirm: z.boolean().optional()
  }
}, async ({ name, args, confirm }) => runBrowser(name, args, confirm));

for (const [toolId, tool] of Object.entries(TOOLS)) {
  const names = Object.keys(tool.commands);
  server.registerTool('vulcao_' + toolId.replace('-', '_'), {
    title: tool.title,
    description: `${tool.title}: ${names.join(', ')}. Opens in a tab: ${tool.appUrl}`,
    inputSchema: {
      command: z.enum(names),
      args: z.record(z.string(), z.any()).optional(),
      confirm: z.boolean().optional()
    }
  }, async ({ command, args, confirm }) => runBrowser(`${toolId}.${command}`, args, confirm));
}

server.registerTool('vulcao_api', {
  title: 'Vulcão server API (vk_ token)',
  description: 'Server-side calls with the agent token: scopes, and slide decks stored on the server. Needs VULCAO_TOKEN in the environment.',
  inputSchema: {
    command: z.enum(['scopes', 'deck.create', 'deck.get', 'deck.update', 'deck.delete']),
    args: z.record(z.string(), z.any()).optional(),
    confirm: z.boolean().optional()
  }
}, async ({ command, args = {}, confirm }) => {
  try {
    if (!api.configured && command !== 'scopes') {
      return errorText('no token: set VULCAO_TOKEN to a vk_ token created in the admin panel');
    }
    if (command === 'deck.delete' && confirm !== true) {
      return errorText('deleting a deck needs confirm=true', { command, needs: 'confirm' });
    }
    const out = await ({
      scopes: () => api.scopes(),
      'deck.create': () => api.deckCreate(args.title),
      'deck.get': () => api.deckGet(args.id),
      'deck.update': () => api.deckUpdate(args.id, args.deck),
      'deck.delete': () => api.deckDelete(args.id)
    }[command])();
    return text(out);
  } catch (e) {
    return errorText(e.message, { code: e.code, detail: e.detail });
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
log('ready on stdio');
