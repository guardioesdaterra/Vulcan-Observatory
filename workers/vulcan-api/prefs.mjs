// GET/PUT /api/me/prefs: bulletin preferences of the signed-in account. Body {home, visits[], weekly, monthly}.
const SLUGS = ['caldas', 'pocos-de-caldas', 'aguas-da-prata', 'andradas', 'santa-rita-de-caldas', 'sao-joao-da-boa-vista', 'ibitiura-de-minas', 'bandeira-do-sul', 'divinolandia', 'santo-antonio-do-jardim', 'botelhos', 'sao-sebastiao-da-grama', 'vargem-grande-do-sul'];
export async function prefsSession({ path, m, req, json, err, readJson, sbJson, sbReady, env, actor }) {
  if (path !== '/api/me/prefs') return null;
  if (m !== 'GET' && m !== 'PUT') return err(405, 'method_not_allowed');
  if (!sbReady(env)) return err(503, 'not_configured');
  const email = String(actor).toLowerCase();
  const hdr = { 'cache-control': 'no-store' };
  if (m === 'GET') {
    const rows = await sbJson(env, `vulcan_user_prefs?select=home,visits,weekly,monthly,email_consent,updated_at&email=eq.${encodeURIComponent(email)}&limit=1`);
    const r = rows?.[0];
    return json(r ? { home: r.home, visits: r.visits, weekly: r.weekly, monthly: r.monthly, email_consent: r.email_consent, updated_at: r.updated_at } : { home: '', visits: [], weekly: true, monthly: false, email_consent: false }, 200, hdr);
  }
  const b = await readJson(req, 2048);
  if (!b || typeof b !== 'object') return err(400, 'bad_request');
  const home = typeof b.home === 'string' ? b.home : '';
  if (home && !SLUGS.includes(home)) return err(400, 'bad_home');
  const visits = [...new Set(Array.isArray(b.visits) ? b.visits : [])];
  if (visits.some((v) => !SLUGS.includes(v))) return err(400, 'bad_visits');
  const row = { email, home, visits, weekly: b.weekly !== false, monthly: !!b.monthly, updated_at: new Date().toISOString() };
  // E-mail delivery needs an explicit yes (checkbox on /conta). Omitted = unchanged; turning both frequencies off also withdraws it.
  if (typeof b.email_consent === 'boolean') { row.email_consent = b.email_consent; if (b.email_consent) row.consent_at = row.updated_at; }
  if (!row.weekly && !row.monthly) row.email_consent = false;
  await sbJson(env, 'vulcan_user_prefs?on_conflict=email', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([row]) });
  return json({ home, visits, weekly: row.weekly, monthly: row.monthly, email_consent: row.email_consent ?? null, updated_at: row.updated_at }, 200, hdr);
}

// Public, token-only. GET shows a confirm page (no change, so mail scanners that prefetch links do nothing);
// POST (the button, or the mail client's one-click List-Unsubscribe-Post) turns e-mail off. No Origin needed.
const TOKEN = /^[0-9a-f]{64}$/;
const page = (title, body) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem;line-height:1.5"><h1 style="font-size:1.4rem">${title}</h1>${body}`, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
export async function unsubscribePublic({ req, env, path, m, url, err, sbJson, sbReady }) {
  if (path !== '/api/me/unsubscribe') return null;
  if (m !== 'GET' && m !== 'POST') return err(405, 'method_not_allowed');
  const t = url.searchParams.get('t') || '';
  if (!TOKEN.test(t)) return err(400, 'bad_token');
  if (!sbReady(env)) return err(503, 'not_configured');
  const rows = await sbJson(env, `vulcan_user_prefs?select=email&unsub_token=eq.${t}&limit=1`);
  if (!rows?.length) return err(404, 'not_found');
  if (m === 'GET') return page('Cancelar o boletim por e-mail', `<p>Você deixa de receber o boletim semanal e mensal do Observatório do Vulcão por e-mail.</p><form method="post"><button type="submit" style="font:inherit;padding:.6rem 1.2rem">Cancelar o envio</button></form>`);
  await sbJson(env, `vulcan_user_prefs?unsub_token=eq.${t}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ weekly: false, monthly: false, email_consent: false, updated_at: new Date().toISOString() }) });
  return page('Pronto', '<p>O boletim por e-mail foi cancelado. Você pode ligar de novo na página Conta do site.</p>');
}
