// Admin uploads for the hero image picker. Bytes go to the Supabase Storage bucket "vulcan-hero" (service key, never anon), metadata to vulcan_hero_images.
// The browser resizes and compresses first; the Worker still checks size and the real file signature. Every change is audited.
const MAX = 1572864, BUCKET = 'vulcan-hero';
const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
export function sniff(b) {
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  return null;
}
const rid = () => 'up-' + [...crypto.getRandomValues(new Uint8Array(6))].map((x) => (x % 36).toString(36)).join('');
const COLS = 'id,url,mime,bytes,width,height,credit,alt_pt,alt_en,created_by,created_at';
export async function heroImages(req, env, path, m, actor, h) {
  const { sb, sbJson, placeAudit, json, err, clean, esc } = h;
  const store = (p) => `${env.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/${BUCKET}/${p}`;
  const key = { apikey: env.SUPABASE_SERVICE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` };
  if (path === '/api/admin/hero-images' && m === 'GET') {
    const imgs = (await sbJson(env, `vulcan_hero_images?select=${COLS}&order=created_at.desc`)) || [];
    const used = (await sbJson(env, 'vulcan_hero_slides?select=id,img&img=like.up-*')) || [];
    return json({ images: imgs.map((i) => ({ ...i, used_by: used.filter((s) => s.img === i.id).map((s) => s.id) })), max_bytes: MAX });
  }
  if (path === '/api/admin/hero-images' && m === 'POST') {
    if (Number(req.headers.get('content-length') || 0) > MAX + 20000) return err(413, 'too_large');
    let f; try { f = await req.formData(); } catch { return err(400, 'bad_request'); }
    const file = f.get('file');
    if (!file || typeof file === 'string') return err(400, 'file_required');
    if (file.size > MAX) return err(413, 'too_large');
    if (file.size < 2000) return err(400, 'too_small');
    const buf = new Uint8Array(await file.arrayBuffer());
    const mime = sniff(buf);
    if (!mime) return err(415, 'bad_type');
    const w = Math.round(Number(f.get('width'))) || null, hh = Math.round(Number(f.get('height'))) || null;
    if ((w && (w < 400 || w > 6000)) || (hh && (hh < 300 || hh > 6000))) return err(400, 'bad_dimensions');
    const id = rid(), p = `${id}.${EXT[mime]}`;
    const up = await fetch(store(p), { method: 'POST', headers: { ...key, 'content-type': mime, 'cache-control': 'max-age=31536000', 'x-upsert': 'false' }, body: buf });
    if (!up.ok) return err(502, 'storage');
    const row = { id, path: p, url: `${env.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/${BUCKET}/${p}`, mime, bytes: buf.length, width: w, height: hh,
      credit: clean(f.get('credit'), 160) || null, alt_pt: clean(f.get('alt_pt'), 200) || null, alt_en: clean(f.get('alt_en'), 200) || null, created_by: actor };
    const out = await sbJson(env, 'vulcan_hero_images', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify([row]) });
    if (!out) { await fetch(store(p), { method: 'DELETE', headers: key }); return err(502, 'upstream'); }
    await placeAudit(env, null, actor, 'hero_image_upload:' + id, null, { ...row, url: undefined });
    return json({ image: { ...out[0], used_by: [] } }, 201);
  }
  const mm = /^\/api\/admin\/hero-images\/(up-[a-z0-9]{6,20})$/.exec(path);
  if (!mm) return err(404, 'not_found');
  const id = mm[1];
  const before = ((await sbJson(env, `vulcan_hero_images?id=eq.${esc(id)}&select=*`)) || [])[0];
  if (!before) return err(404, 'not_found');
  if (m === 'PATCH') {
    const b = await req.json().catch(() => null);
    if (!b) return err(400, 'bad_request');
    const patch = { credit: clean(b.credit, 160) || null, alt_pt: clean(b.alt_pt, 200) || null, alt_en: clean(b.alt_en, 200) || null };
    const out = await sbJson(env, `vulcan_hero_images?id=eq.${esc(id)}`, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(patch) });
    await placeAudit(env, null, actor, 'hero_image_edit:' + id, before, patch);
    return json({ image: out && out[0] });
  }
  if (m === 'DELETE') {
    const used = (await sbJson(env, `vulcan_hero_slides?img=eq.${esc(id)}&select=id`)) || [];
    if (used.length) return json({ error: 'in_use', used_by: used.map((s) => s.id) }, 409);
    const d = await fetch(store(before.path), { method: 'DELETE', headers: key });
    if (!d.ok && d.status !== 404) return err(502, 'storage');
    const r = await sb(env, `vulcan_hero_images?id=eq.${esc(id)}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } });
    if (!r.ok) return err(502, 'upstream');
    await placeAudit(env, null, actor, 'hero_image_delete:' + id, before, null);
    return json({ ok: true });
  }
  return err(405, 'method_not_allowed');
}
