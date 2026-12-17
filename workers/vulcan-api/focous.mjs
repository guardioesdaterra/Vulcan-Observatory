// FOCOUS identity registry: encrypted vault sync + public npub index of the plateau.
// The server only ever stores the vault blob sealed in the browser
// (PBKDF2 + AES-GCM). A plaintext nsec is rejected, never stored, never logged.
const NPUB = /^npub1[023456789acdefghjklmnpqrstuvwxyz]{58}$/;
const PUBKEY = /^[0-9a-f]{64}$/;
const SLUG = /^[a-z0-9-]{1,80}$/;
const B64 = /^[A-Za-z0-9+/]+={0,2}$/;

function cleanProfile(b) {
  const p = b && typeof b === 'object' ? b : {};
  const name = String(p.name || '').trim().slice(0, 80);
  const about = String(p.about || '').trim().slice(0, 500);
  let picture = '';
  if (p.picture) {
    try {
      const u = new URL(String(p.picture));
      if (u.protocol === 'https:') picture = u.toString().slice(0, 500);
    } catch { /* picture inválida vira vazia */ }
  }
  // Diretório é opt-in: só entra no índice público quem marcou explicitamente.
  return { name, about, picture, listed: p.listed === true };
}

function validVault(v) {
  return Boolean(v) && typeof v === 'object' && v.v === 1
    && typeof v.salt === 'string' && v.salt.length <= 64 && B64.test(v.salt)
    && typeof v.iv === 'string' && v.iv.length <= 64 && B64.test(v.iv)
    && typeof v.data === 'string' && v.data.length <= 512 && B64.test(v.data);
}

const publicRow = (r) => ({
  npub: r.npub,
  pubkey: r.pubkey,
  name: r.profile?.name || '',
  about: r.profile?.about || '',
  picture: r.profile?.picture || '',
  person_slug: r.person_slug || '',
  updated_at: r.updated_at,
});

// Public index: every npub registered from the plateau. No email, no vault.
export async function focousPublic({ path, m, url, json, err, sbJson, sbReady, env }) {
  if (path !== '/api/focous/npubs') return null;
  if (m !== 'GET') return err(405, 'method_not_allowed');
  if (!sbReady(env)) return err(503, 'not_configured');
  const q = String(url.searchParams.get('q') || '').trim().toLowerCase().slice(0, 80);
  const rows = await sbJson(env, 'vulcan_focous_identities?select=npub,pubkey,profile,person_slug,updated_at&order=updated_at.desc&limit=500') || [];
  // Só perfis que escolheram aparecer no diretório. O cofre cifrado de quem
  // não marcou continua sincronizado para a própria conta, fora do índice.
  const all = rows.filter((r) => r.profile?.listed === true).map(publicRow);
  const filtered = q
    ? all.filter((r) => r.name.toLowerCase().includes(q) || r.npub.includes(q) || r.person_slug.includes(q))
    : all;
  return json({ npubs: filtered.slice(0, 200), total: all.length }, 200, { 'cache-control': 'public, max-age=60' });
}

// Session routes: the signed-in account's own encrypted vault.
export async function focousSession({ path, m, req, json, err, readJson, sbJson, sbReady, env, actor }) {
  if (path !== '/api/me/focous-vault') return null;
  if (!sbReady(env)) return err(503, 'not_configured');
  const email = String(actor).toLowerCase();
  const hdr = { 'cache-control': 'no-store' };
  if (m === 'GET') {
    const rows = await sbJson(env, `vulcan_focous_identities?select=npub,pubkey,vault,profile,person_slug,updated_at&email=eq.${encodeURIComponent(email)}&limit=1`);
    const r = rows?.[0];
    return json(r ? { npub: r.npub, pubkey: r.pubkey, vault: r.vault, profile: r.profile, person_slug: r.person_slug || '', updated_at: r.updated_at } : { npub: null }, 200, hdr);
  }
  if (m === 'DELETE') {
    await sbJson(env, `vulcan_focous_identities?email=eq.${encodeURIComponent(email)}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } });
    return json({ ok: true }, 200, hdr);
  }
  if (m !== 'PUT') return err(405, 'method_not_allowed');
  const b = await readJson(req, 4096);
  if (!b || typeof b !== 'object') return err(400, 'bad_request');
  // Hard line: a secret key in plaintext never reaches storage.
  if ('nsec' in b || 'secretKey' in b || 'secret' in b || 'privateKey' in b) return err(400, 'secret_not_accepted');
  if (!NPUB.test(String(b.npub || ''))) return err(400, 'bad_npub');
  if (!PUBKEY.test(String(b.pubkey || ''))) return err(400, 'bad_pubkey');
  if (!validVault(b.vault)) return err(400, 'bad_vault');
  const slug = String(b.person_slug || '').trim().toLowerCase();
  if (slug && !SLUG.test(slug)) return err(400, 'bad_slug');
  const row = {
    email,
    npub: b.npub,
    pubkey: b.pubkey,
    vault: b.vault,
    profile: cleanProfile(b.profile),
    person_slug: slug,
    updated_at: new Date().toISOString(),
  };
  await sbJson(env, 'vulcan_focous_identities?on_conflict=email', {
    method: 'POST',
    headers: { prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([row]),
  });
  return json({ npub: row.npub, pubkey: row.pubkey, profile: row.profile, person_slug: slug, updated_at: row.updated_at }, 200, hdr);
}
