// Visual layouts (hero shell, one canvas per highlight, later entity pages): validation and sanitising, shared by the Worker routes and tests.
// Nothing here trusts the client. Every field is rebuilt from an allow-list; unknown keys are dropped.
// Custom HTML/JS is stored as an opaque string and is only ever rendered inside a sandboxed iframe (see components/layout/LayoutStage.vue).

export const LIMITS = { elements: 60, docBytes: 240_000, text: 600, html: 60_000, svg: 60_000, url: 600, name: 60 };
export const SCOPE_RE = /^(hero:shell|hero:slide:[a-z0-9-]{1,40}|page:[a-z0-9_]{1,24}:[a-zA-Z0-9_-]{1,64}|ui:(culture-panel|ornaments|header|home-sections|page-sections:(mapa|explorar|posts|fontes|soberania|jornal|sobre)))$/;
export const TYPES = ['text', 'image', 'svg', 'video', 'gif', 'button', 'shape', 'embed', 'html'];
export const COLORS = { ink: 1, lava: 1, lava2: 1, dark: 1, paper: 1, mute: 1, none: 1 };
export const FONTS = { serif: 1, sans: 1, mono: 1, display: 1 };
export const ANIMS = { none: 1, fade: 1, rise: 1, zoom: 1, slide: 1 };
export const SHAPES = { rect: 1, round: 1, circle: 1, line: 1 };
// Third-party embeds are shown in their own origin inside a sandboxed iframe; anything else is refused.
export const EMBED_HOSTS = ['www.youtube-nocookie.com', 'www.youtube.com', 'player.vimeo.com', 'www.openstreetmap.org', 'open.spotify.com', 'w.soundcloud.com', 'www.google.com', 'commons.wikimedia.org', 'archive.org'];

const NUM = (v, min, max, d = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 100) / 100)) : d; };
const STR = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, max) : '');
const LINE = (v, max) => STR(v, max).replace(/[\r\n]+/g, ' ').trim();

// A URL is https, or a site-relative path, or a site image id / upload id. Never javascript:, data: (except raster images), blob: or protocol-relative.
export function safeUrl(v, { allowId = false, allowHash = false } = {}) {
  const s = LINE(v, LIMITS.url);
  if (!s) return '';
  if (allowId && /^(img|up):[a-zA-Z0-9_.-]{1,80}$/.test(s)) return s;
  if (allowId && /^up-[a-zA-Z0-9]{1,40}$/.test(s)) return s;
  if (allowHash && /^#[a-zA-Z0-9_-]{1,60}$/.test(s)) return s;
  if (/^\/(?!\/)[^\s\\]*$/.test(s)) return s;
  try { const u = new URL(s); if (u.protocol === 'https:' && !u.username && !u.password) return u.toString().slice(0, LIMITS.url); } catch { /* fall through */ }
  return '';
}
export function embedUrl(v) {
  const s = safeUrl(v);
  if (!/^https:/.test(s)) return '';
  try { return EMBED_HOSTS.includes(new URL(s).hostname) ? s : ''; } catch { return ''; }
}

// SVG: stored as markup, shown only through <img src="data:image/svg+xml,...">, where scripts never run. This check still rejects active content so a stored file is clean everywhere.
export function cleanSvg(v) {
  const s = STR(v, LIMITS.svg).trim();
  if (!/^(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(s) || !/<\/svg>\s*$/i.test(s)) return '';
  if (/<\s*(script|foreignObject|iframe|object|embed|audio|video|link|meta|base|style|animate|set|handler|a\b)/i.test(s)) return '';
  if (/\son[a-z]+\s*=/i.test(s) || /javascript:/i.test(s) || /<!(DOCTYPE|ENTITY)/i.test(s) || /data:\s*text/i.test(s)) return '';
  if (/(?:xlink:)?href\s*=\s*["'](?!#)/i.test(s)) return '';
  if (/url\(\s*["']?(?!#)/i.test(s)) return '';
  return s;
}

function box(b, def) {
  b = b && typeof b === 'object' ? b : {};
  return { x: NUM(b.x, -100, 200, def.x), y: NUM(b.y, -100, 200, def.y), w: NUM(b.w, 0.5, 300, def.w), h: NUM(b.h, 0.5, 300, def.h), r: NUM(b.r, -360, 360, 0), fs: NUM(b.fs, 0.4, 40, def.fs ?? 2), hide: b.hide === true };
}

function cleanProps(type, p) {
  p = p && typeof p === 'object' ? p : {};
  const o = {
    text_pt: STR(p.text_pt, LIMITS.text), text_en: STR(p.text_en, LIMITS.text),
    font: FONTS[p.font] ? p.font : 'sans', weight: [300, 400, 500, 600, 700, 800].includes(Number(p.weight)) ? Number(p.weight) : 400,
    align: ['left', 'center', 'right'].includes(p.align) ? p.align : 'left', color: COLORS[p.color] ? p.color : 'ink', bg: COLORS[p.bg] ? p.bg : 'none',
    radius: NUM(p.radius, 0, 100, 0), opacity: NUM(p.opacity, 0, 1, 1), border: p.border === true, upper: p.upper === true, lh: NUM(p.lh, 0.8, 2.4, 1.2), ls: NUM(p.ls, -0.1, 0.6, 0),
    anim: ANIMS[p.anim] ? p.anim : 'none', delay: NUM(p.delay, 0, 5, 0),
    href: safeUrl(p.href, { allowHash: true }), ext: p.ext === true,
    alt_pt: LINE(p.alt_pt, 200), alt_en: LINE(p.alt_en, 200),
  };
  if (type === 'image' || type === 'gif') { o.src = safeUrl(p.src, { allowId: true }); o.fit = p.fit === 'contain' ? 'contain' : 'cover'; o.credit = LINE(p.credit, 160); }
  if (type === 'video') { o.src = safeUrl(p.src); o.poster = safeUrl(p.poster, { allowId: true }); o.autoplay = p.autoplay !== false; o.loop = p.loop !== false; o.muted = true; o.controls = p.controls === true; o.fit = p.fit === 'contain' ? 'contain' : 'cover'; }
  if (type === 'svg') o.svg = cleanSvg(p.svg);
  if (type === 'shape') o.shape = SHAPES[p.shape] ? p.shape : 'rect';
  if (type === 'embed') { o.src = embedUrl(p.src); o.title = LINE(p.title, 120); }
  if (type === 'html') o.html = STR(p.html, LIMITS.html);
  return o;
}

export function cleanElement(e) {
  if (!e || typeof e !== 'object' || !TYPES.includes(e.type)) return null;
  const id = /^[a-z0-9_-]{1,24}$/.test(e.id) ? e.id : null;
  if (!id) return null;
  const dd = { x: 10, y: 10, w: 30, h: 12 };
  return { id, type: e.type, name: LINE(e.name, LIMITS.name), z: Math.round(NUM(e.z, -1000, 1000, 0)), locked: e.locked === true, d: box(e.d, dd), m: e.m && typeof e.m === 'object' ? box(e.m, dd) : null, props: cleanProps(e.type, e.props) };
}

// Whole document. bg is the background layer of the shell (or a slide): colour token, image (site id or https), optional overlay strength.
export function cleanDoc(doc) {
  if (!doc || typeof doc !== 'object') return { error: 'bad_doc' };
  if (JSON.stringify(doc).length > LIMITS.docBytes) return { error: 'too_large' };
  const els = Array.isArray(doc.els) ? doc.els : [];
  if (els.length > LIMITS.elements) return { error: 'too_many_elements' };
  const seen = new Set(), out = [];
  for (const raw of els) {
    const e = cleanElement(raw);
    if (!e) return { error: 'bad_element' };
    if (seen.has(e.id)) return { error: 'duplicate_id' };
    seen.add(e.id); out.push(e);
  }
  const bg = doc.bg && typeof doc.bg === 'object' ? { color: COLORS[doc.bg.color] ? doc.bg.color : 'none', img: safeUrl(doc.bg.img, { allowId: true }), shade: NUM(doc.bg.shade, 0, 1, 0), replace: doc.bg.replace === true, hideCard: doc.bg.hideCard === true } : { color: 'none', img: '', shade: 0, replace: false };
  return { doc: { v: 1, els: out, bg } };
}

// ---------- ui:* scopes: editable overrides of built-in UI (site-config keys culture-panel, ornaments, header) ----------
// Small settings documents rebuilt from an allow-list. An empty document means "no overrides, use the built-in defaults".
export const PAGE_ROUTES = ['mapa', 'explorar', 'posts', 'fontes', 'soberania', 'jornal', 'sobre'];
export const UI_SCOPES = ['ui:culture-panel', 'ui:ornaments', 'ui:header', 'ui:home-sections', ...PAGE_ROUTES.map((r) => 'ui:page-sections:' + r)];
const isSections = (scope) => scope === 'ui:home-sections' || scope.startsWith('ui:page-sections:');
export const isUiScope = (scope) => typeof scope === 'string' && scope.startsWith('ui:');
const BLOCK_KEYS = ['pontos_cultura', 'espacos', 'turismo', 'coletivos'];
const SPRITES = ['casc_a', 'casc_b', 'grove_a', 'grove_b', 'ipe', 'serra'];
const IMG = (v) => safeUrl(v, { allowId: true });
const LNK = (v) => safeUrl(v, { allowHash: true });
const ORD = (v) => (Number.isFinite(Number(v)) ? Math.min(999, Math.max(0, Math.round(Number(v)))) : 0);
const INT = (v, min, max, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : d; };
const list = (a, max) => (Array.isArray(a) ? a.slice(0, max) : []);
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

export function emptyUiDoc(scope) {
  if (scope === 'ui:culture-panel') return { blocks: [] };
  if (scope === 'ui:ornaments') return {};
  if (scope === 'ui:header') return {};
  if (UI_SCOPES.includes(scope) && isSections(scope)) return { sections: [] };
  return null;
}

export function cleanUiDoc(scope, doc) {
  if (!UI_SCOPES.includes(scope)) return { error: 'bad_scope' };
  if (!isObj(doc)) return { error: 'bad_doc' };
  if (JSON.stringify(doc).length > 32_000) return { error: 'too_large' };
  if (scope === 'ui:culture-panel') {
    const seen = new Set(), blocks = [];
    for (const b of list(doc.blocks, BLOCK_KEYS.length)) {
      if (!isObj(b) || !BLOCK_KEYS.includes(b.key)) return { error: 'bad_block_key' };
      if (seen.has(b.key)) return { error: 'duplicate_block' }; seen.add(b.key);
      const o = { key: b.key, hidden: b.hidden === true, order: ORD(b.order), span: INT(b.span, 1, 6, 6), card_w: b.card_w === 0 ? 0 : INT(b.card_w, 120, 480, 0) };
      if (b.title_pt != null) o.title_pt = LINE(b.title_pt, 120);
      if (b.title_en != null) o.title_en = LINE(b.title_en, 120);
      o.items = list(b.items, 150).filter((x) => isObj(x) && LINE(x.name, 160)).map((x) => {
        const it = { name: LINE(x.name, 160), hidden: x.hidden === true, order: ORD(x.order), size: INT(x.size, 1, 3, 1) };
        if (x.img != null) it.img = IMG(x.img); if (x.credit != null) it.credit = LINE(x.credit, 160);
        if (x.desc != null) it.desc = STR(x.desc, LIMITS.text); if (x.href != null) it.href = LNK(x.href);
        return it;
      });
      o.extra = list(b.extra, 60).filter((x) => isObj(x) && LINE(x.name, 160)).map((x) => ({ name: LINE(x.name, 160), city: LINE(x.city, 80), desc: STR(x.desc, LIMITS.text), href: LNK(x.href), img: IMG(x.img), credit: LINE(x.credit, 160) }));
      blocks.push(o);
    }
    return { doc: { blocks } };
  }
  if (isSections(scope)) {
    const seen = new Set(), sections = [];
    if (doc.sections != null && !Array.isArray(doc.sections)) return { error: 'bad_doc' };
    if (list(doc.sections, 31).length > 30) return { error: 'too_many_sections' };
    for (const x of list(doc.sections, 30)) {
      if (!isObj(x) || typeof x.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(x.id)) return { error: 'bad_section_id' };
      if (seen.has(x.id)) return { error: 'duplicate_section' }; seen.add(x.id);
      sections.push({ id: x.id, hidden: x.hidden === true, order: INT(x.order, 0, 99, 0), width: INT(x.width, 40, 100, 100), pad: INT(x.pad, 0, 200, 0) });
    }
    return { doc: { sections } };
  }
  if (scope === 'ui:ornaments') {
    const o = {};
    if (doc.enabled != null) o.enabled = doc.enabled !== false;
    if (isObj(doc.wolf)) { o.wolf = {}; if (doc.wolf.on != null) o.wolf.on = doc.wolf.on !== false; if (doc.wolf.speed_s != null) o.wolf.speed_s = NUM(doc.wolf.speed_s, 5, 300, 40); }
    for (const k of ['sway', 'clouds']) if (isObj(doc[k])) { o[k] = {}; if (doc[k].on != null) o[k].on = doc[k].on !== false; }
    if (isObj(doc.frame)) { o.frame = {}; if (doc.frame.on != null) o.frame.on = doc.frame.on !== false; if (doc.frame.intensity != null) o.frame.intensity = NUM(doc.frame.intensity, 0.25, 4, 1); if (doc.frame.style != null) { if (!['mix', 'stripes', 'dots', 'checker'].includes(doc.frame.style)) return { error: 'bad_frame_style' }; o.frame.style = doc.frame.style; } }
    if (isObj(doc.size)) { o.size = {}; for (const k of ['peg', 'casc', 'casc_bleed', 'wolf']) if (doc.size[k] != null) o.size[k] = NUM(doc.size[k], 0.25, 4, 1); }
    if (isObj(doc.place)) { o.place = {}; for (const k of ['clouds', 'flowers']) if (doc.place[k] != null) { if (doc.place[k] !== 'top' && doc.place[k] !== 'bottom') return { error: 'bad_place' }; o.place[k] = doc.place[k]; } }
    if (isObj(doc.sprites)) { o.sprites = {}; for (const k of SPRITES) if (doc.sprites[k] != null) o.sprites[k] = doc.sprites[k] !== false; }
    return { doc: o };
  }
  const o = {};
  if (doc.light_style != null) { if (!['paper', 'glass'].includes(doc.light_style)) return { error: 'bad_light_style' }; o.light_style = doc.light_style; }
  return { doc: o };
}

export const cleanScopeDoc = (scope, doc) => (isUiScope(scope) ? cleanUiDoc(scope, doc) : cleanDoc(doc));
export const emptyDocFor = (scope) => emptyUiDoc(scope) || { v: 1, els: [], bg: { color: 'none', img: '', shade: 0, replace: false, hideCard: false } };
