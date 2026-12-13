// Layout routes against a mock Supabase. Run: node test-layouts.mjs
import { handleApi } from './api.mjs';
import { webcrypto as crypto } from 'node:crypto';
const kv = new Map();
const ALLOW = { async get(k, t) { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const env = { ALLOW, GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(40), ADMIN_EMAILS: 'boss@example.org', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'svc', TURNSTILE_SECRET: 'ts', ALLOWED_ORIGIN: 'https://site.test' };
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
async function mk(email) { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), pl = b64u(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'cid', email, email_verified: true, exp: Math.floor(Date.now() / 1000) + 600 })); return h + '.' + pl + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(h + '.' + pl))); }
import { cleanDoc, cleanSvg, safeUrl, embedUrl } from './layout-core.mjs';
const layouts = new Map(); const versions = []; const audits = [];
globalThis.fetch = async (u, init = {}) => {
  u = String(u); const method = init.method || 'GET'; const body = init.body ? JSON.parse(init.body) : null;
  const j = (x, s = 200, h = {}) => new Response(JSON.stringify(x), { status: s, headers: h });
  if (u.includes('googleapis')) return new Response(JSON.stringify({ keys: [jwk] }));
  if (u.includes('/vulcan_place_audit')) { audits.push(body[0]); return j([], 201); }
  if (u.includes('/vulcan_layout_versions')) {
    if (method === 'POST') { const b = body[0]; if (versions.some((v) => v.scope === b.scope && v.version === b.version)) return j({}, 409); versions.push({ ...b, at: new Date().toISOString() }); return j([], 201); }
    const sc = decodeURIComponent((u.match(/scope=eq\.([^&]+)/) || [])[1] || ''); const n = (u.match(/version=eq\.(\d+)/) || [])[1];
    return j(versions.filter((v) => v.scope === sc && (!n || v.version === Number(n))).sort((a, b) => b.version - a.version));
  }
  if (u.includes('/onboarding_events')) {
    if (method === 'POST') { const b = body[0]; globalThis.__ob = globalThis.__ob || new Map(); globalThis.__ob.set(b.anon_id, b); return j([], 201); }
    return j([...(globalThis.__ob || new Map()).values()]);
  }
  if (u.includes('/vulcan_layouts')) {
    if (method === 'POST') { const b = body[0]; layouts.set(b.scope, { draft: null, base_version: 0, version: 0, published: null, ...(layouts.get(b.scope) || {}), ...b }); return j([layouts.get(b.scope)], 201); }
    const sc = (u.match(/scope=eq\.([^&]+)/) || [])[1];
    if (sc) return j([layouts.get(decodeURIComponent(sc))].filter(Boolean));
    return j([...layouts.values()].filter((r) => !u.includes('published=not.is.null') || r.published));
  }
  return j({}, 404);
};
const O = 'https://site.test';
const call = (path, method = 'GET', body, cookie, origin = O) => handleApi(new Request(O + path, { method, headers: { origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': '1.1.1.1' }, body: body ? JSON.stringify(body) : undefined }), env);
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
// pure validation
t('svg with script rejected', cleanSvg('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>') === '');
t('svg with onload rejected', cleanSvg('<svg onload="x()"></svg>') === '');
t('svg with external href rejected', cleanSvg('<svg><image href="https://evil.test/a.png"/></svg>') === '');
t('svg foreignObject rejected', cleanSvg('<svg><foreignObject></foreignObject></svg>') === '');
t('plain svg kept', cleanSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="#f40"/></svg>').startsWith('<svg'));
t('javascript url dropped', safeUrl('javascript:alert(1)') === '' && safeUrl('//evil.test/x') === '' && safeUrl('data:text/html,hi') === '');
t('https and site paths kept', safeUrl('https://ex.org/a') === 'https://ex.org/a' && safeUrl('/mapa') === '/mapa' && safeUrl('img:sc-03', { allowId: true }) === 'img:sc-03');
t('embed host allowlist', embedUrl('https://www.youtube-nocookie.com/embed/x') !== '' && embedUrl('https://evil.test/x') === '');
t('too many elements rejected', cleanDoc({ els: Array.from({ length: 61 }, (_, i) => ({ id: 'e' + i, type: 'text' })) }).error === 'too_many_elements');
t('unknown type rejected', cleanDoc({ els: [{ id: 'a', type: 'script' }] }).error === 'bad_element');
t('duplicate ids rejected', cleanDoc({ els: [{ id: 'a', type: 'text' }, { id: 'a', type: 'text' }] }).error === 'duplicate_id');
const c1 = cleanDoc({ els: [{ id: 'a', type: 'html', d: { x: 5, y: 5, w: 20, h: 20 }, props: { html: '<b>oi</b><script>1</script>', href: 'javascript:x' }, evil: 1 }] });
t('html kept as opaque string, unknown keys and bad href dropped', c1.doc.els[0].props.html.includes('<script>') && c1.doc.els[0].props.href === '' && !('evil' in c1.doc.els[0]));
// routes
const SC = encodeURIComponent('hero:slide:agua'), SC2 = encodeURIComponent('hero:slide:mapa');
const doc = (txt) => ({ els: [{ id: 'e1', type: 'text', d: { x: 10, y: 10, w: 40, h: 10, fs: 3 }, m: null, props: { text_pt: txt, text_en: txt + ' EN', color: 'lava' } }] });
t('anonymous cannot write draft', (await call(`/api/admin/layout/draft?scope=${SC}`, 'POST', { doc: doc('x') })).status === 401);
t('public layouts empty at first', Object.keys((await (await call('/api/layouts')).json()).layouts).length === 0);
const lg = await call('/api/auth/session', 'POST', { credential: await mk('boss@example.org') }); const cookie = lg.headers.get('set-cookie').split(';')[0];
const nm = await call('/api/auth/session', 'POST', { credential: await mk('rando@example.org') }); t('stranger signs in (open login)', nm.status === 200);
{ const ncookie = nm.headers.get('set-cookie').split(';')[0]; t('stranger blocked from admin layout', (await call(`/api/admin/layout/draft?scope=${encodeURIComponent('hero:slide:x')}`, 'POST', { doc: doc('x') }, ncookie)).status === 403); }
let r = await call(`/api/admin/layout/draft?scope=${encodeURIComponent('hero:slide:../x')}`, 'POST', { doc: doc('x') }, cookie); t('bad scope rejected', r.status === 400);
r = await call(`/api/admin/layout/draft?scope=${SC}`, 'POST', { doc: doc('um') }, cookie, 'https://evil.test'); t('cross-site write blocked', r.status === 403);
r = await call(`/api/admin/layout/draft?scope=${SC}`, 'POST', { doc: doc('um') }, cookie); t('admin saves draft', r.status === 200 && layouts.get('hero:slide:agua').draft.els.length === 1);
t('draft not public', Object.keys((await (await call('/api/layouts')).json()).layouts).length === 0);
r = await call(`/api/admin/layout/publish?scope=${SC}`, 'POST', {}, cookie); t('publish makes version 1', (await r.json()).version === 1 && versions.length === 1);
r = await call('/api/layouts'); const pub = (await r.json()).layouts; t('public sees published slide layout only for that slide', pub['hero:slide:agua'].version === 1 && !pub['hero:slide:mapa'] && !!r.headers.get('access-control-allow-origin'));
await call(`/api/admin/layout/draft?scope=${SC}`, 'POST', { doc: doc('dois') }, cookie);
t('slide drafts are independent per scope', !layouts.has('hero:slide:mapa'));
await call(`/api/admin/layout/draft?scope=${SC2}`, 'POST', { doc: doc('mapa') }, cookie);
r = await call(`/api/admin/layout/publish?scope=${SC}`, 'POST', {}, cookie); t('second publish is version 2', (await r.json()).version === 2);
r = await call(`/api/admin/layout/publish?scope=${SC2}`, 'POST', {}, cookie); t('other slide has its own version counter', (await r.json()).version === 1);
r = await call(`/api/admin/layout/versions?scope=${SC}`, 'GET', undefined, cookie); const vs = (await r.json()).versions; t('history lists both versions newest first', vs.length === 2 && vs[0].version === 2);
r = await call(`/api/admin/layout/restore?scope=${SC}&n=1`, 'POST', {}, cookie); const rs = await r.json(); t('restore v1 publishes as version 3 without touching the other slide', rs.version === 3 && layouts.get('hero:slide:agua').published.els[0].props.text_pt === 'um' && layouts.get('hero:slide:mapa').version === 1);
r = await call(`/api/admin/layout/restore?scope=${SC}&n=99`, 'POST', {}, cookie); t('restore of missing version is 404', r.status === 404);
r = await call(`/api/admin/layout/publish?scope=${encodeURIComponent('hero:shell')}`, 'POST', {}, cookie); t('publish without draft refused', r.status === 409);
r = await call(`/api/admin/layout/draft?scope=${SC}`, 'POST', { doc: { els: [{ id: 'z', type: 'svg', props: { svg: '<svg><script>1</script></svg>' } }] } }, cookie); t('stored svg is cleaned (script dropped)', r.status === 200 && (await r.json()).doc.els[0].props.svg === '');
r = await call(`/api/admin/layout/draft?scope=${SC}`, 'POST', { doc: { els: Array.from({ length: 80 }, (_, i) => ({ id: 'e' + i, type: 'text' })) } }, cookie); t('oversized doc rejected', r.status === 400);
r = await call(`/api/admin/layout/discard?scope=${SC}`, 'POST', {}, cookie); t('discard draft keeps published', r.status === 200 && layouts.get('hero:slide:agua').draft === null && layouts.get('hero:slide:agua').version === 3);
t('audit rows carry editor email', audits.length >= 5 && audits.every((a) => a.actor === 'boss@example.org') && audits.some((a) => a.action === 'layout_publish:hero:slide:agua') && audits.some((a) => a.action.startsWith('layout_restore')));
// site-config (ui:* scopes)
t('anonymous cannot PUT site-config', (await call('/api/admin/site-config/header', 'PUT', { light_style: 'glass' })).status === 401);
t('public site-config empty at first', Object.keys((await (await call('/api/site-config')).json()).configs).length === 0);
r = await call('/api/admin/site-config/header', 'PUT', { light_style: 'neon' }, cookie); t('bad header style rejected', r.status === 400);
r = await call('/api/admin/site-config/nope', 'PUT', {}, cookie); t('unknown key 404', r.status === 404);
r = await call('/api/admin/site-config/header', 'PUT', { light_style: 'glass', evil: 1 }, cookie); const hj = await r.json(); t('header saved and published, unknown keys dropped', r.status === 200 && hj.version === 1 && !('evil' in hj.doc));
r = await call('/api/admin/site-config/culture-panel', 'PUT', { blocks: [{ key: 'turismo', title_pt: 'Turismo', hidden: true, order: 2, items: [{ name: 'Cascata', order: 1, img: 'javascript:x', href: 'https://ex.org', desc: 'd', evil: 1 }, { name: '' }], extra: [{ name: 'Novo', city: 'Caldas', desc: 'x' }] }, { key: 'espacos' }] }, cookie);
const cj = await r.json(); t('culture-panel saved, empty-name items dropped, bad img dropped', r.status === 200 && cj.doc.blocks.length === 2 && cj.doc.blocks[0].items.length === 1 && cj.doc.blocks[0].items[0].img === '' && cj.doc.blocks[0].hidden === true && cj.doc.blocks[0].extra.length === 1);
r = await call('/api/admin/site-config/culture-panel', 'PUT', { blocks: [{ key: 'xx' }] }, cookie); t('bad block key rejected', r.status === 400);
r = await call('/api/admin/site-config/culture-panel', 'PUT', { blocks: [{ key: 'turismo' }, { key: 'turismo' }] }, cookie); t('duplicate block rejected', r.status === 400);
r = await call('/api/admin/site-config/ornaments', 'PUT', { enabled: false, wolf: { on: true, speed_s: 9999 }, sprites: { ipe: false, zzz: true } }, cookie); const oj = await r.json(); t('ornaments clamped, unknown sprite dropped', oj.doc.wolf.speed_s === 300 && oj.doc.sprites.ipe === false && !('zzz' in oj.doc.sprites) && oj.doc.enabled === false);
r = await call('/api/admin/site-config/header', 'PUT', { light_style: 'x'.repeat(40000) }, cookie); t('oversized rejected', r.status === 400 || r.status === 413);
const pc = (await (await call('/api/site-config')).json()); t('public site-config lists the three published keys', Object.keys(pc.configs).sort().join() === 'culture-panel,header,ornaments');
r = await call('/api/admin/site-config/header/reset', 'POST', {}, cookie); t('reset publishes empty doc as a new version', r.status === 200 && (await r.json()).version === 2 && Object.keys(layouts.get('ui:header').published).length === 0);
r = await call('/api/admin/site-config/header', 'GET', undefined, cookie); t('admin get returns doc', (await r.json()).version === 2);
t('site-config writes audited', audits.some((a) => a.action === 'layout_publish:ui:header') && audits.some((a) => a.action === 'layout_unpublish:ui:header'));
t('ui scopes valid for layout admin routes too', (await call('/api/admin/layout/get?scope=ui:header', 'GET', undefined, cookie)).status === 200);
// sections + culture-panel layout fields
r = await call('/api/admin/site-config/culture-panel', 'PUT', { blocks: [{ key: 'turismo', span: 9, card_w: 50, items: [{ name: 'A', size: 7 }] }, { key: 'espacos', span: 3, card_w: 0 }] }, cookie); const cl = (await r.json()).doc.blocks;
t('span and card_w and size clamped', cl[0].span === 6 && cl[0].card_w === 120 && cl[0].items[0].size === 3 && cl[1].span === 3 && cl[1].card_w === 0);
r = await call('/api/admin/site-config/culture-panel', 'PUT', { blocks: [{ key: 'turismo' }] }, cookie); const cd = (await r.json()).doc.blocks[0]; t('defaults span 6 card_w 0', cd.span === 6 && cd.card_w === 0);
r = await call('/api/admin/site-config/home-sections', 'PUT', { sections: [{ id: 'hero', order: 1, width: 10, pad: 999, hidden: true, evil: 1 }, { id: 'mapa-home' }] }, cookie); const hs = await r.json();
t('home-sections clamped', r.status === 200 && hs.doc.sections[0].width === 40 && hs.doc.sections[0].pad === 200 && hs.doc.sections[0].hidden === true && hs.doc.sections[1].width === 100 && !('evil' in hs.doc.sections[0]));
r = await call('/api/admin/site-config/home-sections', 'PUT', { sections: [{ id: 'Bad Id' }] }, cookie); t('bad_section_id', r.status === 400 && (await r.json()).error === 'bad_section_id');
r = await call('/api/admin/site-config/home-sections', 'PUT', { sections: [{ id: 'a' }, { id: 'a' }] }, cookie); t('duplicate_section', (await r.json()).error === 'duplicate_section');
r = await call('/api/admin/site-config/home-sections', 'PUT', { sections: Array.from({ length: 31 }, (_, i) => ({ id: 's' + i })) }, cookie); t('31 sections rejected', r.status === 400);
r = await call('/api/admin/site-config/page-sections:mapa', 'PUT', { sections: [{ id: 'filtros', order: 2 }] }, cookie); t('page-sections:mapa saved', r.status === 200);
r = await call('/api/admin/site-config/page-sections:nope', 'PUT', { sections: [] }, cookie); t('unknown route 404', r.status === 404);
r = await call('/api/admin/site-config/page-sections:sobre/reset', 'POST', {}, cookie); t('page reset ok', r.status === 200);
const pc2 = (await (await call('/api/site-config')).json()).configs; t('public includes home-sections and page-sections:mapa', !!pc2['home-sections'] && !!pc2['page-sections:mapa']);
r = await call('/api/admin/site-config/ornaments', 'PUT', { size: { peg: 2, casc: 99, casc_bleed: 0, wolf: 'x', evil: 1 }, place: { clouds: 'top', flowers: 'bottom' } }, cookie); const oz = await r.json();
t('ornaments size clamped, place enum kept', r.status === 200 && oz.doc.size.peg === 2 && oz.doc.size.casc === 4 && oz.doc.size.casc_bleed === 0.25 && oz.doc.size.wolf === 1 && !('evil' in oz.doc.size) && oz.doc.place.clouds === 'top' && oz.doc.place.flowers === 'bottom');
r = await call('/api/admin/site-config/ornaments', 'PUT', { place: { clouds: 'middle' } }, cookie); t('bad place rejected', r.status === 400 && (await r.json()).error === 'bad_place');
r = await call('/api/admin/site-config/ornaments', 'PUT', { frame: { on: true, intensity: 9, style: 'dots', evil: 1 } }, cookie); const fz = await r.json();
t('ornaments frame kept and clamped', r.status === 200 && fz.doc.frame.on === true && fz.doc.frame.intensity === 4 && fz.doc.frame.style === 'dots' && !('evil' in fz.doc.frame));
r = await call('/api/admin/site-config/ornaments', 'PUT', { frame: { style: 'plaid' } }, cookie); t('bad frame style rejected', r.status === 400 && (await r.json()).error === 'bad_frame_style');
// onboarding
const OB = { v: 1, anon_id: '123e4567-e89b-42d3-a456-426614174000', interests: ['mapa', 'agua'], dock_mode: 'dock', city: 'Caldas', locale: 'pt', completed: true, steps_seen: 4 };
r = await call('/api/onboarding', 'POST', OB); t('onboarding saved without login', r.status === 200 && (await r.json()).ok === true && globalThis.__ob.size === 1);
r = await call('/api/onboarding', 'POST', { ...OB, completed: false, interests: ['mapa'] }); t('upsert by anon_id', r.status === 200 && globalThis.__ob.size === 1 && globalThis.__ob.get(OB.anon_id).completed === false);
r = await call('/api/onboarding', 'POST', { ...OB, anon_id: '223e4567-e89b-42d3-a456-426614174000', dock_mode: 'vulcao', interests: ['fauna', 'mapa'] }); t('second browser', globalThis.__ob.size === 2);
for (const [n, p, e] of [['bad interest', { interests: ['hack'] }, 'bad_interests'], ['too many interests', { interests: Array(15).fill('mapa') }, 'bad_interests'], ['bad dock', { dock_mode: 'x' }, 'bad_dock_mode'], ['bad locale', { locale: 'fr' }, 'bad_locale'], ['bad steps', { steps_seen: 21 }, 'bad_steps_seen'], ['bad anon', { anon_id: 'nope' }, 'bad_anon_id'], ['bad version', { v: 2 }, 'bad_version'], ['long city', { city: 'x'.repeat(81) }, 'bad_city'], ['phone in city', { city: 'ligue 19 99914-8596' }, 'phone_not_allowed']]) {
  r = await call('/api/onboarding', 'POST', { ...OB, ...p }); t('onboarding rejects ' + n, r.status === 400 && (await r.json()).error === e);
}
r = await call('/api/onboarding', 'POST', { ...OB, anon_id: '323e4567-e89b-42d3-a456-426614174000', city: undefined }); t('city optional', r.status === 200);
t('anonymous cannot read onboarding stats', (await call('/api/admin/onboarding')).status === 401);
r = await call('/api/admin/onboarding', 'GET', undefined, cookie); const os = await r.json(); t('admin onboarding counts', os.total === 3 && os.by_interest.mapa === 3 && os.by_dock_mode.dock === 2 && os.by_dock_mode.vulcao === 1 && os.completed === 2);
delete env.SUPABASE_SERVICE_KEY; t('public layouts degrade to empty when not configured', Object.keys((await (await call('/api/layouts')).json()).layouts).length === 0);
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
