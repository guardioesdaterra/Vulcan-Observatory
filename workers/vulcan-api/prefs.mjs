// GET/PUT /api/me/prefs: bulletin preferences of the signed-in account. Body {home, visits[], weekly, monthly}.
const SLUGS = ['caldas', 'pocos-de-caldas', 'aguas-da-prata', 'andradas', 'santa-rita-de-caldas', 'sao-joao-da-boa-vista', 'ibitiura-de-minas'];
export async function prefsSession({ path, m, req, json, err, readJson, sbJson, sbReady, env, actor }) {
  if (path !== '/api/me/prefs') return null;
  if (m !== 'GET' && m !== 'PUT') return err(405, 'method_not_allowed');
  if (!sbReady(env)) return err(503, 'not_configured');
  const email = String(actor).toLowerCase();
  const hdr = { 'cache-control': 'no-store' };
  if (m === 'GET') {
    const rows = await sbJson(env, `vulcan_user_prefs?select=home,visits,weekly,monthly,updated_at&email=eq.${encodeURIComponent(email)}&limit=1`);
    const r = rows?.[0];
    return json(r ? { home: r.home, visits: r.visits, weekly: r.weekly, monthly: r.monthly, updated_at: r.updated_at } : { home: '', visits: [], weekly: true, monthly: false }, 200, hdr);
  }
  const b = await readJson(req, 2048);
  if (!b || typeof b !== 'object') return err(400, 'bad_request');
  const home = typeof b.home === 'string' ? b.home : '';
  if (home && !SLUGS.includes(home)) return err(400, 'bad_home');
  const visits = [...new Set(Array.isArray(b.visits) ? b.visits : [])];
  if (visits.some((v) => !SLUGS.includes(v))) return err(400, 'bad_visits');
  const row = { email, home, visits, weekly: b.weekly !== false, monthly: !!b.monthly, updated_at: new Date().toISOString() };
  await sbJson(env, 'vulcan_user_prefs?on_conflict=email', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([row]) });
  return json({ home, visits, weekly: row.weekly, monthly: row.monthly, updated_at: row.updated_at }, 200, hdr);
}
