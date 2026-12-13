// Suggested edits to place pages: validation and sanitising, shared by the Worker routes, the admin screen and tests.
// Nothing here trusts the client: every field is rebuilt from an allow-list, text is plain text only (tags and angle brackets removed),
// URLs are https only, and a layout document goes through the same cleaner as the visual editor (layout-core.mjs).
import { cleanDoc } from './layout-core.mjs';

export const KINDS = ['agente_cultural', 'espaco_cultural', 'ponto_turistico', 'nascente', 'outro'];
export const LIMITS = { name: 160, city: 120, url: 500, description: 2000, community: 300, note: 600, contact: 200, layoutBytes: 120_000, layoutHtml: 20_000, layoutEls: 40 };
// Extra, human facts a visitor may add (shown under "Informações da comunidade" on the page). Key -> max length.
export const COMMUNITY = { endereco: 200, horario: 200, telefone: 40, instagram: 60, acessibilidade: 200, como_chegar: 300, atividades: 300, links: 500 };
// Community fields that accept a LIST of values (site links, Instagram handles, phones): the contributor can add as
// many as the per-field cap. A single string is still accepted and stored as a one-item list (old clients stay valid).
export const MULTI = { telefone: 5, instagram: 10, links: 50 };
export const FIELD_KEYS = ['name', 'kind', 'city', 'lat', 'lon', 'url', 'description'];

// Plain text: control characters out, HTML tags out, any leftover angle bracket out. Newlines kept only when asked.
export function plain(v, max, { multiline = false } = {}) {
  if (typeof v !== 'string') return '';
  let s = v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2028\u2029]/g, '');
  s = s.replace(/<\/?[a-zA-Z!?][^>]*>?/g, ' ').replace(/[<>]/g, '');
  s = multiline ? s.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}
export function httpsUrl(v) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) return '';
  if (s.length > LIMITS.url || /[\s\u0000-\u001f]/.test(s)) return null;
  try { const u = new URL(s); if (u.protocol !== 'https:' || u.username || u.password) return null; return u.toString(); } catch { return null; }
}
const numOrNull = (v) => (v === '' || v === null || v === undefined ? null : Number.isFinite(Number(v)) ? Number(v) : NaN);
const same = (a, b) => {
  const av = a ?? null, bv = b ?? null;
  if (av !== null && bv !== null && (typeof av === 'object' || typeof bv === 'object')) return JSON.stringify(av) === JSON.stringify(bv);
  return av === bv;
};

// Sanitise one community value. Returns the clean string ('' when empty) or { error }.
function cleanCommunityValue (k, raw) {
  let v = plain(String(raw ?? ''), COMMUNITY[k]);
  if (!v) return '';
  if (k === 'telefone' && !/^[0-9 ()+.\-]{6,40}$/.test(v)) return { error: 'bad_phone' };
  if (k === 'instagram') { v = v.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?#].*$/, '').replace(/^@/, ''); if (!/^[a-zA-Z0-9._]{1,30}$/.test(v)) return { error: 'bad_instagram' }; v = '@' + v; }
  if (k === 'links') { const u = httpsUrl(v); if (u === null) return { error: 'bad_url' }; v = u; }
  return v;
}

export function communityOf(place) {
  const c = place && place.tags && typeof place.tags === 'object' ? place.tags.community : null;
  return c && typeof c === 'object' && !Array.isArray(c) ? c : {};
}

// input: what the visitor sent (any shape). cur: the live place row. Returns { changes, base } holding only fields that differ, or { error }.
export function cleanFieldChanges(input, cur, { keepSame = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'bad_changes' };
  const changes = {}, base = {};
  const put = (k, v, old) => { if (keepSame || !same(v, old ?? null)) { changes[k] = v; base[k] = old ?? null; } };
  if ('name' in input) { const v = plain(input.name, LIMITS.name); if (v.length < 2) return { error: 'bad_name' }; put('name', v, cur.name); }
  if ('kind' in input) { if (!KINDS.includes(input.kind)) return { error: 'bad_kind' }; put('kind', input.kind, cur.kind); }
  if ('city' in input) { const v = plain(input.city, LIMITS.city); put('city', v || null, cur.city); }
  for (const k of ['lat', 'lon']) {
    if (!(k in input)) continue;
    const v = numOrNull(input[k]);
    if (Number.isNaN(v) || (v !== null && Math.abs(v) > (k === 'lat' ? 90 : 180))) return { error: 'bad_coords' };
    put(k, v === null ? null : Math.round(v * 1e6) / 1e6, cur[k]);
  }
  if ('url' in input) { const v = httpsUrl(String(input.url ?? '')); if (v === null) return { error: 'bad_url' }; put('url', v || null, cur.url); }
  if ('description' in input) { const v = plain(String(input.description ?? ''), LIMITS.description, { multiline: true }); put('description', v || null, cur.description); }
  if (input.community !== undefined) {
    if (!input.community || typeof input.community !== 'object' || Array.isArray(input.community)) return { error: 'bad_community' };
    const old = communityOf(cur), cc = {}, cb = {};
    for (const [k, raw] of Object.entries(input.community)) {
      if (!(k in COMMUNITY)) return { error: 'bad_community' };
      if (k in MULTI && Array.isArray(raw)) {
        if (raw.length > MULTI[k]) return { error: 'too_many:' + k };
        const out = [];
        for (const item of raw) {
          const r = cleanCommunityValue(k, item);
          if (typeof r === 'object') return r;
          if (r) out.push(r);
        }
        const v = out.length ? out : null;
        if (keepSame || !same(v, old[k] ?? null)) { cc[k] = v; cb[k] = old[k] ?? null; }
        continue;
      }
      const r = cleanCommunityValue(k, raw);
      if (typeof r === 'object') return r;
      if (keepSame || !same(r || null, old[k] ?? null)) { cc[k] = r || null; cb[k] = old[k] ?? null; }
    }
    if (Object.keys(cc).length) { changes.community = cc; base.community = cb; }
  }
  if (!Object.keys(changes).length) return { error: 'no_change' };
  return { changes, base };
}

// Layout suggestion: same cleaner as the editor, with tighter limits for public submissions. flags lists what the admin must look at.
export function cleanLayoutSuggestion(doc, baseDoc) {
  if (!doc || typeof doc !== 'object') return { error: 'bad_doc' };
  const v = cleanDoc(doc);
  if (v.error) return { error: v.error };
  if (JSON.stringify(v.doc).length > LIMITS.layoutBytes) return { error: 'too_large' };
  if (v.doc.els.length > LIMITS.layoutEls) return { error: 'too_many_elements' };
  const flags = [];
  for (const e of v.doc.els) {
    if (e.type === 'html') { if ((e.props.html || '').length > LIMITS.layoutHtml) return { error: 'html_too_large' }; if (!flags.includes('has_html')) flags.push('has_html'); }
    if (e.type === 'embed' && !flags.includes('has_embed')) flags.push('has_embed');
  }
  const emptyBase = { v: 1, els: [], bg: { color: 'none', img: '', shade: 0, replace: false, hideCard: false } };
  const b = baseDoc ? cleanDoc(baseDoc).doc || emptyBase : emptyBase;
  if (JSON.stringify(b) === JSON.stringify(v.doc)) return { error: 'no_change' };
  return { doc: v.doc, flags, base: b };
}

export const placeScope = (id) => 'page:lugar:' + id;
