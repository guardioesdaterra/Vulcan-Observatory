/* vulcao serve — local daemon.
 *
 * The browser tab dials out to this process; nothing here listens on a public
 * interface and the page never opens a port. Two doors:
 *
 *   ws://127.0.0.1:8787/ws   the paired tab (Origin must be a Vulcão origin)
 *   http://127.0.0.1:8787/   the CLI and the MCP server (X-Vulcao-Token)
 *
 * Both use the same token, kept in ~/.vulcao/token (0600). Chrome's Local
 * Network Access prompt appears once per origin; this server answers the
 * private-network preflight so the prompt is the only thing the person sees.
 */
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, chmodSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { TOOLS } from './catalog.mjs';

const HOME = process.env.VULCAO_HOME || join(homedir(), '.vulcao');
const TOKEN_FILE = join(HOME, 'token');
const ALLOWED_ORIGINS = new Set([
  'https://vulcao.org',
  'https://www.vulcao.org',
  'http://localhost:4321',
  'http://127.0.0.1:4321'
]);

export function ensureToken() {
  if (!existsSync(HOME)) mkdirSync(HOME, { recursive: true, mode: 0o700 });
  if (!existsSync(TOKEN_FILE)) {
    const t = 'vk_' + randomBytes(24).toString('base64url');
    writeFileSync(TOKEN_FILE, t + '\n', { mode: 0o600 });
    try { chmodSync(TOKEN_FILE, 0o600); } catch {}
  }
  return readFileSync(TOKEN_FILE, 'utf8').trim();
}

function same(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  if (x.length !== y.length) return false;
  return timingSafeEqual(x, y);
}

function toolFor(name) {
  const parts = String(name || '').split('.');
  for (let cut = parts.length - 1; cut >= 1; cut--) {
    const id = parts.slice(0, cut).join('.');
    if (TOOLS[id]) return { id, command: parts.slice(cut).join('.') };
  }
  return null;
}

export function createDaemon({ port = 8787, host = '127.0.0.1', token = ensureToken(), log = () => {} } = {}) {
  const pages = new Map();          // ws -> {tool, group, origin, scopes, name}
  const pending = new Map();        // id -> {resolve, reject, timer}
  let seq = 0;

  function cors(req, res) {
    const origin = req.headers.origin;
    if (origin && ALLOWED_ORIGINS.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'content-type, x-vulcao-token');
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
    res.setHeader('Access-Control-Max-Age', '600');
  }

  function json(res, code, body) {
    const s = JSON.stringify(body);
    res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(s) });
    res.end(s);
  }

  function readBody(req, limit = 8 * 1024 * 1024) {
    return new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on('data', (c) => {
        size += c.length;
        if (size > limit) { reject(new Error('body too large')); req.destroy(); return; }
        chunks.push(c);
      });
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      req.on('error', reject);
    });
  }

  function pickPage(toolId) {
    const wantsNeutral = (TOOLS[toolId] || {}).runsOn === 'any';
    const all = [...pages.values()].filter((p) => p.tool === toolId);
    if (wantsNeutral) {
      const neutral = all.filter((p) => !p.isApp);
      if (neutral.length) return neutral[0];
      if (all.length) return all[0];
    }
    const exact = all;
    if (exact.length) return exact[0];
    const group = TOOLS[toolId] && TOOLS[toolId].page;
    if (group) {
      const byGroup = [...pages.values()].filter((p) => p.group === group);
      if (byGroup.length) return byGroup[0];
    }
    return null;
  }

  function call(name, args, timeoutMs = 60000) {
    const hit = toolFor(name);
    if (!hit) return Promise.reject(Object.assign(new Error('unknown command: ' + name), { code: 'unknown_command' }));
    const page = pickPage(hit.id);
    if (!page) {
      return Promise.reject(Object.assign(new Error(
        `no tab is connected for ${hit.id}. Open ${TOOLS[hit.id].appUrl} with agent mode paired.`
      ), { code: 'no_page' }));
    }
    const id = 'c' + (++seq);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(Object.assign(new Error('timed out after ' + timeoutMs + 'ms'), { code: 'timeout' }));
      }, timeoutMs);
      pending.set(id, { resolve, reject, timer });
      page.ws.send(JSON.stringify({ type: 'call', id, name, args: args || {} }));
    });
  }

  const server = createServer(async (req, res) => {
    cors(req, res);
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    const url = new URL(req.url, 'http://127.0.0.1');
    const auth = req.headers['x-vulcao-token'];
    const needsAuth = url.pathname !== '/health';

    if (needsAuth && !(auth && same(auth, token))) {
      return json(res, 401, { error: 'unauthorized', hint: 'send X-Vulcao-Token from ~/.vulcao/token' });
    }
    try {
      if (url.pathname === '/health') {
        return json(res, 200, { ok: true, version: 1, pages: pages.size });
      }
      if (url.pathname === '/status') {
        return json(res, 200, {
          pages: [...pages.values()].map((p) => ({ tool: p.tool, group: p.group, origin: p.origin, scopes: p.scopes, since: p.since })),
          tools: Object.fromEntries(Object.entries(TOOLS).map(([k, v]) => [k, { title: v.title, appUrl: v.appUrl, scopes: v.scopes, connected: !!pickPage(k) }]))
        });
      }
      if (url.pathname === '/call' && req.method === 'POST') {
        const body = JSON.parse((await readBody(req)) || '{}');
        const timeoutMs = Math.min(Math.max(Number(body.timeoutMs) || 60000, 1000), 180000);
        try {
          const result = await call(body.name, body.args, timeoutMs);
          const hit = toolFor(body.name);
          const page = hit ? pickPage(hit.id) : null;
          const warning = page && page.isApp && (TOOLS[hit.id] || {}).runsOn === 'any'
            ? 'this ran inside the app tab; the app rewrites its saved state on unload, so open a neutral vulcao.org tab for writes'
            : undefined;
          return json(res, 200, { ok: true, result, warning });
        } catch (e) {
          return json(res, e.code === 'no_page' ? 409 : 400, { ok: false, code: e.code || 'error', error: String(e.message) });
        }
      }
      json(res, 404, { error: 'not_found' });
    } catch (e) {
      json(res, 400, { error: String(e.message) });
    }
  });

  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname !== '/ws') return socket.destroy();
    const origin = req.headers.origin;
    if (!origin || !ALLOWED_ORIGINS.has(origin)) {
      log(`refused ws from origin ${origin || '(none)'}`);
      return socket.destroy();
    }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
  });

  wss.on('connection', (ws, req) => {
    const origin = req.headers.origin;
    let hello = null;
    const kill = setTimeout(() => { if (!hello) ws.close(4001, 'no hello'); }, 5000);

    ws.on('message', (raw) => {
      let m;
      try { m = JSON.parse(String(raw)); } catch { return; }
      if (!hello) {
        if (m.type !== 'hello') return ws.close(4002, 'expected hello');
        if (!m.token || !same(m.token, token)) return ws.close(4003, 'bad token');
        clearTimeout(kill);
        hello = {
          ws,
          tool: String(m.tool || ''),
          group: (TOOLS[String(m.tool || '')] || {}).page || null,
          origin,
          isApp: !!m.isApp,
          scopes: Array.isArray(m.scopes) ? m.scopes : [],
          since: new Date().toISOString()
        };
        pages.set(ws, hello);
        const catalogScopes = [...new Set(Object.values(TOOLS).flatMap((t) => t.scopes))];
        const granted = hello.scopes.length ? hello.scopes.filter((s) => catalogScopes.includes(s)) : catalogScopes;
        hello.scopes = granted;
        ws.send(JSON.stringify({ type: 'welcome', scopes: granted, minutes: 120, tool: hello.tool }));
        log(`page connected: ${hello.tool} (${origin}) scopes=${granted.join(',')}`);
        return;
      }
      if (m.type === 'result') {
        const p = pending.get(m.id);
        if (!p) return;
        pending.delete(m.id);
        clearTimeout(p.timer);
        if (m.ok) p.resolve(m.result);
        else p.reject(Object.assign(new Error(m.error || 'command failed'), { code: m.code || 'error' }));
      }
    });

    ws.on('close', () => {
      pages.delete(ws);
      log('page disconnected');
    });
  });

  return {
    token,
    port,
    host,
    listen() {
      return new Promise((resolve) => server.listen(port, host, () => resolve({ port, host })));
    },
    close() {
      for (const p of pending.values()) { clearTimeout(p.timer); p.reject(new Error('daemon closing')); }
      pending.clear();
      wss.close();
      server.close();
    },
    call,
    pages,
    server
  };
}
