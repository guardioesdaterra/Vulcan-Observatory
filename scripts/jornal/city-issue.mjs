#!/usr/bin/env node
// Jornal do Vulcão por cidade: edição semanal (domingo) e mensal (dia 1) de cada município.
// Gera PDF A4 + página HTML pública por cidade a partir de public/data/municipios/<slug>.json.
// Uso: node scripts/jornal/city-issue.mjs --kind weekly|monthly [--end AAAA-MM-DD] [--city slug|all]
//        [--root jornal] [--data public/data] [--out jornal/out] [--publish public/jornal] [--no-pdf]
import { writeFileSync, mkdirSync, existsSync, copyFileSync, statSync, readdirSync, rmSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { readJson, fmt, addDays, ymd, assertClean } from './lib.mjs'
import { ALDEIA_RE } from '../gmaps-merge.mjs'
import { scrap, CSS, grainPng } from './collage.mjs'
import { decorate, BACKDROP_CSS } from './backdrop.mjs'
import { duo, vside, ptag, pal, POSTER_CSS } from './poster.mjs'
import { dedupeNews } from './dedupe.mjs'
import { dotMap } from './charts.mjs'

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d }
const flag = (n) => process.argv.includes('--' + n)
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const MES3 = MESES.map((m) => m.slice(0, 3).toUpperCase())
const dBR = (s) => { const [y, m, d] = String(s || '').slice(0, 10).split('-'); return y ? `${d}/${m}/${y}` : '' }
const dLab = (x) => { const [, m, d] = x.split('-').map(Number); return `${d} de ${MESES[m - 1]}` }
const dShort = (s) => { const [, m, d] = s.split('-').map(Number); return `${d} ${MES3[m - 1]}` }

export function period(kind, end) {
  if (kind === 'monthly') { const start = end.slice(0, 8) + '01'; const last = addDays(addDays(start, 32).slice(0, 8) + '01', -1); return { start, end, complete: end === last } }
  return { start: addDays(end, -6), end, complete: true }
}

// A primeira mensal do mês cobre do dia 1 até hoje, e a semanal cobre os últimos 7 dias.
// Quando as duas trazem exatamente os mesmos itens, a mensal é a semanal com outro título:
// publicar as duas duplica o boletim (foi o que aconteceu em 8-9/dez com Botelhos e mais duas cidades).
export function repeatsWeekly(per, items, weeklyRaw) {
  if (!weeklyRaw || !Array.isArray(weeklyRaw.items)) return false
  const w = period('weekly', per.end)
  if (per.start > w.start) return true // a janela da mensal cabe inteira na da semanal
  const key = (i) => [i.section || '', i.title || '', i.url || ''].join('|').trim()
  const mine = [...new Set((items || []).map(key))].sort()
  const theirs = [...new Set(weeklyRaw.items.map(key))].sort()
  return mine.length === theirs.length && mine.every((k, n) => k === theirs[n])
}

// Última semanal publicada da cidade com fim até `end` (o arquivo bruto que a edição publica).
function latestWeeklyRaw(root, pub, slug, end) {
  for (const base of [pub, root].filter(Boolean)) {
    const dir = join(base, 'cidades', slug)
    if (!existsSync(dir)) continue
    const ends = readdirSync(dir)
      .map((f) => (f.match(/^jornal-vulcao-.*-weekly-(\d{4}-\d{2}-\d{2})\.json$/) || [])[1])
      .filter((d) => d && d <= end).sort()
    if (!ends.length) continue
    const raw = readJson(base, `cidades/${slug}/jornal-vulcao-${slug}-weekly-${ends[ends.length - 1]}.json`, null)
    if (raw && Array.isArray(raw.items)) return raw
  }
  return null
}

// Fontes do site (fontsource): copiadas uma vez para public/jornal/fonts para a página web pública.
const FONTS = [
  ['Anton', '@fontsource/anton/files/anton-latin-400-normal.woff2', 'anton.woff2', ''],
  ['Instrument Serif', '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2', 'instrument-serif.woff2', ''],
  ['Instrument Serif', '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2', 'instrument-serif-italic.woff2', 'font-style:italic;'],
  ['Inter Tight Variable', '@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2', 'inter-tight-var.woff2', 'font-weight:100 900;'],
]
function fontFaces(urlFor) {
  const req = createRequire(resolve('package.json'))
  const roots = [resolve('node_modules'), process.env.JORNAL_NODE_MODULES].filter(Boolean)
  const find = (rel) => { for (const r of roots) { const p = join(r, rel); if (existsSync(p)) return p } throw new Error('fonte não encontrada: ' + rel) }
  return FONTS.map(([fam, rel, file, extra]) => `@font-face{font-family:'${fam}';src:url(${urlFor(find(rel), file)}) format('woff2');font-display:block;${extra}}`).join('\n')
}

function inWindow(items, per, key = 'date') {
  return (items || []).filter((i) => { const d = String(i[key] || '').slice(0, 10); return d >= per.start && d <= per.end })
}

export function buildCityIssue({ kind, end, city, dataDir = 'public/data', root = 'jornal', pub = null, slot = '' }) {
  const per = period(kind, end)
  const doc = readJson(dataDir, `municipios/${city.slug}.json`, null)
  if (!doc) throw new Error('sem dados da cidade: ' + city.slug)
  const B = doc.blocks || {}
  const dataAsOf = String(doc.generated_at || '').slice(0, 10) || end

  const idxPath = join(root, 'issues/cidades', city.slug + '.json')
  const idx = readJson(root, 'issues/cidades/' + city.slug + '.json', { issues: [] }).issues
  // slot 'current': mensal do mes corrente com id fixo (cidade-monthly-AAAA-MM), reescrita todo dia.
  const slotId = `${city.slug}-${kind}-${end.slice(0, 7)}`
  const id = slot === 'current' ? slotId : `${city.slug}-${kind}-${end}`
  const number = idx.filter((i) => i.kind === kind && i.id !== id && i.id !== slotId).length + 1

  const label = kind === 'weekly' ? `${dLab(per.start)} a ${dLab(end)} de ${end.slice(0, 4)} (semana)` : `1 a ${+end.slice(8, 10)} de ${MESES[+end.slice(5, 7) - 1]} de ${end.slice(0, 4)}${per.complete ? '' : ' (até hoje)'}`
  const kindTxt = kind === 'weekly' ? 'semanal' : 'mensal'

  // ---- conteúdo (cada item com fonte e data) ----
  const newsAll = (B.news && B.news.items) || []
  const newsWinRaw = inWindow(newsAll, per)
  const newsWin = dedupeNews(newsWinRaw)
  const pubsWin = newsWinRaw.length
  const byDate = (a, b) => String(b.date || '').localeCompare(String(a.date || ''))
  const newsList = (newsWin.length ? newsWin : newsAll.slice().sort(byDate)).slice(0, 7)
  const newsLabel = newsWin.length ? `${newsWin.length} ${newsWin.length === 1 ? 'história' : 'histórias'} · ${pubsWin} ${pubsWin === 1 ? 'publicação' : 'publicações'} no período` : 'as mais recentes coletadas'

  const camAll = (B.camara && B.camara.items) || []
  const camWin = inWindow(camAll, per)
  const camList = (camWin.length ? camWin : camAll.slice().sort(byDate)).slice(0, 6)
  const camLabel = camWin.length ? `${camWin.length} no período` : (camAll.length ? 'os mais recentes coletados' : '')

  const cultura = ((B.culture && B.culture.items) || []).filter((c) => c && c.name && !/sem nome/i.test(c.name))
  const inat = B.inat || null
  const pop = (B.ibge && B.ibge.population) || (B.wikidata && B.wikidata.population) || null
  const munic = (B.munic && B.munic.items) || []
  const pnab = ((B.pnab && B.pnab.links) || []).length

  const pages = []
  // destaque da cidade (post do site com foto e crédito)
  // destaque da cidade: post do site cuja data cai dentro da janela da edição
  const FEATURED = { 'pocos-de-caldas': 'casa-ninja-1-ano' }
  const posts = (readJson(dataDir, 'posts.json', {}) || {}).posts || []
  const featsExtra = (readJson(root, 'features.json', { features: [] }).features || []).filter((x) => (x.cities || []).includes(city.slug))
  const inPer = (p) => { const d = String(p && p.published_at || '').slice(0, 10); return d >= per.start && d <= per.end }
  const hsh = [...city.slug].reduce((a, c) => a + c.charCodeAt(0), 0)
  const ACC = pal(hsh), ACC2 = pal(hsh + 1)
  const candidates = [...featsExtra.map((x) => x.slug), FEATURED[city.slug]].filter(Boolean)
  const fslug = candidates.find((sl) => inPer(posts.find((p) => p.slug === sl)))
  const fp = posts.find((x) => x.slug === fslug)
  let fextra = featsExtra.find((x) => x.slug === fslug) || null
  const fimg = fp && fp.credit && (fp.cover || fp.poster) && existsSync(join(resolve(dataDir, '..'), (fp.cover || fp.poster).replace(/^\//, ''))) ? 'file://' + join(resolve(dataDir, '..'), (fp.cover || fp.poster).replace(/^\//, '')) : null
  // fotos do encontro (cobertura colaborativa) + capa do post em preto e branco para o duotônico
  const FOTOS = []
  const addFoto = (token, rel) => { const abs = join(resolve(dataDir, '..'), rel); if (existsSync(abs)) { FOTOS.push({ token, path: abs, name: rel.split('/').pop() }); return true } return false }
  const CREDX = 'Fotos: Minas Ninja (Cobertura Colaborativa)'
  const SPLASH = ['media/climax/climax-grupo-tela-pb.jpg', 'media/climax/climax-plenaria-pb.jpg', 'media/climax/climax-territorios-vivos-pb.jpg', 'media/climax/climax-roda-alegria-pb.jpg']
  const CENA = ['media/climax/climax-territorios-vivos.jpg', 'media/climax/climax-roda-alegria.jpg', 'media/climax/climax-grupo-indigenas.jpg', 'media/climax/climax-plenaria.jpg']
  if (!fextra && fp) fextra = fp
  const isClimaxFeat = (f) => !!(f && /climax/i.test(f.slug || ''))
  let splashTok = null, splashPb = false, splashCap = ''
  if (fp && isClimaxFeat(fextra) && addFoto('@@S1@@', SPLASH[hsh % 4])) { splashTok = '@@S1@@'; splashPb = true; splashCap = `Participantes do Encontro Estadual Clímax MG · ${CREDX}` }
  else if (fp && fimg) {
    const rel = (fp.cover || fp.poster).replace(/^\//, ''), pbRel = rel.replace(/\.jpg$/, '-pb.jpg')
    if (pbRel !== rel && addFoto('@@S1@@', pbRel)) { splashTok = '@@S1@@'; splashPb = true } else splashTok = '@@S1RAW@@'
    splashCap = `${fp.cover_alt_pt || ''} · ${fp.credit}`
  }
  // Geral da região: mesma seção do site, igual em todas as cidades (uma anomalia afeta as 7)
  const inst = readJson(dataDir, 'institucional.json', null), dam = readJson(dataDir, 'dam-board.json', null)
  const gItems = ((inst && inst.items) || []).filter((i) => i && i.title && i.url && i.date).sort((a, b) => String(b.date).localeCompare(String(a.date)))
  const gRep = gItems.filter((i) => i.kind === 'relatorio').slice(0, 4), gNews = gItems.filter((i) => i.kind === 'noticia').slice(0, 8)
  const gRefs = ((inst && inst.references) || []).filter((r) => r && r.url && r.title)
  const gDams = (dam && dam.region_dams) || []
  const G = gRep.length || gNews.length || gRefs.length || gDams.length ? 1 : 0
  const hasCom = !!(fextra && (fextra.relato_pt || (fextra.parlamentares || []).length))
  const tot = 3 + G + (fp ? 2 : 0) + (hasCom ? 1 : 0)
  const folio = (n, sec) => `<div class="folio"><span>Jornal do Vulcão · ${esc(doc.name)} · ${esc(label)}</span><span>${esc(sec)}</span><span>${n}/${tot}</span></div>`

  // ====== CAPA (cartaz) ======
  // mapa do entorno: processos da ANM em volta da cidade (a imagem que a capa não tinha)
  const mapCard = (() => {
    const gj = readJson(dataDir, 'eg-claims.geojson', { features: [] })
    const cent = (geom) => { const ring = geom.type === 'Polygon' ? geom.coordinates[0] : geom.coordinates[0][0]; let x = 0, y = 0; ring.forEach((q) => { x += q[0]; y += q[1] }); return [x / ring.length, y / ring.length] }
    if (!doc || !doc.lat || !doc.lon) return ''
    const wide = [doc.lon - 0.52, doc.lat - 0.4, doc.lon + 0.52, doc.lat + 0.4]
    const near = gj.features.map((x) => { const c = cent(x.geometry); return { lon: c[0], lat: c[1], ree: !!x.properties.ree } })
      .filter((x) => x.lon >= wide[0] && x.lon <= wide[2] && x.lat >= wide[1] && x.lat <= wide[3])
    if (!near.length) return ''
    const q = (a, f) => { const b = [...a].sort((m, n) => m - n); return b[Math.min(b.length - 1, Math.max(0, Math.round(f * (b.length - 1))))] }
    const W = 232, H = 142, kx = Math.cos((doc.lat * Math.PI) / 180)
    const lo1 = q(near.map((x) => x.lon), 0.02), hi1 = q(near.map((x) => x.lon), 0.98)
    const lo2 = q(near.map((x) => x.lat), 0.02), hi2 = q(near.map((x) => x.lat), 0.98)
    const cx = (lo1 + hi1) / 2, cy = (lo2 + hi2) / 2
    let hx = Math.max(((hi1 - lo1) / 2) * 1.1, 0.05), hy = Math.max(((hi2 - lo2) / 2) * 1.1, 0.035)
    const want = W / H / kx
    if ((hx * kx) / hy < want) hx = (hy * want) / kx
    else hy = (hx * kx) / want
    const box = [cx - hx, cy - hy, cx + hx, cy + hy]
    const inBox = near.filter((x) => x.lon >= box[0] && x.lon <= box[2] && x.lat >= box[1] && x.lat <= box[3])
    const pts = inBox.map((x) => ({ lon: x.lon, lat: x.lat, r: 2.2, c: x.ree ? '#ff4b1f' : '#0e0e0c', o: x.ree ? 1 : 0.35 }))
    if (!pts.length) return ''
    const nRee = inBox.filter((x) => x.ree).length
    return scrap(`<div class="lbl" style="margin-bottom:7px">Processos da ANM no entorno · ${esc(doc.name)}</div><div style="display:flex;gap:12px;align-items:flex-start"><div style="flex:0 0 auto">${dotMap({ dots: pts, labels: [{ lon: doc.lon, lat: doc.lat, t: doc.name }], w: W, h: H, bbox: box, frame: false, grid: false, labelPos: 'corner' }).replace('<svg ', `<svg data-w0="${W}" data-h0="${H}" `)}</div><div id="mapright" style="flex:1;min-width:0"><div class="anton" style="font-size:34px;line-height:.95;color:#0e0e0c">${fmt(inBox.length)}</div><div class="lbl" style="color:#0e0e0c;margin-top:2px">processos minerários no entorno</div><div class="lbl" style="color:#0e0e0c;margin-top:6px">dos quais <b style="color:#ff4b1f">${fmt(nRee)}</b> de terras raras</div><div class="cap" style="margin-top:9px;color:#4a463d">Cada ponto é o centro de um processo (ANM/SIGMINE via EG-Maps). Posições aproximadas.</div></div></div>`, { seed: 311, rot: -.5, bg: '#f6f2ea', pad: 10, shadow: 5, tape: 1, tapeLeft: 90 })
  })()
  const stats = [
    pop && { k: fmt(pop.value), l: `habitantes (${pop.year || 'Censo IBGE'})` },
    { k: fmt(newsAll.length), l: 'notícias no site sobre a cidade' },
    inat && { k: fmt(inat.species_total), l: 'espécies com registro no iNaturalist' },
    { k: fmt(cultura.length), l: 'agentes e espaços de cultura mapeados' },
    { k: fmt(camAll.length), l: 'itens coletados da Câmara' },
  ].filter(Boolean)
  const recNews = (newsWin.length ? newsWin : newsAll.slice().sort((a, b) => String(b.published_at || '').localeCompare(String(a.published_at || '')))).slice(0, 2)
  const kinds = Object.entries(cultura.reduce((m, c) => { const k = (c.kind || c.type || '').trim(); if (k) m[k] = (m[k] || 0) + 1; return m }, {})).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${n} ${k.toLowerCase().replace(/[_-]+/g, ' ').trim()}`).join(' · ')
  const nomeUp = esc(doc.name).toUpperCase()
  const nomeSz = nomeUp.length > 17 ? 82 : nomeUp.length > 12 ? 104 : 128
  const nomeLines = Math.ceil(nomeUp.length / Math.floor(690 / (nomeSz * 0.48)))
  // nome curto deixa um vazio grande: sobe o bloco de números para a capa ficar equilibrada
  const blkTop = Math.min(520, Math.round(140 + nomeLines * nomeSz * 0.92 + 92))
  const toc = `2 · Imprensa e Câmara no período<br>${G ? '3 · Geral da região<br>' : ''}${fp ? `${3 + G} · Destaque: ` + esc(fp.title_pt) + `<br>${4 + G} · O destaque em texto<br>` : ''}${fp && hasCom ? `${5 + G} · A comitiva no encontro<br>${6 + G}` : fp ? `${5 + G}` : `${3 + G}`} · Cultura, território e fontes`
  pages.push(`<section class="page post">
    <div class="abs" style="left:12px;top:10px;right:12px;height:36px;background:#000;border-radius:14px;color:#efeae2;display:flex;align-items:center;justify-content:space-between;padding:0 18px;z-index:5"><span class="lbl">Edição ${kindTxt} nº ${number}</span><span class="lbl">${esc(label).toUpperCase()}</span><span class="lbl">${esc(doc.name)} · ${esc(doc.uf)}</span></div>
    ${vside(`${esc(doc.name)} · ${esc(doc.uf)} · Jornal do Vulcão`, 'left:16px;top:70px;bottom:150px')}
    <div class="abs" style="right:52px;top:62px;z-index:6">${ptag(kindTxt === 'semanal' ? 'Report semanal' : 'Report mensal', ACC)}</div>
    <div class="abs lbl" style="left:60px;top:68px;letter-spacing:.3em;color:#efeae2;z-index:6">JORNAL DO VULCÃO · REPORT DA CIDADE</div>
    <div class="abs mega" style="left:56px;top:106px;width:690px;font-size:${nomeSz}px;color:${ACC};z-index:6">${nomeUp}</div>
    <div class="abs serif" style="left:60px;top:${140 + nomeLines * nomeSz * 0.92}px;width:486px;font-size:23px;line-height:1.16;color:#efeae2;z-index:6">O que a cidade viveu no período: imprensa, Câmara, cultura e território, cada item com fonte e data.</div>
    <div class="abs" style="left:60px;right:230px;top:${blkTop}px;bottom:168px;display:flex;flex-direction:column;justify-content:space-between;z-index:6">
      <div class="pnum" style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px 30px">
        ${stats.map((st, i) => `<div style="height:80px;overflow:hidden"><div class="anton" style="font-size:34px;line-height:1;color:${i % 2 ? '#efeae2' : ACC}">${st.k}</div><div class="lbl" style="color:#b9b3a6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(st.l)}</div></div>`).join('')}
      </div>
      <div style="display:flex;gap:26px;border-top:2px solid ${ACC};padding-top:10px;margin-top:16px">
        <div id="newslist" style="flex:1.4;min-width:0"><div class="lbl" style="color:#b9b3a6;margin-bottom:7px">${newsWin.length ? 'No período' : 'Manchetes mais recentes'}</div>${recNews.map((i, ix) => `<div id="ni-${ix}" style="margin-bottom:7px"><span class="lbl" style="color:${ACC}">${dBR(String(i.published_at || i.date).slice(0, 10)).slice(0, 5)}</span> <span class="serif" style="font-size:12.5px;line-height:1.25;color:#efeae2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(String(i.title).length > 90 ? String(i.title).slice(0, 87) + '…' : i.title)}</span></div>`).join('') || '<div class="lbl" style="color:#b9b3a6">Sem manchetes coletadas.</div>'}</div>
        <div style="flex:1;border-left:1px solid #3a372f;padding-left:22px"><div class="lbl" style="color:#b9b3a6;margin-bottom:7px">Cultura mapeada</div><div class="anton" style="font-size:34px;line-height:1;color:#efeae2">${fmt(cultura.length)}</div><div class="lbl" style="color:#b9b3a6;line-height:1.6;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${kinds || 'sem equipamentos nesta coleta'}</div></div>
        <div style="flex:1;border-left:1px solid #3a372f;padding-left:22px"><div class="lbl" style="color:#b9b3a6;margin-bottom:7px">Câmara Municipal</div><div class="anton" style="font-size:34px;line-height:1;color:#efeae2">${fmt(camWin.length || camAll.length)}</div><div class="lbl" style="color:#b9b3a6;line-height:1.7">${camWin.length ? 'itens no período' : (camAll.length ? 'itens coletados no total' : 'sem coleta automática')}</div></div>
      </div>
      ${mapCard ? `<div id="mapcard" style="margin:12px 0 4px">${mapCard}</div>` : ''}
    </div>
    <div class="abs" style="left:60px;right:52px;bottom:96px;z-index:6"><span class="anton" style="font-size:27px;color:${ACC};text-transform:uppercase">Dados abertos com fonte</span><div class="lbl" style="margin-top:8px;line-height:1.6;color:#b9b3a6">Toda ${kindTxt === 'semanal' ? 'semana, no domingo' : 'edição mensal, no dia 1º'}, uma edição nova de cada cidade.</div></div>
    <div class="abs serif" style="right:52px;top:${blkTop}px;width:168px;font-size:14.5px;line-height:1.4;color:#efeae2;z-index:6"><span class="lbl" style="display:block;margin-bottom:6px;color:#b9b3a6">Nesta edição</span>${toc}</div>
    <div class="abs lbl" style="left:60px;right:52px;bottom:44px;z-index:9;line-height:1.6;font-size:8px;color:#b9b3a6">Fontes: imprensa regional (títulos e links), sites oficiais da Câmara e da prefeitura, IBGE, iNaturalist, Wikipédia, OpenStreetMap. Detalhes e licenças na última página.</div>
    <script>
    (() => {
      const fit = () => {
        const pg = document.querySelector('.page.post'); if (!pg) return;
        const col = [...pg.children].find((e) => e.style && e.style.bottom === '168px' && e.style.display === 'flex'); if (!col) return;
        const card = col.querySelector('#mapcard'), svg = card && card.querySelector('svg'), news = col.querySelector('#newslist');
        if (!svg) return;
        const W0 = +svg.dataset.w0, H0 = +svg.dataset.h0; let h = H0;
        const setH = (v) => { h = v; svg.setAttribute('width', (W0 * v / H0).toFixed(1)); svg.setAttribute('height', v.toFixed(1)); };
        for (let i = 0; i < 8; i++) {
          const over = card.getBoundingClientRect().bottom - col.getBoundingClientRect().bottom;
          if (over <= 0.5) break;
          if (h > 118) { setH(Math.max(118, h - Math.ceil(over))); continue; }
          const items = news ? news.querySelectorAll(':scope > div[id^="ni-"]') : [];
          if (items.length > 1 && items[items.length - 1].style.display !== 'none') { items[items.length - 1].style.display = 'none'; continue; }
          if (h > 92) { setH(Math.max(92, h - Math.ceil(over))); continue; }
          break;
        }
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit).then(fit); else fit();
      window.addEventListener('load', fit);
      setTimeout(fit, 80);
    })();
    </script>
  </section>`)

  // ====== IMPRENSA + CÂMARA ======
  const vehCell = (i) => (i.outlets || [{ name: i.source || '', url: i.url }]).map((o) => (o.url ? `<a href="${esc(o.url)}">${esc(o.name)}</a>` : esc(o.name))).join(', ')
  const newsRows = newsList.map((i) => `<tr><td style="white-space:nowrap">${dBR(String(i.published_at || i.date).slice(0, 10)).slice(0, 5) || '-'}</td><td><a href="${esc(i.url)}"><b>${esc(i.title.length > 150 ? i.title.slice(0, 147) + '…' : i.title)}</b></a>${i.merged_count > 1 ? `<div style="font-weight:400;font-size:8px;color:#555">${i.merged_count} veículos noticiaram este fato</div>` : ''}</td><td>${vehCell(i)}</td></tr>`).join('')
  const camTop = newsList.length ? 150 + 74 + newsList.length * 64 + 34 : 320
  const ritmoTop = camTop + (camList.length ? 74 + camList.length * 64 + 26 : 116) + 26
  const dayCounts = {}
  newsWinRaw.forEach((i) => { const d = String(i.published_at || i.date).slice(0, 10); if (d) dayCounts[d] = (dayCounts[d] || 0) + 1 })
  const dayList = []
  for (let d = per.start; d <= per.end; d = addDays(d, 1)) dayList.push([d, dayCounts[d] || 0])
  const maxC = Math.max(1, ...dayList.map(([, n]) => n))
  const dayBars = dayList.map(([d, n]) => `<div title="${dBR(d)}: ${n}" style="flex:1;background:${n ? '#ff4b1f' : '#d8d2c4'};height:${Math.max(6, Math.round(n / maxC * 100))}%"></div>`).join('')
  const antes = newsAll.filter((i) => String(i.published_at || i.date).slice(0, 10) < per.start).sort((a, b) => String(b.published_at || '').localeCompare(String(a.published_at || ''))).slice(0, 3)
  const camRows = camList.map((i) => `<tr><td style="white-space:nowrap">${dBR(i.date).slice(0, 5) || '-'}</td><td><a href="${esc(i.url)}"><b>${esc(i.title)}</b></a>${i.text ? `<div style="font-weight:400;font-size:8.5px">${esc(String(i.text).slice(0, 100))}</div>` : ''}</td><td>${esc(i.type || '')}</td></tr>`).join('')
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(doc.name)} · ${esc(label)}</div><div class="anton" style="font-size:44px">IMPRENSA E CÂMARA</div>`, { seed: 101, rot: -1.1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${vside(esc(doc.name) + ' · imprensa e Câmara', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:150px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Notícias sobre a cidade (${esc(newsLabel)})</div>${newsRows ? `<table class="t" style="font-size:10.5px"><tr><th>Data</th><th>Manchete</th><th>Veículo</th></tr>${newsRows}</table>` : '<div style="font-size:11px">Nenhuma manchete coletada até o fechamento desta edição.</div>'}<div class="cap">Fonte: Google News, Bing News e feeds oficiais · coletado em ${dBR(B.news && B.news.fetched_at)}. Só título, veículo e link; a matéria completa está no veículo.</div>`, { seed: 202, rot: -.3, bg: '#f6f2ea', pad: 13, shadow: 5 })}</div>
    <div class="abs" style="left:28px;top:${newsList.length ? 150 + 74 + newsList.length * 64 + 34 : 320}px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">${esc((B.camara && B.camara.name) || 'Câmara municipal')}${camLabel ? ` (${esc(camLabel)})` : ''}</div>${camRows ? `<table class="t" style="font-size:10.5px"><tr><th>Data</th><th>Item</th><th>Tipo</th></tr>${camRows}</table>` : `<div style="font-size:11px;margin-bottom:6px">${esc((B.camara && B.camara.what) || 'Sem coleta automática disponível no momento.')}</div>`}<div class="cap" style="margin-top:4px">Fonte: <a href="${esc((B.camara && B.camara.site) || '')}">${esc((B.camara && B.camara.site) || '')}</a> · coletado em ${dBR(B.camara && B.camara.fetched_at)}.</div>`, { seed: 203, rot: .4, bg: '#ffd23f', pad: 12, shadow: 5, tape: 1 })}</div>
    ${ritmoTop < 896 ? `<div class="abs" style="left:28px;top:${ritmoTop}px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:6px">Ritmo do período · publicações por dia</div><div style="display:flex;align-items:flex-end;gap:3px;height:64px">${dayBars}</div><div class="cap" style="margin-top:5px">${dLab(per.start)} a ${dLab(end)} · ${pubsWin} ${pubsWin === 1 ? 'publicação' : 'publicações'}${antes.length ? ` · manchetes anteriores ao período: ` : ''}</div>${antes.map((i) => `<div style="font-size:10px;margin-top:3px"><b>${dBR(String(i.published_at || i.date).slice(0, 10)).slice(0, 5)}</b> <a href="${esc(i.url)}">${esc(String(i.title).length > 110 ? String(i.title).slice(0, 107) + '…' : i.title)}</a> · ${esc(i.source && i.source.name ? i.source.name : (i.source || ''))}</div>`).join('')}`, { seed: 207, rot: -.2, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>` : ''}
    ${folio(2, 'Imprensa e Câmara')}</section>`)


  // ====== GERAL DA REGIÃO (INB, CNEN, LAPOC, ANSN, ANM): igual em todas as cidades, em fluxo para nunca sobrepor ======
  if (G) {
    const clip = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t)
    const rowsOf = (list) => list.map((i) => `<tr><td style="white-space:nowrap">${esc(dBR(i.date))}</td><td><a href="${esc(i.url)}"><b>${esc(clip(i.title, 120))}</b></a></td><td>${esc(i.org)}</td></tr>`).join('')
    const damRows = gDams.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.city)}</td><td><b>${esc(x.level)}</b></td></tr>`).join('')
    const refChecked = (gRefs[0] && gRefs[0].checked_at) || String((inst && inst.generated_at) || '').slice(0, 10)
    const blocks = [
      gDams.length && scrap(`<div class="lbl" style="margin-bottom:5px">Barragens da região em alerta ou emergência · ANM</div><table class="t" style="font-size:12px"><tr><th>Barragem</th><th>Cidade</th><th>Nível</th></tr>${damRows}</table><div class="cap" style="font-size:9.5px;margin-top:5px">${esc((dam.source && dam.source.name) || 'ANM')} · dados até ${esc(dBR(dam.data_until))} · <a href="${esc(dam.source && dam.source.url)}">PDF do boletim</a></div>`, { seed: 21, rot: -0.2 }),
      gRep.length && scrap(`<div class="lbl" style="margin-bottom:5px">Relatórios</div><table class="t" style="font-size:11.5px"><tr><th>Data</th><th>Relatório</th><th>Órgão</th></tr>${rowsOf(gRep)}</table>`, { seed: 22, rot: 0.15 }),
      gNews.length && scrap(`<div class="lbl" style="margin-bottom:5px">Notícias e comunicados oficiais</div><table class="t" style="font-size:11.5px"><tr><th>Data</th><th>Título</th><th>Órgão</th></tr>${rowsOf(gNews)}</table>`, { seed: 23, rot: -0.15 }),
      gRefs.length && scrap(`<div class="lbl" style="margin-bottom:5px">Páginas oficiais</div><div style="font-size:11.5px;line-height:1.7">${gRefs.map((r) => `<div><b>${esc(r.org)}</b> · <a href="${esc(r.url)}">${esc(r.title)}</a></div>`).join('')}</div><div class="cap" style="font-size:9.5px;margin-top:4px">Páginas verificadas em ${esc(dBR(refChecked))}.</div>`, { seed: 24, rot: 0.1 }),
      scrap(`<div style="font-size:11px;line-height:1.5">A INB não publica os resultados do monitoramento de Caldas e não há dados de radiação em tempo real. Quando um órgão publicar, entra aqui com data e link. Uma anomalia na região afeta as 13 cidades, por isso esta página é igual em todas as edições.</div>`, { seed: 25, rot: 0 }),
    ].filter(Boolean)
    pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(doc.name)} · todas as cidades da região</div><div class="anton" style="font-size:44px">GERAL DA REGIÃO</div>`, { seed: 20 })}</div>
    ${vside(esc(doc.name) + ' · relatórios e boletins oficiais', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:150px;width:738px;bottom:90px;display:flex;flex-direction:column;gap:18px;overflow:hidden">${blocks.map((b) => `<div style="flex:none">${b}</div>`).join('')}</div>
    ${folio(3, 'Geral da região')}</section>`)
  }

  // ====== DESTAQUE (cartaz) ======
  if (fp) {
    const pf = fp.published_at ? String(fp.published_at).slice(0, 10) : ''
    const paras = String(fp.body_pt || '').split(/\n\n+/).map((x) => `<p style="margin:0 0 10px">${esc(x)}</p>`).join('')
    const fsrc = (fp.sources || []).map((x) => `${esc(x.name)}${x.url ? ` (<a href="${esc(x.url)}">${esc(x.url)}</a>)` : ''} · ${esc(x.license || '')} · coletado em ${dBR(x.collected_at)}`).join('<br>')
    const tit = esc(fp.title_pt).toUpperCase()
    const tSz = tit.length > 62 ? 40 : tit.length > 44 ? 48 : tit.length > 30 ? 58 : 68

    pages.push(`<section class="page post">
    ${splashTok ? duo(splashTok, ACC2, 'left:0;right:44px;top:64px;height:536px', splashPb) : ''}
    <div class="abs" style="left:28px;top:26px;z-index:6">${ptag('Destaque · ' + dBR(pf), ACC2)}</div>
    ${vside(esc(doc.name) + ' · destaque da edição', 'right:16px;top:80px;bottom:560px')}
    <div class="abs" style="left:56px;top:${splashTok ? 630 : 120}px;width:690px;z-index:6"><div class="anton" style="font-size:${tSz}px;line-height:.96;color:${ACC2};text-transform:uppercase">${tit}</div><div class="serif" style="margin-top:14px;width:630px;font-size:19px;line-height:1.3;color:#efeae2">${esc(fp.excerpt_pt || '')}</div></div>
    ${splashTok ? `<div class="abs pcap" style="left:60px;right:60px;bottom:46px;z-index:7">${esc(splashCap)}</div>` : ''}
    ${folio(3 + G, 'Destaque')}</section>`)

    // ====== O DESTAQUE EM TEXTO (colagem) ======
    pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(doc.name)} · destaque · ${dBR(pf)}</div><div class="anton" style="font-size:40px">O DESTAQUE EM TEXTO</div>`, { seed: 411, rot: -1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${vside(esc(doc.name) + ' · ' + esc(fp.title_pt), 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:170px;width:738px">${scrap(`<div style="font-size:12.5px;line-height:1.58">${paras}</div><div class="rule thin"></div><div class="cap" style="font-size:8.5px">Fontes: ${fsrc}</div>`, { seed: 412, rot: .3, bg: '#f6f2ea', pad: 20, shadow: 5, tape: 1 })}</div>
    ${folio(4 + G, 'Destaque em texto')}</section>`)
  }
  // ====== A COMITIVA NO ENCONTRO (destaques com relato do editor / comitiva) ======
  if (hasCom) {
    const pf = fp.published_at ? String(fp.published_at).slice(0, 10) : ''
    const xsrc = ((fextra && fextra.extra_sources) || []).map((x) => `${esc(x.name)}${x.url ? ` (<a href="${esc(x.url)}">${esc(x.url)}</a>)` : ''}`).join('<br>')
    const parl = (fextra.parlamentares || [])
    const parlRows = parl.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.mandato)}</td><td>${esc(x.tipo)}</td></tr>`).join('')
    pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(doc.name)} · destaque · ${dBR(pf)}</div><div class="anton" style="font-size:40px;line-height:1.02">A COMITIVA NO ENCONTRO</div>`, { seed: 451, rot: 1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${vside('Relato do editor / comitiva', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:170px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:6px">Relato do editor / comitiva</div><div style="font-size:12.5px;line-height:1.58">${esc(fextra.relato_pt || '')}</div><div class="cap" style="font-size:8.5px">Registro, álbum e perfis: ${xsrc}</div>`, { seed: 452, rot: -.4, bg: '#f6f2ea', pad: 18, shadow: 5, tape: 1 })}</div>
    ${isClimaxFeat(fextra) && addFoto('@@S2@@', CENA[hsh % 4]) ? `<div class="abs" style="left:28px;top:556px;width:738px">${scrap(`<div class="ht color" style="height:196px"><img src="@@S2@@"></div><div class="cap">Registro do encontro · ${CREDX}</div>`, { seed: 454, rot: -.8, bg: '#f6f2ea', tape: 2, pad: 9, shadow: 6 })}</div>` : ''}
    ${parl.length ? `<div class="abs" style="left:28px;top:830px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:6px">Parlamentares</div><table class="t" style="font-size:11.5px"><tr><th>Nome</th><th>Mandato</th><th>Participação</th></tr>${parlRows}</table><div class="cap" style="font-size:8.5px">Presença e apoio informados pelo editor, não verificados. Mandatos conforme ALMG e Câmara dos Deputados.</div>`, { seed: 453, rot: .4, bg: '#ffd23f', pad: 16, shadow: 5, tape: 1 })}</div>` : ''}
    ${folio(5 + G, 'A comitiva')}</section>`)
  }

  // Cachoeiras da cidade: só itens com nome e link de fonte (OSM e lugares aprovados); sem dado, a edição diz isso
  const fallsB = B.falls || null, fallsAll = ((fallsB && fallsB.items) || []).filter((f) => f && f.name && f.url)
  const srcOf = (f) => f.source || 'OpenStreetMap'
  const srcLine = (arr, fb) => { const m = new Map(); for (const f of arr) { const k = srcOf(f), d = String(f.collected_at || fb || '').slice(0, 10); m.set(k, [(m.get(k) || [0])[0] + 1, d > ((m.get(k) || [0, ''])[1]) ? d : (m.get(k) || [0, ''])[1]]) } return [...m].map(([k, [n, d]]) => `${esc(k)} (${fmt(n)}, coletado em ${dBR(d)})`).join('; ') }
  const fallsHtml = `<div class="rule thin"></div><div class="lbl" style="margin:6px 0 3px">Cachoeiras (${fmt(fallsAll.length)})</div>${fallsAll.length ? `<div style="font-size:9.5px;line-height:1.45">${fallsAll.slice(0, 8).map((f) => `<a href="${esc(f.url)}">${esc(f.name)}</a>${f.verified_by ? ' (verificado pelo editor)' : ''}`).join(' · ')}${fallsAll.length > 8 ? ` · e mais ${fallsAll.length - 8}` : ''}<br><span class="cap">Fonte: ${srcLine(fallsAll, fallsB.fetched_at)}. Pode estar incompleto.${fallsAll.some((f) => f.verified_by) ? ' Verificado pelo editor em 09/12/2026.' : ''}</span></div>` : `<div class="cap" style="font-size:9px">${fallsB ? 'Nenhuma cachoeira com fonte pública cadastrada para esta cidade ainda. Nada foi inventado.' : 'Dados de cachoeiras ainda não coletados para esta cidade.'}</div>`}`
  // Lugares para visitar: OpenStreetMap (O que ver) + Google Maps, já sem repetição (feito na coleta); cada item com sua fonte
  // Comunidade indigena nao entra em "Lugares para visitar": ela nao e ponto turistico. A regra vem
  // de gmaps-merge.mjs (ALDEIA_RE), a mesma que rotula o dado na coleta, para nao existirem duas listas.
  const visitAll = [...(((B.osmplaces && B.osmplaces.see) || []).filter((i) => i && i.name && i.url).map((i) => ({ ...i, source: 'OpenStreetMap', collected_at: (B.osmplaces.fetched_at || '').slice(0, 10) }))), ...(((B.gmapsplaces && B.gmapsplaces.items) || []).filter((i) => i && i.name && i.url).map((i) => ({ ...i, collected_at: i.collected_at || (B.gmapsplaces.fetched_at || '').slice(0, 10) })))]
  const fallUrls = new Set(fallsAll.map((f) => f.url)); const visitAll2 = visitAll.filter((i) => !fallUrls.has(i.url) && !ALDEIA_RE.test(`${i.name} ${i.url}`)); visitAll.length = 0; visitAll.push(...visitAll2)
  const visitHtml = visitAll.length ? `<div class="rule thin"></div><div class="lbl" style="margin:6px 0 3px">Lugares para visitar (${fmt(visitAll.length)})</div><div style="font-size:9.5px;line-height:1.45">${visitAll.slice(0, 8).map((f) => `<a href="${esc(f.url)}">${esc(f.name)}</a>${f.verified_by ? ' (verificado pelo editor)' : ''}`).join(' · ')}${visitAll.length > 8 ? ` · e mais ${fmt(visitAll.length - 8)}` : ''}<br><span class="cap">Fonte: ${srcLine(visitAll)}. Pode estar incompleto.${visitAll.some((f) => f.verified_by) ? ' Verificado pelo editor em 09/12/2026.' : ''}</span></div>` : ''

  // ====== CULTURA, TERRITÓRIO E FONTES ======
  const culRows = cultura.slice(0, 10).map((c) => `<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.kind || c.type || '')}</td></tr>`).join('')
  const municRows = munic.slice(0, 6).map((m) => `<tr><td>${esc(m.label || m.name || '')}</td><td style="text-align:right"><b>${esc(String(m.value ?? ''))}</b></td></tr>`).join('')
  const srcRows = [
    B.news && ['Imprensa (Google News, Bing News, feeds oficiais)', (B.news.fetched_at || '').slice(0, 10), 'títulos e links'],
    B.camara && [B.camara.name || 'Câmara municipal', (B.camara.fetched_at || '').slice(0, 10), B.camara.method || 'coleta'],
    B.culture && ['Agregador de cultura: Mapa da Cultura (MinC), Floresta Ativista, Fora do Eixo, Mídia Ninja e OpenStreetMap', (B.culture.fetched_at || '').slice(0, 10), 'fonte e data em cada item; ODbL (OSM)'],
    inat && ['iNaturalist', (inat.fetched_at || '').slice(0, 10), 'CC0/CC BY-NC por observador'],
    B.wikipedia && ['Wikipédia', (B.wikipedia.fetched_at || '').slice(0, 10), B.wikipedia.license || 'CC BY-SA 4.0'],
    B.munic && ['IBGE · MUNIC', (B.munic.fetched_at || '').slice(0, 10), 'pesquisa pública'],
    fallsB && ['Cachoeiras (' + (fallsAll.some((f) => f.source === 'Google Maps') ? 'OpenStreetMap, Google Maps' : 'OpenStreetMap') + ' e mapa do Vulcan)', (fallsB.fetched_at || '').slice(0, 10), 'ODbL e Google Maps (nome, categoria, coordenada, link)'],
    B.gmapsplaces && ['Google Maps (lugares para visitar)', String(B.gmapsplaces.fetched_at || '').slice(0, 10), 'nome, categoria, coordenada e link; coleta automática'],
    B.osmplaces && B.osmplaces.see && B.osmplaces.see.length && ['OpenStreetMap (lugares para visitar)', String(B.osmplaces.fetched_at || '').slice(0, 10), 'ODbL'],
    B.pnab && ['PNAB / SNIC', B.pnab.checked || '', 'links oficiais e de imprensa'],
  ].filter(Boolean).map((s) => `<tr><td><b>${esc(s[0])}</b></td><td>${esc(s[1])}</td><td>${esc(s[2])}</td></tr>`).join('')
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(doc.name)} · dados de ${dBR(dataAsOf)}</div><div class="anton" style="font-size:44px">CULTURA E TERRITÓRIO</div>`, { seed: 301, rot: 1.1, bg: '#ffd23f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${vside(esc(doc.name) + ' · cultura, território e fontes', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:150px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Cultura mapeada (${fmt(cultura.length)})</div>${culRows ? `<table class="t" style="font-size:10px">${culRows}</table>` : '<div style="font-size:11px">Nenhum item nesta coleta.</div>'}<div class="cap">${esc((B.culture && B.culture.note) || '')} · coletado em ${dBR(B.culture && B.culture.fetched_at)}.</div>`, { seed: 302, rot: -.4, bg: '#f6f2ea', pad: 13, shadow: 5 })}</div>
    <div class="abs" style="left:408px;top:150px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Território e natureza</div><div style="font-size:10.5px;line-height:1.5">${inat ? `<b>${fmt(inat.species_total)}</b> espécies e <b>${fmt(inat.observations_total)}</b> observações no <a href="${esc(inat.url)}">iNaturalist</a> (${esc(inat.quality || 'grau pesquisa')}).<br>` : ''}${pnab ? `<b>${fmt(pnab)}</b> links públicos da PNAB acompanhados.<br>` : ''}${B.protegidas && B.protegidas.total != null ? `<b>${fmt(B.protegidas.total)}</b> áreas protegidas no município.<br>` : ''}</div>${municRows ? `<div class="rule thin"></div><div class="lbl" style="margin:6px 0 3px">MUNIC · IBGE</div><table class="t" style="font-size:9.5px">${municRows}</table>` : ''}${fallsHtml}${visitHtml}`, { seed: 303, rot: .5, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:28px;top:570px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Fontes desta edição</div><table class="t" style="font-size:10px"><tr><th>Fonte</th><th>Coletado em</th><th>Licença / tipo</th></tr>${srcRows}</table><div class="cap">Cada número desta edição vem de uma das fontes acima, com data de coleta. Nada entra sem fonte pública.</div>`, { seed: 304, rot: -.3, bg: '#f6f2ea', pad: 12, shadow: 5, tape: 1 })}</div>
    <div class="abs" style="left:28px;top:915px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Método</div><div style="font-size:10px;line-height:1.45">Toda semana (domingo) e todo mês (dia 1º) o observatório fecha uma edição por cidade com o que as fontes públicas publicaram no período. Rascunhos e dados sem fonte não entram. O histórico de edições fica aberto no site, na página da cidade e no Jornal.</div>`, { seed: 305, rot: .6, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:408px;top:915px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Expediente</div><div style="font-size:9.5px;line-height:1.4">Jornal do Vulcão · Observatório do Planalto Alcalino, Earth Guardians<br>Edição ${kindTxt} nº ${number} de ${esc(doc.name)} · ${esc(label)}<br>Dados fechados em ${dBR(dataAsOf)}.<br>Site: guardioesdaterra.github.io/Vulcan-Observatory</div>`, { seed: 306, rot: -.6, bg: '#ffd23f', pad: 12, shadow: 5, tape: 1 })}</div>
    ${folio(tot, 'Fontes')}</section>`)

  // ---- dados brutos da edição (JSON + CSV públicos, ao lado do PDF) ----
  const rawNews = newsWin.length ? newsWin : newsAll.slice().sort(byDate)
  const rawCam = camWin.length ? camWin : camAll.slice().sort(byDate)
  const items = [
    ...rawNews.map((i) => ({ section: 'noticias', date: String(i.date || '').slice(0, 10), title: i.title || '', source: i.source || '', url: i.url || '', license: '' })),
    ...rawCam.map((i) => ({ section: 'camara', date: String(i.date || '').slice(0, 10), title: i.title || '', source: (B.camara && B.camara.name) || 'Câmara municipal', url: i.url || '', license: '' })),
    ...cultura.map((c) => ({ section: 'cultura', date: '', title: c.name || '', source: c.source || 'Mapa da Cultura / OpenStreetMap', url: c.url || '', license: 'ODbL' })),
  ]
  const sources = [
    B.news && { name: 'Imprensa (Google News, Bing News, feeds oficiais)', collected: String(B.news.fetched_at || '').slice(0, 10), license: 'títulos e links' },
    B.camara && { name: B.camara.name || 'Câmara municipal', collected: String(B.camara.fetched_at || '').slice(0, 10), license: B.camara.method || 'coleta', url: B.camara.site || '' },
    B.culture && { name: 'Agregador de cultura: Mapa da Cultura (MinC), Floresta Ativista, Fora do Eixo, Mídia Ninja e OpenStreetMap', collected: String(B.culture.fetched_at || '').slice(0, 10), license: 'ODbL' },
    inat && { name: 'iNaturalist', collected: String(inat.fetched_at || '').slice(0, 10), license: 'CC0/CC BY-NC por observador', url: inat.url || '' },
    B.wikipedia && { name: 'Wikipédia', collected: String(B.wikipedia.fetched_at || '').slice(0, 10), license: B.wikipedia.license || 'CC BY-SA 4.0', url: B.wikipedia.url || '' },
    B.munic && { name: 'IBGE · MUNIC', collected: String(B.munic.fetched_at || '').slice(0, 10), license: 'pesquisa pública' },
    B.pnab && { name: 'PNAB / SNIC', collected: B.pnab.checked || '', license: 'links oficiais e de imprensa' },
  ].filter(Boolean)
  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = ['section,date,title,source,url,license', ...items.map((i) => [i.section, i.date, i.title, i.source, i.url, i.license].map(csvEsc).join(','))].join('\n') + '\n'

  // mensal que só repete a semanal não vira edição
  if (kind === 'monthly' && slot !== 'current') {
    const weeklyRaw = latestWeeklyRaw(root, pub, city.slug, end)
    if (weeklyRaw && repeatsWeekly(per, items, weeklyRaw)) {
      return { skip: { id, kind, city: city.slug, city_name: doc.name, reason: 'mensal-repete-semanal', window: [per.start, per.end], weekly: weeklyRaw.id, weekly_window: [weeklyRaw.start, weeklyRaw.end] } }
    }
  }
  return {
    makeHtml: (faces, imgMap) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Jornal do Vulcão · ${esc(doc.name)} · ${esc(label)}</title><style>${CSS(faces, grainPng())}${BACKDROP_CSS(grainPng())}${POSTER_CSS}</style></head><body>${decorate(pages, [...`${city.slug}${kind}${end}`].reduce((a, c) => a + c.charCodeAt(0), 0)).join('\n').replace(/@@S\d(RAW)?@@/g, (tk) => { if (tk === '@@S1RAW@@') return fimg || ''; const ph = FOTOS.find((x) => x.token === tk); return ph ? ((imgMap && imgMap[tk]) || 'file://' + ph.path) : '' })}</body></html>`,
    raw: { id, kind, number, city: city.slug, city_name: doc.name, label, start: per.start, end: per.end, complete: per.complete, generated_at: new Date().toISOString(), data_as_of: dataAsOf, featured: fp ? { slug: fp.slug, title: fp.title_pt, date: String(fp.published_at || '').slice(0, 10), photo_credit: fp.credit, sources: fp.sources, relato: fextra ? fextra.relato_pt || null : null, parlamentares: fextra ? fextra.parlamentares || [] : [] } : null, items, sources },
    csv,
    fotos: FOTOS, feat: fimg ? { path: fimg.replace('file://', ''), name: fimg.split('/').pop() } : null,
    meta: { id, kind, number, city: city.slug, city_name: doc.name, label, start: per.start, end: per.end, complete: per.complete, data_as_of: dataAsOf, pages: pages.length, headline: { noticias: newsAll.length, noticias_periodo: newsWin.length, camara: camAll.length, cultura: cultura.length } },
  }
}

function chromeBin() { for (const c of [process.env.CHROME_BIN, '/opt/google/chrome/google-chrome', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) { if (!c) continue; try { execFileSync(c, ['--version'], { stdio: 'ignore' }); return c } catch {} } throw new Error('Chrome não encontrado (defina CHROME_BIN)') }

if (import.meta.url === `file://${process.argv[1]}`) {
  const kind = arg('kind', 'weekly'), end = arg('end', ymd(new Date(Date.now() - 3 * 3600e3)))
  const slot = arg('slot', '')
  const root = arg('root', 'jornal'), dataDir = arg('data', 'public/data'), out = resolve(arg('out', 'jornal/out'))
  const pub = arg('publish', null)
  const muniIdx = readJson(dataDir, 'municipios/index.json', { cities: [] })
  const want = arg('city', 'all')
  const cities = (muniIdx.cities || []).filter((c) => want === 'all' || c.slug === want)
  if (!cities.length) throw new Error('nenhuma cidade encontrada para: ' + want)
  mkdirSync(out, { recursive: true })
  const req = createRequire(resolve('package.json'))
  void req

  // fontes web públicas (uma cópia só, compartilhada por todas as edições)
  if (pub) {
    const fd = join(pub, 'fonts'); mkdirSync(fd, { recursive: true })
    for (const [, rel, file] of FONTS) { const src = join(resolve('node_modules'), rel); if (existsSync(src) && !existsSync(join(fd, file))) copyFileSync(src, join(fd, file)) }
  }

  const results = []
  for (const city of cities) {
    const built = buildCityIssue({ kind, end, city, dataDir, root, pub, slot })
    if (built.skip) { results.push(built.skip); console.log(JSON.stringify({ city: city.slug, skipped: built.skip.reason, id: built.skip.id, weekly: built.skip.weekly })); continue }
    const { makeHtml, meta, raw, csv, fotos, feat } = built
    const baseName = `jornal-vulcao-${meta.id}`
    const printHtml = makeHtml(fontFaces((p) => 'file://' + p))
    assertClean(printHtml, `jornal-cidade-${city.slug}-${kind}-${end}`)
    const base = join(out, baseName)
    writeFileSync(base + '.html', printHtml)
    if (!flag('no-pdf')) {
      execFileSync(chromeBin(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', '--virtual-time-budget=4000', `--print-to-pdf=${base}.pdf`, 'file://' + base + '.html'], { stdio: 'ignore', timeout: 120000 })
      meta.file = `${baseName}.pdf`; meta.bytes = statSync(base + '.pdf').size
    }
    meta.html = `${baseName}.html`
    meta.data_json = `${baseName}.json`
    meta.data_csv = `${baseName}.csv`
    meta.generated_at = new Date().toISOString()
    if (pub) {
      const dir = join(pub, 'cidades', city.slug); mkdirSync(dir, { recursive: true })
      if (meta.file) copyFileSync(base + '.pdf', join(dir, meta.file))
      const imgMap = {}
      for (const f of fotos) { imgMap[f.token] = 'foto-' + f.name; copyFileSync(f.path, join(dir, imgMap[f.token])) }
      if (feat) meta.photo = imgMap['@@S1@@'] || ('destaque-' + feat.name)
      if (feat && !imgMap['@@S1@@']) copyFileSync(feat.path, join(dir, meta.photo))
      if (Object.keys(imgMap).length) meta.photos = Object.values(imgMap)
      const webHtml = makeHtml(fontFaces((p, file) => '../fonts/' + file), imgMap)
      assertClean(webHtml, `jornal-cidade-web-${city.slug}-${kind}-${end}`)
      writeFileSync(join(dir, meta.html), webHtml)
      assertClean(JSON.stringify(raw), `jornal-cidade-raw-${city.slug}-${kind}-${end}`)
      writeFileSync(join(dir, meta.data_json), JSON.stringify(raw, null, 1))
      writeFileSync(join(dir, meta.data_csv), csv)
      // índice da cidade (git + publicado)
      const idxPath = join(root, 'issues/cidades', city.slug + '.json')
      mkdirSync(dirname(idxPath), { recursive: true })
      const cur = readJson(root, 'issues/cidades/' + city.slug + '.json', { city: city.slug, city_name: meta.city_name, issues: [] })
      cur.city_name = meta.city_name
      cur.issues = cur.issues.filter((i) => i.id !== meta.id).concat([meta]).sort((a, b) => b.end.localeCompare(a.end) || a.kind.localeCompare(b.kind))
      writeFileSync(idxPath, JSON.stringify(cur, null, 1))
      writeFileSync(join(dir, 'index.json'), JSON.stringify(cur))
      // mes fechado: a versao final substitui o slot diario do mes
      if (slot !== 'current' && meta.complete) {
        const sId = `${city.slug}-${kind}-${end.slice(0, 7)}`
        if (cur.issues.some((i) => i.id === sId)) {
          cur.issues = cur.issues.filter((i) => i.id !== sId)
          writeFileSync(idxPath, JSON.stringify(cur, null, 1)); writeFileSync(join(dir, 'index.json'), JSON.stringify(cur))
          for (const ext of ['.pdf', '.html', '.json', '.csv']) { const f = join(dir, `jornal-vulcao-${sId}${ext}`); if (existsSync(f)) rmSync(f) }
        }
      }
      // índice geral das cidades
      const prevAll = readJson(pub, 'cidades/index.json', { updated: '' })
      const all = { updated: prevAll.updated > end ? prevAll.updated : end, cities: [] }
      for (const c of muniIdx.cities || []) {
        const ci = readJson(root, 'issues/cidades/' + c.slug + '.json', null)
        if (ci && ci.issues && ci.issues.length) all.cities.push({ slug: c.slug, name: ci.city_name, issues: ci.issues })
      }
      writeFileSync(join(pub, 'cidades', 'index.json'), JSON.stringify(all))
    }
    results.push(meta)
    console.log(JSON.stringify({ city: city.slug, id: meta.id, pages: meta.pages, bytes: meta.bytes || 0 }))
  }
}
