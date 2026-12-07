// E-mail bulletin (weekly Sunday / monthly day 1). DRY RUN by default: builds every e-mail and prints a summary, sends nothing.
//   node scripts/send-boletim.mjs --kind weekly            dry run for everyone due (needs SUPABASE_URL + SUPABASE_SERVICE_KEY)
//   node scripts/send-boletim.mjs --kind weekly --sample caldas,andradas   dry run for a made-up reader, no database
//   node scripts/send-boletim.mjs --kind weekly --send     really sends (needs BREVO_API_KEY, MAIL_FROM, MAIL_FROM_NAME)
// Only people with email_consent = true and the frequency on. Content = the same collected JSON the site shows (news, Câmara, dams), with source and date.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'

const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : (process.argv[i + 1]?.startsWith('--') || process.argv[i + 1] == null ? true : process.argv[i + 1]) }
const KIND = arg('kind') === 'monthly' ? 'monthly' : 'weekly'
const SEND = !!arg('send')
const SITE = process.env.SITE_URL || 'https://guardioesdaterra.github.io/Vulcan-Observatory/'
const API = process.env.VULCAN_API || 'https://vulcan-preview.earthguardians-host.workers.dev'
const DAYS = KIND === 'weekly' ? 7 : 31
const MAX = 5
const NAMES = JSON.parse(readFileSync('scripts/municipios-config.json', 'utf8')).cities
const nameOf = (slug) => NAMES.find((c) => c.slug === slug)?.name || slug
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const fmt = (d) => (d || '').slice(0, 10).split('-').reverse().join('/')
const since = Date.now() - DAYS * 864e5
const fresh = (it) => it.date && new Date(it.date).getTime() >= since
const load = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return null } }
const dam = load('public/data/dam-board.json')

function citySection(slug) {
  const j = load(`public/data/municipios/${slug}.json`)
  if (!j) return null
  const pick = (b) => (j.blocks?.[b]?.items || []).filter(fresh).sort((a, b2) => b2.date.localeCompare(a.date)).slice(0, MAX)
  const news = pick('news'), camara = pick('camara')
  const dams = slug === 'caldas' && dam ? dam.region_dams.filter((d) => d.city === 'Caldas') : []
  return { slug, name: nameOf(slug), news, camara, dams }
}

export function build(user) {
  const slugs = [...new Set([user.home, ...(user.visits || [])].filter(Boolean))]
  const secs = slugs.map(citySection).filter(Boolean)
  const total = secs.reduce((n, s) => n + s.news.length + s.camara.length + s.dams.length, 0)
  const label = KIND === 'weekly' ? 'semanal' : 'mensal'
  const unsub = `${API}/api/me/unsubscribe?t=${user.unsub_token || 'TOKEN'}`
  const li = (it, src) => `<li><a href="${esc(it.url)}">${esc(it.title)}</a><br><small>${esc(src || it.source)} · ${fmt(it.date)}</small></li>`
  let html = `<div style="font-family:system-ui,sans-serif;max-width:36rem;margin:auto;line-height:1.5"><h1 style="font-size:1.3rem">Boletim ${label} · Vulcan Observatory</h1>`
  let text = `Boletim ${label} · Vulcan Observatory\n`
  for (const s of secs) {
    html += `<h2 style="font-size:1.1rem;border-top:1px solid #ccc;padding-top:.8rem">${esc(s.name)}</h2>`
    text += `\n== ${s.name} ==\n`
    if (s.dams.length) { html += `<h3 style="font-size:.95rem">Barragens (ANM, dados até ${fmt(dam.data_until)})</h3><ul>${s.dams.map((d) => `<li>${esc(d.name)}: ${esc(d.level)} · <a href="${esc(dam.source.url)}">${esc(dam.source.name)}</a></li>`).join('')}</ul>`; text += s.dams.map((d) => `Barragem ${d.name}: ${d.level} (${dam.source.name}, dados até ${fmt(dam.data_until)})\n`).join('') }
    if (s.news.length) { html += `<h3 style="font-size:.95rem">Notícias</h3><ul>${s.news.map((n) => li(n)).join('')}</ul>`; text += s.news.map((n) => `- ${n.title} (${n.source}, ${fmt(n.date)}) ${n.url}\n`).join('') }
    if (s.camara.length) { html += `<h3 style="font-size:.95rem">Câmara Municipal</h3><ul>${s.camara.map((n) => li(n, 'Câmara')).join('')}</ul>`; text += s.camara.map((n) => `- ${n.title} (Câmara, ${fmt(n.date)}) ${n.url}\n`).join('') }
    if (!s.news.length && !s.camara.length && !s.dams.length) { html += `<p>Nada novo nos últimos ${DAYS} dias.</p>`; text += `Nada novo nos últimos ${DAYS} dias.\n` }
  }
  html += `<p style="border-top:1px solid #ccc;padding-top:.8rem"><a href="${SITE}boletim/">Ver o boletim completo no site</a><br><small>Você recebe este e-mail porque ligou o boletim por e-mail na sua conta do Vulcan Observatory. <a href="${unsub}">Cancelar o envio</a>.</small></p></div>`
  text += `\nBoletim completo: ${SITE}boletim/\nCancelar o envio: ${unsub}\n`
  return { subject: `Boletim ${label} · ${secs.map((s) => s.name).slice(0, 3).join(', ')}`, html, text, unsub, total }
}

async function sb(path, init = {}) {
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { apikey: process.env.SUPABASE_SERVICE_KEY, authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`, 'content-type': 'application/json', ...(init.headers || {}) } })
  if (!r.ok) throw new Error(`supabase ${r.status} ${path.split('?')[0]}`)
  const t = await r.text(); return t ? JSON.parse(t) : null
}

async function main() {
  let users
  const sample = arg('sample')
  if (sample) users = [{ email: 'leitor@example.org', home: String(sample).split(',')[0], visits: String(sample).split(',').slice(1), unsub_token: 'a'.repeat(64) }]
  else {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_KEY are required (or use --sample)')
    const last = KIND === 'weekly' ? 'last_weekly_at' : 'last_monthly_at'
    const minGap = new Date(Date.now() - (KIND === 'weekly' ? 5 : 25) * 864e5).toISOString()
    users = await sb(`vulcan_user_prefs?select=email,home,visits,unsub_token&email_consent=eq.true&${KIND}=eq.true&or=(${last}.is.null,${last}.lt.${minGap})&limit=1000`)
  }
  if (SEND && !(process.env.BREVO_API_KEY && process.env.MAIL_FROM)) throw new Error('--send needs BREVO_API_KEY and MAIL_FROM')
  mkdirSync('/tmp/boletim-preview', { recursive: true })
  let sent = 0, skipped = 0, failed = 0
  for (const u of users) {
    const m = build(u)
    if (!m.total) { skipped++; continue }
    if (!SEND) { writeFileSync(`/tmp/boletim-preview/${KIND}-${u.email.replace(/\W/g, '_')}.html`, m.html); console.log(`[dry-run] ${KIND} -> ${u.email}: ${m.subject} (${m.total} items)`); sent++; continue }
    try {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ sender: { email: process.env.MAIL_FROM, name: process.env.MAIL_FROM_NAME || 'Vulcan Observatory' }, to: [{ email: u.email }], subject: m.subject, htmlContent: m.html, textContent: m.text, headers: { 'List-Unsubscribe': `<${m.unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }) })
      if (!r.ok) throw new Error('brevo ' + r.status)
      await sb(`vulcan_user_prefs?email=eq.${encodeURIComponent(u.email)}`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ [KIND === 'weekly' ? 'last_weekly_at' : 'last_monthly_at']: new Date().toISOString() }) })
      sent++
    } catch (e) { failed++; console.error('send failed for one reader:', e.message) }
    await new Promise((r) => setTimeout(r, 150))
  }
  console.log(`${SEND ? 'sent' : 'would send'} ${sent}, nothing new (skipped) ${skipped}, failed ${failed}, readers ${users.length}`)
  if (failed) process.exitCode = 1
}
if (process.argv[1]?.endsWith('send-boletim.mjs')) await main()
