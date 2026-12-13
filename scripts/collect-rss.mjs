// Headlines and links only (no article text) from public RSS feeds listed in sources.json.
import { readFileSync } from 'node:fs'
import { fetchText, parseFeed } from './lib.mjs'

const sources = JSON.parse(readFileSync(new URL('./sources.json', import.meta.url))).rss
const MAX_AGE_DAYS = 45, PER_FEED = 15

export async function collectRss() {
  const now = new Date().toISOString(), items = [], health = []
  for (const s of sources) {
    try {
      const feed = parseFeed(await fetchText(s.url)).filter((i) => !i.date || Date.now() - Date.parse(i.date) < MAX_AGE_DAYS * 864e5).slice(0, PER_FEED)
      for (const f of feed) items.push({ id: 'rss-' + Buffer.from(f.link).toString('base64url').slice(-24), type: 'noticia', name: f.title, title: f.title, url: f.link, published_at: f.date, city: s.city, verified: false, source: { name: s.name, url: s.url, collected_at: now } })
      health.push({ id: s.id, name: s.name, url: s.url, kind: s.kind, status: feed.length ? 'ok' : 'sem itens recentes', items: feed.length, note: s.note })
    } catch (e) {
      health.push({ id: s.id, name: s.name, url: s.url, kind: s.kind, status: 'falhou', items: 0, note: String(e.message ?? e) })
    }
  }
  return { items, health }
}

if (import.meta.url === `file://${process.argv[1]}`) { const r = await collectRss(); console.log(r.items.length, r.health) }
