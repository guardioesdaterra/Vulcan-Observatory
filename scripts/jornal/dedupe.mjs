// Junta manchetes sobre o MESMO fato publicadas por veículos diferentes.
// Critério: mesma cidade + datas numa janela de ~2 dias + similaridade de título (Jaccard de palavras).
// Fica: a data mais cedo, o melhor título (completo e mais informativo) e a lista de veículos com links.
const STOP = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'a', 'o', 'as', 'os', 'um', 'uma', 'no', 'na', 'nos', 'nas', 'com', 'por', 'para', 'pra', 'que', 'ao', 'aos', 'à', 'às', 'se', 'é', 'são', 'foi', 'após', 'apos'])
export const normTitle = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
const words = (t) => normTitle(t).split(' ').filter((w) => w.length > 2 && !STOP.has(w))
const jaccard = (a, b) => { const A = new Set(a), B = new Set(b); let i = 0; for (const w of A) if (B.has(w)) i++; const u = A.size + B.size - i; return u ? i / u : 0 }
const dayOf = (d) => Math.round(Date.parse(String(d).slice(0, 10) + 'T12:00:00Z') / 864e5)
const srcName = (i) => (i.source && i.source.name) || i.source || i.veiculo || ''

export function dedupeNews(items, { days = 2, threshold = 0.5 } = {}) {
  const sorted = [...items].sort((a, b) => String(a.published_at || a.date || '').localeCompare(String(b.published_at || b.date || '')))
  const clusters = []
  for (const it of sorted) {
    const w = words(it.title || it.name), city = normTitle(it.city || ''), dt = dayOf(it.published_at || it.date)
    let hit = null
    for (const c of clusters) {
      if (c.city !== city || Math.abs(c.dt - dt) > days) continue
      if (jaccard(w, c.words) >= threshold) { hit = c; break }
    }
    if (hit) { hit.items.push(it); if (dt < hit.dt) hit.dt = dt } else clusters.push({ city, dt, words: w, items: [it] })
  }
  return clusters.map((c) => {
    const its = c.items
    const titles = its.map((i) => String(i.title || i.name || ''))
    const tidy = titles.filter((t) => !/(…|\.\.\.)\s*$/.test(t) && t.length >= 24 && t.length <= 130)
    const best = tidy.sort((a, b) => b.length - a.length)[0] || titles.sort((a, b) => a.length - b.length)[0]
    const seen = new Set(), outlets = []
    for (const i of its) { const n = srcName(i); const k = n + '|' + (i.url || ''); if (seen.has(k)) continue; seen.add(k); outlets.push({ name: n, url: i.url || '' }) }
    const first = its[0]
    return { ...first, title: best, published_at: its.map((i) => i.published_at || i.date).sort()[0], outlets, outlet_count: outlets.length, merged_count: its.length }
  })
}
