// Jornal do Vulcão: snapshot, diff e séries. Só lê public/data (dados já públicos no site).
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const SCHEMA = 1
const COMPANY = /\b(ltda|s\.?\/?a\.?|sa|eireli|me|epp|mineraç|mineracao|companhia|cia|empresa|indústria|industria|comércio|comercio|cooperativa|associação|associacao|consórcio|consorcio|holding|participações|participacoes|grupo|metais|minerais|mining|vale|alcoa|votorantim)\b/i

export function readJson(dir, rel, fallback = null) {
  const p = join(dir, rel)
  if (!existsSync(p)) return fallback
  try { return JSON.parse(readFileSync(p, 'utf8')) } catch { return fallback }
}

export function loadData(dir) {
  const muniIdx = readJson(dir, 'municipios/index.json', { cities: [] })
  return {
    summary: readJson(dir, 'eg-summary.json', {}),
    processos: readJson(dir, 'eg-processos.json', []),
    has: { processos: existsSync(join(dir, 'eg-processos.json')), posts: existsSync(join(dir, 'posts.json')), muni: existsSync(join(dir, 'municipios/index.json')), entities: existsSync(join(dir, 'entities.json')), canais: existsSync(join(dir, 'canais.json')), health: existsSync(join(dir, 'health.json')) },
    agents: readJson(dir, 'eg-agents.json', []),
    entities: (readJson(dir, 'entities.json', {}) || {}).entities || [],
    health: readJson(dir, 'health.json', { sources: [] }),
    posts: (readJson(dir, 'posts.json', {}) || {}).posts || [],
    canais: (readJson(dir, 'canais.json', {}) || {}).items || [],
    muni: muniIdx.cities || [],
    protectedAreas: readJson(dir, 'eg-protected.geojson', { features: [] }).features || [],
    reservatorios: readJson(dir, 'explorar/reservatorios.json', null),
    clima: readJson(dir, 'explorar/clima.json', null),
    populacao: readJson(dir, 'explorar/populacao.json', null),
  }
}

// Titular só aparece quando parece pessoa jurídica. Pessoa física fica de fora.
export function holderSafe(name) {
  const n = String(name || '').trim()
  return n && COMPANY.test(n) ? n : ''
}

const count = (arr, f) => arr.reduce((m, x) => { const k = f(x) || 'n/d'; m[k] = (m[k] || 0) + 1; return m }, {})
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])))

// Linha de eg-processos: [id, titular, substância, fase, área ha, ?, ano, uf]
export function computeSnapshot(d, asOf) {
  const proc = d.processos || []
  const noticias = d.entities.filter((e) => e.type === 'noticia')
  const lugares = d.entities.filter((e) => e.type !== 'noticia')
  const s = d.summary || {}
  const off = (s.anm && s.anm.official) || {}
  const srcs = (d.health && d.health.sources) || []
  const metrics = {
    processos: proc.length || s.claims || null,
    terras_raras: s.claims_ree ?? (proc.length ? proc.filter((r) => /TERRAS RARAS/i.test(r[2])).length : null),
    area_ha: proc.length ? Math.round(proc.reduce((a, r) => a + (+r[4] || 0), 0)) : null,
    poligonos: off.polygons ?? null,
    anm_conferido: off.checked ? (off.missing_in_ours === 0 && off.extra_in_ours === 0) : null,
    agentes: s.agents ?? d.agents.length,
    agentes_cultura: s.agents_mapa_cultura ?? null,
    agentes_floresta: s.agents_floresta_ativista ?? null,
    areas_protegidas: s.protected_areas ?? d.protectedAreas.length,
    lugares: d.has.entities ? lugares.length : null,
    noticias: d.has.entities ? noticias.length : null,
    posts: d.has.posts ? d.posts.length : null,
    pnab_links: d.has.muni ? d.muni.reduce((a, c) => a + ((c.counts && c.counts.pnab_links) || 0), 0) : null,
    canais: d.has.canais ? d.canais.length : null,
    fontes_ok: d.has.health ? srcs.filter((x) => x.status === 'ok').length : null,
    fontes_total: d.has.health ? srcs.length : null,
  }
  const topN = (o, n) => {
    const e = Object.entries(sortObj(o)); const top = e.slice(0, n); const rest = e.slice(n).reduce((a, x) => a + x[1], 0)
    const out = Object.fromEntries(top); if (rest) out['Outras'] = rest; return out
  }
  const breakdowns = {
    processos_por_fase: sortObj(count(proc, (r) => r[3])),
    processos_por_substancia: topN(count(proc, (r) => r[2]), 12),
    claims_por_categoria: sortObj(s.claims_by_category || {}),
    noticias_por_cidade: sortObj(count(noticias, (e) => e.city)),
    noticias_por_tema: sortObj(noticias.reduce((m, e) => { (e.temas || ['sem tema']).forEach((t) => { m[t] = (m[t] || 0) + 1 }); return m }, {})),
    lugares_por_tipo: sortObj(count(lugares, (e) => e.type)),
    lugares_por_cidade: sortObj(count(lugares, (e) => e.city)),
  }
  return {
    schema: SCHEMA, as_of: asOf, generated_at: new Date().toISOString(),
    data_stamps: { summary: s.generated_at || null, entities: (d.entities.length && null) || null, news: null, health: (d.health && d.health.generated_at) || null },
    metrics, breakdowns,
  }
}

// Estado item a item (o suficiente para diferenças). Reescrito a cada dia.
export function itemState(d) {
  const processos = {}
  for (const r of d.processos || []) processos[r[0]] = [r[3] || '', r[2] || '', +r[4] || 0, holderSafe(r[1])]
  const noticias = {}
  const lugares = {}
  for (const e of d.entities) {
    if (e.type === 'noticia') noticias[e.id] = [e.title || e.name || '', (e.source && e.source.name) || '', e.published_at || '', e.city || '', e.url || '']
    else lugares[e.id] = [e.name || '', e.city || '', e.type || '']
  }
  const posts = {}
  for (const p of d.posts) posts[p.slug] = [p.title_pt || '', p.published_at || '']
  return { processos, noticias, lugares, posts }
}

export function diffStates(prev, cur) {
  const out = {}
  for (const k of Object.keys(cur)) {
    const a = (prev && prev[k]) || {}, b = cur[k]
    if (!Object.keys(a).length) { out[k] = { added: [], removed: [], changed: [], baseline: true }; continue }
    const added = Object.keys(b).filter((id) => !(id in a)).map((id) => [id, ...b[id]])
    const removed = Object.keys(a).filter((id) => !(id in b)).map((id) => [id, ...a[id]])
    const changed = k === 'processos'
      ? Object.keys(b).filter((id) => id in a && a[id][0] !== b[id][0]).map((id) => [id, a[id][0], b[id][0], b[id][1]])
      : []
    out[k] = { added, removed, changed }
  }
  return out
}

export function diffMetrics(prevM, curM) {
  const out = {}
  for (const k of Object.keys(curM)) {
    const a = prevM ? prevM[k] : undefined, b = curM[k]
    out[k] = typeof a === 'number' && typeof b === 'number' ? { from: a, to: b, delta: +(b - a).toFixed(2) } : { from: a ?? null, to: b }
  }
  return out
}

export function diffBreakdown(prev, cur) {
  const keys = new Set([...Object.keys(prev || {}), ...Object.keys(cur || {})])
  return [...keys].map((k) => ({ key: k, from: (prev || {})[k] || 0, to: (cur || {})[k] || 0 })).map((x) => ({ ...x, delta: x.to - x.from }))
    .sort((a, b) => b.to - a.to || Math.abs(b.delta) - Math.abs(a.delta))
}

export function listSnapshots(root) {
  const dir = join(root, 'snapshots')
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))
}

export function loadDiff(root, date) { return readJson(root, `diffs/${date}.json`, null) }

export const fmt = (n) => (n == null ? 'n/d' : Number(n).toLocaleString('pt-BR'))
export const sign = (n) => (n > 0 ? `+${fmt(n)}` : n < 0 ? `−${fmt(Math.abs(n))}` : '0')

export function ymd(date) { return date.toISOString().slice(0, 10) }
export function addDays(s, n) { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return ymd(d) }

// Barreiras de conteúdo: nada de telefone, nada de menção a IA.
export const PHONE = /(\+?55\s?)?\(?\b\d{2}\)?[\s.-]?9?\d{4}[\s.-]\d{4}\b/
export const AI = /\b(IA|AI|A\.I\.|intelig[eê]ncia artificial|chatgpt|gpt-?\d*|llm|claude|openai|anthropic|opencode)\b/
export function assertClean(text, label = 'issue') {
  const t = String(text).replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ')
  const p = t.match(PHONE); if (p) throw new Error(`${label}: padrão de telefone encontrado: ${p[0]}`)
  const a = t.match(AI); if (a) throw new Error(`${label}: menção proibida encontrada: ${a[0]}`)
}
