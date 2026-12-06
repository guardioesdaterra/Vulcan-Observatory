// Visual layouts (hero shell, one canvas per highlight, later entity pages): validation and sanitising, shared by the Worker routes and tests.
// Nothing here trusts the client. Every field is rebuilt from an allow-list; unknown keys are dropped.
// Custom HTML/JS is stored as an opaque string and is only ever rendered inside a sandboxed iframe (see components/layout/LayoutStage.vue).

export const LIMITS = { elements: 60, docBytes: 240_000, text: 600, html: 60_000, svg: 60_000, url: 600, name: 60 };
export const SCOPE_RE = /^(hero:shell|hero:slide:[a-z0-9-]{1,40}|page:[a-z0-9_]{1,24}:[a-zA-Z0-9_-]{1,64})$/;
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
