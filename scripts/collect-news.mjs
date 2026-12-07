// Headlines (title + link + source + date, no article text) for the Poços de Caldas plateau.
// Sources: municipal RSS, regional RSS (filtered), Bing News RSS and Google News RSS searches per city and topic.
// Every candidate goes through news-filter.mjs. Cities that end up with fewer than MIN_PER_CITY headlines get a second,
// wider round of queries and a looser (but still place + topic) rule. Rejected items are logged for audit.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { fetchText, parseFeed, decodeEntities } from './lib.mjs'
import { scoreItem, decide } from './news-filter.mjs'

const cfg = JSON.parse(readFileSync(new URL('./news-sources.json', import.meta.url)))
const MAX_AGE_DAYS = 400, MIN_PER_CITY = 4, MAX_PER_CITY = 40
const UA_BROWSER = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const pick = (m, tag) => { const r = m.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)); return r ? decodeEntities(r[1]).replace(/<[^>]+>/g, '').trim() : '' }

function parseSearch(xml, engine) {
  const out = []
  for (const m of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
    let link = pick(m, 'link'), title = pick(m, 'title')
    const date = pick(m, 'pubDate'), snippet = pick(m, 'description')
    let source = pick(m, 'source') || pick(m, 'News:Source')
    if (engine === 'bing') { const u = link.match(/[?&]url=([^&]+)/); if (u) link = decodeURIComponent(u[1]) }
    if (engine === 'google' && source && title.endsWith(' - ' + source)) title = title.slice(0, -(source.length + 3))
    if (!title || !link || !date || isNaN(Date.parse(date))) continue
    const source_url = (m.match(/<source[^>]*url="([^"]+)"/) ?? [])[1] ?? ''
    out.push({ source_url, title, link, snippet: engine === 'google' ? '' : snippet, published_at: new Date(date).toISOString(), source: source || new URL(link).hostname.replace(/^www\./, ''), via: engine })
  }
  return out
}
const q = (s) => encodeURIComponent(s)
// Bing returns nothing for OR queries, so it gets the place plus each topic word as its own simple query.
const bingQueries = (query) => {
  const m = query.match(/^((?:"[^"]+"|[^\s"]+)(?: MG| SP)?)\s+(.*)$/)
  if (!/ OR /.test(query) || !m) return [query]
  return [m[1], ...m[2].split(' OR ').slice(0, 2).map((t) => `${m[1]} ${t}`)]
}
const searchUrls = (query) => [
  ...bingQueries(query).map((b) => ['bing', `https://www.bing.com/news/search?q=${q(b)}&format=rss&setlang=pt-BR&cc=BR`]),
  ['google', `https://news.google.com/rss/search?q=${q(query + ' when:400d')}&hl=pt-BR&gl=BR&ceid=BR:pt-419`],
]

async function gather(queries, log) {
  const jobs = queries.flatMap((query) => searchUrls(query).map(([engine, url]) => ({ query, engine, url })))
  const items = []
  // Four at a time, with a short pause between rounds, to stay polite.
  for (let i = 0; i < jobs.length; i += 4) {
    await Promise.all(jobs.slice(i, i + 4).map(async ({ query, engine, url }) => {
      try { const got = parseSearch(await fetchText(url, { timeout: 20000, retries: 1, init: { headers: { 'user-agent': UA_BROWSER } } }), engine); items.push(...got); log.push({ query, engine, items: got.length }) }
      catch (e) { log.push({ query, engine, items: 0, error: String(e.message ?? e) }) }
    }))
    await sleep(400)
  }
  return items
}

// gov.br portals (Plone) have no RSS for some agencies: read the public news listing (robots.txt allows it), 30 per page, 1.5 s apart.
async function gatherPlone(health) {
  const items = []
  for (const s of cfg.plone ?? []) {
    let n = 0
    try {
      for (let pg = 0; pg < s.pages; pg++) {
        const html = await fetchText(`${s.url}?b_start:int=${pg * 30}`, { init: { headers: { 'user-agent': UA_BROWSER } } })
        for (const a of html.split('<article class="tileItem').slice(1)) {
          const link = a.match(/<a class="summary url" href="([^"]+)"/)?.[1], title = decodeEntities((a.match(/<a class="summary url"[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? '').replace(/<[^>]+>/g, '')).trim()
          const desc = decodeEntities((a.match(/class="description">([\s\S]*?)<\/span>/)?.[1] ?? '').replace(/<[^>]+>/g, '')).trim()
          const d = a.match(/(\d{2})\/(\d{2})\/(\d{4})/)
          if (!link || !title || !d) continue
          items.push({ title, link, snippet: desc, published_at: new Date(`${d[3]}-${d[2]}-${d[1]}T12:00:00-03:00`).toISOString(), source: s.name, via: 'portal', feed_url: s.url }); n++
        }
        await sleep(1500)
      }
      health.push({ id: s.id, name: s.name, url: s.url, kind: s.kind, status: n ? 'ok' : 'sem itens recentes', items: n })
    } catch (e) { health.push({ id: s.id, name: s.name, url: s.url, kind: s.kind, status: 'falhou', items: n, note: String(e.message ?? e) }) }
  }
  return items
}

async function gatherFeeds(health) {
  const items = [], now = new Date().toISOString()
  for (const s of cfg.feeds) {
    try {
      const feed = parseFeed(await fetchText(s.url, { init: { headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36' } } }))
      for (const f of feed) items.push({ title: f.title, link: f.link, snippet: '', published_at: f.date, source: s.name, via: 'rss', municipal: s.city ?? null, feed_url: s.url })
      health.push({ id: s.id, name: s.name, url: s.url, kind: s.kind, status: feed.length ? 'ok' : 'sem itens recentes', items: feed.length })
    } catch (e) { health.push({ id: s.id, name: s.name, url: s.url, kind: s.kind, status: 'falhou', items: 0, note: String(e.message ?? e) }) }
  }
  return items
}

const normTitle = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 80)
const idOf = (c) => 'news-' + Buffer.from(normTitle(c.title)).toString('base64url').slice(0, 28)

export async function collectNews() {
  const now = new Date().toISOString(), health = [], searchLog = []
  const maxAge = Date.now() - MAX_AGE_DAYS * 864e5
  const seen = new Map(), rejected = [], kept = []
  const consider = (c, wide, city = false) => {
    if (Date.parse(c.published_at) < maxAge || Date.parse(c.published_at) > Date.now() + 864e5) return
    const key = normTitle(c.title)
    if (seen.has(key)) return
    const s = scoreItem({ title: c.title, snippet: c.snippet, municipal: c.municipal })
    const d = decide(s, { wide, city })
    if (!d.keep) { if (!wide) rejected.push({ title: c.title, source: c.source, date: c.published_at.slice(0, 10), score: Math.round(s.score * 10) / 10, reason: d.reason, url: c.link }); return }
    seen.set(key, true)
    kept.push({ id: idOf(c), type: 'noticia', name: c.title, title: c.title, url: c.link, published_at: c.published_at, city: s.primary, cities: s.cities, temas: s.themes, score: Math.round(s.score * 10) / 10, tier: d.tier, verified: false, source: { name: c.source, url: c.feed_url ?? c.link, collected_at: now, via: c.via } })
  }
  // Round 1
  const pool = [...await gatherFeeds(health), ...await gatherPlone(health), ...await gather(cfg.queries.core, searchLog), ...await gather(cfg.official.map((o) => o.q), searchLog)]
  for (const c of pool) { const o = cfg.official.find((x) => c.source_url && c.source_url.includes(x.site) && x.city); if (o) { c.municipal = o.city; c.source = o.name } else { const o2 = cfg.official.find((x) => c.source_url && c.source_url.includes(x.site) && x.site !== 'gov.br'); if (o2) c.source = o2.name } }
  health.push(...cfg.official.map((o) => { const n = pool.filter((c) => c.source === o.name).length; return { id: 'off-' + o.site, name: o.name, url: 'https://' + o.site, kind: o.kind, status: n ? 'ok' : 'sem itens recentes', items: n } }))
  const cands = [...pool]
  for (const c of cands) consider(c, false)
  // Round 2: wider queries and the looser rule, only for cities below the minimum.
  const count = () => Object.fromEntries(cfg.cities.map((c) => [c, kept.filter((k) => k.city === c).length]))
  const poor = cfg.cities.filter((c) => count()[c] < MIN_PER_CITY)
  if (poor.length) {
    const extra = await gather(poor.flatMap((c) => (cfg.queries.wide[c] ?? []).concat(cfg.queries.wideAll.map((t) => `"${c}" ${t}`))), searchLog)
    cands.push(...extra)
    for (const c of extra) consider(c, true)
    for (const c of cands) consider(c, true) // re-read everything with the looser rule, still place + topic
  }
  // Round 3: a city still under the minimum gets its most recent headlines that name it in the title (no topic needed, no blocked subjects), tier 'cidade'.
  const still = cfg.cities.filter((c) => count()[c] < MIN_PER_CITY)
  for (const c of cands.filter((x) => still.some((cc) => scoreItem({ title: x.title, municipal: x.municipal }).primary === cc)).sort((a, b) => b.published_at.localeCompare(a.published_at))) {
    const p = scoreItem({ title: c.title, municipal: c.municipal }).primary
    if (count()[p] >= MIN_PER_CITY) continue
    consider(c, true, true)
  }
  // Cap per city, newest first.
  kept.sort((a, b) => b.published_at.localeCompare(a.published_at))
  const per = {}, final = kept.filter((k) => (per[k.city] = (per[k.city] ?? 0) + 1) <= MAX_PER_CITY)
  const counts = Object.fromEntries(cfg.cities.map((c) => [c, final.filter((k) => k.city === c).length]))
  counts['Região'] = final.filter((k) => k.city === 'Região').length
  const audit = { generated_at: now, candidates: cands.length, kept: final.length, rejected: rejected.length, per_city: counts, searches: searchLog, rejected_sample: rejected.sort((a, b) => b.score - a.score).slice(0, 150) }
  health.push({ id: 'news-search', name: 'Bing News + Google News (busca por município e tema)', url: 'https://news.google.com', kind: 'busca de notícias', status: searchLog.some((l) => l.items) ? 'ok' : 'falhou', items: final.length })
  return { items: final, health, audit }
}

/** CLI: refresh only the headlines inside public/data (entities.json keeps every other entity untouched). */
if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await collectNews()
  if (!r.items.length) { console.error('no headlines, keeping previous files'); process.exit(1) }
  mkdirSync('public/data', { recursive: true })
  const f = 'public/data/entities.json'
  const prev = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { entities: [] }
  writeFileSync(f, JSON.stringify({ generated_at: prev.generated_at, news_generated_at: r.audit.generated_at, entities: [...prev.entities.filter((e) => e.type !== 'noticia'), ...r.items] }))
  writeFileSync('public/data/news-audit.json', JSON.stringify(r.audit))
  const hf = 'public/data/health.json'
  if (existsSync(hf)) { const h = JSON.parse(readFileSync(hf, 'utf8')); const ids = new Set(r.health.map((x) => x.id)); h.sources = [...h.sources.filter((s) => !ids.has(s.id) && !String(s.id).startsWith('off-') && !['jornal-da-regiao', 'jornal-cidade-rc'].includes(s.id)), ...r.health]; writeFileSync(hf, JSON.stringify(h)) }
  console.log('kept', r.items.length, 'rejected', r.audit.rejected, JSON.stringify(r.audit.per_city))
}
