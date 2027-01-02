#!/usr/bin/env node
// Gera uma edição do Jornal do Vulcão (PDF A4) a partir de jornal/ (snapshots, diffs) e public/data.
// Uso: node scripts/jornal/issue.mjs --kind weekly|monthly [--end AAAA-MM-DD] [--root jornal] [--data public/data]
//        [--out jornal/out] [--publish public/jornal] [--no-pdf]
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync, rmSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { loadData, listSnapshots, loadDiff, readJson, fmt, sign, addDays, ymd, assertClean, diffBreakdown } from './lib.mjs'
import { lineChart, barsH, diffBars, dumbbell, dotMap, columns, C } from './charts.mjs'
import { scrap, CSS, grainPng, rng } from './collage.mjs'
import { decorate, BACKDROP_CSS } from './backdrop.mjs'
import { duo, vside, ptag, pal, POSTER_CSS } from './poster.mjs'
import { dedupeNews } from './dedupe.mjs'

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d }
const flag = (n) => process.argv.includes('--' + n)
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const MES3 = MESES.map((m) => m.slice(0, 3).toUpperCase())
const dBR = (s) => { const [y, m, d] = String(s || '').slice(0, 10).split('-'); return y ? `${d}/${m}/${y}` : '' }
const dLong = (s) => { const [y, m, d] = s.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${y}` }
const dShort = (s) => { const [, m, d] = s.split('-').map(Number); return `${d} ${MES3[m - 1]}` }
function isoWeek(s) { const d = new Date(s + 'T12:00:00Z'); const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7) }

// ---- fontes (fontsource, já nas dependências do site) ----
function fontFaces() {
  const req = createRequire(resolve('package.json'))
  const roots = [resolve('node_modules'), process.env.JORNAL_NODE_MODULES].filter(Boolean)
  const find = (rel) => { for (const r of roots) { const p = join(r, rel); if (existsSync(p)) return 'file://' + p } throw new Error('fonte não encontrada: ' + rel) }
  const f = (fam, rel, extra = '') => `@font-face{font-family:'${fam}';src:url(${find(rel)}) format('woff2');font-display:block;${extra}}`
  return [
    f('Anton', '@fontsource/anton/files/anton-latin-400-normal.woff2'),
    f('Instrument Serif', '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2'),
    f('Instrument Serif', '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2', 'font-style:italic;'),
    f('Inter Tight Variable', '@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2', 'font-weight:100 900;'),
  ].join('\n')
}

// ---- período ----
export function period(kind, end) {
  if (kind === 'monthly') { const start = end.slice(0, 8) + '01'; const last = addDays(addDays(start, 32).slice(0, 8) + '01', -1); return { start, end, complete: end === last } }
  return { start: addDays(end, -6), end, complete: true }
}

function mergeDiffs(root, start, end) {
  const out = { processos: { added: new Map(), removed: new Map(), changed: new Map() }, noticias: { added: new Map(), removed: new Map() }, lugares: { added: new Map(), removed: new Map() }, posts: { added: new Map() }, daily: [], baselineFrom: null }
  for (let d = addDays(start, 0); d <= end; d = addDays(d, 1)) {
    const df = loadDiff(root, d)
    if (!df) { out.daily.push({ date: d, added: 0, removed: 0, news: 0, missing: true }); continue }
    const it = df.items || {}
    const bl = it.processos && it.processos.baseline
    if (bl && !out.baselineFrom) out.baselineFrom = d
    const P = it.processos || { added: [], removed: [], changed: [] }
    P.added.forEach((r) => { out.processos.added.set(r[0], r); out.processos.removed.delete(r[0]) })
    P.removed.forEach((r) => { out.processos.removed.set(r[0], r); out.processos.added.delete(r[0]) })
    P.changed.forEach((r) => { const prev = out.processos.changed.get(r[0]); out.processos.changed.set(r[0], prev ? [r[0], prev[1], r[2], r[3]] : r) })
    ;['noticias', 'lugares'].forEach((k) => { const x = it[k] || { added: [], removed: [] }; x.added.forEach((r) => out[k].added.set(r[0], r)); x.removed.forEach((r) => out[k].removed.set(r[0], r)) })
    ;((it.posts || {}).added || []).forEach((r) => out.posts.added.set(r[0], r))
    out.daily.push({ date: d, added: bl ? 0 : P.added.length, removed: bl ? 0 : P.removed.length, news: ((it.noticias || {}).added || []).length, baseline: !!bl, since: df.since })
  }
  return out
}

function centroid(geom) { const ring = geom.type === 'Polygon' ? geom.coordinates[0] : geom.coordinates[0][0]; let x = 0, y = 0; ring.forEach((p) => { x += p[0]; y += p[1] }); return [x / ring.length, y / ring.length] }

function delta(m, key) {
  const x = m[key]
  if (!x || x.delta == null) return `<span class="pillb nd">NOVO NA SÉRIE</span>`
  if (x.delta === 0) return `<span class="pillb eq">= IGUAL</span>`
  return `<span class="pillb ${x.delta > 0 ? 'up' : ''}">${sign(x.delta)}</span>`
}

export function buildIssue({ kind, end, root, dataDir, publishDir, slot = '' }) {
  const per = period(kind, end)
  const snaps = listSnapshots(root)
  const cur = snaps.filter((s) => s.as_of <= end).pop()
  if (!cur) throw new Error('sem snapshot até ' + end)
  const baseSnap = snaps.filter((s) => s.as_of < per.start).pop() || snaps[0]
  const partialBase = !snaps.some((s) => s.as_of < per.start)
  const M = {}
  for (const k of Object.keys(cur.metrics)) { const a = baseSnap.metrics[k], b = cur.metrics[k]; M[k] = typeof a === 'number' && typeof b === 'number' && baseSnap !== cur ? { from: a, to: b, delta: b - a } : { from: a ?? null, to: b } }
  const ann = readJson(root, 'annotations.json', {})
  // Quebras de série (ex.: troca de fonte) não podem virar "variação": a comparação recomeça depois da quebra.
  const brk = (ann.series || []).filter((a) => a.discontinuity && a.date > baseSnap.as_of && a.date <= end)
  let procBase = baseSnap
  if (brk.length) {
    procBase = snaps.find((s) => s.as_of >= brk[brk.length - 1].date) || cur
    for (const k of ann.affects || ['processos', 'area_ha', 'terras_raras', 'poligonos']) { const a = procBase.metrics[k], b = cur.metrics[k]; M[k] = typeof a === 'number' && typeof b === 'number' && procBase !== cur ? { from: a, to: b, delta: b - a } : { from: a ?? null, to: b } }
  }
  // Janela real de comparação: se a série ainda não tinha dados antes do início do período, vale a data do 1º snapshot.
  const effStart = partialBase ? baseSnap.as_of : per.start
  const D = mergeDiffs(root, partialBase ? addDays(baseSnap.as_of, 1) : per.start, per.end)
  const d = loadData(dataDir)
  const idx = readJson(root, 'issues/index.json', { issues: [] }).issues
  // slot 'current': a mensal do mes corrente tem UM id fixo (monthly-AAAA-MM) e o arquivo e
  // reescrito todo dia, cobrindo do dia 1 ate hoje. Ao fechar o mes, a versao final usa
  // monthly-AAAA-MM-DD e o slot e apagado (ver prune abaixo).
  const slotId = `${kind}-${end.slice(0, 7)}`
  const id = slot === 'current' ? slotId : `${kind}-${end}`
  const number = idx.filter((i) => i.kind === kind && i.id !== id && i.id !== slotId).length + 1
  const isoWeekFull = new Date(per.start + 'T12:00:00Z').getUTCDay() === 1 && new Date(end + 'T12:00:00Z').getUTCDay() === 0 && !partialBase
  const winTxt = `${dShort(effStart)} a ${dShort(end)} ${end.slice(0, 4)}`
  const dLab = (x) => { const [, m, d] = x.split('-').map(Number); return `${d} de ${MESES[m - 1]}` }
  const label = kind === 'weekly' ? `${dLab(per.start)} a ${dLab(end)} de ${end.slice(0, 4)} (semana)` : `1 a ${+end.slice(8, 10)} de ${MESES[+end.slice(5, 7) - 1]} de ${end.slice(0, 4)}${per.complete ? '' : ' (até hoje)'}`
  const range = kind === 'weekly' ? `${partialBase ? 'DADOS DESDE ' : ''}${winTxt}` : `${MESES[+end.slice(5, 7) - 1].toUpperCase()} ${end.slice(0, 4)}${per.complete ? '' : ` (ATÉ ${dShort(end)})`}${partialBase ? ` · COMPARAÇÃO DESDE ${dShort(baseSnap.as_of)}` : ''}`
  const baselineNote = D.baselineFrom
  const serie = snaps.filter((s) => s.as_of >= per.start && s.as_of <= end)
  const serieFull = serie.length >= 2 ? serie : snaps.filter((s) => s.as_of <= end)
  const P = D.processos
  const nNew = P.added.size, nOut = P.removed.size, nCh = P.changed.size
  const newsCur = d.entities.filter((e) => e.type === 'noticia')
  const newsNew = [...D.noticias.added.values()]
  const shownNewsIds = new Set(newsNew.map((r) => r[0]))
  // notícias do período: novas; senão as mais recentes (rótulo honesto na página)
  const byDate = (a, b) => String(b.published_at || '').localeCompare(String(a.published_at || ''))
  const tCut = (t) => { t = String(t || ''); return t.length > 150 ? t.slice(0, 147) + '…' : t }
  const periodNews = newsCur.filter((e) => (e.published_at || '').slice(0, 10) >= per.start).sort(byDate)
  const newsDed = dedupeNews(periodNews)
  const newsList = (newsDed.length >= 6 ? newsDed : newsCur.slice().sort(byDate)).slice(0, 15)
  const newsLabel = newsDed.length >= 6 ? `${newsDed.length} ${newsDed.length === 1 ? 'história' : 'histórias'} · ${periodNews.length} ${periodNews.length === 1 ? 'publicação' : 'publicações'} no período` : 'as mais recentes no site'

  // ---- imagens credenciadas (só as que têm crédito no posts.json) ----
  const pub = resolve(dataDir, '..')
  const img = (slug) => {
    const p = d.posts.find((x) => x.slug === slug); if (!p) return null
    const rel = p.cover || p.poster; if (!rel) return null
    const fp = join(pub, rel.replace(/^\//, '')); if (!existsSync(fp) || !p.credit) return null
    return { src: 'file://' + fp, credit: p.credit, title: p.title_pt, slug }
  }

  const pages = []
  const tot = kind === 'monthly' ? 8 : 7
  const folio = (n, sec) => `<div class="folio"><span>Jornal do Vulcão · ${esc(label)}</span><span>${esc(sec)}</span><span>${n}/${tot}</span></div>`
  const head = (title, kick, rot = -1.2, bg = '#ff4b1f') => `<div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(kick)}</div><div class="anton" style="font-size:50px">${esc(title)}</div>`, { seed: title.length * 13 + 5, rot, bg, tape: 1, pad: 16, shadow: 6 })}</div>`

  // ====== CAPA ======
  const heroNum = fmt(cur.metrics.processos)
  const dProc = M.processos.delta
  const headline = nNew || nOut || nCh ? `${nNew} NOVOS · ${nOut} SAÍRAM · ${nCh} MUDARAM DE FASE` : (dProc ? `${sign(dProc)} PROCESSOS` : 'SEM VARIAÇÃO NOS PROCESSOS')
  const ransom = (words) => { const bgs = ['#ffd23f', '#0e0e0c', '#ff4b1f', '#f6f2ea', '#1f7a4d']; const r = rng(words.length * 31); return `<div class="ransom">${words.map((w, i) => { const b = bgs[Math.floor(r() * bgs.length)]; const dark = b === '#0e0e0c' || b === '#1f7a4d'; return `<span class="anton" style="background:${b};color:${dark ? '#efeae2' : '#0e0e0c'};font-size:${24 + Math.floor(r() * 12)}px;transform:rotate(${((r() - 0.5) * 6).toFixed(1)}deg)">${esc(w)}</span>` }).join('')}</div>` }
  const ticker = [['agentes', cur.metrics.agentes], ['lugares', cur.metrics.lugares], ['notícias', cur.metrics.noticias], ['terras raras', cur.metrics.terras_raras], ['posts', cur.metrics.posts], ['canais', cur.metrics.canais]].filter((x) => x[1] != null).map((x) => `${x[0].toUpperCase()} ${fmt(x[1])}`).join('  |  ')
  const ACC0 = pal(number)
  // ---- arte da capa: mapa do mês gerado dos dados, nunca um cartaz de evento vencido ----
  const mesUp = MESES[+end.slice(5, 7) - 1].toUpperCase()
  const coverArt = (() => {
    const gj = readJson(dataDir, 'eg-claims.geojson', { features: [] })
    const cent = (geom) => { const ring = geom.type === 'Polygon' ? geom.coordinates[0] : geom.coordinates[0][0]; let x = 0, y = 0; ring.forEach((q) => { x += q[0]; y += q[1] }); return [x / ring.length, y / ring.length] }
    const claims = gj.features.map((f) => { const c = cent(f.geometry); return { lon: c[0], lat: c[1], ree: !!f.properties.ree } })
    const places = d.entities.filter((e) => e.type !== 'noticia' && e.lat).map((e) => ({ lon: e.lon, lat: e.lat }))
    const labs = d.muni.map((c) => readJson(dataDir, `municipios/${c.slug}.json`, null)).filter((c) => c && c.lat).map((c) => ({ lon: c.lon, lat: c.lat, t: c.name }))
    const popm = {}; ((d.populacao && d.populacao.items) || []).forEach((x) => { popm[x.city] = x.population })
    const top = labs.slice().sort((a, b) => (popm[b.t] || 0) - (popm[a.t] || 0)).slice(0, 5)
    const all = [...claims.map((x) => ({ lon: x.lon, lat: x.lat, r: 2.6, c: x.ree ? ACC0 : '#efeae2', o: x.ree ? 1 : 0.4 })), ...places.map((x) => ({ lon: x.lon, lat: x.lat, r: 2.2, c: '#37b06c', o: 0.9 }))]
    const q = (a, f) => { const v = a.slice().sort((m, n) => m - n); return v[Math.min(v.length - 1, Math.max(0, Math.round(f * (v.length - 1))))] }
    const xs = all.map((x) => x.lon), ys = all.map((x) => x.lat)
    return { dots: all, labels: top, box: [q(xs, .02), q(ys, .02), q(xs, .98), q(ys, .98)], n: all.length }
  })()
  const monthMap = `<div class="abs" style="left:0;right:0;top:640px;bottom:76px;z-index:1;background:#111110;border-top:3px solid ${ACC0};overflow:hidden">
      <div style="position:absolute;left:60px;top:16px;right:60px;display:flex;justify-content:space-between;align-items:baseline"><div class="lbl" style="color:${ACC0};letter-spacing:.2em">Mapa do mês · processos da ANM · ${esc(mesUp)} ${end.slice(0, 4)}</div><div class="lbl" style="color:#b9b3a6">${fmt(coverArt.n)} pontos · ${fmt(coverArt.labels.length)} cidades nomeadas</div></div>
      <div style="position:absolute;left:58px;top:44px">${dotMap({ dots: coverArt.dots, labels: coverArt.labels, w: 442, h: 316, bbox: coverArt.box, dark: true })}</div>
      <div style="position:absolute;left:530px;top:48px;right:58px">
        <div class="lbl" style="color:#b9b3a6;letter-spacing:.18em;margin-bottom:9px">Como ler</div>
        <div class="lbl" style="color:#efeae2;line-height:2.1"><b style="color:${ACC0}">●</b> terras raras<br><b style="color:#efeae2">●</b> outros processos<br><b style="color:#37b06c">●</b> lugares e espaços<br><b style="color:#ffd23f">■</b> cidades nomeadas</div>
        <div class="serif" style="color:#efeae2;font-size:13px;line-height:1.35;margin-top:14px">O planalto alcalino de Caldas a Poços, com os processos minerários registrados na ANM e os pontos do Observatório. Cada quadrado amarelo é uma das cinco cidades mais populosas da região.</div>
      </div>
      <div class="abs pcap" style="left:60px;right:60px;bottom:8px;z-index:7">Cada ponto é o centro do polígono de um processo (ANM/SIGMINE via EG-Maps); quadrados amarelos são as cidades (OpenStreetMap, ODbL). Posições aproximadas, não limites oficiais.</div>
    </div>`
  pages.push(`<section class="page post">
    <div class="abs" style="left:12px;top:10px;right:12px;height:36px;background:#000;border-radius:14px;color:#efeae2;display:flex;align-items:center;justify-content:space-between;padding:0 18px;z-index:5"><span class="lbl">Edição ${kind === 'weekly' ? 'semanal' : 'mensal'} nº ${number}</span><span class="lbl">${esc(range)}</span><span class="lbl">Planalto Alcalino · MG</span></div>
    ${vside('Observatório do Planalto Alcalino · Minas Gerais', 'left:16px;top:70px;bottom:470px')}
    <div class="abs lbl" style="left:60px;top:64px;letter-spacing:.3em;color:#efeae2;z-index:6">JORNAL DO</div>
    <div class="abs mega" style="left:52px;top:92px;font-size:236px;color:${ACC0};z-index:6">VULCÃO</div>
    <div class="abs" style="left:60px;top:322px;display:flex;flex-wrap:wrap;gap:8px;width:600px;z-index:6">${headline.split(' · ').map((w) => ptag(esc(w), ACC0)).join('')}</div>
    <div class="abs" style="left:60px;top:400px;z-index:6"><div class="lbl" style="color:#b9b3a6;letter-spacing:.2em">PROCESSOS MINERÁRIOS NA ANM · ${dBR(end)}</div><div class="mega" style="font-size:150px;color:#efeae2;margin-top:2px">${heroNum}</div><div style="display:flex;gap:8px;align-items:center;margin-top:8px">${delta({ x: M.processos }, 'x')} <span class="lbl" style="color:#b9b3a6">${procBase === cur ? '' : 'desde ' + dBR(procBase.as_of)}</span></div><div class="serif" style="font-size:19px;line-height:1.22;margin-top:8px;color:#efeae2;max-width:420px">${fmt(cur.metrics.terras_raras)} associados a terras raras · ${fmt(cur.metrics.area_ha)} ha requeridos</div></div>
    <div class="abs serif" style="right:52px;top:400px;width:186px;font-size:16px;line-height:1.4;color:#efeae2;z-index:6"><span class="lbl" style="display:block;margin-bottom:6px;color:#b9b3a6">Neste número</span>2 · Os números do momento<br>3 · O que mudou (diffs)<br>4 · Gráficos no tempo<br>5 · Mapa e território<br>${kind === 'monthly' ? '6 · Água e clima<br>7 · Notícias do site<br>8 · Fontes e expediente' : '6 · Notícias do site<br>7 · Fontes e expediente'}</div>
    ${monthMap}
    <div class="abs" style="left:14px;right:14px;bottom:46px;height:30px;background:#0e0e0c;border-radius:12px;color:#ffd23f;overflow:hidden;display:flex;align-items:center;white-space:nowrap;z-index:9"><span class="anton" style="font-size:12.5px;letter-spacing:.09em;padding-left:16px">${esc(ticker)}</span></div>
    <div class="abs lbl" style="left:60px;right:52px;bottom:14px;z-index:9;line-height:1.5;font-size:7.5px;color:#b9b3a6">Fontes: ANM/SIGMINE via EG-Maps, OpenStreetMap, imprensa regional (títulos e links). Detalhes e licenças na última página.</div>
  </section>`)

  // ====== NÚMEROS ======
  const statDefs = [
    ['processos', 'Processos minerários (ANM)', (v) => fmt(v), '#f6f2ea'],
    ['terras_raras', 'Associados a terras raras', fmt, '#ffd23f'],
    ['area_ha', 'Hectares requeridos', fmt, '#f6f2ea'],
    ['agentes', 'Agentes e coletivos mapeados', fmt, '#f6f2ea'],
    ['lugares', 'Lugares no mapa (OSM)', fmt, '#ff4b1f'],
    ['noticias', 'Notícias no site', fmt, '#f6f2ea'],
    ['posts', 'Posts do site', fmt, '#f6f2ea'],
    ['pnab_links', 'Links PNAB públicos', fmt, '#ffd23f'],
    ['canais', 'Canais de denúncia verificados', fmt, '#f6f2ea'],
    ['areas_protegidas', 'Áreas protegidas no mapa', fmt, '#f6f2ea'],
    ['poligonos', 'Polígonos oficiais ANM', fmt, '#f6f2ea'],
    ['fontes_ok', 'Fontes de coleta no ar', (v) => `${v}/${cur.metrics.fontes_total}`, '#1f7a4d'],
  ].filter((x) => cur.metrics[x[0]] != null)
  const lede = (() => {
    const a = [`Em ${dLong(end)}, o Observatório lista ${fmt(cur.metrics.processos)} processos minerários da ANM na região${cur.metrics.terras_raras != null ? `, ${fmt(cur.metrics.terras_raras)} deles associados a terras raras` : ''}.`]
    if (procBase !== cur && M.processos.delta != null) a.push(M.processos.delta === 0 ? `O total não mudou desde ${dBR(procBase.as_of)}.` : `O total variou ${sign(M.processos.delta)} desde ${dBR(procBase.as_of)}.`)
    if (brk.length) a.push(`Em ${dBR(brk[brk.length - 1].date)} o site passou a usar o registro completo da ANM, então o salto anterior não conta como variação.`)
    if (newsNew.length) a.push(`${newsNew.length} notícias novas entraram no site desde ${dBR(baseSnap.as_of)}.`)
    if (partialBase) a.push(`A série começou em ${dBR(baseSnap.as_of)}; comparações anteriores a essa data não existem.`)
    return a.join(' ')
  })()
  pages.push(`<section class="page">${head('OS NÚMEROS DO MOMENTO', `${label} · fechamento em ${dBR(end)}`)}
    ${vside('Os números do momento · ' + esc(label), 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:34px;top:138px;width:726px"><div class="serif" style="font-size:20px;line-height:1.14;max-width:700px"><span class="hl">${esc(lede)}</span></div></div>
    <div class="abs" style="left:28px;top:300px;width:738px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px 22px">
      ${statDefs.map((s, i) => scrap(`<div class="lbl" style="min-height:22px">${esc(s[1])}</div><div class="anton" style="font-size:${String(s[2](cur.metrics[s[0]])).length > 7 ? 46 : 58}px;margin:6px 0 8px;${s[3] === '#ff4b1f' || s[3] === '#1f7a4d' ? 'color:' + (s[3] === '#1f7a4d' ? '#efeae2' : '#0e0e0c') : ''}">${esc(s[2](cur.metrics[s[0]]))}</div>${delta(M, s[0])}`, { seed: 100 + i * 17, rot: ((i * 37) % 7 - 3) * 0.55, bg: s[3], tape: i % 4 === 1 ? 1 : 0, pad: 16, shadow: 5, style: 'min-height:136px;' + (s[3] === '#1f7a4d' ? 'color:#efeae2' : '') })).join('')}
    </div>
    <div class="abs" style="left:34px;top:${300 + Math.ceil(statDefs.length / 3) * 162 + 6}px;width:726px">${scrap(`<div class="lbl" style="margin-bottom:4px">Como ler</div><div style="font-size:10.5px;line-height:1.45">Cada número vem do último fechamento diário dos dados do site. A etiqueta mostra a diferença em relação a ${dBR(baseSnap.as_of)}${partialBase ? ' (início da série)' : ' (fechamento anterior ao período)'}. <b>NOVO NA SÉRIE</b> quer dizer que o indicador ainda não existia no fechamento de comparação. Todo número tem fonte pública na página final.</div>`, { seed: 77, rot: -0.6, bg: '#f6f2ea', pad: 12, shadow: 4 })}</div>
    ${folio(2, 'Números')}</section>`)

  // ====== DIFFS ======
  const procRow = (r, kindx) => kindx === 'ch'
    ? `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[3])}</td><td>${esc(r[1])} para <b>${esc(r[2])}</b></td></tr>`
    : `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[2])}</td><td>${esc(r[1])}</td><td style="text-align:right">${fmt(r[3])} ha</td><td>${esc(r[4] || 'titular omitido')}</td></tr>`
  const mkTable = (rows, title, color) => rows.length ? `<div class="lbl" style="margin:10px 0 3px"><span class="pillb" style="background:${color};color:${color === '#ff4b1f' ? '#0e0e0c' : '#efeae2'}">${esc(title)}</span></div><table class="t"><tr><th>Processo</th><th>Substância</th><th>Fase</th><th style="text-align:right">Área</th><th>Titular</th></tr>${rows.slice(0, 9).map((r) => procRow(r)).join('')}</table>${rows.length > 9 ? `<div class="cap">+ ${rows.length - 9} outros no arquivo de diffs.</div>` : ''}` : ''
  const chRows = [...P.changed.values()]
  const phaseBD = diffBreakdown(procBase.breakdowns.processos_por_fase, cur.breakdowns.processos_por_fase)
  const baseHasPhase = Object.keys(procBase.breakdowns.processos_por_fase || {}).length > 0 && procBase !== cur
  const noItemDiff = !nNew && !nOut && !nCh
  const dailyDiff = D.daily.filter((x) => !x.missing)
  const LAB = { processos: 'Processos ANM', terras_raras: 'Associados a terras raras', area_ha: 'Hectares requeridos', agentes: 'Agentes e coletivos', lugares: 'Lugares no mapa', noticias: 'Notícias no site', posts: 'Posts do site', pnab_links: 'Links PNAB públicos', canais: 'Canais de denúncia', areas_protegidas: 'Áreas protegidas', poligonos: 'Polígonos ANM', fontes_ok: 'Fontes no ar' }
  const newsByCity = Object.entries(D.noticias.added.size ? [...D.noticias.added.values()].reduce((m, r) => { m[r[4] || 'n/d'] = (m[r[4] || 'n/d'] || 0) + 1; return m }, {}) : {}).sort((x, y) => y[1] - x[1])
  pages.push(`<section class="page">${head('O QUE MUDOU', 'Diffs: antes e depois, item por item', 1)}
    ${vside('Diffs: antes e depois, item por item', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:30px;top:146px;width:734px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px">
      ${[[nNew, 'processos novos', '#ff4b1f'], [nOut, 'processos que saíram', '#f6f2ea'], [nCh, 'mudaram de fase', '#ffd23f'], [D.noticias.added.size, 'notícias novas', '#f6f2ea']].map((x, i) => scrap(`<div class="anton" style="font-size:58px">${x[0]}</div><div class="lbl">${x[1]}</div><div class="cap">desde ${dBR(baseSnap.as_of)}</div>`, { seed: 300 + i * 9, rot: (i % 2 ? 1 : -1) * 1.2, bg: x[2], pad: 14, shadow: 5 })).join('')}
    </div>
    <div class="abs" style="left:34px;top:290px;width:716px;display:flex;flex-direction:column;gap:20px">
      ${noItemDiff ? scrap(`<div class="serif" style="font-size:22px;line-height:1.15">Nenhum processo entrou, saiu ou mudou de fase entre ${dBR(procBase.as_of === cur.as_of ? effStart : procBase.as_of)} e ${dBR(per.end)}.</div><div class="cap" style="font-size:9.5px;margin-top:6px">${baselineNote ? `A comparação item a item começa em ${dBR(addDays(baselineNote, 1))}: em ${dBR(baselineNote)} o registro completo da ANM (${fmt(cur.metrics.processos)} processos) passou a ser consumido, então o salto daquele dia não é novidade e não entra na lista de novos.` : 'Comparação feita entre os fechamentos diários de processos (número, substância, fase, área).'}</div>`, { seed: 91, rot: -.5, bg: '#f6f2ea', pad: 16, shadow: 5, tape: 1 }) : scrap(`${mkTable([...P.added.values()], 'Novos no registro', '#ff4b1f')}${mkTable([...P.removed.values()], 'Saíram do registro', '#0e0e0c')}${chRows.length ? `<div class="lbl" style="margin:10px 0 3px"><span class="pillb" style="background:#ffd23f;color:#0e0e0c">Mudaram de fase</span></div><table class="t"><tr><th>Processo</th><th>Substância</th><th>De, para</th></tr>${chRows.slice(0, 9).map((r) => procRow(r, 'ch')).join('')}</table>` : ''}`, { seed: 92, rot: -.3, bg: '#f6f2ea', pad: 14, shadow: 5, tape: 1 })}
      ${scrap(`<div class="lbl" style="margin-bottom:6px">Indicadores: antes ○ e agora ●  (comparação com ${dBR(baseSnap.as_of)})</div><table class="t"><tr><th>Indicador</th><th style="text-align:right">Antes</th><th style="text-align:right">Agora</th><th style="text-align:right">Variação</th></tr>${Object.keys(LAB).filter((k) => cur.metrics[k] != null).map((k) => { const m = M[k]; return `<tr><td><b>${LAB[k]}</b></td><td style="text-align:right">${m.from == null ? '-' : fmt(m.from)}</td><td style="text-align:right"><b>${fmt(m.to)}</b></td><td style="text-align:right">${m.delta == null ? 'novo na série' : m.delta === 0 ? '=' : sign(m.delta)}</td></tr>` }).join('')}</table>`, { seed: 143, rot: .3, bg: '#f6f2ea', pad: 14, shadow: 5 })}
      ${scrap(`<div class="lbl" style="margin-bottom:5px">Registro diário (comparação desde ${dBR(baseSnap.as_of)})</div><table class="t"><tr><th>Dia</th><th>Processos +</th><th>Processos −</th><th>Notícias novas</th><th>Observação</th></tr>${D.daily.map((x) => `<tr><td><b>${dBR(x.date)}</b></td><td>${x.missing ? 'n/d' : x.added}</td><td>${x.missing ? 'n/d' : x.removed}</td><td>${x.missing ? 'n/d' : x.news}</td><td>${x.missing ? 'sem fechamento' : x.baseline ? 'início da comparação de itens' : ''}</td></tr>`).join('')}</table>`, { seed: 171, rot: .2, bg: '#f6f2ea', pad: 12, shadow: 4 })}
    </div>
    ${folio(3, 'Diffs')}</section>`)

  // ====== GRÁFICOS ======
  const ser = (key, label, color, dash) => ({ label, color, dash, points: serieFull.map((s) => [s.as_of, s.metrics[key]]).filter((p) => p[1] != null) })
  const notes = (ann.series || []).filter((a) => a.date >= serieFull[0].as_of && a.date <= end)
  const diffDays = dailyDiff.slice(-14)
  const noMoves = diffDays.every((x) => !x.added && !x.removed)
  pages.push(`<section class="page">${head('GRÁFICOS NO TEMPO', 'Séries, diffs e distribuições', -1.5, '#ffd23f')}
    ${vside('Séries, diffs e distribuições', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:146px;width:738px;display:flex;flex-direction:column;gap:24px">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:22px">
      ${scrap(`<div class="lbl">Processos ANM no tempo</div>${lineChart({ series: [ser('processos', 'Processos', C.acc)], w: 330, h: 250 })}<div class="cap">${notes.length ? notes.map((n) => `${dBR(n.date)}: ${esc(n.text)}`).join(' · ') : 'Fonte: ANM/SIGMINE via EG-Maps.'}</div>`, { seed: 201, rot: -.8, bg: '#f6f2ea', tape: 1, pad: 14, shadow: 5 })}
      ${scrap(`<div class="lbl">Entradas e saídas de processos por dia</div>${diffBars({ days: diffDays.map((x) => ({ date: x.date, added: x.added, removed: x.removed })), w: 330, h: 250 })}<div class="cap">Laranja entra, preto sai, verde = dia sem mudança.${noMoves ? ' Nenhum processo entrou ou saiu nos dias comparados.' : ''}</div>`, { seed: 202, rot: .7, bg: '#f6f2ea', tape: 1, pad: 14, shadow: 5 })}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:22px">
      ${scrap(`<div class="lbl">Notícias, lugares e agentes no site</div>${lineChart({ series: [ser('noticias', 'Notícias', C.acc), ser('lugares', 'Lugares', C.ink), ser('agentes', 'Agentes', C.green, true)], w: 330, h: 250, area: false })}<div class="cap"><b style="color:#ff4b1f">■</b> notícias <b>■</b> lugares <b style="color:#1f7a4d">■</b> agentes</div>`, { seed: 203, rot: .5, bg: '#f6f2ea', pad: 14, shadow: 5 })}
      ${scrap(`<div class="lbl">Notícias por cidade (no site)</div>${barsH({ items: Object.entries(cur.breakdowns.noticias_por_cidade).slice(0, 7), w: 330, hi: 1, labelW: 130, rowH: 24 })}`, { seed: 207, rot: -.3, bg: '#ffd23f', pad: 14, shadow: 5 })}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:22px">
      ${scrap(`<div class="lbl">Processos por fase (hoje)</div>${barsH({ items: Object.entries(cur.breakdowns.processos_por_fase).slice(0, 8), w: 330, hi: 1, labelW: 150, rowH: 22 })}`, { seed: 205, rot: .4, bg: '#f6f2ea', pad: 14, shadow: 5, tape: 1 })}
      ${scrap(`<div class="lbl">Substâncias mais requeridas (hoje)</div>${barsH({ items: Object.entries(cur.breakdowns.processos_por_substancia).slice(0, 8), w: 330, hi: 0, labelW: 130, rowH: 22 })}`, { seed: 206, rot: -.4, bg: '#f6f2ea', pad: 14, shadow: 5 })}
    </div>
</div></div>${folio(4, 'Gráficos')}</section>`)

  // ====== MAPA ======
  const gj = readJson(dataDir, 'eg-claims.geojson', { features: [] })
  const dots = gj.features.map((f) => { const c = centroid(f.geometry); return { lon: c[0], lat: c[1], r: 1.7, c: f.properties.ree ? C.acc : C.ink, o: f.properties.ree ? 0.9 : 0.4 } })
  const placeDots = d.entities.filter((e) => e.type !== 'noticia' && e.lat).map((e) => ({ lon: e.lon, lat: e.lat, r: 1.5, c: C.green, o: 0.8 }))
  const cityLabels = d.muni.map((c) => readJson(dataDir, `municipios/${c.slug}.json`, null)).filter((c) => c && c.lat).map((c) => ({ lon: c.lon, lat: c.lat, t: c.name }))
  const pop = {}; ((d.populacao && d.populacao.items) || []).forEach((p) => { pop[p.city] = p.population })
  const byCity = (arr) => arr.reduce((m, e) => { m[e.city] = (m[e.city] || 0) + 1; return m }, {})
  const lugC = byCity(d.entities.filter((e) => e.type !== 'noticia')), notC = byCity(newsCur)
  const cities = d.muni.map((c) => c.name)
  const mapAllDots = [...dots, ...placeDots]
  pages.push(`<section class="page">${head('MAPA E TERRITÓRIO', 'Onde estão os processos e os lugares', .9, '#1f7a4d')}
    ${vside('Onde estão os processos e os lugares', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:140px;width:738px">${scrap(`<div style="display:flex;justify-content:space-between;align-items:end"><div class="lbl">Cada ponto é um processo da ANM (centro do polígono)</div><div class="lbl"><b class="acc">●</b> terras raras &nbsp; <b>●</b> outros &nbsp; <b style="color:#1f7a4d">●</b> lugares</div></div>${dotMap({ dots: mapAllDots, labels: cityLabels, w: 704, h: 560, bbox: null })}<div class="cap">Fonte: ANM/SIGMINE (processos), OpenStreetMap (lugares, ODbL). Pontos são posições aproximadas, não limites oficiais.</div>`, { seed: 401, rot: -.4, bg: '#f6f2ea', tape: 2, pad: 12, shadow: 6 })}</div>
    <div class="abs" style="left:28px;top:812px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Município a município</div><table class="t"><tr><th>Município</th><th style="text-align:right">População (Censo 2022)</th><th style="text-align:right">Lugares no mapa</th><th style="text-align:right">Notícias no site</th></tr>${cities.map((c) => `<tr><td><b>${esc(c)}</b></td><td style="text-align:right">${pop[c] ? fmt(pop[c]) : 'n/d'}</td><td style="text-align:right">${lugC[c] || 0}</td><td style="text-align:right">${notC[c] || 0}</td></tr>`).join('')}</table><div class="cap">População: IBGE, Censo 2022 (SIDRA 4714).</div>`, { seed: 402, rot: .3, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    ${folio(5, 'Mapa')}</section>`)

  // ====== ÁGUA E CLIMA (mensal) ======
  if (kind === 'monthly') {
    const res = (d.reservatorios && d.reservatorios.items) || []
    const cl = ((d.clima && d.clima.items) || []).slice(-36)
    pages.push(`<section class="page">${head('ÁGUA E CLIMA', 'Reservatórios e chuva da bacia do Rio Grande', -1, '#2b3ad8')}
      ${vside('Reservatórios e chuva da bacia do Rio Grande', 'right:10px;top:70px;bottom:110px;opacity:.85')}
      <div class="abs" style="left:28px;top:140px;width:738px">${scrap(`<div class="lbl">Energia armazenada nos reservatórios (%) · últimos dias disponíveis</div>${lineChart({ series: res.slice(0, 3).map((r, i) => ({ label: r.reservoir, color: [C.acc, C.ink, C.green][i], points: r.series.slice(-90).map((p) => [p[0], p[1]]) })), w: 704, h: 240, area: false })}<div class="cap">${res.slice(0, 3).map((r, i) => `<b style="color:${[C.acc, C.ink, C.green][i]}">■</b> ${esc(r.reservoir)} (último: ${r.latest ? r.latest[1] + '% em ' + dBR(r.latest[0]) : 'n/d'})`).join(' &nbsp; ')}<br>Fonte: ${esc((d.reservatorios || {}).source || 'ONS')}. ${esc((d.reservatorios || {}).source_url || '')}</div>`, { seed: 501, rot: -.4, bg: '#f6f2ea', tape: 1, pad: 12, shadow: 6 })}</div>
      <div class="abs" style="left:28px;top:470px;width:738px;display:grid;grid-template-columns:1fr 1fr;gap:20px">
        ${scrap(`<div class="lbl">Chuva média (mm/dia) · últimos 36 meses</div>${columns({ items: cl.map((x) => ({ label: x.ym.slice(4) + '/' + x.ym.slice(2, 4), v: x.rain_mm_day || 0 })), w: 330, h: 160, unit: '' })}<div class="cap">Fonte: ${esc((d.clima || {}).source || 'NASA POWER')}. Dado modelado, não é estação meteorológica.</div>`, { seed: 502, rot: .6, bg: '#f6f2ea', pad: 12, shadow: 5 })}
        ${scrap(`<div class="lbl">Temperatura média a 2 m (°C)</div>${lineChart({ series: [{ label: 'T2M', color: C.acc, points: cl.map((x) => [x.ym.slice(0, 4) + '-' + x.ym.slice(4) + '-15', x.t2m]) }], w: 330, h: 160, area: false, endLabels: true })}<div class="cap">Fonte: ${esc((d.clima || {}).source || 'NASA POWER')}.</div>`, { seed: 503, rot: -.5, bg: '#f6f2ea', pad: 12, shadow: 5 })}
      </div>
      <div class="abs" style="left:28px;top:760px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:4px">Por que isto está no jornal</div><div style="font-size:11px;line-height:1.45">O site acompanha água e território no Planalto Alcalino. Reservatórios e chuva dão o contexto de abastecimento para ler os processos minerários e as notícias do mês. Os números não indicam causa: são séries públicas lado a lado.</div>`, { seed: 504, rot: .3, bg: '#ffd23f', pad: 12, shadow: 5, tape: 1 })}</div>
      ${folio(6, 'Água e clima')}</section>`)
  }

  // ====== NOTÍCIAS ======
  const nn = pages.length + 1
  const pst = d.posts.filter((p) => !p.draft).slice().sort((a, b) => String(b.published_at).localeCompare(String(a.published_at))).slice(0, 4)
  pages.push(`<section class="page">${head('NOTÍCIAS DO SITE', `${newsLabel} · títulos e links, sem texto integral`, -.8, '#ff4b1f')}
    ${vside('Títulos e links, sem texto integral', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:140px;width:466px">${scrap(`<table class="t" style="font-size:10.5px"><tr><th>Data</th><th>Título</th><th>Fonte</th><th>Cidade</th></tr>${newsList.map((e) => `<tr><td style="white-space:nowrap">${e.published_at ? dBR(e.published_at.slice(0, 10)).slice(0, 5) : '-'}${shownNewsIds.has(e.id) ? ' <span class="pillb up" style="padding:1px 3px;font-size:6.5px">NOVA</span>' : ''}</td><td><a href="${esc(e.url)}"><b>${esc(tCut(e.title || e.name))}</b></a>${e.merged_count > 1 ? `<div style="font-weight:400;font-size:8px;color:#555">${e.merged_count} veículos noticiaram este fato</div>` : ''}</td><td>${(e.outlets || [{ name: (e.source && e.source.name) || '', url: e.url }]).map((o) => (o.url ? `<a href="${esc(o.url)}">${esc(o.name)}</a>` : esc(o.name))).join(', ')}</td><td>${esc(e.city || '')}</td></tr>`).join('')}</table>`, { seed: 601, rot: -.3, bg: '#f6f2ea', pad: 10, shadow: 5, tape: 1 })}</div>
    <div class="abs" style="left:512px;top:146px;width:254px;display:flex;flex-direction:column;gap:20px">
      ${pst.map((p, i) => { const im = img(p.slug); return scrap(`${im ? `<div class="ht" style="height:${i === 0 ? 110 : 80}px;margin-bottom:5px"><img src="${im.src}"></div>` : ''}<div class="lbl acc" style="font-size:7.5px">${esc(dBR(p.published_at.slice(0, 10)))} · post do site</div><div class="serif" style="font-size:16px;line-height:1.05;margin:3px 0">${esc(p.title_pt)}</div><div style="font-size:8.5px;line-height:1.3">${esc((p.excerpt_pt || '').slice(0, 170))}${(p.excerpt_pt || '').length > 170 ? '…' : ''}</div><div class="cap">${p.credit ? esc(p.credit.slice(0, 120)) : ''}</div>`, { seed: 650 + i * 11, rot: (i % 2 ? -1 : 1) * (1 + i * .3), bg: i === 1 ? '#ffd23f' : '#f6f2ea', pad: 9, shadow: 4, tape: i === 0 ? 1 : 0 }) }).join('')}
    </div>${folio(nn, 'Notícias')}</section>`)

  // ====== FONTES ======
  const srcs = (d.health && d.health.sources) || []
  const img_credits = []
  // A tabela de fontes cresce a cada fonte nova. Sem ajuste, ela empurra as colunas de baixo
  // por cima da barra do rodape. Aqui a tabela encolhe o suficiente para caber acima delas.
  const srcFit = (() => {
    const n = Math.max(srcs.length, 1)
    const padY = n > 34 ? 2 : n > 30 ? 2.8 : 3.5
    const budget = 575
    for (let F = 10; F >= 7; F -= 0.25) if ((n - 1) * (1.38 * F + 2 * padY + 1) + 1.38 * F <= budget) return { F, padY }
    return { F: 7, padY: 2 }
  })()
  pages.push(`<section class="page">${head('FONTES E EXPEDIENTE', 'De onde vem cada número', 1.1, '#ffd23f')}
    ${vside('De onde vem cada número', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:140px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Fontes de coleta (saúde na última coleta)</div><table class="t t-src" style="font-size:${srcFit.F}px"><tr><th>Fonte</th><th>Tipo</th><th style="text-align:right">Itens</th><th>Estado</th></tr>${srcs.map((s) => `<tr><td><a href="${esc(s.url)}"><b>${esc(s.name)}</b></a></td><td>${esc(s.kind || '')}</td><td style="text-align:right">${fmt(s.items)}</td><td>${s.status === 'ok' ? 'no ar' : esc(s.status)}</td></tr>`).join('')}</table><div class="cap">Processos: ${esc(((d.summary || {}).anm || {}).source_url || '')}, conferido contra o registro oficial${((d.summary.anm || {}).official || {}).checked ? ` (${fmt(d.summary.anm.official.unique_processes)} processos únicos, diferença zero)` : ''}. Coleta ANM em ${((d.summary.anm || {}).fetched_at || '').slice(0, 10).split('-').reverse().join('/')}.</div>`, { seed: 701, rot: -.3, bg: '#f6f2ea', pad: 12, shadow: 5, tape: 1 })}</div>
    <div class="abs" style="left:28px;right:28px;bottom:44px;display:flex;gap:12px;align-items:flex-start;z-index:5">
    <div style="flex:1;min-width:0">${scrap(`<div class="lbl" style="margin-bottom:5px">Método</div><div style="font-size:9.5px;line-height:1.45">Todo dia, depois da coleta, o site fecha um retrato (snapshot) dos dados e compara com o dia anterior. Os retratos e as diferenças ficam versionados no repositório e numa cópia no armazenamento R2. O jornal semanal (domingo) e o mensal (dia 1) são montados a partir desses retratos.<br><br>Processos: comparação por número de processo, substância, fase e área. Titulares só aparecem quando são empresas; pessoas físicas ficam de fora. Notícias: apenas título, fonte e link. Rascunhos e dados sem fonte não entram.</div>`, { seed: 702, rot: .5, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    <div style="flex:1;min-width:0">${scrap(`<div class="lbl" style="margin-bottom:5px">Créditos das imagens</div>${img_credits.map((c) => `<div style="font-size:9.5px;line-height:1.35;margin-bottom:6px"><b>${esc(c.title)}</b><br>${esc(c.credit)}</div>`).join('') || 'Sem imagens nesta edição.'}<div class="rule thin"></div><div class="lbl" style="margin:6px 0 3px">Expediente</div><div style="font-size:9.5px;line-height:1.4">Jornal do Vulcão · Observatório do Planalto Alcalino<br>Edição ${kind === 'weekly' ? 'semanal' : 'mensal'} nº ${number} · ${esc(range)}<br>Dados fechados em ${dBR(cur.as_of)}.<br>Site: guardioesdaterra.github.io/Vulcan-Observatory</div>`, { seed: 703, rot: -.6, bg: '#ffd23f', pad: 12, shadow: 5, tape: 1 })}</div>
    <div style="flex:1;min-width:0">${scrap(`<div class="lbl" style="margin-bottom:5px">Glossário rápido</div><div style="display:grid;grid-template-columns:1fr;gap:5px;font-size:9.5px;line-height:1.35"><div><b>ANM</b>: Agência Nacional de Mineração, que registra os processos minerários.</div><div><b>SIGMINE</b>: base geográfica pública da ANM com os polígonos dos processos.</div><div><b>Autorização de pesquisa</b>: fase em que a empresa pode pesquisar a área.</div><div><b>Concessão de lavra</b>: fase em que a lavra (extração) é autorizada.</div><div><b>Requerimento</b>: pedido feito, ainda não decidido pela ANM.</div><div><b>Snapshot</b>: retrato diário dos números do site, guardado para comparar com o dia seguinte.</div></div><div class="rule thin"></div><div class="cap" style="font-size:9px">Arquivo aberto: retratos, diffs e registro diário ficam em jornal/ no repositório (snapshots, diffs, CHANGELOG.md).</div>`, { seed: 705, rot: .3, bg: '#f6f2ea', pad: 14, shadow: 5, tape: 1 })}</div></div>
    ${folio(tot, 'Fontes')}</section>`)

  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Jornal do Vulcão · ${esc(label)}</title><style>${CSS(fontFaces(), grainPng())}${BACKDROP_CSS(grainPng())}${POSTER_CSS}table.t-src td{padding:${srcFit.padY}px 4px}</style></head><body>${decorate(pages, [...`${kind}${end}`].reduce((a, c) => a + c.charCodeAt(0), 0)).join('\n')}</body></html>`
  assertClean(html, `jornal-${kind}-${end}`)
  return { html, meta: { id, kind, number, label, start: effStart, window_start: per.start, end: per.end, complete: per.complete, base: baseSnap.as_of, compare_since: baseSnap.as_of, partial_window: partialBase, data_as_of: cur.as_of, pages: pages.length, headline_metrics: { processos: cur.metrics.processos, terras_raras: cur.metrics.terras_raras, noticias: cur.metrics.noticias }, diff: { processos_novos: nNew, processos_saidas: nOut, fase_mudou: nCh, noticias_novas: D.noticias.added.size } } }
}

function chromeBin() { for (const c of [process.env.CHROME_BIN, '/opt/google/chrome/google-chrome', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) { if (!c) continue; try { execFileSync(c, ['--version'], { stdio: 'ignore' }); return c } catch {} } throw new Error('Chrome não encontrado (defina CHROME_BIN)') }

if (import.meta.url === `file://${process.argv[1]}`) {
  const kind = arg('kind', 'weekly'), end = arg('end', ymd(new Date(Date.now() - 3 * 3600e3)))
  const slot = arg('slot', '')
  const root = arg('root', 'jornal'), dataDir = arg('data', 'public/data'), out = resolve(arg('out', 'jornal/out'))
  mkdirSync(out, { recursive: true })
  const { html, meta } = buildIssue({ kind, end, root, dataDir, slot })
  const base = join(out, `jornal-vulcao-${meta.id}`)
  writeFileSync(base + '.html', html)
  if (!flag('no-pdf')) {
    execFileSync(chromeBin(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', `--print-to-pdf=${base}.pdf`, 'file://' + base + '.html'], { stdio: 'ignore', timeout: 120000 })
    meta.file = `jornal-vulcao-${meta.id}.pdf`; meta.bytes = statSync(base + '.pdf').size
    const pub = arg('publish', null)
    if (pub) {
      mkdirSync(pub, { recursive: true }); copyFileSync(base + '.pdf', join(pub, meta.file))
      const ip = join(root, 'issues/index.json'); mkdirSync(dirname(ip), { recursive: true })
      const idx = readJson(root, 'issues/index.json', { issues: [] })
      idx.issues = idx.issues.filter((i) => i.id !== meta.id).concat([{ ...meta, generated_at: new Date().toISOString() }]).sort((a, b) => b.end.localeCompare(a.end))
      writeFileSync(ip, JSON.stringify(idx, null, 1))
      mkdirSync(join(pub), { recursive: true }); writeFileSync(join(pub, 'index.json'), JSON.stringify(idx))
      // mes fechado: a versao final substitui o slot diario do mes
      if (slot !== 'current' && meta.complete) {
        const sId = `${kind}-${end.slice(0, 7)}`
        if (idx.issues.some((i) => i.id === sId)) {
          idx.issues = idx.issues.filter((i) => i.id !== sId)
          writeFileSync(ip, JSON.stringify(idx, null, 1)); writeFileSync(join(pub, 'index.json'), JSON.stringify(idx))
          for (const ext of ['.pdf', '.html', '.json', '.csv']) { const f = join(pub, `jornal-vulcao-${sId}${ext}`); if (existsSync(f)) rmSync(f) }
        }
      }
    }
  }
  console.log(JSON.stringify(meta))
}
