// Bulletin e-mail run against mock Supabase, site data and Resend. Run: node test-boletim.mjs
import { runBoletim, periods, build } from './boletim.mjs';
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const now = new Date('2026-12-06T11:41:00Z'); // Sunday
const D = '2026-12-04';
const city = { blocks: { news: { items: [{ title: 'Nova', url: 'https://x.test/1', source: 'Prefeitura', date: D }, { title: 'Velha', url: 'https://x.test/2', source: 'P', date: '2026-01-01' }] }, camara: { items: [] } } };
const dam = { data_until: '2026-12-02', source: { name: 'ANM', url: 'https://anm.test/b.pdf' }, region_dams: [{ name: 'D4', city: 'Caldas', level: 'Emergência 1' }] };
let users, patched, mails, queries, resend = 200;
globalThis.fetch = async (u, init = {}) => {
  u = String(u);
  if (u.startsWith('https://sb.test/')) {
    if (init.method === 'PATCH') { patched.push(u); return new Response(null, { status: 204 }); }
    queries.push(u); return new Response(JSON.stringify(users));
  }
  if (u.includes('/data/dam-board.json')) return new Response(JSON.stringify(dam));
  if (u.includes('/data/municipios/')) return new Response(JSON.stringify(city));
  if (u === 'https://api.resend.com/emails') { if (resend !== 200) return new Response('{}', { status: resend }); mails.push({ h: init.headers, b: JSON.parse(init.body) }); return new Response('{"id":"1"}'); }
  return new Response('{}', { status: 404 });
};
const reset = () => { patched = []; mails = []; queries = []; users = [1, 2, 3].map((i) => ({ email: `u${i}@x.test`, home: 'caldas', visits: ['andradas'], unsub_token: String(i).repeat(64).slice(0, 64) })); };
const base = { SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_KEY: 'k', SITE_DATA_URL: 'https://site.test/data/', PUBLIC_API_URL: 'https://api.test' };
const quiet = { log() {} };
t('Sunday opens weekly only', JSON.stringify(periods(now).map((p) => p.kind)) === '["weekly"]');
t('day 1 (Tuesday) opens weekly+monthly', periods(new Date('2026-12-01T11:00:00Z')).map((p) => p.kind).join() === 'weekly,monthly');
t('Thursday opens nothing', periods(new Date('2026-12-10T11:00:00Z')).length === 0);
t('weekly period starts on the Sunday', periods(new Date('2026-12-08T11:00:00Z'))[0].start.startsWith('2026-12-06'));
reset(); let r = await runBoletim({ ...base }, { now, ...quiet });
t('dry run sends nothing and writes nothing', r[0].send === false && r[0].sent === 3 && mails.length === 0 && patched.length === 0);
t('query demands consent and weekly flag', queries[0].includes('email_consent=eq.true') && queries[0].includes('weekly=eq.true') && queries[0].includes('last_weekly_at.is.null'));
reset(); r = await runBoletim({ ...base, BOLETIM_SEND: 'true', RESEND_API_KEY: 're_x', MAIL_FROM: 'Vulcan <b@d.test>' }, { now, ...quiet });
t('sends 3 via Resend', r[0].sent === 3 && mails.length === 3 && patched.length === 3);
t('payload: from, to, unsubscribe headers, source+date', mails[0].b.from === 'Vulcan <b@d.test>' && mails[0].b.to[0] === 'u1@x.test' && mails[0].b.headers['List-Unsubscribe'].includes('/api/me/unsubscribe?t=') && mails[0].b.html.includes('Prefeitura') && mails[0].b.html.includes('04/12/2026') && !mails[0].b.html.includes('Velha'));
t('bearer secret in header only', mails[0].h.authorization === 'Bearer re_x' && !mails[0].b.html.includes('re_x'));
reset(); r = await runBoletim({ ...base, BOLETIM_SEND: 'true', RESEND_API_KEY: 're_x', MAIL_FROM: 'a@b.test', BOLETIM_DAILY_CAP: '2' }, { now, ...quiet });
t('daily cap: 2 sent, 1 deferred and not marked sent', r[0].sent === 2 && r[0].deferred === 1 && mails.length === 2 && patched.length === 2);
reset(); resend = 429; r = await runBoletim({ ...base, BOLETIM_SEND: 'true', RESEND_API_KEY: 're_x', MAIL_FROM: 'a@b.test' }, { now, ...quiet });
t('429 stops the run, nobody marked sent', r[0].sent === 0 && patched.length === 0 && r[0].deferred >= 1); resend = 200;
reset(); city.blocks.news.items = []; dam.region_dams = []; r = await runBoletim({ ...base, BOLETIM_SEND: 'true', RESEND_API_KEY: 're_x', MAIL_FROM: 'a@b.test' }, { now, ...quiet });
t('nothing new: no mail', r[0].sent === 0 && r[0].empty === 3 && mails.length === 0);
let threw = false; try { await runBoletim({ ...base, BOLETIM_SEND: 'true' }, { now, ...quiet }); } catch { threw = true; } t('send without key refuses', threw);
t('closed period: no run', (await runBoletim({ ...base }, { now: new Date('2026-12-10T11:00:00Z'), ...quiet })).length === 0);
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
