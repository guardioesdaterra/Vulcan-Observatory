#!/usr/bin/env node
/* vulcao — command line for the Vulcão tools.
 *
 *   vulcao serve                 start the local daemon (prints the pairing token)
 *   vulcao status                which tools have a tab connected
 *   vulcao commands              every command, with scope and arguments
 *   vulcao slides.deck.create --args '{"title":"Demo"}'
 *   vulcao mcp                   run the MCP server on stdio
 */
import { createDaemon, ensureToken } from './daemon.mjs';
import { TOOLS, NOT_YET, allCommands } from './catalog.mjs';

const argv = process.argv.slice(2);
const cmd = argv[0] || 'help';
const flag = (name, def) => {
  const i = argv.indexOf('--' + name);
  if (i === -1) return def;
  const v = argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
};
const PORT = Number(flag('port', process.env.VULCAO_PORT || 8787));
const BASE = `http://127.0.0.1:${PORT}`;
const TOKEN = process.env.VULCAO_TOKEN_LOCAL || ensureToken();

async function local(path, body) {
  const res = await fetch(BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', 'x-vulcao-token': TOKEN },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) {
    const e = new Error(data.error || `HTTP ${res.status}`);
    e.code = data.code;
    throw e;
  }
  return data;
}

function print(obj) {
  process.stdout.write(JSON.stringify(obj, null, 2) + '\n');
}

async function main() {
  if (cmd === 'help' || cmd === '--help' || cmd === '-h') {
    process.stdout.write(`vulcao <command>\n\n  serve [--port 8787]   start the local daemon\n  status                connected tabs and tools\n  commands [--json]     command catalogue\n  token                 print the local token (also ~/.vulcao/token)\n  gaps                  tools with no command surface yet\n  mcp                   MCP server on stdio\n  <tool.command> [--args '<json>'] [--timeout 60000]\n\nWhere a command has to run:\n  slides, sheets, excalidraw   a NEUTRAL vulcao.org tab (any page with the runtime,\n                               and the tool's own page CLOSED). The app rewrites its\n                               saved state when it unloads and would overwrite the\n                               agent's write. The daemon prefers a neutral tab and\n                               warns when only the app tab is open.\n  pdf, pdf-read, converter, subtitles, reels, pintura\n                               the tool's own page.\n\nExamples\n  vulcao slides.deck.create --args '{"title":"Relatório"}' --timeout 30000\n  vulcao excalidraw.scene.add --args '{"elements":[]}'\n  vulcao pdf.pdf.merge --args '{"urls":["/a.pdf","/b.pdf"]}'\n`);
    return;
  }
  if (cmd === 'token') { process.stdout.write(TOKEN + '\n'); return; }
  if (cmd === 'commands') { print({ commands: allCommands(), notYet: NOT_YET }); return; }
  if (cmd === 'gaps') { print(NOT_YET); return; }
  if (cmd === 'mcp') { await import('./server.mjs'); return; }

  if (cmd === 'serve') {
    const d = createDaemon({ port: PORT, token: TOKEN, log: (m) => process.stderr.write(`[vulcao] ${m}\n`) });
    await d.listen();
    process.stderr.write(`\n  Vulcão daemon on ${BASE}\n  token: ${TOKEN}   (in ~/.vulcao/token)\n\n  Open a tool with the agent script loaded and pair it once:\n    ${TOOLS.slides.appUrl}\n\n  Writes to slides/sheets/excalidraw run from a NEUTRAL vulcao.org tab\n  (e.g. https://vulcao.org/ferramentas/) with the tool's own page closed:\n  the app rewrites its saved state on unload and would overwrite them.\n\n  Ctrl+C to stop.\n\n`);
    process.on('SIGINT', () => { d.close(); process.exit(0); });
    return;
  }

  if (cmd === 'status') { print(await local('/status')); return; }

  const name = cmd;
  const argsRaw = flag('args', null);
  const file = flag('file', null);
  let args = {};
  if (argsRaw && argsRaw !== true) args = JSON.parse(argsRaw);
  else if (file && file !== true) {
    const { readFileSync } = await import('node:fs');
    args = JSON.parse(readFileSync(String(file), 'utf8'));
  }
  const timeoutMs = Number(flag('timeout', 60000));
  const out = await local('/call', { name, args, timeoutMs });
  if (out.warning) process.stderr.write(`vulcao: aviso: ${out.warning}\n`);
  print(out.result !== undefined ? out.result : out);
}

main().catch((e) => {
  process.stderr.write(`vulcao: ${e.message}${e.code ? ' (' + e.code + ')' : ''}\n`);
  process.exit(1);
});
