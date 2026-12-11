// Live admin panel: presence (who is online, on which tab, editing what) plus a small change
// feed, both stored as JSON objects in the VIDEOS bucket. The panel beats every few seconds and
// gets the roster + new events back in the same round trip, so edits from other users (or from
// agents writing through this Worker) show up without a reload. Short polling instead of
// WebSockets on purpose: a handful of admins, seconds-level latency is fine, and there is no
// extra infra to keep alive.
const PRESENCE_KEY = 'panel/presence.json';
const EVENTS_KEY = 'panel/events.json';
const PRESENCE_TTL_MS = 45_000;
const MAX_EVENTS = 150;

async function readDoc(bucket, key, fallback) {
  const o = await bucket.get(key);
  if (!o) return fallback;
  try { return await o.json(); } catch { return fallback; }
}

function prunePresence(p) {
  const cut = Date.now() - PRESENCE_TTL_MS;
  const out = {};
  for (const [k, v] of Object.entries(p || {})) if (v && typeof v.ts === 'number' && v.ts >= cut) out[k] = v;
  return out;
}

// Record a change other panel clients should react to. Best-effort: never blocks a mutation.
export async function liveEvent(env, who, kind, target, summary) {
  if (!env.VIDEOS) return;
  try {
    const d = await readDoc(env.VIDEOS, EVENTS_KEY, { seq: 0, events: [] });
    d.seq = (d.seq || 0) + 1;
    d.events = [...(Array.isArray(d.events) ? d.events : []), { seq: d.seq, ts: Date.now(), who, kind, target, summary }].slice(-MAX_EVENTS);
    await env.VIDEOS.put(EVENTS_KEY, JSON.stringify(d));
  } catch (e) { console.error('[live]', e && e.message); }
}

export async function handleLive({ req, env, path, m, url, json, err, readJson, me }) {
  if (!path.startsWith('/api/panel')) return null;
  if (!env.VIDEOS) return err(503, 'not_configured');
  const sess = await me();
  if (!sess || !sess.isAdmin) return err(sess ? 403 : 401, sess ? 'forbidden' : 'unauthenticated');

  // Heartbeat + sync in one call: upsert my presence, get roster and events newer than `since`.
  if (path === '/api/panel/beat' && m === 'POST') {
    const b = await readJson(req);
    const clientId = String(b?.clientId || '').slice(0, 64);
    if (!clientId) return err(400, 'missing_client');
    const p = prunePresence(await readDoc(env.VIDEOS, PRESENCE_KEY, {}));
    p[clientId] = {
      who: sess.email,
      tab: String(b?.tab || '').slice(0, 60),
      editing: String(b?.editing || '').slice(0, 120) || null,
      ts: Date.now(),
    };
    await env.VIDEOS.put(PRESENCE_KEY, JSON.stringify(p));
    const d = await readDoc(env.VIDEOS, EVENTS_KEY, { seq: 0, events: [] });
    const since = Number(b?.since) || 0;
    return json({ seq: d.seq || 0, presence: Object.values(p), events: (d.events || []).filter((e) => e.seq > since) });
  }

  // Read-only sync (no presence upsert).
  if (path === '/api/panel/pulse' && m === 'GET') {
    const p = prunePresence(await readDoc(env.VIDEOS, PRESENCE_KEY, {}));
    const d = await readDoc(env.VIDEOS, EVENTS_KEY, { seq: 0, events: [] });
    const since = Number(url.searchParams.get('since')) || 0;
    return json({ seq: d.seq || 0, presence: Object.values(p), events: (d.events || []).filter((e) => e.seq > since) });
  }

  // Client-reported change (a save this browser just made through /api/admin/*).
  if (path === '/api/panel/event' && m === 'POST') {
    const b = await readJson(req);
    const kind = String(b?.kind || '').slice(0, 40);
    if (!kind) return err(400, 'missing_kind');
    await liveEvent(env, sess.email, kind, String(b?.target || '').slice(0, 120), String(b?.summary || '').slice(0, 200));
    const d = await readDoc(env.VIDEOS, EVENTS_KEY, { seq: 0, events: [] });
    return json({ ok: true, seq: d.seq || 0 });
  }

  return err(404, 'not_found');
}
