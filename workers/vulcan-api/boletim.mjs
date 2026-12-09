// E-mail bulletin (weekly: Sunday, monthly: day 1), sent through Resend from the Worker's Cron Trigger.
// Safe by default: nothing is sent and nothing is written unless env.BOLETIM_SEND === 'true'. Only people with email_consent = true.
// Content = the same collected JSON the site serves (news, Câmara, ANM dams), each item with source and date.
const NAMES = { 'caldas': 'Caldas', 'pocos-de-caldas': 'Poços de Caldas', 'aguas-da-prata': 'Águas da Prata', 'andradas': 'Andradas', 'santa-rita-de-caldas': 'Santa Rita de Caldas', 'sao-joao-da-boa-vista': 'São João da Boa Vista', 'ibitiura-de-minas': 'Ibitiúra de Minas', 'bandeira-do-sul': 'Bandeira do Sul', 'divinolandia': 'Divinolândia', 'santo-antonio-do-jardim': 'Santo Antônio do Jardim', 'botelhos': 'Botelhos', 'sao-sebastiao-da-grama': 'São Sebastião da Grama', 'vargem-grande-do-sul': 'Vargem Grande do Sul' };
const MAX = 5;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (d) => (d || '').slice(0, 10).split('-').reverse().join('/');
const DEF_SITE = 'https://guardioesdaterra.github.io/Vulcan-Observatory/';
const DEF_API = 'https://vulcan-preview.earthguardians-host.workers.dev';

export function build(user, kind, data, env = {}) {
  const SITE = env.SITE_URL || DEF_SITE, API = env.PUBLIC_API_URL || DEF_API;
  const days = kind === 'weekly' ? 7 : 31, since = Date.now() - days * 864e5;
  const fresh = (it) => it.date && new Date(it.date).getTime() >= since;
  const dam = data.dam;
  const slugs = [...new Set([user.home, ...(user.visits || [])].filter((s) => NAMES[s]))];
  const secs = slugs.map((slug) => {
    const j = data.cities[slug]; if (!j) return null;
    const pick = (b) => (j.blocks?.[b]?.items || []).filter(fresh).sort((a, b2) => b2.date.localeCompare(a.date)).slice(0, MAX);
    return { name: NAMES[slug], news: pick('news'), camara: pick('camara'), dams: slug === 'caldas' && dam ? dam.region_dams.filter((d) => d.city === 'Caldas') : [] };
  }).filter(Boolean);
  const total = secs.reduce((n, s) => n + s.news.length + s.camara.length + s.dams.length, 0);
  const label = kind === 'weekly' ? 'semanal' : 'mensal';
  const unsub = `${API}/api/me/unsubscribe?t=${user.unsub_token || 'TOKEN'}`;
  const li = (it, src) => `<li><a href="${esc(it.url)}">${esc(it.title)}</a><br><small>${esc(src || it.source)} · ${fmt(it.date)}</small></li>`;
  let html = `<div style="font-family:system-ui,sans-serif;max-width:36rem;margin:auto;line-height:1.5"><h1 style="font-size:1.3rem">Boletim ${label} · Vulcan Observatory</h1>`;
  let text = `Boletim ${label} · Vulcan Observatory\n`;
  for (const s of secs) {
    html += `<h2 style="font-size:1.1rem;border-top:1px solid #ccc;padding-top:.8rem">${esc(s.name)}</h2>`; text += `\n== ${s.name} ==\n`;
    if (s.dams.length) { html += `<h3 style="font-size:.95rem">Barragens (ANM, dados até ${fmt(dam.data_until)})</h3><ul>${s.dams.map((d) => `<li>${esc(d.name)}: ${esc(d.level)} · <a href="${esc(dam.source.url)}">${esc(dam.source.name)}</a></li>`).join('')}</ul>`; text += s.dams.map((d) => `Barragem ${d.name}: ${d.level} (${dam.source.name}, dados até ${fmt(dam.data_until)})\n`).join(''); }
    if (s.news.length) { html += `<h3 style="font-size:.95rem">Notícias</h3><ul>${s.news.map((n) => li(n)).join('')}</ul>`; text += s.news.map((n) => `- ${n.title} (${n.source}, ${fmt(n.date)}) ${n.url}\n`).join(''); }
    if (s.camara.length) { html += `<h3 style="font-size:.95rem">Câmara Municipal</h3><ul>${s.camara.map((n) => li(n, 'Câmara')).join('')}</ul>`; text += s.camara.map((n) => `- ${n.title} (Câmara, ${fmt(n.date)}) ${n.url}\n`).join(''); }
    if (!s.news.length && !s.camara.length && !s.dams.length) { html += `<p>Nada novo nos últimos ${days} dias.</p>`; text += `Nada novo nos últimos ${days} dias.\n`; }
  }
  html += `<p style="border-top:1px solid #ccc;padding-top:.8rem"><a href="${SITE}boletim/">Ver o boletim completo no site</a><br><small>Você recebe este e-mail porque ligou o boletim por e-mail na sua conta do Vulcan Observatory. <a href="${unsub}">Cancelar o envio</a>.</small></p></div>`;
  text += `\nBoletim completo: ${SITE}boletim/\nCancelar o envio: ${unsub}\n`;
  return { subject: `Boletim ${label} · ${secs.map((s) => s.name).slice(0, 3).join(', ')}`, html, text, unsub, total };
}

// Which runs are open today (UTC) and since when a reader counts as "not yet sent this period".
// Weekly: Sunday to Tuesday (Mon/Tue catch up what the daily cap left over). Monthly: day 1 to 3.
export function periods(now = new Date()) {
  const out = [], d0 = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dow = now.getUTCDay();
  if (dow <= 2) out.push({ kind: 'weekly', start: new Date(d0 - dow * 864e5).toISOString() });
  if (now.getUTCDate() <= 3) out.push({ kind: 'monthly', start: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString() });
  return out;
}

export async function runBoletim(env, { now = new Date(), log = console.log, only } = {}) {
  const send = env.BOLETIM_SEND === 'true';
  const cap = Math.min(Number(env.BOLETIM_DAILY_CAP) || 90, 100); // Resend free plan: 100/day
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) throw new Error('supabase not configured');
  if (send && !(env.RESEND_API_KEY && env.MAIL_FROM)) throw new Error('RESEND_API_KEY and MAIL_FROM are required to send');
  const sb = async (path, init = {}) => {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { apikey: env.SUPABASE_SERVICE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`, 'content-type': 'application/json', ...(init.headers || {}) } });
    if (!r.ok) throw new Error(`supabase ${r.status} ${path.split('?')[0]}`);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  };
  const dataBase = (env.SITE_DATA_URL || DEF_SITE + 'data/').replace(/\/?$/, '/');
  const getJson = async (p) => { try { const r = await fetch(dataBase + p); return r.ok ? await r.json() : null; } catch { return null; } };
  const data = { cities: {}, dam: await getJson('dam-board.json') };
  let budget = cap; const res = [];
  for (const p of (only ? periods(now).filter((x) => x.kind === only) : periods(now))) {
    if (budget <= 0) break;
    const col = p.kind === 'weekly' ? 'last_weekly_at' : 'last_monthly_at';
    const users = await sb(`vulcan_user_prefs?select=email,home,visits,unsub_token&email_consent=eq.true&${p.kind}=eq.true&or=(${col}.is.null,${col}.lt.${p.start})&order=updated_at.asc&limit=${budget + 200}`);
    let sent = 0, empty = 0, failed = 0, deferred = 0;
    for (const u of users) {
      for (const s of new Set([u.home, ...(u.visits || [])])) if (NAMES[s] && !data.cities[s]) data.cities[s] = await getJson(`municipios/${s}.json`);
      const m = build(u, p.kind, data, env);
      if (!m.total) { empty++; if (send) await sb(`vulcan_user_prefs?email=eq.${encodeURIComponent(u.email)}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ [col]: now.toISOString() }) }).catch(() => {}); continue; }
      if (budget <= 0) { deferred++; continue; }
      if (!send) { sent++; budget--; log(`[dry-run] ${p.kind} -> ${u.email}: ${m.subject} (${m.total} items)`); continue; }
      try {
        const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: env.MAIL_FROM, to: [u.email], subject: m.subject, html: m.html, text: m.text, headers: { 'List-Unsubscribe': `<${m.unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }) });
        if (!r.ok) { if (r.status === 429) { budget = 0; deferred++; continue; } throw new Error('resend ' + r.status); }
        await sb(`vulcan_user_prefs?email=eq.${encodeURIComponent(u.email)}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ [col]: now.toISOString() }) });
        sent++; budget--;
      } catch (e) { failed++; log('send failed for one reader: ' + e.message); }
      await new Promise((r) => setTimeout(r, 600)); // Resend default: 2 requests/second
    }
    res.push({ kind: p.kind, send, sent, empty, failed, deferred });
  }
  log(JSON.stringify(res));
  return res;
}
