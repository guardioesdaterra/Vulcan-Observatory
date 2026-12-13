// Anonymous likes. GET/POST /api/likes/<story|profile>/<id>. Stores only sha256(salt+token).
// Token = random id the browser keeps in localStorage (16-64 chars [A-Za-z0-9_-]); IP is only used
// as a salted hash for a KV rate-limit key, never stored in the DB.
const KINDS = new Set(['story', 'profile']);
const REF = /^[A-Za-z0-9_.:-]{1,100}$/;
const TOKEN = /^[A-Za-z0-9_-]{16,64}$/;
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function likesPublic(c) {
  const { req, env, path, m, url, json, err, sbReady, sb, readJson } = c;
  const mm = /^\/api\/likes\/([a-z]+)\/([^/]+)$/.exec(path);
  if (!mm) return null;
  if (m !== 'GET' && m !== 'POST') return err(405, 'method_not_allowed');
  const kind = mm[1]; let ref; try { ref = decodeURIComponent(mm[2]); } catch { return err(400, 'bad_id'); }
  if (!KINDS.has(kind)) return err(400, 'bad_kind');
  if (!REF.test(ref)) return err(400, 'bad_id');
  if (!sbReady(env)) return err(503, 'not_configured');
  const salt = env.LIKES_SALT || env.SESSION_SECRET;
  if (!salt) return err(503, 'not_configured');
  const hdr = { 'cache-control': 'no-store', 'access-control-allow-origin': '*' };
  const q = `kind=eq.${kind}&ref=eq.${encodeURIComponent(ref)}`;
  const count = async () => {
    const r = await sb(env, `vulcan_likes?select=token_hash&${q}&limit=1`, { headers: { prefer: 'count=exact', range: '0-0' } });
    if (!r.ok) throw new Error('supabase ' + r.status + ' vulcan_likes');
    return Number((r.headers.get('content-range') || '').split('/')[1]) || 0;
  };
  const hasLike = async (th) => ((await (await sb(env, `vulcan_likes?select=token_hash&${q}&token_hash=eq.${th}&limit=1`)).json()) || []).length > 0;

  let token = m === 'GET' ? url.searchParams.get('token') : null, wantLiked = true;
  if (m === 'POST') {
    const b = await readJson(req, 1024);
    if (!b) return err(400, 'bad_request');
    token = b.token;
    if (b.liked === false) wantLiked = false;
  }
  if (token != null && token !== '' && !TOKEN.test(String(token))) return err(400, 'bad_token');
  const th = token ? await sha(salt + ':tok:' + token) : null;

  if (m === 'GET') return json({ kind, id: ref, count: await count(), liked: th ? await hasLike(th) : false }, 200, hdr);

  if (!th) return err(400, 'bad_token');
  // rate limit: 30 writes/min per salted IP hash (KV key holds the hash, not the IP)
  const iph = (await sha(salt + ':ip:' + (req.headers.get('cf-connecting-ip') || 'unknown'))).slice(0, 32);
  const key = `rl:likes:${iph}:${Math.floor(Date.now() / 60000)}`;
  const n = Number((await env.ALLOW.get(key)) || 0) + 1;
  if (n > 30) return err(429, 'rate_limited');
  await env.ALLOW.put(key, String(n), { expirationTtl: 120 });

  if (wantLiked) {
    const r = await sb(env, 'vulcan_likes?on_conflict=kind,ref,token_hash', { method: 'POST', headers: { prefer: 'resolution=ignore-duplicates,return=minimal' }, body: JSON.stringify({ kind, ref, token_hash: th }) });
    if (!r.ok) throw new Error('supabase ' + r.status + ' vulcan_likes');
  } else {
    const r = await sb(env, `vulcan_likes?${q}&token_hash=eq.${th}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } });
    if (!r.ok) throw new Error('supabase ' + r.status + ' vulcan_likes');
  }
  return json({ kind, id: ref, count: await count(), liked: wantLiked }, 200, hdr);
}
