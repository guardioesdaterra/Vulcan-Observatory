// Blog posts. Public: published only. Admin (checked by the caller): upsert and list.
const esc = (s) => encodeURIComponent(String(s));
const POST_COLS = 'slug,title_pt,title_en,excerpt_pt,excerpt_en,body_pt,body_en,cover,video,poster,cover_alt_pt,cover_alt_en,credit,tags,sources,gallery,highlight,published_at';
const SLUG = /^[a-z0-9-]{1,80}$/;

export async function postsPublic(c) {
  const { env, json, err, sbReady, sbAll } = c;
  if (!sbReady(env)) return err(503, 'not_configured');
  const rows = await sbAll(env, 'vulcan_posts_public?select=' + POST_COLS + '&order=published_at.desc.nullslast,slug.asc');
  return json({ generated_at: new Date().toISOString(), posts: rows }, 200, { 'cache-control': 'public, max-age=120', 'access-control-allow-origin': '*' });
}

const cleanText = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');
const cleanArr = (v, n, max) => (Array.isArray(v) ? v.map((x) => cleanText(x, n)).filter(Boolean).slice(0, max) : []);
const cleanSources = (v) => (Array.isArray(v) ? v.slice(0, 20).map((s) => ({
  name: cleanText(s && s.name, 160), url: /^https:\/\//.test(String((s && s.url) || '')) ? String(s.url).slice(0, 500) : '',
  license: cleanText(s && s.license, 120), collected_at: cleanText(s && s.collected_at, 40),
})).filter((s) => s.name) : []);
const cleanCover = (v) => { const s = cleanText(v, 500); return /^(\/(img|videos|media)\/|up-[a-z0-9]{1,40}$|https:\/\/)/.test(s) ? s : ''; };
const cleanGallery = (v) => (Array.isArray(v) ? v : []).slice(0, 24).map((g) => ({
  src: cleanCover(g && g.src), alt_pt: cleanText((g && (g.alt_pt || g.alt)) || '', 300),
  credit: cleanText((g && g.credit) || '', 200), post: cleanText((g && g.post) || '', 500)
})).filter((g) => g.src);

export async function postsAdmin(c) {
  const { req, env, path, m, actor, json, err, readJson, sbJson, sbReady, placeAudit } = c;
  if (!path.startsWith('/api/admin/posts')) return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  if (path === '/api/admin/posts' && m === 'GET') {
    const one = c.url && c.url.searchParams ? c.url.searchParams.get('slug') : null;
    if (one && /^[a-z0-9-]{1,80}$/.test(one)) return json({ post: ((await sbJson(env, `vulcan_posts?slug=eq.${one}&select=*`)) || [])[0] || null });
    const rows = await sbJson(env, 'vulcan_posts?select=id,slug,status,title_pt,title_en,body_en,published_at,highlight,updated_by,updated_at&order=updated_at.desc&limit=300');
    return json({ posts: rows || [] });
  }
  if (path === '/api/admin/posts' && m === 'POST') {
    const b = await readJson(req, 120_000);
    if (!b) return err(400, 'bad_request');
    const slug = cleanText(b.slug, 80).toLowerCase();
    if (!SLUG.test(slug)) return err(400, 'bad_slug');
    const title_pt = cleanText(b.title_pt, 200), body_pt = typeof b.body_pt === 'string' ? b.body_pt.trim().slice(0, 20000) : '';
    if (!title_pt || !body_pt) return err(400, 'missing_fields');
    const row = {
      slug, status: ['draft', 'published', 'hidden'].includes(b.status) ? b.status : 'draft',
      title_pt, title_en: cleanText(b.title_en, 200) || null,
      excerpt_pt: cleanText(b.excerpt_pt, 400) || null, excerpt_en: cleanText(b.excerpt_en, 400) || null,
      body_pt, body_en: typeof b.body_en === 'string' && b.body_en.trim() ? b.body_en.trim().slice(0, 20000) : null,
      cover: cleanCover(b.cover) || null, video: cleanCover(b.video) || null, poster: cleanCover(b.poster) || null, gallery: cleanGallery(b.gallery),
      cover_alt_pt: cleanText(b.cover_alt_pt, 200) || null, cover_alt_en: cleanText(b.cover_alt_en, 200) || null,
      credit: cleanText(b.credit, 200) || null,
      tags: cleanArr(b.tags, 40, 12), sources: cleanSources(b.sources),
      highlight: b.highlight === true,
      published_at: b.status === 'published' ? (typeof b.published_at === 'string' && b.published_at ? b.published_at : new Date().toISOString()) : null,
      updated_by: actor, updated_at: new Date().toISOString(),
    };
    const before = await sbJson(env, `vulcan_posts?slug=eq.${esc(slug)}&select=*`);
    const out = await sbJson(env, 'vulcan_posts?on_conflict=slug', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify([row]) });
    await placeAudit(env, null, actor, 'post_save:' + slug, before && before[0], row);
    return json({ post: out[0] }, 201);
  }
  return err(405, 'method_not_allowed');
}
