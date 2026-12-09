// Anonymous onboarding answers (interests, dock mode, city). Public POST upserts by the browser's anon_id; admin GET returns only aggregate counts.
import { hasPhone } from './events.mjs';

export const INTERESTS = ['mapa', 'agua', 'barragens', 'terras-raras', 'cidades', 'cultura', 'ciencia', 'historia', 'noticias', 'biblioteca', 'diretorio', 'canais', 'boletim', 'fauna'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function cleanOnboarding(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { error: 'bad_request' };
  if (b.v !== 1) return { error: 'bad_version' };
  if (typeof b.anon_id !== 'string' || !UUID.test(b.anon_id)) return { error: 'bad_anon_id' };
  if (!Array.isArray(b.interests) || b.interests.length > 14) return { error: 'bad_interests' };
  const interests = [...new Set(b.interests)];
  if (interests.some((x) => !INTERESTS.includes(x))) return { error: 'bad_interests' };
  if (!['dock', 'vulcao'].includes(b.dock_mode)) return { error: 'bad_dock_mode' };
  if (!['pt', 'en'].includes(b.locale)) return { error: 'bad_locale' };
  if (typeof b.completed !== 'boolean') return { error: 'bad_completed' };
  const steps = Number(b.steps_seen);
  if (!Number.isInteger(steps) || steps < 0 || steps > 20) return { error: 'bad_steps_seen' };
  let city = null;
  if (b.city != null && b.city !== '') {
    if (typeof b.city !== 'string' || b.city.length > 80) return { error: 'bad_city' };
    city = b.city.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
    if (hasPhone(city)) return { error: 'phone_not_allowed' };
  }
  return { row: { anon_id: b.anon_id.toLowerCase(), interests, dock_mode: b.dock_mode, city, locale: b.locale, completed: b.completed, steps_seen: steps } };
}

export async function onboardingPublic(c) {
  const { req, env, err, json, readJson, rateLimited, sb, sbReady } = c;
  if (!sbReady(env)) return err(503, 'not_configured');
  if (await rateLimited(req, env, 'onboarding', 30, 3600)) return err(429, 'rate_limited');
  const v = cleanOnboarding(await readJson(req, 4000));
  if (v.error) return err(400, v.error);
  const r = await sb(env, 'onboarding_events?on_conflict=anon_id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ ...v.row, updated_at: new Date().toISOString() }]) });
  if (!r.ok) return err(502, 'store_failed');
  return json({ ok: true });
}

export async function onboardingAdmin(c) {
  const { env, json, err, sbJson, sbReady } = c;
  if (!sbReady(env)) return err(503, 'not_configured');
  const rows = (await sbJson(env, 'onboarding_events?select=interests,dock_mode,completed,locale&limit=20000')) || [];
  const by_interest = {}, by_dock_mode = {}, by_locale = {};
  let completed = 0;
  for (const r of rows) {
    for (const i of r.interests || []) by_interest[i] = (by_interest[i] || 0) + 1;
    by_dock_mode[r.dock_mode] = (by_dock_mode[r.dock_mode] || 0) + 1;
    by_locale[r.locale] = (by_locale[r.locale] || 0) + 1;
    if (r.completed) completed++;
  }
  return json({ total: rows.length, completed, by_interest, by_dock_mode, by_locale });
}
