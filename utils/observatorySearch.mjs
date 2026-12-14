// Shared text matching for the home search and command palette. Snippets keep
// the original spelling and are rendered as text, never as HTML.
const normalizeChar = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
export const normalizeSearch = (s) => normalizeChar(s).replace(/\s+/gu, ' ').trim()
const clean = (s) => s.replace(/\s+/gu, ' ').trim()
const word = (s) => !!s && /[\p{L}\p{N}]/u.test(s)

function findMatch(text, query) {
  if (!query) return null
  const at = text.indexOf(query)
  if (at === -1) return null
  for (let i = at; i !== -1; i = text.indexOf(query, i + 1)) {
    if (!word(text[i - 1]) && !word(text[i + query.length])) return { at: i, whole: true }
  }
  return { at, whole: false }
}

export function matchLabel(label, query, keywords = '') {
  if (!query) return 0
  const value = normalizeSearch(label)
  if (value === query) return 100
  const hit = findMatch(value, query)
  if (hit) return hit.whole ? (hit.at === 0 ? 96 : 90) : (hit.at === 0 ? 75 : 60)
  return normalizeSearch(keywords).includes(query) ? 35 : 0
}

export function searchText(text, query) {
  const plain = clean(text)
  const hit = findMatch(normalizeSearch(plain), query)
  if (!hit) return null
  // Only matches allocate the index map. NFD accent folding can change offsets.
  const offsets = []
  let i = 0
  for (const cp of plain) {
    for (let j = 0; j < normalizeChar(cp).length; j++) offsets.push(i)
    i += cp.length
  }
  offsets.push(i)
  const start = offsets[hit.at], end = offsets[hit.at + query.length]
  const firstSpace = plain.indexOf(' ', Math.max(0, start - 64))
  const lastSpace = plain.lastIndexOf(' ', end + 80)
  const from = start <= 64 ? 0 : firstSpace !== -1 && firstSpace < start ? firstSpace + 1 : start
  const to = plain.length <= end + 80 ? plain.length : lastSpace >= end ? lastSpace : end
  return {
    score: hit.whole ? 78 : 57,
    quote: { before: (from ? '…' : '') + plain.slice(from, start), match: plain.slice(start, end), after: plain.slice(end, to) + (to < plain.length ? '…' : '') },
  }
}

export function bestPassage(passages, query) {
  let partial = null
  for (const value of passages) {
    const hit = value ? searchText(value, query) : null
    if (hit?.score === 78) return hit
    if (hit && !partial) partial = hit
  }
  return partial
}

export function rankSearch(items, limits, total = Infinity) {
  const counts = new Map()
  return items.filter((r) => r.score > 0).sort((a, b) => b.score - a.score || (a.order ?? 0) - (b.order ?? 0) || a.label.localeCompare(b.label, 'pt-BR')).filter((r) => {
    const current = counts.get(r.kind) ?? 0
    counts.set(r.kind, current + 1)
    return current < (limits[r.kind] ?? Infinity)
  }).slice(0, total)
}
