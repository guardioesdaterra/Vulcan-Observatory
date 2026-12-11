// Reel review for the Câmara session videos: a manifest (public) and one comment thread per reel,
// stored as JSON objects in the VIDEOS bucket next to the MP4s. No database table needed.
// Auth: the admin panel uses the normal Google session (isAdmin); the review agent polls and replies
// with the REEL_REVIEW_KEY secret (its comments are stamped "agent").
import { plain } from './suggest-core.mjs';

const MANIFEST_KEY = 'reels/manifest.json';
const THREAD_KEY = (reel) => 'reels/comments/' + reel + '.json';
// Reel ids come from the manifest written at upload time: lowercase slug only, so a bad id can never escape the prefix.
const okReel = (r) => /^[a-z0-9][a-z0-9-]{0,80}$/.test(r);

async function readThread(env, reel) {
  const o = await env.VIDEOS.get(THREAD_KEY(reel));
  if (!o) return { reel, comments: [] };
  try {
    const j = await o.json();
    const comments = Array.isArray(j.comments) ? j.comments.slice(-200) : [];
    return { reel, comments };
  } catch { return { reel, comments: [] }; }
}

export async function handleReels({ req, env, path, m, url, json, err, readJson, me }) {
  if (!path.startsWith('/api/reels')) return null;
  if (!env.VIDEOS) return err(503, 'not_configured');

  // Public: the reel list (titles, speakers, public video URLs). Same data the public /videos/ route already serves.
  if (path === '/api/reels/manifest' && m === 'GET') {
    const o = await env.VIDEOS.get(MANIFEST_KEY);
    let manifest = { session: null, reels: [] };
    if (o) { try { const j = await o.json(); if (j && Array.isArray(j.reels)) manifest = j; } catch { /* keep empty */ } }
    return json(manifest, 200, { 'cache-control': 'no-cache', 'access-control-allow-origin': '*' });
  }

  // Everything below reads or writes comments: admin session or the agent's review key.
  const key = url.searchParams.get('key') || req.headers.get('x-review-key') || '';
  const agent = !!(env.REEL_REVIEW_KEY && key && key === env.REEL_REVIEW_KEY);
  let author = 'agent';
  if (!agent) {
    const sess = await me();
    if (!sess || !sess.isAdmin) return err(sess ? 403 : 401, sess ? 'forbidden' : 'unauthenticated');
    author = sess.email;
  }

  if (path === '/api/reels/comments' && m === 'GET') {
    const reel = String(url.searchParams.get('reel') || '');
    if (reel) {
      if (!okReel(reel)) return err(400, 'bad_reel');
      return json(await readThread(env, reel));
    }
    // All threads at once (agent polling): one R2 list, then a read per thread.
    const list = await env.VIDEOS.list({ prefix: 'reels/comments/' });
    const reels = (list.objects || []).map((o) => o.key.slice('reels/comments/'.length, -'.json'.length)).filter(okReel);
    const threads = [];
    for (const r of reels) threads.push(await readThread(env, r));
    return json({ threads });
  }

  if (path === '/api/reels/comments' && m === 'POST') {
    const b = await readJson(req);
    const reel = String(b?.reel || '');
    const text = plain(String(b?.text ?? ''), 1000, { multiline: true });
    if (!okReel(reel)) return err(400, 'bad_reel');
    if (!text) return err(400, 'empty');
    const th = await readThread(env, reel);
    th.comments.push({ ts: new Date().toISOString(), author, text });
    await env.VIDEOS.put(THREAD_KEY(reel), JSON.stringify(th), { httpMetadata: { contentType: 'application/json; charset=utf-8' } });
    return json({ ok: true, reel, count: th.comments.length }, 201);
  }

  if (path === '/api/reels/caption' && m === 'POST') {
    const b = await readJson(req);
    const reel = String(b?.reel || '');
    const caption = plain(String(b?.caption ?? ''), 5000, { multiline: true });
    if (!okReel(reel)) return err(400, 'bad_reel');
    if (!caption) return err(400, 'empty');
    const o = await env.VIDEOS.get(MANIFEST_KEY);
    let manifest = { session: null, reels: [] };
    if (o) { try { const j = await o.json(); if (j && Array.isArray(j.reels)) manifest = j; } catch { /* keep empty */ } }
    const entry = manifest.reels.find((r) => r && r.id === reel);
    if (!entry) return err(404, 'not_found');
    entry.caption = caption;
    await env.VIDEOS.put(MANIFEST_KEY, JSON.stringify(manifest), { httpMetadata: { contentType: 'application/json; charset=utf-8' } });
    return json({ ok: true, reel, caption });
  }

  return err(404, 'not_found');
}
