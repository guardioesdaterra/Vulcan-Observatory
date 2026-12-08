#!/usr/bin/env node
// Jornal do Vulcão por cidade: edição semanal (domingo) e mensal (dia 1) de cada município.
// Gera PDF A4 + página HTML pública por cidade a partir de public/data/municipios/<slug>.json.
// Uso: node scripts/jornal/city-issue.mjs --kind weekly|monthly [--end AAAA-MM-DD] [--city slug|all]
//        [--root jornal] [--data public/data] [--out jornal/out] [--publish public/jornal] [--no-pdf]
import { writeFileSync, mkdirSync, existsSync, copyFileSync, statSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { readJson, fmt, addDays, ymd, assertClean } from './lib.mjs'
import { scrap, CSS, grainPng } from './collage.mjs'
import { decorate, BACKDROP_CSS } from './backdrop.mjs'

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d }
const flag = (n) => process.argv.includes('--' + n)
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const MES3 = MESES.map((m) => m.slice(0, 3).toUpperCase())
const dBR = (s) => { const [y, m, d] = String(s || '').split('-'); return y ? `${d}/${m}/${y}` : '' }
const dLab = (x) => { const [, m, d] = x.split('-').map(Number); return `${d} de ${MESES[m - 1]}` }
const dShort = (s) => { const [, m, d] = s.split('-').map(Number); return `${d} ${MES3[m - 1]}` }

export function period(kind, end) {
  if (kind === 'monthly') { const start = end.slice(0, 8) + '01'; const last = addDays(addDays(start, 32).slice(0, 8) + '01', -1); return { start, end, complete: end === last } }
  return { start: addDays(end, -6), end, complete: true }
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

export function buildCityIssue({ kind, end, city, dataDir = 'public/data', root = 'jornal' }) {
  const per = period(kind, end)
  const doc = readJson(dataDir, `municipios/${city.slug}.json`, null)
  if (!doc) throw new Error('sem dados da cidade: ' + city.slug)
  const B = doc.blocks || {}
  const dataAsOf = String(doc.generated_at || '').slice(0, 10) || end

  const idxPath = join(root, 'issues/cidades', city.slug + '.json')
  const idx = readJson(root, 'issues/cidades/' + city.slug + '.json', { issues: [] }).issues
  const id = `${city.slug}-${kind}-${end}`
  const number = idx.filter((i) => i.kind === kind && i.id !== id).length + 1

  const label = kind === 'weekly' ? `${dLab(per.start)} a ${dLab(end)} de ${end.slice(0, 4)}` : `${MESES[+end.slice(5, 7) - 1]} de ${end.slice(0, 4)}${per.complete ? '' : ` (até ${dLab(end)})`}`
  const kindTxt = kind === 'weekly' ? 'semanal' : 'mensal'

  // ---- conteúdo (cada item com fonte e data) ----
  const newsAll = (B.news && B.news.items) || []
  const newsWin = inWindow(newsAll, per)
  const byDate = (a, b) => String(b.date || '').localeCompare(String(a.date || ''))
  const newsList = (newsWin.length ? newsWin : newsAll.slice().sort(byDate)).slice(0, 9)
  const newsLabel = newsWin.length ? `${newsWin.length} no período` : 'as mais recentes coletadas'

  const camAll = (B.camara && B.camara.items) || []
  const camWin = inWindow(camAll, per)
  const camList = (camWin.length ? camWin : camAll.slice().sort(byDate)).slice(0, 10)
  const camLabel = camWin.length ? `${camWin.length} no período` : (camAll.length ? 'os mais recentes coletados' : '')

  const cultura = (B.culture && B.culture.items) || []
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
  const candidates = [...featsExtra.map((x) => x.slug), FEATURED[city.slug]].filter(Boolean)
  const fslug = candidates.find((sl) => inPer(posts.find((p) => p.slug === sl)))
  const fp = posts.find((x) => x.slug === fslug)
  const fextra = featsExtra.find((x) => x.slug === fslug) || null
  const fimg = fp && fp.credit && (fp.cover || fp.poster) && existsSync(join(resolve(dataDir, '..'), (fp.cover || fp.poster).replace(/^\//, ''))) ? 'file://' + join(resolve(dataDir, '..'), (fp.cover || fp.poster).replace(/^\//, '')) : null
  const tot = fp && fextra ? 5 : fp ? 4 : 3
  const folio = (n, sec) => `<div class="folio"><span>Jornal do Vulcão · ${esc(doc.name)} · ${esc(label)}</span><span>${esc(sec)}</span><span>${n}/${tot}</span></div>`

  // ====== CAPA ======
  const stats = [
    pop && { k: fmt(pop.value), l: `habitantes (${pop.year || 'Censo IBGE'})` },
    { k: fmt(newsAll.length), l: 'notícias no site sobre a cidade' },
    inat && { k: fmt(inat.species_total), l: 'espécies com registro no iNaturalist' },
    { k: fmt(cultura.length), l: 'agentes e espaços de cultura mapeados' },
    { k: fmt(camAll.length), l: 'itens coletados da Câmara' },
  ].filter(Boolean)
  pages.push(`<section class="page">
    <div class="abs" style="left:0;top:0;right:0;height:34px;background:#0e0e0c;color:#efeae2;display:flex;align-items:center;justify-content:space-between;padding:0 28px;z-index:5"><span class="lbl">Edição ${kindTxt} nº ${number}</span><span class="lbl">${esc(label).toUpperCase()}</span><span class="lbl">${esc(doc.name)} · ${esc(doc.uf)}</span></div>
    <div class="abs" style="left:-6px;top:96px;width:830px;height:210px;background:#ff4b1f;transform:rotate(-1.8deg);box-shadow:0 8px 0 #0e0e0c"></div>
    <div class="abs anton" style="left:26px;top:70px;font-size:26px;letter-spacing:.18em;color:#efeae2;z-index:4">JORNAL DO VULCÃO · REPORT DA CIDADE</div>
    <div class="abs anton" style="left:20px;top:106px;font-size:${Math.min(128, Math.floor(730 / (doc.name.length * 0.5)))}px;white-space:nowrap;line-height:1;color:#0e0e0c;z-index:3;transform:rotate(-1.8deg);letter-spacing:-.005em;text-transform:uppercase">${esc(doc.name)}</div>
    <div class="abs ital" style="left:30px;top:330px;font-size:23px;width:440px;line-height:1.08;z-index:4">O que a cidade viveu no período: imprensa, Câmara, cultura e território, cada item com fonte e data.</div>
    <div class="abs" style="left:34px;top:470px;width:724px;z-index:6">${scrap(`<div class="lbl" style="margin-bottom:8px">A cidade em números · dados de ${dBR(dataAsOf)}</div><div style="display:flex;flex-wrap:wrap;gap:18px 34px">${stats.map((s) => `<div><div class="anton" style="font-size:64px;line-height:.95">${s.k}</div><div class="lbl" style="margin-top:3px;max-width:180px">${esc(s.l)}</div></div>`).join('')}</div>`, { seed: 21, rot: -1.2, bg: '#f6f2ea', tape: 2, pad: 18, shadow: 7 })}</div>
    <div class="abs" style="left:34px;top:830px;width:340px;z-index:7">${scrap(`<div class="lbl" style="margin-bottom:5px">Nesta edição</div><div class="serif" style="font-size:16px;line-height:1.25">2 · Imprensa e Câmara no período<br>${fp ? '3 · Destaque: ' + esc(fp.title_pt) + '<br>' : ''}${fp && fextra ? '4 · A comitiva no encontro<br>5' : fp ? '4' : '3'} · Cultura, território e fontes</div>`, { seed: 55, rot: 1.4, bg: '#ffd23f', tape: 1, pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:466px;top:846px;width:292px;z-index:7"><div class="stamp acc" style="font-size:22px;transform:rotate(5deg)">Dados abertos<br>com fonte</div><div class="lbl" style="margin-top:12px;line-height:1.5">Toda ${kindTxt === 'semanal' ? 'semana, no domingo' : 'edição mensal, no dia 1º'}, uma edição nova de cada cidade.</div></div>
    <div class="abs lbl" style="left:28px;right:28px;bottom:16px;z-index:9;line-height:1.5;font-size:7.5px">Fontes: imprensa regional (títulos e links), sites oficiais da Câmara e da prefeitura, IBGE, iNaturalist, Wikipédia, OpenStreetMap. Detalhes e licenças na última página.</div>
  </section>`)

  // ====== IMPRENSA + CÂMARA ======
  const newsRows = newsList.map((i) => `<tr><td style="white-space:nowrap">${dBR(i.date).slice(0, 5) || '-'}</td><td><a href="${esc(i.url)}"><b>${esc(i.title)}</b></a></td><td>${esc(i.source || '')}</td></tr>`).join('')
  const camRows = camList.map((i) => `<tr><td style="white-space:nowrap">${dBR(i.date).slice(0, 5) || '-'}</td><td><a href="${esc(i.url)}"><b>${esc(i.title)}</b></a>${i.text ? `<div style="font-weight:400;font-size:8.5px">${esc(String(i.text).slice(0, 140))}</div>` : ''}</td><td>${esc(i.type || '')}</td></tr>`).join('')
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(doc.name)} · ${esc(label)}</div><div class="anton" style="font-size:44px">IMPRENSA E CÂMARA</div>`, { seed: 101, rot: -1.1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    <div class="abs" style="left:28px;top:150px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Notícias sobre a cidade (${esc(newsLabel)})</div>${newsRows ? `<table class="t" style="font-size:10px"><tr><th>Data</th><th>Manchete</th><th>Veículo</th></tr>${newsRows}</table>` : '<div style="font-size:11px">Nenhuma manchete coletada até o fechamento desta edição.</div>'}<div class="cap">Fonte: Google News, Bing News e feeds oficiais · coletado em ${dBR(B.news && B.news.fetched_at)}. Só título, veículo e link; a matéria completa está no veículo.</div>`, { seed: 202, rot: -.3, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:28px;top:${newsList.length ? 150 + 56 + newsList.length * 31 + 30 : 320}px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">${esc((B.camara && B.camara.name) || 'Câmara municipal')}${camLabel ? ` (${esc(camLabel)})` : ''}</div>${camRows ? `<table class="t" style="font-size:10px"><tr><th>Data</th><th>Item</th><th>Tipo</th></tr>${camRows}</table>` : `<div style="font-size:11px">${esc((B.camara && B.camara.what) || 'Sem coleta automática disponível no momento.')}</div>`}<div class="cap">Fonte: <a href="${esc((B.camara && B.camara.site) || '')}">${esc((B.camara && B.camara.site) || '')}</a> · coletado em ${dBR(B.camara && B.camara.fetched_at)}.</div>`, { seed: 203, rot: .4, bg: '#ffd23f', pad: 12, shadow: 5, tape: 1 })}</div>
    ${folio(2, 'Imprensa e Câmara')}</section>`)

  // ====== DESTAQUE ======
  if (fp) {
    const pf = fp.published_at ? String(fp.published_at).slice(0, 10) : ''
    const paras = String(fp.body_pt || '').split(/\n\n+/).map((x) => `<p style="margin:0 0 8px">${esc(x)}</p>`).join('')
    const fsrc = (fp.sources || []).map((x) => `${esc(x.name)}${x.url ? ` (<a href="${esc(x.url)}">${esc(x.url)}</a>)` : ''} · ${esc(x.license || '')} · coletado em ${dBR(x.collected_at)}`).join('<br>')
    pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(doc.name)} · destaque · ${dBR(pf)}</div><div class="anton" style="font-size:40px;line-height:1.02">${esc(fp.title_pt).toUpperCase()}</div>`, { seed: 401, rot: -1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${fimg ? `<div class="abs" style="left:34px;top:190px;width:700px">${scrap(`<div class="ht color" style="height:430px"><img src="@@FIMG@@"></div><div class="cap">${esc(fp.credit)}</div>`, { seed: 402, rot: -1.2, bg: '#f6f2ea', tape: 2, pad: 10, shadow: 6 })}</div>` : ''}
    <div class="abs" style="left:28px;top:${fimg ? 690 : 190}px;width:738px">${scrap(`<div class="serif" style="font-size:19px;line-height:1.15;margin-bottom:8px">${esc(fp.excerpt_pt || '')}</div><div style="font-size:10.5px;line-height:1.45">${paras}</div><div class="cap">Fontes: ${fsrc}</div>`, { seed: 403, rot: .3, bg: '#ffd23f', pad: 14, shadow: 5, tape: 1 })}</div>
    ${folio(3, 'Destaque')}</section>`)
  }
  // ====== A COMITIVA NO ENCONTRO (destaques com relato do editor / comitiva) ======
  if (fp && fextra) {
    const pf = fp.published_at ? String(fp.published_at).slice(0, 10) : ''
    const xsrc = ((fextra && fextra.extra_sources) || []).map((x) => `${esc(x.name)}${x.url ? ` (<a href="${esc(x.url)}">${esc(x.url)}</a>)` : ''}`).join('<br>')
    const parl = (fextra.parlamentares || [])
    const parlRows = parl.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.mandato)}</td><td>${esc(x.tipo)}</td></tr>`).join('')
    pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(doc.name)} · destaque · ${dBR(pf)}</div><div class="anton" style="font-size:40px;line-height:1.02">A COMITIVA NO ENCONTRO</div>`, { seed: 451, rot: 1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    <div class="abs" style="left:28px;top:170px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Relato do editor / comitiva</div><div style="font-size:10.5px;line-height:1.5">${esc(fextra.relato_pt || '')}</div><div class="cap">Registro, álbum e perfis: ${xsrc}</div>`, { seed: 452, rot: -.4, bg: '#f6f2ea', pad: 12, shadow: 5, tape: 1 })}</div>
    ${parl.length ? `<div class="abs" style="left:28px;top:560px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Parlamentares</div><table class="t" style="font-size:10px"><tr><th>Nome</th><th>Mandato</th><th>Participação</th></tr>${parlRows}</table><div class="cap">Presença e apoio informados pelo editor, não verificados. Mandatos conforme ALMG e Câmara dos Deputados.</div>`, { seed: 453, rot: .4, bg: '#ffd23f', pad: 12, shadow: 5, tape: 1 })}</div>` : ''}
    ${folio(4, 'A comitiva')}</section>`)
  }

  // ====== CULTURA, TERRITÓRIO E FONTES ======
  const culRows = cultura.slice(0, 10).map((c) => `<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.kind || c.type || '')}</td></tr>`).join('')
  const municRows = munic.slice(0, 6).map((m) => `<tr><td>${esc(m.label || m.name || '')}</td><td style="text-align:right"><b>${esc(String(m.value ?? ''))}</b></td></tr>`).join('')
  const srcRows = [
    B.news && ['Imprensa (Google News, Bing News, feeds oficiais)', (B.news.fetched_at || '').slice(0, 10), 'títulos e links'],
    B.camara && [B.camara.name || 'Câmara municipal', (B.camara.fetched_at || '').slice(0, 10), B.camara.method || 'coleta'],
    B.culture && ['Mapa da Cultura / OpenStreetMap (lugares)', (B.culture.fetched_at || '').slice(0, 10), 'ODbL'],
    inat && ['iNaturalist', (inat.fetched_at || '').slice(0, 10), 'CC0/CC BY-NC por observador'],
    B.wikipedia && ['Wikipédia', (B.wikipedia.fetched_at || '').slice(0, 10), B.wikipedia.license || 'CC BY-SA 4.0'],
    B.munic && ['IBGE · MUNIC', (B.munic.fetched_at || '').slice(0, 10), 'pesquisa pública'],
    B.pnab && ['PNAB / SNIC', B.pnab.checked || '', 'links oficiais e de imprensa'],
  ].filter(Boolean).map((s) => `<tr><td><b>${esc(s[0])}</b></td><td>${esc(s[1])}</td><td>${esc(s[2])}</td></tr>`).join('')
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(doc.name)} · dados de ${dBR(dataAsOf)}</div><div class="anton" style="font-size:44px">CULTURA E TERRITÓRIO</div>`, { seed: 301, rot: 1.1, bg: '#ffd23f', tape: 1, pad: 14, shadow: 6 })}</div>
    <div class="abs" style="left:28px;top:150px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Cultura mapeada (${fmt(cultura.length)})</div>${culRows ? `<table class="t" style="font-size:9.5px">${culRows}</table>` : '<div style="font-size:11px">Nenhum item nesta coleta.</div>'}<div class="cap">${esc((B.culture && B.culture.note) || '')} · coletado em ${dBR(B.culture && B.culture.fetched_at)}.</div>`, { seed: 302, rot: -.4, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:408px;top:150px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Território e natureza</div><div style="font-size:10.5px;line-height:1.5">${inat ? `<b>${fmt(inat.species_total)}</b> espécies e <b>${fmt(inat.observations_total)}</b> observações no <a href="${esc(inat.url)}">iNaturalist</a> (${esc(inat.quality || 'grau pesquisa')}).<br>` : ''}${pnab ? `<b>${fmt(pnab)}</b> links públicos da PNAB acompanhados.<br>` : ''}${B.protegidas && B.protegidas.total != null ? `<b>${fmt(B.protegidas.total)}</b> áreas protegidas no município.<br>` : ''}</div>${municRows ? `<div class="rule thin"></div><div class="lbl" style="margin:6px 0 3px">MUNIC · IBGE</div><table class="t" style="font-size:9.5px">${municRows}</table>` : ''}`, { seed: 303, rot: .5, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:28px;top:520px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Fontes desta edição</div><table class="t" style="font-size:10px"><tr><th>Fonte</th><th>Coletado em</th><th>Licença / tipo</th></tr>${srcRows}</table><div class="cap">Cada número desta edição vem de uma das fontes acima, com data de coleta. Nada entra sem fonte pública.</div>`, { seed: 304, rot: -.3, bg: '#f6f2ea', pad: 12, shadow: 5, tape: 1 })}</div>
    <div class="abs" style="left:28px;top:790px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Método</div><div style="font-size:10px;line-height:1.45">Toda semana (domingo) e todo mês (dia 1º) o observatório fecha uma edição por cidade com o que as fontes públicas publicaram no período. Rascunhos e dados sem fonte não entram. O histórico de edições fica aberto no site, na página da cidade e no Jornal.</div>`, { seed: 305, rot: .6, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:408px;top:790px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Expediente</div><div style="font-size:9.5px;line-height:1.4">Jornal do Vulcão · Observatório do Planalto Alcalino, Earth Guardians<br>Edição ${kindTxt} nº ${number} de ${esc(doc.name)} · ${esc(label)}<br>Dados fechados em ${dBR(dataAsOf)}.<br>Site: guardioesdaterra.github.io/Vulcan-Observatory</div>`, { seed: 306, rot: -.6, bg: '#ffd23f', pad: 12, shadow: 5, tape: 1 })}</div>
    ${folio(tot, 'Fontes')}</section>`)

  // ---- dados brutos da edição (JSON + CSV públicos, ao lado do PDF) ----
  const rawNews = newsWin.length ? newsWin : newsAll.slice().sort(byDate)
  const rawCam = camWin.length ? camWin : camAll.slice().sort(byDate)
  const items = [
    ...rawNews.map((i) => ({ section: 'noticias', date: String(i.date || '').slice(0, 10), title: i.title || '', source: i.source || '', url: i.url || '', license: '' })),
    ...rawCam.map((i) => ({ section: 'camara', date: String(i.date || '').slice(0, 10), title: i.title || '', source: (B.camara && B.camara.name) || 'Câmara municipal', url: i.url || '', license: '' })),
    ...cultura.map((c) => ({ section: 'cultura', date: '', title: c.name || '', source: 'Mapa da Cultura / OpenStreetMap', url: c.url || '', license: 'ODbL' })),
  ]
  const sources = [
    B.news && { name: 'Imprensa (Google News, Bing News, feeds oficiais)', collected: String(B.news.fetched_at || '').slice(0, 10), license: 'títulos e links' },
    B.camara && { name: B.camara.name || 'Câmara municipal', collected: String(B.camara.fetched_at || '').slice(0, 10), license: B.camara.method || 'coleta', url: B.camara.site || '' },
    B.culture && { name: 'Mapa da Cultura / OpenStreetMap', collected: String(B.culture.fetched_at || '').slice(0, 10), license: 'ODbL' },
    inat && { name: 'iNaturalist', collected: String(inat.fetched_at || '').slice(0, 10), license: 'CC0/CC BY-NC por observador', url: inat.url || '' },
    B.wikipedia && { name: 'Wikipédia', collected: String(B.wikipedia.fetched_at || '').slice(0, 10), license: B.wikipedia.license || 'CC BY-SA 4.0', url: B.wikipedia.url || '' },
    B.munic && { name: 'IBGE · MUNIC', collected: String(B.munic.fetched_at || '').slice(0, 10), license: 'pesquisa pública' },
    B.pnab && { name: 'PNAB / SNIC', collected: B.pnab.checked || '', license: 'links oficiais e de imprensa' },
  ].filter(Boolean)
  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = ['section,date,title,source,url,license', ...items.map((i) => [i.section, i.date, i.title, i.source, i.url, i.license].map(csvEsc).join(','))].join('\n') + '\n'

  return {
    makeHtml: (faces, imgSrc) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Jornal do Vulcão · ${esc(doc.name)} · ${esc(label)}</title><style>${CSS(faces, grainPng())}${BACKDROP_CSS(grainPng())}</style></head><body>${decorate(pages, [...`${city.slug}${kind}${end}`].reduce((a, c) => a + c.charCodeAt(0), 0)).join('\n').replace(/@@FIMG@@/g, imgSrc || fimg || '')}</body></html>`,
    raw: { id, kind, number, city: city.slug, city_name: doc.name, label, start: per.start, end: per.end, complete: per.complete, generated_at: new Date().toISOString(), data_as_of: dataAsOf, featured: fp ? { slug: fp.slug, title: fp.title_pt, date: String(fp.published_at || '').slice(0, 10), photo_credit: fp.credit, sources: fp.sources, relato: fextra ? fextra.relato_pt || null : null, parlamentares: fextra ? fextra.parlamentares || [] : [] } : null, items, sources },
    csv,
    feat: fimg ? { path: fimg.replace('file://', ''), name: fimg.split('/').pop() } : null,
    meta: { id, kind, number, city: city.slug, city_name: doc.name, label, start: per.start, end: per.end, complete: per.complete, data_as_of: dataAsOf, pages: pages.length, headline: { noticias: newsAll.length, noticias_periodo: newsWin.length, camara: camAll.length, cultura: cultura.length } },
  }
}

function chromeBin() { for (const c of [process.env.CHROME_BIN, '/opt/google/chrome/google-chrome', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) { if (!c) continue; try { execFileSync(c, ['--version'], { stdio: 'ignore' }); return c } catch {} } throw new Error('Chrome não encontrado (defina CHROME_BIN)') }

if (import.meta.url === `file://${process.argv[1]}`) {
  const kind = arg('kind', 'weekly'), end = arg('end', ymd(new Date(Date.now() - 3 * 3600e3)))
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
    const { makeHtml, meta, raw, csv, feat } = buildCityIssue({ kind, end, city, dataDir, root })
    const baseName = `jornal-vulcao-${city.slug}-${kind}-${end}`
    const printHtml = makeHtml(fontFaces((p) => 'file://' + p))
    assertClean(printHtml, `jornal-cidade-${city.slug}-${kind}-${end}`)
    const base = join(out, baseName)
    writeFileSync(base + '.html', printHtml)
    if (!flag('no-pdf')) {
      execFileSync(chromeBin(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', `--print-to-pdf=${base}.pdf`, 'file://' + base + '.html'], { stdio: 'ignore', timeout: 120000 })
      meta.file = `${baseName}.pdf`; meta.bytes = statSync(base + '.pdf').size
    }
    meta.html = `${baseName}.html`
    meta.data_json = `${baseName}.json`
    meta.data_csv = `${baseName}.csv`
    meta.generated_at = new Date().toISOString()
    if (pub) {
      const dir = join(pub, 'cidades', city.slug); mkdirSync(dir, { recursive: true })
      if (meta.file) copyFileSync(base + '.pdf', join(dir, meta.file))
      if (feat) { meta.photo = 'destaque-' + feat.name; copyFileSync(feat.path, join(dir, meta.photo)) }
      const webHtml = makeHtml(fontFaces((p, file) => '../fonts/' + file), meta.photo ? meta.photo : '')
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
