#!/usr/bin/env node
// Coleta HISTÓRICA de notícias por mês (para as edições retrospectivas do Jornal).
//
// Por que existe: o coletor diário reescreve public/data/entities.json a cada 6h e não
// guarda arquivo. As edições de janeiro a outubro/2026 precisam de uma coleta com data
// própria, guardada em arquivo, para poder ser regerada sem depender do coletor.
//
// O que usa: a API de arquivo (WordPress REST /wp-json/wp/v2/posts) das fontes que ainda
// expõem histórico por data. Cada fonte declara se é imprensa ou oficial. Fonte sem API
// de arquivo simplesmente não entra — a edição marca a lacuna, nunca a preenche.
//
// Uso:
//   node scripts/jornal/historical-dump.mjs --from 2026-01 --to 2026-10 [--out jornal/dumps]
//   node scripts/jornal/historical-dump.mjs --from 2026-03 --to 2026-03 --source pocosja
//
// Saída: <out>/AAAA-MM.json (um por mês) + <out>/index.json (resumo por mês e por fonte).
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d }
const flag = (n) => process.argv.includes('--' + n)

// Fontes com arquivo público por data. Testadas uma a uma em 02/01/2027:
// - ondapocos.com.br (Portal Onda Poços): imprensa regional, idem (dominio certo; o antigo
//   portalondapocos.com.br nao existe).
// - pocosja.com.br: imprensa regional, /wp-json/wp/v2/posts responde com after/before.
// - caldas.mg.gov.br: prefeitura de Caldas, idem.
// - santaritadecaldas.mg.gov.br: prefeitura de Santa Rita de Caldas, idem.
// Fora da lista (sem arquivo utilizável, conferido em 02/01/2027): Poços.com (pocos.com.br
// responde 503 no http e nada no https),
// Gazeta de Varginha e Varginha Online (sem API), g1 Sul de Minas (só RSS recente),
// Prefeitura de Poços de Caldas (API ignora filtro de data), Câmara de Poços, Andradas,
// Águas da Prata, São João da Boa Vista, Divinolândia, Bandeira do Sul, Santo Antônio do Jardim,
// Botelhos, São Sebastião da Grama, Vargem Grande do Sul, Ibitiúra.
export const SOURCES = [
  { id: 'ondapocos', name: 'Portal Onda Poços', kind: 'imprensa', wp: 'https://ondapocos.com.br', city: 'Poços de Caldas' },
  { id: 'pocosja', name: 'Poços Já', kind: 'imprensa', wp: 'https://www.pocosja.com.br', city: 'Poços de Caldas' },
  { id: 'caldas-pref', name: 'Prefeitura de Caldas', kind: 'oficial', wp: 'https://caldas.mg.gov.br', city: 'Caldas' },
  { id: 'santa-rita-pref', name: 'Prefeitura de Santa Rita de Caldas', kind: 'oficial', wp: 'https://santaritadecaldas.mg.gov.br', city: 'Santa Rita de Caldas' },
]

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

function monthsBetween(from, to) {
  const out = []
  let [y, m] = from.split('-').map(Number)
  const [ty, tm] = to.split('-').map(Number)
  while (y < ty || (y === ty && m <= tm)) {
    out.push(`${y}-${String(m).padStart(2, '0')}`)
    m += 1
    if (m > 12) { m = 1; y += 1 }
  }
  return out
}
const monthBounds = (ym) => {
  const [y, m] = ym.split('-').map(Number)
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return { after: `${ym}-01T00:00:00`, before: `${y}-${String(m).padStart(2, '0')}-${String(last).padStart(2, '0')}T23:59:59`, last }
}
const decode = (s) => String(s ?? '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#8217;/g, '’').replace(/&nbsp;/g, ' ')
  .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const normKey = (t) => decode(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 90)

async function fetchJson(url, tries = 3) {
  let lastErr
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(45000) })
      if (res.status === 400 && i === 0) return { items: [], total: 0 } // WP responde 400 quando a página passa do fim
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const total = Number(res.headers.get('x-wp-total') || 0)
      return { items: await res.json(), total }
    } catch (e) { lastErr = e; await sleep(1200 * (i + 1)) }
  }
  throw lastErr
}

export async function collectSourceMonth(src, ym, { perPage = 100, maxPages = 40 } = {}) {
  const { after, before } = monthBounds(ym)
  const items = []
  let total = 0
  for (let page = 1; page <= maxPages; page++) {
    const url = `${src.wp}/wp-json/wp/v2/posts?after=${after}&before=${before}&per_page=${perPage}&page=${page}&orderby=date&order=asc&_fields=date,link,title,excerpt`
    const { items: rows, total: t } = await fetchJson(url)
    if (t) total = t
    if (!Array.isArray(rows) || !rows.length) break
    for (const r of rows) {
      const date = String(r.date || '').slice(0, 10)
      const title = decode(r.title?.rendered)
      const link = String(r.link || '')
      if (!date || !title || !link) continue
      items.push({ date, title, link, source: src.name, source_id: src.id, kind: src.kind, city: src.city || null, snippet: decode(r.excerpt?.rendered || '').slice(0, 240) })
    }
    if (rows.length < perPage) break
    await sleep(400)
  }
  // dedupe dentro do mês (mesma manchete no mesmo dia)
  const seen = new Set()
  const unique = items.filter((it) => { const k = it.date + '|' + normKey(it.title); if (seen.has(k)) return false; seen.add(k); return true })
  return { items: unique, total: total || unique.length }
}

export async function buildDump({ from, to, out, only = null }) {
  const months = monthsBetween(from, to)
  const sources = only ? SOURCES.filter((s) => only.includes(s.id)) : SOURCES
  const index = { generated_at: new Date().toISOString(), from, to, sources: sources.map((s) => ({ id: s.id, name: s.name, kind: s.kind, wp: s.wp })), months: [] }
  mkdirSync(out, { recursive: true })
  for (const ym of months) {
    const perSource = {}
    const items = []
    for (const src of sources) {
      try {
        const r = await collectSourceMonth(src, ym)
        perSource[src.id] = { name: src.name, kind: src.kind, items: r.items.length, total: r.total }
        items.push(...r.items)
        console.log(JSON.stringify({ month: ym, source: src.id, items: r.items.length, total: r.total }))
      } catch (e) {
        perSource[src.id] = { name: src.name, kind: src.kind, items: 0, error: String(e.message || e) }
        console.log(JSON.stringify({ month: ym, source: src.id, error: String(e.message || e) }))
      }
    }
    // Mescla com o que já existe: uma coleta por fonte (--source) não apaga as outras.
    const prevPath = join(out, `${ym}.json`)
    let merged = items
    let mergedSources = { ...perSource }
    if (existsSync(prevPath)) {
      try {
        const prev = JSON.parse(readFileSync(prevPath, 'utf8'))
        const ids = new Set(sources.map((s) => s.id))
        const keep = (prev.items || []).filter((it) => !ids.has(it.source_id))
        merged = [...keep, ...items]
        mergedSources = { ...(prev.sources || {}), ...perSource }
      } catch { /* arquivo corrompido: segue com o que acabou de ser coletado */ }
    }
    merged.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title))
    const doc = { month: ym, label: `${MESES[Number(ym.slice(5, 7)) - 1]} de ${ym.slice(0, 4)}`, generated_at: index.generated_at, sources: mergedSources, count: merged.length, items: merged }
    writeFileSync(join(out, `${ym}.json`), JSON.stringify(doc, null, 1))
    index.months.push({ month: ym, count: merged.length, by_source: mergedSources })
    console.log(JSON.stringify({ month: ym, total: items.length }))
  }
  writeFileSync(join(out, 'index.json'), JSON.stringify(index, null, 1))
  return index
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const from = arg('from', '2026-01'), to = arg('to', '2026-10')
  const out = resolve(arg('out', 'jornal/dumps'))
  const only = arg('source', '') ? arg('source').split(',') : null
  const index = await buildDump({ from, to, out, only })
  const total = index.months.reduce((a, m) => a + m.count, 0)
  console.log(JSON.stringify({ ok: true, out, months: index.months.length, items: total }))
}
