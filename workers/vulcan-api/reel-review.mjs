// Reel review for the Câmara session videos: a manifest (public) and one comment thread per reel,
// stored as JSON objects in the VIDEOS bucket next to the MP4s. No database table needed.
// Auth: the admin panel uses the normal Google session (isAdmin); the review agent polls and replies
// with the REEL_REVIEW_KEY secret (its comments are stamped "agent").
import { plain } from './suggest-core.mjs';
import { liveEvent } from './live.mjs';

const MANIFEST_KEY = 'reels/manifest.json';
const THREAD_KEY = (reel) => 'reels/comments/' + reel + '.json';
// Reel ids come from the manifest written at upload time: lowercase slug only, so a bad id can never escape the prefix.
const okReel = (r) => /^[a-z0-9][a-z0-9-]{0,80}$/.test(r);
// Version keys are short uppercase labels (A, B, C...); version files stay inside reels/ with a plain mp4 name.
const okVersion = (k) => /^[A-Z][A-Z0-9]{0,2}$/.test(k);
const okFile = (f) => /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,140}\.mp4$/.test(f);

async function readManifest(env) {
  const o = await env.VIDEOS.get(MANIFEST_KEY);
  let manifest = { session: null, reels: [] };
  if (o) { try { const j = await o.json(); if (j && Array.isArray(j.reels)) manifest = j; } catch { /* keep empty */ } }
  return manifest;
}

async function writeManifest(env, manifest) {
  await env.VIDEOS.put(MANIFEST_KEY, JSON.stringify(manifest), { httpMetadata: { contentType: 'application/json; charset=utf-8' } });
}

// Entries uploaded before multi-version support have no versions[]: derive version A from the flat fields on the fly.
function versionsOf(entry) {
  if (!Array.isArray(entry.versions) || !entry.versions.length) {
    entry.versions = [{ key: 'A', file: entry.file, label: entry.version_label || '', v: entry.v || 0, uploaded_at: entry.uploaded_at || null }];
    entry.active_version = 'A';
  }
  return entry.versions;
}

// Keep the legacy flat fields (file, v) mirroring the active version so older consumers keep working unchanged.
function syncActive(entry) {
  const vs = versionsOf(entry);
  const active = vs.find((x) => x.key === entry.active_version) || vs[0];
  entry.active_version = active.key;
  entry.file = active.file;
  entry.v = active.v || 0;
  return active;
}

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
    const manifest = await readManifest(env);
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
    const c = { ts: new Date().toISOString(), author, text };
    const vtag = String(b?.version || '').trim().toUpperCase();
    if (vtag) { if (!okVersion(vtag)) return err(400, 'bad_version'); c.version = vtag; }
    th.comments.push(c);
    await env.VIDEOS.put(THREAD_KEY(reel), JSON.stringify(th), { httpMetadata: { contentType: 'application/json; charset=utf-8' } });
    await liveEvent(env, author, 'reels', reel, 'comment');
    return json({ ok: true, reel, count: th.comments.length }, 201);
  }

  if (path === '/api/reels/caption' && m === 'POST') {
    const b = await readJson(req);
    const reel = String(b?.reel || '');
    const caption = plain(String(b?.caption ?? ''), 5000, { multiline: true });
    if (!okReel(reel)) return err(400, 'bad_reel');
    if (!caption) return err(400, 'empty');
    const manifest = await readManifest(env);
    const entry = manifest.reels.find((r) => r && r.id === reel);
    if (!entry) return err(404, 'not_found');
    entry.caption = caption;
    await writeManifest(env, manifest);
    await liveEvent(env, author, 'reels', reel, 'caption');
    return json({ ok: true, reel, caption });
  }

  if (path === '/api/reels/posted' && m === 'POST') {
    const b = await readJson(req);
    const reel = String(b?.reel || '');
    if (!okReel(reel)) return err(400, 'bad_reel');
    let ig = '';
    if (b?.instagram_url !== undefined && b.instagram_url !== null && String(b.instagram_url).trim() !== '') {
      try {
        const u = new URL(String(b.instagram_url).trim());
        if (u.protocol !== 'https:' || !/(^|\.)instagram\.com$/.test(u.hostname)) throw 0;
        ig = u.toString().slice(0, 500);
      } catch { return err(400, 'bad_url'); }
    }
    const manifest = await readManifest(env);
    const entry = manifest.reels.find((r) => r && r.id === reel);
    if (!entry) return err(404, 'not_found');
    entry.posted = b?.posted === true;
    if (ig) entry.instagram_url = ig; else delete entry.instagram_url;
    await writeManifest(env, manifest);
    await liveEvent(env, author, 'reels', reel, 'posted');
    return json({ ok: true, reel, posted: entry.posted, instagram_url: entry.instagram_url || null });
  }

  // Register (or refresh, on re-render) one version of a reel. The MP4 itself is uploaded to R2 by the
  // review agent beforehand; this endpoint only records metadata and never deletes other versions.
  if (path === '/api/reels/version' && m === 'POST') {
    const b = await readJson(req);
    const reel = String(b?.reel || '');
    const key = String(b?.key || '').trim().toUpperCase();
    const file = String(b?.file || '');
    if (!okReel(reel)) return err(400, 'bad_reel');
    if (!okVersion(key)) return err(400, 'bad_version');
    if (!okFile(file)) return err(400, 'bad_file');
    const manifest = await readManifest(env);
    const entry = manifest.reels.find((r) => r && r.id === reel);
    if (!entry) return err(404, 'not_found');
    const vs = versionsOf(entry);
    const label = plain(String(b?.label ?? ''), 120);
    const note = plain(String(b?.note ?? ''), 500, { multiline: true });
    let ver = vs.find((x) => x.key === key);
    if (ver) {
      ver.file = file;
      if (label) ver.label = label;
      if (note) ver.note = note;
      ver.v = Date.now();
      ver.uploaded_at = new Date().toISOString();
    } else {
      ver = { key, file, label, v: Date.now(), uploaded_at: new Date().toISOString() };
      if (note) ver.note = note;
      vs.push(ver);
      vs.sort((a, b2) => a.key.localeCompare(b2.key));
    }
    if (!entry.active_version) entry.active_version = ver.key;
    syncActive(entry);
    await writeManifest(env, manifest);
    await liveEvent(env, author, 'reels', reel, 'version');
    return json({ ok: true, reel, version: ver, active_version: entry.active_version }, 201);
  }

  // Choose which version the public page and the mirrored flat fields point to.
  if (path === '/api/reels/active-version' && m === 'POST') {
    const b = await readJson(req);
    const reel = String(b?.reel || '');
    const key = String(b?.key || '').trim().toUpperCase();
    if (!okReel(reel)) return err(400, 'bad_reel');
    if (!okVersion(key)) return err(400, 'bad_version');
    const manifest = await readManifest(env);
    const entry = manifest.reels.find((r) => r && r.id === reel);
    if (!entry) return err(404, 'not_found');
    const vs = versionsOf(entry);
    if (!vs.some((x) => x.key === key)) return err(404, 'version_not_found');
    entry.active_version = key;
    syncActive(entry);
    await writeManifest(env, manifest);
    await liveEvent(env, author, 'reels', reel, 'active-version');
    return json({ ok: true, reel, active_version: entry.active_version, file: entry.file });
  }

  return err(404, 'not_found');
}
