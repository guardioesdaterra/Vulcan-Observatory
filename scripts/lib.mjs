// Shared helpers for the collectors. Only public sources, polite requests, no secrets.
export const UA = 'VulcanObservatoryBot/0.1 (+https://github.com/guardioesdaterra/Vulcan-Observatory)'

export const CITIES = [
  { name: 'Caldas', lat: -21.9167, lon: -46.3833 },
  { name: 'Poços de Caldas', lat: -21.7878, lon: -46.5619 },
  { name: 'Águas da Prata', lat: -21.9319, lon: -46.7178 },
  { name: 'Andradas', lat: -22.0711, lon: -46.5703 },
  { name: 'Santa Rita de Caldas', lat: -22.0289, lon: -46.3311 },
  { name: 'São João da Boa Vista', lat: -21.9697, lon: -46.7939 },
  { name: 'Ibitiura de Minas', lat: -22.0514, lon: -46.4586 },
  { name: 'Bandeira do Sul', lat: -21.7278, lon: -46.3858 },
  { name: 'Divinolândia', lat: -21.6614, lon: -46.7392 },
  { name: 'Santo Antônio do Jardim', lat: -22.1158, lon: -46.68 },
  { name: 'Botelhos', lat: -21.6424, lon: -46.3937 },
  { name: 'São Sebastião da Grama', lat: -21.7108, lon: -46.8208 },
  { name: 'Vargem Grande do Sul', lat: -21.8319, lon: -46.8939 },
]

export function km(a, b) {
  const R = 6371, rad = (x) => (x * Math.PI) / 180
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Nearest of the 13 cities, or null when farther than maxKm from all of them. */
export function nearestCity(p, maxKm = 18) {
  let best = null, d = Infinity
  for (const c of CITIES) { const x = km(p, c); if (x < d) { d = x; best = c } }
  return d <= maxKm ? best.name : null
}

export async function fetchText(url, { timeout = 20000, retries = 1, init = {} } = {}) {
  let err
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, { ...init, headers: { 'user-agent': UA, ...(init.headers ?? {}) }, signal: AbortSignal.timeout(timeout) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.text()
    } catch (e) { err = e; await new Promise((r) => setTimeout(r, 1500)) }
  }
  throw err
}

export function decodeEntities(s) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ')
}

/** Minimal RSS/Atom parser: title, link, date per item. Enough for headline and link only (no article text is stored). */
export function parseFeed(xml) {
  const items = []
  const re = /<(item|entry)[\s>][\s\S]*?<\/\1>/g
  for (const m of xml.match(re) ?? []) {
    const pick = (tag) => { const r = m.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)); return r ? decodeEntities(r[1]).replace(/<[^>]+>/g, '').trim() : '' }
    const link = pick('link') || (m.match(/<link[^>]*href="([^"]+)"/)?.[1] ?? '')
    const date = pick('pubDate') || pick('updated') || pick('published') || pick('dc:date')
    const title = pick('title')
    if (title && link) items.push({ title, link, date: date ? new Date(date).toISOString() : '' })
  }
  return items.filter((i) => i.date !== 'Invalid Date')
}

export function slug(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) }

// Items the project does not list (user decision, 2026-12-07): the TV-series car "O Vigilante Rodoviario" (OSM node 4719734960).
// Applied to every scraper that can bring it in (OSM places, the Vulcan places table).
export function isExcluded(name = '', url = '') {
  return /vigilante\s+rodovi[aá]rio/i.test(String(name)) || /openstreetmap\.org\/node\/4719734960(\D|$)/.test(String(url))
}
