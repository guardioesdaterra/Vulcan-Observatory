// Layout routes. Public: published documents only. Admin (checked by the caller): draft autosave, publish, history, restore, discard.
// Every write is validated and rebuilt by cleanDoc, audited with the editor's email, and keeps a numbered version.
import { cleanScopeDoc, emptyDocFor, SCOPE_RE, UI_SCOPES } from './layout-core.mjs';

const esc = (s) => encodeURIComponent(String(s));

export async function layoutsPublic(c) {
  const { env, json, sbReady, sbJson } = c;
  if (!sbReady(env)) return json({ layouts: {} }, 200, { 'cache-control': 'no-store' });
  try {
    const rows = (await sbJson(env, 'vulcan_layouts?select=scope,published,version,published_at&published=not.is.null&limit=200')) || [];
    const layouts = {};
    for (const r of rows) layouts[r.scope] = { doc: r.published, version: r.version, at: r.published_at };
    return json({ layouts }, 200, { 'cache-control': 'public, max-age=30', 'access-control-allow-origin': '*' });
  } catch { return json({ layouts: {} }, 200, { 'cache-control': 'no-store' }); }
}

// path: /api/admin/layout, /api/admin/layout/<scope>[/draft|publish|unpublish|discard|versions|restore/<n>] with the scope in ?scope= (scopes contain ':').
export async function layoutsAdmin(c) {
  const { req, env, path, m, url, actor, json, err, readJson, sb, sbJson, sbReady, placeAudit } = c;
  if (!sbReady(env)) return err(503, 'not_configured');
  const sub = path.replace(/^\/api\/admin\/layout\/?/, '');
  if (!sub && m === 'GET') {
    const rows = (await sbJson(env, 'vulcan_layouts?select=scope,version,published_at,published_by,draft_at,draft_by,base_version&limit=500')) || [];
    return json({ scopes: rows.map((r) => ({ scope: r.scope, version: r.version, published_at: r.published_at, published_by: r.published_by, draft_at: r.draft_at, draft_by: r.draft_by, has_draft: !!r.draft_at && r.base_version !== undefined })) });
  }
  const scope = url.searchParams.get('scope') || '';
  if (!SCOPE_RE.test(scope)) return err(400, 'bad_scope');
  const getRow = async () => ((await sbJson(env, `vulcan_layouts?scope=eq.${esc(scope)}&select=*`)) || [])[0] || null;
  const upsert = async (patch) => ((await sbJson(env, 'vulcan_layouts?on_conflict=scope', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify([{ scope, ...patch }]) })) || [])[0];
  const now = () => new Date().toISOString();

  if (sub === 'get' && m === 'GET') {
    const r = await getRow();
    return json({ scope, version: r ? r.version : 0, published: r ? r.published : null, published_at: r ? r.published_at : null, published_by: r ? r.published_by : null, draft: r ? r.draft : null, draft_at: r ? r.draft_at : null, draft_by: r ? r.draft_by : null, base_version: r ? r.base_version : 0 });
  }
  if (sub === 'versions' && m === 'GET') {
    const rows = (await sbJson(env, `vulcan_layout_versions?scope=eq.${esc(scope)}&select=version,action,by,at&order=version.desc&limit=100`)) || [];
    return json({ scope, versions: rows });
  }
  if (sub === 'version' && m === 'GET') {
    const n = Number(url.searchParams.get('n'));
    if (!Number.isInteger(n) || n < 1) return err(400, 'bad_version');
    const rows = (await sbJson(env, `vulcan_layout_versions?scope=eq.${esc(scope)}&version=eq.${n}&select=version,doc,action,by,at`)) || [];
    return rows[0] ? json(rows[0]) : err(404, 'not_found');
  }
  if (m !== 'POST') return err(405, 'method_not_allowed');

  if (sub === 'draft') {
    const b = await readJson(c.req, 300_000);
    if (!b) return err(400, 'bad_request');
    const v = cleanScopeDoc(scope, b.doc);
    if (v.error) return err(400, v.error);
    const cur = await getRow();
    // Optimistic check: two admins editing the same scope must not overwrite each other silently.
    if (cur && cur.draft_at && b.since && cur.draft_at !== b.since && cur.draft_by !== actor) return err(409, 'draft_changed');
    const row = await upsert({ draft: v.doc, draft_by: actor, draft_at: now(), base_version: cur ? cur.version : 0 });
    return json({ ok: true, draft_at: row.draft_at, doc: v.doc });
  }
  if (sub === 'discard') {
    const cur = await getRow();
    if (!cur) return json({ ok: true });
    await upsert({ draft: null, draft_by: actor, draft_at: null });
    await placeAudit(env, null, actor, 'layout_discard:' + scope, { draft: cur.draft }, null);
    return json({ ok: true });
  }
  if (sub === 'publish' || sub === 'unpublish' || sub.startsWith('restore')) {
    const cur = await getRow();
    let doc, action = sub;
    if (sub === 'publish') { if (!cur || !cur.draft) return err(409, 'no_draft'); doc = cur.draft; }
    else if (sub === 'unpublish') { doc = emptyDocFor(scope); }
    else {
      const n = Number(url.searchParams.get('n'));
      if (!Number.isInteger(n) || n < 1) return err(400, 'bad_version');
      const rows = (await sbJson(env, `vulcan_layout_versions?scope=eq.${esc(scope)}&version=eq.${n}&select=doc`)) || [];
      if (!rows[0]) return err(404, 'not_found');
      const v = cleanScopeDoc(scope, rows[0].doc);
      if (v.error) return err(409, 'stored_doc_invalid');
      doc = v.doc; action = 'restore';
    }
    const v = cleanScopeDoc(scope, doc);
    if (v.error) return err(400, v.error);
    const version = (cur ? cur.version : 0) + 1;
    if (!cur) await upsert({ draft: null });
    const ins = await sb(env, 'vulcan_layout_versions', { method: 'POST', headers: { prefer: 'return=minimal' }, body: JSON.stringify([{ scope, version, doc: v.doc, action, by: actor }]) });
    if (!ins.ok) return err(409, 'version_conflict');
    const row = await upsert({ published: v.doc, published_by: actor, published_at: now(), version, draft: action === 'restore' || action === 'unpublish' ? v.doc : (cur && cur.draft) || v.doc, draft_by: actor, draft_at: now(), base_version: version });
    await placeAudit(env, null, actor, `layout_${action}:${scope}`, cur ? { version: cur.version, published: cur.published } : null, { version, doc: v.doc });
    return json({ ok: true, version, published_at: row.published_at });
  }
  return err(404, 'not_found');
}

// Publish a document to a scope (used by suggestion approval). Same versioning as the admin "publish": numbered history, audit entry.
// Returns { version } or { error, status }.
export async function publishScope(c, scope, rawDoc, actor, action = 'publish') {
  const { env, sb, sbJson, placeAudit } = c;
  const v = cleanScopeDoc(scope, rawDoc);
  if (v.error) return { error: v.error, status: 400 };
  const row = ((await sbJson(env, `vulcan_layouts?scope=eq.${esc(scope)}&select=*`)) || [])[0] || null;
  const up = async (patch) => ((await sbJson(env, 'vulcan_layouts?on_conflict=scope', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify([{ scope, ...patch }]) })) || [])[0];
  const version = (row ? row.version : 0) + 1;
  if (!row) await up({ draft: null });
  const ins = await sb(env, 'vulcan_layout_versions', { method: 'POST', headers: { prefer: 'return=minimal' }, body: JSON.stringify([{ scope, version, doc: v.doc, action: 'publish', by: actor }]) });
  if (!ins.ok) return { error: 'version_conflict', status: 409 };
  const now = new Date().toISOString();
  await up({ published: v.doc, published_by: actor, published_at: now, version, draft: v.doc, draft_by: actor, draft_at: now, base_version: version });
  await placeAudit(env, null, actor, `layout_${action}:${scope}`, row ? { version: row.version, published: row.published } : null, { version, doc: v.doc });
  return { version };
}

// ---- /api/site-config: the UI agent's contract, stored as ui:<key> scopes of vulcan_layouts (versioned, audited, no deletes).
const SC_KEYS = UI_SCOPES.map((s) => s.slice(3));
export async function siteConfigPublic(c) {
  const { env, json, sbReady, sbJson } = c;
  const h = { 'cache-control': 'public, max-age=60', 'access-control-allow-origin': '*' };
  if (!sbReady(env)) return json({ configs: {} }, 200, { 'cache-control': 'no-store' });
  try {
    const rows = (await sbJson(env, 'vulcan_layouts?select=scope,published,version&scope=like.ui:*&published=not.is.null&limit=60')) || [];
    const configs = {};
    for (const r of rows) { const k = r.scope.slice(3); if (SC_KEYS.includes(k)) configs[k] = r.published; }
    return json({ configs }, 200, h);
  } catch { return json({ configs: {} }, 200, { 'cache-control': 'no-store' }); }
}

// /api/admin/site-config (GET all), /api/admin/site-config/<key> (GET, PUT), /api/admin/site-config/<key>/reset (POST). Admin gate is in the caller.
export async function siteConfigAdmin(c) {
  const { env, path, m, json, err, readJson, sbJson, sbReady } = c;
  if (!sbReady(env)) return err(503, 'not_configured');
  const parts = path.replace(/^\/api\/admin\/site-config\/?/, '').split('/').filter(Boolean);
  if (!parts.length && m === 'GET') {
    const rows = (await sbJson(env, 'vulcan_layouts?select=scope,published,version,published_at,published_by&scope=like.ui:*&limit=60')) || [];
    const configs = {}; for (const r of rows) { const k = r.scope.slice(3); if (SC_KEYS.includes(k)) configs[k] = { doc: r.published, version: r.version, at: r.published_at, by: r.published_by }; }
    return json({ configs });
  }
  const key = parts[0];
  if (!SC_KEYS.includes(key) || parts.length > 2) return err(404, 'not_found');
  const scope = 'ui:' + key;
  const sub = parts[1];
  if (!sub && m === 'GET') {
    const r = ((await sbJson(env, `vulcan_layouts?scope=eq.${esc(scope)}&select=published,version,published_at,published_by`)) || [])[0];
    return json({ key, doc: r ? r.published : null, version: r ? r.version : 0, at: r ? r.published_at : null, by: r ? r.published_by : null });
  }
  if (!sub && m === 'PUT') {
    const b = await readJson(c.req, 64_000); if (!b) return err(400, 'bad_request');
    const v = cleanScopeDoc(scope, b.doc !== undefined && Object.keys(b).length === 1 ? b.doc : b);
    if (v.error) return err(400, v.error);
    const res = await publishScope(c, scope, v.doc, c.actor, 'publish');
    return res.error ? err(res.status, res.error) : json({ ok: true, version: res.version, doc: v.doc });
  }
  if (sub === 'reset' && m === 'POST') {
    const res = await publishScope(c, scope, emptyDocFor(scope), c.actor, 'unpublish');
    return res.error ? err(res.status, res.error) : json({ ok: true, version: res.version });
  }
  return err(405, 'method_not_allowed');
}
