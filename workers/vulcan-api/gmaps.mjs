// Admin review of Google Maps candidates (public/data/gmaps-candidates.json, scraped weekly).
// GET  /api/admin/gmaps/candidates           -> the weekly gmaps-candidates.json relayed
// GET  /api/admin/gmaps/decisions            -> [{place_id, decision, vulcan_place_id, decided_by, decided_at}]
// POST /api/admin/gmaps/approve  {place_id, name, kind, city, lat, lon, url}  -> creates the place (source Google Maps, link kept)
// POST /api/admin/gmaps/discard  {place_id}
// POST /api/admin/gmaps/undo     {place_id}  (back to the queue; an approved place is hidden, not deleted)
const KINDS = ['espaco_cultural', 'ponto_turistico', 'nascente'];
const CITIES = ['Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas', 'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiúra de Minas', 'Bandeira do Sul', 'Divinolândia', 'Santo Antônio do Jardim', 'Botelhos', 'São Sebastião da Grama', 'Vargem Grande do Sul'];
const PID = /^[A-Za-z0-9_-]{5,200}$/;
export async function gmapsAdmin({ req, env, path, m, actor, json, err, readJson, sbJson, sbReady, placeAudit, mirror, clean, esc }) {
  if (!path.startsWith('/api/admin/gmaps/')) return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  const act = path.slice('/api/admin/gmaps/'.length);
  if (act === 'candidates' && m === 'GET') { // the admin page can't reach raw.githubusercontent.com (CSP), so the Worker relays the generated file
    const r = await fetch('https://raw.githubusercontent.com/guardioesdaterra/Vulcan-Observatory/platform/public/data/gmaps-candidates.json', { cf: { cacheTtl: 300 } }).catch(() => null)
    return r?.ok ? json(await r.json()) : err(502, 'candidates unavailable')
  }
  if (act === 'decisions' && m === 'GET') return json({ rows: await sbJson(env, 'vulcan_gmaps_decisions?select=place_id,decision,vulcan_place_id,decided_by,decided_at&limit=5000') });
  if (m !== 'POST' || !['approve', 'discard', 'undo'].includes(act)) return err(404, 'not_found');
  const b = await readJson(req, 4000);
  if (!b || !PID.test(String(b.place_id || ''))) return err(400, 'bad_request');
  const pid = String(b.place_id), key = 'gmaps:' + pid, now = new Date().toISOString();
  const existing = (await sbJson(env, `vulcan_gmaps_decisions?select=decision,vulcan_place_id&place_id=eq.${esc(pid)}&limit=1`))?.[0];
  const save = (decision, vid) => sbJson(env, 'vulcan_gmaps_decisions?on_conflict=place_id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ place_id: pid, decision, vulcan_place_id: vid ?? null, decided_by: actor, decided_at: now }]) });
  if (act === 'discard') { await save('discarded', existing?.vulcan_place_id); return json({ ok: true, decision: 'discarded' }); }
  if (act === 'undo') {
    if (existing?.vulcan_place_id) {
      const out = await sbJson(env, `vulcan_places?id=eq.${esc(existing.vulcan_place_id)}`, { method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify({ status: 'hidden', updated_at: now }) });
      if (out?.[0]) { await mirror(env, out[0]); await placeAudit(env, out[0].id, actor, 'gmaps_undo', null, { status: 'hidden' }); }
    }
    await sbJson(env, `vulcan_gmaps_decisions?place_id=eq.${esc(pid)}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } });
    return json({ ok: true, decision: null });
  }
  // approve
  const kind = clean(b.kind, 40), name = clean(b.name, 160), city = clean(b.city, 120);
  const lat = Number(b.lat), lon = Number(b.lon);
  if (!KINDS.includes(kind) || name.length < 2 || !CITIES.includes(city) || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return err(400, 'missing_fields');
  let link = ''; try { const u = new URL(String(b.url)); if (u.hostname.endsWith('google.com') && u.pathname.startsWith('/maps')) link = u.toString().slice(0, 500); } catch { /* below */ }
  if (!link) return err(400, 'bad_maps_link');
  const src = { system: 'Google Maps', external_id: pid, url: link, license: null, collected_at: clean(b.collected_at, 10) || now.slice(0, 10) };
  const row = { import_key: key, kind, name, city, scope: 'plateau', lat, lon, url: null, description: null, tags: { gmaps: { category: clean(b.gmaps_category, 80) || null } }, sources: [src], status: 'approved', audit: 'reviewed', origin: 'admin', verified: false, reviewed_by: actor, reviewed_at: now };
  const out = await sbJson(env, 'vulcan_places?on_conflict=import_key', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify([row]) });
  const mir = await mirror(env, out[0]);
  await placeAudit(env, out[0].id, actor, 'gmaps_approve', null, { ...row, mirror: mir });
  await save('approved', out[0].id);
  return json({ ok: true, decision: 'approved', place: out[0] }, 201);
}
