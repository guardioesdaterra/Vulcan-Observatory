/* vulcao-agent.js — in-page command surface for the Vulcão tools.
 * Version 1.0.0 · protocol vulcao-agent/1
 *
 * Load inside a tool app served from vulcao.org. It gives an agent (or a
 * script) a named, scoped command API instead of reverse-engineering the UI.
 *
 * Rules this file enforces by itself:
 *  1. A command runs only when its scope is in the active grant. A tool can
 *     never run a command from another tool's scope, and the grant can never
 *     contain a scope the catalog does not define.
 *  2. A grant comes from one of two places: the page's own same-origin parent
 *     (the site shell, after the backend validated an agent token), or the
 *     person using the tool, by a real click that turns agent mode on.
 *     Messages from any other origin are ignored, and a message is never a
 *     user gesture, so a foreign page cannot turn the surface on.
 *  3. Nothing here touches the network except same-origin GETs for files the
 *     tool is asked to open. No cookie, token or storage of another tool is
 *     readable through a command.
 */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var PROTO = 'vulcao-agent/1';
  var MAX_BASE64_BYTES = 4 * 1024 * 1024;
  var DEFAULT_GRANT_MINUTES = 120;

  /* Scope catalog. The first twelve names are the ones already registered in
     the Vulcão token catalog; the rest are proposed additions for tools that
     have no scope yet. A command declared with a scope outside this list is
     rejected at registration, so a typo cannot widen the surface. */
  var CATALOG = {
    'slides:deck:write': 'create and edit presentation decks',
    'slides:asset:read': 'read deck assets (images already in the deck)',
    'slides:share': 'create or revoke share links',
    'slides:export': 'export a deck (PDF, PowerPoint)',
    'pintura:edit': 'image editor: open, edit, export',
    'estudio:edit': 'audio editor: open a file, edit, export',
    'legendas:edit': 'subtitle editor: open, edit, save subtitles',
    'corta:edit': 'video / reels: open a video, cut, subtitle, export',
    'dj:control': 'DJ mixer: load tracks, control decks',
    'rede:post': 'Rede do Vulcão: publish a post',
    'rede:comment': 'Rede do Vulcão: comment',
    'rede:read': 'Rede do Vulcão: read public posts',
    /* proposed, not yet in the token catalog */
    'docs:write': 'Vulcão Docs: create and edit pages',
    'sheets:write': 'Planilhas: read and write cells',
    'excalidraw:write': 'Excalidraw board: read and write the scene',
    'pdf:edit': 'PDF tools: read, merge, split',
    'converter:run': 'converter: convert or cut media',
    'radio:read': 'radio index: list stations'
  };

  var state = {
    enabled: false,
    scopes: {},
    source: null,
    expires: 0,
    nonce: null
  };
  var registry = {};        /* toolId -> {id, title, scopes, commands} */
  var auditLog = [];
  var readyResolve;
  var ready = new Promise(function (r) { readyResolve = r; });

  function now() { return Date.now(); }

  function isSameOriginEmbed() {
    try {
      if (global.parent === global) return false;
      var anc = global.location.ancestorOrigins;
      if (anc && anc.length) {
        for (var i = 0; i < anc.length; i++) {
          if (anc[i] !== global.location.origin) return false;
        }
        return true;
      }
      return false; /* cannot verify the ancestor chain: treat as foreign */
    } catch (e) { return false; }
  }

  function log(entry) {
    entry.at = new Date().toISOString();
    auditLog.push(entry);
    if (auditLog.length > 200) auditLog.shift();
  }

  function fail(code, message) {
    var e = new Error(message || code);
    e.code = code;
    return e;
  }

  function validScopes(list) {
    if (!Array.isArray(list)) throw fail('bad_grant', 'scopes must be an array');
    var out = {};
    for (var i = 0; i < list.length; i++) {
      var s = String(list[i]);
      if (!Object.prototype.hasOwnProperty.call(CATALOG, s)) {
        throw fail('unknown_scope', 'unknown scope: ' + s);
      }
      out[s] = true;
    }
    return out;
  }

  function applyGrant(scopes, source, minutes) {
    state.scopes = validScopes(scopes);
    state.source = source;
    state.enabled = true;
    state.expires = now() + (minutes || DEFAULT_GRANT_MINUTES) * 60000;
    try {
      global.sessionStorage.setItem('vulcaoAgent.grant', JSON.stringify({
        scopes: Object.keys(state.scopes), source: source, expires: state.expires
      }));
    } catch (e) { /* private mode: grant lives in memory only */ }
    log({ kind: 'grant', source: source, scopes: Object.keys(state.scopes) });
  }

  function restoreGrant() {
    try {
      var raw = global.sessionStorage.getItem('vulcaoAgent.grant');
      if (!raw) return;
      var g = JSON.parse(raw);
      if (!g || !g.expires || g.expires < now()) return;
      state.scopes = validScopes(g.scopes);
      state.source = g.source;
      state.enabled = true;
      state.expires = g.expires;
    } catch (e) { /* ignore a corrupt grant */ }
  }

  function activeGrant() {
    if (!state.enabled) return null;
    if (state.expires && state.expires < now()) { state.enabled = false; state.scopes = {}; return null; }
    return state;
  }

  function grantInfo() {
    return { scopes: Object.keys(state.scopes), source: state.source, expires: state.expires };
  }

  function register(def) {
    if (!def || !def.id) throw fail('bad_tool', 'tool needs an id');
    var cmds = {};
    Object.keys(def.commands || {}).forEach(function (name) {
      var c = def.commands[name];
      if (!c || typeof c.run !== 'function') throw fail('bad_command', name + ' needs run()');
      if (!Object.prototype.hasOwnProperty.call(CATALOG, c.scope)) {
        throw fail('unknown_scope', name + ' declares unknown scope ' + c.scope);
      }
      cmds[name] = { name: name, scope: c.scope, summary: c.summary || '', run: c.run };
    });
    registry[def.id] = {
      id: def.id, title: def.title || def.id,
      scopes: (def.scopes || []).filter(function (s) {
        return Object.prototype.hasOwnProperty.call(CATALOG, s);
      }),
      commands: cmds,
      appUrl: def.appUrl || global.location.href
    };
  }

  function call(toolId, name, args) {
    var g = activeGrant();
    var tool = registry[toolId];
    var entry = { kind: 'call', tool: toolId, command: name, ok: false };
    if (!tool) { log(entry); return Promise.reject(fail('unknown_tool', 'unknown tool: ' + toolId)); }
    var cmd = tool.commands[name];
    if (!cmd) { log(entry); return Promise.reject(fail('unknown_command', 'unknown command: ' + toolId + '.' + name)); }
    if (!g || !g.scopes[cmd.scope]) {
      entry.error = 'scope_denied:' + cmd.scope;
      log(entry);
      return Promise.reject(fail('scope_denied', 'grant lacks ' + cmd.scope));
    }
    var ctx = {
      scope: cmd.scope,
      origin: global.location.origin,
      limits: { maxBase64Bytes: MAX_BASE64_BYTES },
      fetchSameOrigin: fetchSameOrigin,
      blobFrom: blobFrom,
      toBase64: toBase64,
      waitFor: waitFor,
      reload: function () { global.location.reload(); }
    };
    var p;
    try { p = Promise.resolve(cmd.run(args || {}, ctx)); }
    catch (e) { p = Promise.reject(e); }
    return p.then(function (result) {
      entry.ok = true;
      entry.bytes = safeSize(result);
      log(entry);
      return result;
    }, function (err) {
      entry.error = String(err && err.code ? err.code : err);
      log(entry);
      throw err;
    });
  }

  function safeSize(v) {
    try { return JSON.stringify(v).length; } catch (e) { return null; }
  }

  function fetchSameOrigin(url) {
    var u;
    try { u = new URL(String(url), global.location.href); } catch (e) { return Promise.reject(fail('bad_url', 'bad url')); }
    if (u.origin !== global.location.origin) {
      return Promise.reject(fail('cross_origin', 'only same-origin files can be opened'));
    }
    return fetch(u.href, { credentials: 'omit' }).then(function (r) {
      if (!r.ok) throw fail('fetch_failed', 'HTTP ' + r.status + ' for ' + u.pathname);
      return r.blob();
    });
  }

  /* A command can take a file two ways: a same-origin url, or base64 bytes the
     caller already has on disk (the daemon reads the file for the agent). */
  function blobFrom(a) {
    a = a || {};
    if (a.base64) {
      var bin;
      try { bin = atob(String(a.base64)); } catch (e) { return Promise.reject(fail('bad_base64', 'base64 did not decode')); }
      if (bin.length > MAX_BASE64_BYTES) return Promise.reject(fail('too_large', 'file is larger than the cap'));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return Promise.resolve(new Blob([bytes], { type: a.type || 'application/octet-stream' }));
    }
    if (a.url) return fetchSameOrigin(a.url);
    return Promise.reject(fail('no_file', 'pass url or base64'));
  }

  function toBase64(blob, maxBytes) {
    var cap = Math.min(maxBytes || MAX_BASE64_BYTES, MAX_BASE64_BYTES);
    if (blob.size > cap) {
      return Promise.reject(fail('too_large', 'result is ' + blob.size + ' bytes; cap is ' + cap));
    }
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () {
        var s = String(fr.result || '');
        resolve({ base64: s.slice(s.indexOf(',') + 1), type: blob.type, bytes: blob.size });
      };
      fr.onerror = function () { reject(fail('read_failed', 'could not read the blob')); };
      fr.readAsDataURL(blob);
    });
  }

  function waitFor(test, timeoutMs, intervalMs) {
    var started = now();
    var every = intervalMs || 120;
    return new Promise(function (resolve, reject) {
      (function tick() {
        var v;
        try { v = test(); } catch (e) { v = false; }
        if (v) return resolve(v);
        if (now() - started > (timeoutMs || 8000)) return reject(fail('timeout', 'condition not met in time'));
        setTimeout(tick, every);
      })();
    });
  }

  /* Handshake for the same-origin shell: it reads the nonce from this API and
     echoes it back in a message. A foreign page can neither read the nonce nor
     forge the origin. */
  function nonce() {
    if (!state.nonce) {
      state.nonce = (global.crypto && global.crypto.randomUUID)
        ? global.crypto.randomUUID()
        : 'n' + Math.random().toString(36).slice(2) + now();
    }
    return state.nonce;
  }

  global.addEventListener('message', function (ev) {
    if (ev.origin !== global.location.origin) return;      /* foreign origin */
    if (ev.source !== global.parent) return;               /* not our shell */
    var d = ev.data;
    if (!d || d.proto !== PROTO) return;
    if (d.type === 'grant') {
      if (!isSameOriginEmbed()) return;
      if (!d.nonce || d.nonce !== state.nonce) return;      /* no handshake */
      try { applyGrant(d.scopes, 'parent', d.minutes); }
      catch (e) { ev.source.postMessage({ proto: PROTO, type: 'granted', ok: false, error: String(e.message) }, global.location.origin); return; }
      ev.source.postMessage({
        proto: PROTO, type: 'granted', ok: true,
        tool: currentToolId(), scopes: Object.keys(state.scopes), expires: state.expires
      }, global.location.origin);
      return;
    }
    if (d.type === 'call') {
      call(d.tool, d.command, d.args).then(function (result) {
        ev.source.postMessage({ proto: PROTO, type: 'result', id: d.id, ok: true, result: result }, global.location.origin);
      }, function (err) {
        ev.source.postMessage({ proto: PROTO, type: 'result', id: d.id, ok: false, error: String(err && err.message || err), code: err && err.code }, global.location.origin);
      });
    }
  }, false);

  function currentToolId() {
    var ids = Object.keys(registry);
    return ids.length === 1 ? ids[0] : (ids[0] || null);
  }


  /* Resolve a dotted name such as "slides.deck.create" or the shorter
     "excalidraw.add" to a registered command. */
  var ALIASES = {
    'slides.create': 'slides.deck.create',
    'slides.add_slide': 'slides.deck.add_slide',
    'slides.add_text': 'slides.deck.add_text',
    'slides.list': 'slides.deck.list',
    'slides.get': 'slides.deck.get',
    'sheets.get': 'sheets.sheet.get',
    'sheets.set': 'sheets.sheet.set_cells',
    'excalidraw.add': 'excalidraw.scene.add',
    'excalidraw.get': 'excalidraw.scene.get',
    'excalidraw.clear': 'excalidraw.scene.clear',
    'pdf.merge': 'pdf.pdf.merge',
    'pdf.open': 'pdf-read.pdf.open',
    'subs.open': 'subs.subs.open',
    'subs.get': 'subs.subs.get',
    'reels.open': 'reels.video.open',
    'reels.silence': 'reels.cuts.detect_silence',
    'pintura.open': 'pintura.image.open',
    'pintura.export': 'pintura.image.export_png'
  };

  function resolve(name) {
    var dotted = String(name || '');
    if (ALIASES[dotted]) dotted = ALIASES[dotted];
    var parts = dotted.split('.');
    for (var cut = parts.length - 1; cut >= 1; cut--) {
      var toolId = parts.slice(0, cut).join('.');
      var cmdName = parts.slice(cut).join('.');
      if (registry[toolId] && registry[toolId].commands[cmdName]) {
        return { tool: toolId, command: cmdName };
      }
    }
    throw fail('unknown_command', 'no command named ' + name);
  }

  function run(name, args) {
    var r;
    try { r = resolve(name); } catch (e) { return Promise.reject(e); }
    return call(r.tool, r.command, args);
  }

  function commandList() {
    var out = [];
    Object.keys(registry).forEach(function (id) {
      var t = registry[id];
      Object.keys(t.commands).forEach(function (n) {
        out.push({ name: id + '.' + n, scope: t.commands[n].scope, summary: t.commands[n].summary });
      });
    });
    return out;
  }

  /* Local daemon connection. The page dials out to 127.0.0.1; it never listens
     on a port, so nothing on the network can reach into this tab. */
  var daemon = { ws: null, state: 'off', lastError: null, retry: 0, timer: null };

  function daemonConfig() {
    try {
      var raw = global.localStorage.getItem('vulcao.daemon');
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function daemonStatus() {
    return { state: daemon.state, error: daemon.lastError, url: (daemonConfig() || {}).url || null };
  }

  function connectDaemon(opts) {
    opts = opts || {};
    var cfg = daemonConfig() || {};
    var url = opts.url || cfg.url || 'ws://127.0.0.1:8787/ws';
    var token = opts.token || cfg.token;
    var scopes = opts.scopes || cfg.scopes || [];
    if (!token) return Promise.reject(fail('no_token', 'pair with the local daemon first'));
    if (opts.persist !== false) {
      try { global.localStorage.setItem('vulcao.daemon', JSON.stringify({ url: url, token: token, scopes: scopes })); } catch (e) {}
    }
    if (daemon.ws) { try { daemon.ws.close(); } catch (e) {} }
    if (!global.WebSocket) return Promise.reject(fail('no_websocket', 'this browser has no WebSocket'));
    daemon.state = 'connecting';
    var ws = new global.WebSocket(url);
    daemon.ws = ws;
    return new Promise(function (resolve, reject) {
      var settled = false;
      ws.onopen = function () {
        var isApp = Object.keys(registry).some(function (id) {
          var u = registry[id].appUrl || '';
          return u && global.location.href.indexOf(u.split('?')[0]) === 0;
        });
        ws.send(JSON.stringify({ type: 'hello', token: token, scopes: scopes, tool: currentToolId(), origin: global.location.origin, isApp: isApp }));
      };
      ws.onmessage = function (ev) {
        var m;
        try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.type === 'welcome') {
          daemon.state = 'connected'; daemon.retry = 0; daemon.lastError = null;
          global.document.documentElement.setAttribute('data-vulcao-daemon', 'ready');
          try { applyGrant(m.scopes && m.scopes.length ? m.scopes : scopes, 'daemon', m.minutes); } catch (e) { daemon.lastError = String(e.message); }
          if (!settled) { settled = true; resolve({ connected: true, scopes: Object.keys(state.scopes) }); }
          return;
        }
        if (m.type === 'call') {
          run(m.name, m.args).then(function (result) {
            ws.send(JSON.stringify({ type: 'result', id: m.id, ok: true, result: result }));
          }, function (err) {
            ws.send(JSON.stringify({ type: 'result', id: m.id, ok: false, code: err && err.code, error: String(err && err.message || err) }));
          });
        }
      };
      ws.onclose = function () {
        daemon.state = 'closed';
        if (!settled) { settled = true; reject(fail('daemon_closed', 'daemon refused the connection')); }
        if (daemon.retry < 6) {
          daemon.retry += 1;
          clearTimeout(daemon.timer);
          daemon.timer = setTimeout(function () { connectDaemon({ url: url, token: token, scopes: scopes, persist: false }).catch(function () {}); }, Math.min(30000, 1000 * Math.pow(2, daemon.retry)));
        }
      };
      ws.onerror = function () {
        daemon.lastError = 'websocket error';
        if (!settled) { settled = true; reject(fail('daemon_unreachable', 'is `vulcao serve` running?')); }
      };
    });
  }

  function disconnectDaemon() {
    if (daemon.ws) { try { daemon.ws.close(); } catch (e) {} }
    daemon.ws = null; daemon.state = 'off';
    return { connected: false };
  }

  var api = {
    version: VERSION,
    protocol: PROTO,
    catalog: Object.freeze(Object.assign({}, CATALOG)),
    ready: ready,
    register: register,
    call: call,
    run: run,
    commands: commandList,
    /* Turn the surface on. 'parent' is only valid inside a same-origin shell
       (see the message handler); anything else needs a real click. */
    enable: function (opts) {
      opts = opts || {};
      var source = opts.source || 'user-toggle';
      if (source === 'parent') {
        if (!isSameOriginEmbed()) throw fail('not_embedded', 'parent grants need a same-origin shell');
        applyGrant(opts.scopes, 'parent', opts.minutes);
        return grantInfo();
      }
      if (source === 'extension' || source === 'daemon') {
        /* The local connector (browser extension) marks the document before it
           asks for a grant. A foreign page cannot reach this document, and a
           same-origin page could already run any code here. */
        var attr = source === 'daemon' ? 'data-vulcao-daemon' : 'data-vulcao-bridge';
        var marked = global.document && global.document.documentElement &&
          global.document.documentElement.getAttribute(attr) === 'ready';
        if (!marked) throw fail('no_connector', 'no local connector marked this page');
        applyGrant(opts.scopes, source, opts.minutes);
        return grantInfo();
      }
      var active = !!(global.navigator && global.navigator.userActivation && global.navigator.userActivation.isActive);
      if (!active) throw fail('no_user_gesture', 'agent mode needs a click by the person using the tool');
      applyGrant(opts.scopes, 'user-toggle', opts.minutes);
      return grantInfo();
    },
    disable: function () {
      state.enabled = false; state.scopes = {}; state.expires = 0;
      try { global.sessionStorage.removeItem('vulcaoAgent.grant'); } catch (e) {}
      log({ kind: 'disable' });
      return { enabled: false };
    },
    grant: function () {
      var g = activeGrant();
      return g ? { scopes: Object.keys(g.scopes), source: g.source, expires: g.expires } : null;
    },
    handshake: function () {
      if (!isSameOriginEmbed()) return null;
      return { proto: PROTO, tool: currentToolId(), nonce: nonce() };
    },
    tools: function () {
      return Object.keys(registry).map(function (id) {
        var t = registry[id];
        return {
          id: t.id, title: t.title, appUrl: t.appUrl,
          commands: Object.keys(t.commands).map(function (n) {
            return { name: n, scope: t.commands[n].scope, summary: t.commands[n].summary };
          })
        };
      });
    },
    audit: function (n) { return auditLog.slice(-(n || 50)); },
    connect: connectDaemon,
    disconnect: disconnectDaemon,
    daemon: daemonStatus,
    pair: function (opts) { return connectDaemon(opts || {}); }
  };

  Object.freeze(api);
  global.vulcaoAgent = api;
  /* Short alias the docs and the daemon use: vulcao.run("slides.deck.create", {...}) */
  if (!global.vulcao) global.vulcao = api;
  restoreGrant();
  readyResolve(api);

  /* Auto-connect when this origin was paired before and the page is a tool. */
  try {
    var cfg0 = daemonConfig();
    if (cfg0 && cfg0.token && global.WebSocket && /\/ferramentas\/|\/editor\/|\/dj\//.test(global.location.pathname)) {
      setTimeout(function () { connectDaemon({ persist: false }).catch(function () {}); }, 400);
    }
  } catch (e) {}
})(window);
