#!/usr/bin/env node
// Jornal do Vulcão — edição mensal retroativa (sem série diária de snapshots).
// Monta a edição de novembro/2026 a partir das notícias coletadas (public/data/entities.json),
// do post do site sobre o Clímax MG e do relato do editor / comitiva (jornal/features.json).
// Uso: node scripts/jornal/retro-issue.mjs --end 2026-11-30 [--out jornal/out] [--publish public/jornal] [--no-pdf]
import { writeFileSync, mkdirSync, existsSync, copyFileSync, statSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { readJson, fmt, assertClean } from './lib.mjs'
import { scrap, CSS, grainPng } from './collage.mjs'
import { decorate, BACKDROP_CSS } from './backdrop.mjs'

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d }
const flag = (n) => process.argv.includes('--' + n)
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const dBR = (s) => { const [y, m, d] = String(s || '').split('-'); return y ? `${d}/${m}/${y}` : '' }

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

function chromeBin() { for (const c of [process.env.CHROME_BIN, '/opt/google/chrome/google-chrome', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) { if (!c) continue; try { execFileSync(c, ['--version'], { stdio: 'ignore' }); return c } catch {} } throw new Error('Chrome não encontrado') }

export function buildRetro({ end, root = 'jornal', dataDir = 'public/data' }) {
  const start = end.slice(0, 8) + '01'
  const mesTxt = MESES[+end.slice(5, 7) - 1]
  const label = `${mesTxt} de ${end.slice(0, 4)}`
  const idx = readJson(root, 'issues/index.json', { issues: [] }).issues
  const number = idx.filter((i) => i.kind === 'monthly' && i.id !== `monthly-${end}`).length + 1

  const ents = readJson(dataDir, 'entities.json', [])
  const list = Array.isArray(ents) ? ents : (ents.entities || [])
  const news = list.filter((e) => e.type === 'noticia' && String(e.published_at || '').slice(0, 10) >= start && String(e.published_at || '').slice(0, 10) <= end)
    .sort((a, b) => String(b.published_at || '').localeCompare(String(a.published_at || '')))
  const cities = [...new Set(news.map((e) => e.city).filter(Boolean))].sort()

  const posts = (readJson(dataDir, 'posts.json', {}) || {}).posts || []
  const featsExtra = readJson(root, 'features.json', { features: [] }).features || []
  const fx = featsExtra[0] || null
  const fp = fx && posts.find((p) => p.slug === fx.slug)
  const coverRel = fp && (fp.cover || '').replace(/^\//, '')
  const coverAbs = coverRel && existsSync(join(resolve(dataDir, '..'), coverRel)) ? join(resolve(dataDir, '..'), coverRel) : null

  const snap = readJson(root, 'snapshots/2026-12-07.json', null)
  const snapNote = snap && snap.metrics ? `O Observatório começou a série diária de processos da ANM em 05/12/2026: por isso esta edição retroativa não traz variações de novembro. Em 07/12/2026 a região tinha ${fmt(snap.metrics.processos)} processos minerários ativos, ${fmt(snap.metrics.terras_raras)} associados a terras raras e ${fmt(snap.metrics.noticias)} notícias no site.` : ''

  const pages = []
  const tot = 6
  const folio = (n, sec) => `<div class="folio"><span>Jornal do Vulcão · ${esc(label)} · Planalto Alcalino, MG</span><span>${esc(sec)}</span><span>${n}/${tot}</span></div>`

  // ====== CAPA ======
  pages.push(`<section class="page">
    <div class="abs" style="left:0;top:0;right:0;height:34px;background:#0e0e0c;color:#efeae2;display:flex;align-items:center;justify-content:space-between;padding:0 28px;z-index:5"><span class="lbl">Edição mensal nº ${number} · retrospectiva</span><span class="lbl">${esc(label).toUpperCase()}</span><span class="lbl">PLANALTO ALCALINO · MG</span></div>
    <div class="abs" style="left:-6px;top:96px;width:830px;height:250px;background:#ff4b1f;transform:rotate(-1.8deg);box-shadow:0 8px 0 #0e0e0c"></div>
    <div class="abs anton" style="left:26px;top:70px;font-size:30px;letter-spacing:.18em;color:#efeae2;z-index:4">JORNAL DO</div>
    <div class="abs anton" style="left:20px;top:112px;font-size:118px;line-height:.95;color:#0e0e0c;z-index:3;transform:rotate(-1.8deg)">NOVEMBRO<br>2026</div>
    <div class="abs ital" style="left:30px;top:380px;font-size:23px;width:470px;line-height:1.1;z-index:4;color:#efeae2">O mês que a região viveu: imprensa das sete cidades, o encontro Clímax MG em Belo Horizonte e o relato da comitiva, cada item com fonte e data.</div>
    <div class="abs" style="left:34px;top:520px;width:724px;z-index:6">${scrap(`<div class="lbl" style="margin-bottom:8px">O mês em números</div><div style="display:flex;flex-wrap:wrap;gap:18px 34px"><div><div class="anton" style="font-size:64px;line-height:.95">${fmt(news.length)}</div><div class="lbl" style="margin-top:3px;max-width:180px">notícias de novembro, com fonte e data</div></div><div><div class="anton" style="font-size:64px;line-height:.95">${cities.length}</div><div class="lbl" style="margin-top:3px;max-width:180px">cidades com notícia no mês</div></div><div><div class="anton" style="font-size:64px;line-height:.95">3</div><div class="lbl" style="margin-top:3px;max-width:180px">dias de encontro Clímax MG (19 a 21/11)</div></div><div><div class="anton" style="font-size:64px;line-height:.95">57+</div><div class="lbl" style="margin-top:3px;max-width:180px">lideranças de 12 territórios mineiros (Mídia NINJA)</div></div></div>`, { seed: 21, rot: -1.2, bg: '#f6f2ea', tape: 2, pad: 18, shadow: 7 })}</div>
    <div class="abs" style="left:34px;top:830px;width:352px;z-index:7">${scrap(`<div class="lbl" style="margin-bottom:5px">Nesta edição</div><div class="serif" style="font-size:16px;line-height:1.25">2 e 3 · O mês em notícias<br>4 · Destaque: Encontro Estadual Clímax MG<br>5 · A comitiva no encontro<br>6 · Fontes e expediente</div>`, { seed: 55, rot: 1.4, bg: '#ffd23f', tape: 1, pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:466px;top:846px;width:292px;z-index:7"><div class="stamp acc" style="font-size:22px;transform:rotate(5deg)">Dados abertos<br>com fonte</div><div class="lbl" style="margin-top:12px;line-height:1.5;color:#efeae2">Retrospectiva de novembro, fechada com as fontes públicas coletadas pelo Observatório.</div></div>
    ${folio(1, 'Capa')}
  </section>`)

  // ====== NOTÍCIAS DO MÊS (2 páginas) ======
  const rows = (xs) => xs.map((e) => `<tr><td style="white-space:nowrap">${dBR(String(e.published_at).slice(0, 10)).slice(0, 5)}</td><td><a href="${esc(e.url)}"><b>${esc(e.title || e.name)}</b></a></td><td>${esc((e.source && e.source.name) || '')}</td><td>${esc(e.city || '')}</td></tr>`).join('')
  const chunks = [news.slice(0, 24), news.slice(24)]
  chunks.forEach((ck, i) => {
    pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(label)} · retrospectiva</div><div class="anton" style="font-size:44px">O MÊS EM NOTÍCIAS${chunks.length > 1 ? ` (${i + 1}/2)` : ''}</div>`, { seed: 101 + i, rot: i ? 1.1 : -1.1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    <div class="abs" style="left:28px;top:150px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Imprensa das sete cidades · ${fmt(news.length)} no mês</div><table class="t" style="font-size:10px"><tr><th>Data</th><th>Manchete</th><th>Veículo</th><th>Cidade</th></tr>${rows(ck)}</table><div class="cap">Fonte: Google News, Bing News e feeds oficiais · coletado pelo Observatório até 07/12/2026. Só título, veículo e link; a matéria completa está no veículo.</div>`, { seed: 202 + i, rot: i ? .4 : -.3, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    ${folio(2 + i, 'O mês em notícias')}</section>`)
  })

  // ====== DESTAQUE: CLÍMAX MG ======
  const paras = fp ? String(fp.body_pt || '').split(/\n\n+/).map((x) => `<p style="margin:0 0 8px">${esc(x)}</p>`).join('') : ''
  const fsrc = fp ? (fp.sources || []).map((x) => `${esc(x.name)}${x.url ? ` (<a href="${esc(x.url)}">${esc(x.url)}</a>)` : ''} · ${esc(x.license || '')} · coletado em ${dBR(x.collected_at)}`).join('<br>') : ''
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">Destaque · ${dBR(String(fp.published_at).slice(0, 10))}</div><div class="anton" style="font-size:38px;line-height:1.02">${esc(fp.title_pt).toUpperCase()}</div>`, { seed: 401, rot: -1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${coverAbs ? `<div class="abs" style="left:34px;top:250px;width:700px">${scrap(`<div class="ht color" style="height:360px"><img src="@@FCOVER@@"></div><div class="cap">${esc(fp.cover_alt_pt || '')} · ${esc(fp.credit || '')}</div>`, { seed: 402, rot: -1.2, bg: '#f6f2ea', tape: 2, pad: 10, shadow: 6 })}</div>` : ''}
    <div class="abs" style="left:28px;top:${coverAbs ? 700 : 250}px;width:738px">${scrap(`<div class="serif" style="font-size:19px;line-height:1.15;margin-bottom:8px">${esc(fp.excerpt_pt || '')}</div><div style="font-size:10.5px;line-height:1.45">${paras}</div><div class="cap">Fontes: ${fsrc}</div>`, { seed: 403, rot: .3, bg: '#ffd23f', pad: 14, shadow: 5, tape: 1 })}</div>
    ${folio(4, 'Destaque')}</section>`)

  // ====== A COMITIVA NO ENCONTRO ======
  const xsrc = (fx.extra_sources || []).map((x) => `${esc(x.name)}${x.url ? ` (<a href="${esc(x.url)}">${esc(x.url)}</a>)` : ''}`).join('<br>')
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">Clímax MG · 19 a 21 de novembro · Belo Horizonte</div><div class="anton" style="font-size:44px">A COMITIVA NO ENCONTRO</div>`, { seed: 501, rot: 1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    <div class="abs" style="left:28px;top:160px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Relato do editor / comitiva</div><div style="font-size:11px;line-height:1.5">${esc(fx.relato_pt || '')}</div><div class="cap">Registro, álbum e perfis: ${xsrc}</div>`, { seed: 502, rot: -.4, bg: '#f6f2ea', pad: 14, shadow: 5, tape: 1 })}</div>
    <div class="abs" style="left:28px;top:445px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Parlamentares</div><table class="t" style="font-size:10px"><tr><th>Nome</th><th>Mandato</th><th>Participação</th></tr>${(fx.parlamentares || []).map((x) => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.mandato)}</td><td>${esc(x.tipo)}</td></tr>`).join('')}</table><div class="cap">Presença e apoio informados pelo editor, não verificados. Mandatos conforme ALMG e Câmara dos Deputados.</div>`, { seed: 506, rot: .4, bg: '#ffd23f', pad: 12, shadow: 5, tape: 1 })}</div>
    <div class="abs" style="left:28px;top:600px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">O contexto: Mariana e Brumadinho</div><div style="font-size:10px;line-height:1.5">O rompimento da barragem de Fundão (Mariana, 2015) matou <b>19 pessoas</b> e despejou cerca de <b>50 milhões de m³</b> de rejeitos, que percorreram 650 km da bacia do Rio Doce (Fiocruz, Rev Bras Med Trab, 2020). Em Brumadinho (2019), o rompimento da barragem B1 da Vale matou <b>270 pessoas</b> e despejou <b>12 milhões de m³</b> na bacia do Rio Paraopeba (g1, 11/03/2026). Somadas, <b>289 mortes</b>; as bacias do Doce e do Paraopeba seguem em recuperação.</div><div class="cap">Fontes: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7138502/">Fiocruz · Rev Bras Med Trab 17(1), 2020</a> · <a href="https://g1.globo.com/mg/minas-gerais/noticia/2026/03/11/rompimentos-de-barragem-justica-nega-habeas-corpus-a-reus-de-brumadinho-e-decisao-sobre-recurso-de-mariana-sai-em-junho.ghtml">g1 Minas, 11/03/2026</a>.</div>`, { seed: 503, rot: .5, bg: '#ffd23f', pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:408px;top:600px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">O contexto: INB em Caldas</div><div style="font-size:10px;line-height:1.5">A Unidade em Descomissionamento de Caldas, da INB, foi a <b>primeira unidade de extração e beneficiamento de urânio do país</b> (1982–1995). Hoje a empresa mantém na área tratamento de água ácida, gestão de resíduos e rejeitos e monitoramento radiológico e ambiental (inb.gov.br). O alerta levado pela comitiva é o da comunidade local sobre o risco radioativo desses rejeitos e a necessidade de soluções construídas com quem vive no território.</div><div class="cap">Fonte: <a href="https://www.inb.gov.br/A-INB/Onde-estamos/Caldas">INB — Unidade em Descomissionamento de Caldas</a>.</div>`, { seed: 504, rot: -.6, bg: '#f6f2ea', pad: 12, shadow: 5, tape: 1 })}</div>
    <div class="abs" style="left:28px;top:850px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:4px">Por que isso é assunto daqui</div><div style="font-size:10px;line-height:1.5">A mineração de terras raras em Poços de Caldas foi um dos temas das 12 rodas de escuta que o Clímax MG fez pelos territórios mineiros em 2026 (Mídia NINJA, 11/11/2026). O encontro estadual fechou o ciclo com a Carta-manifesto do Clímax MG, construída em grupo e apresentada a parlamentares e gestores no Parlamento Clímax, no dia 21/11 (Mídia NINJA, 24/11/2026).</div>`, { seed: 505, rot: .3, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    ${folio(5, 'A comitiva')}</section>`)

  // ====== FONTES E EXPEDIENTE ======
  const srcRows = [
    ['Imprensa regional (Google News, Bing News, feeds oficiais)', 'até 07/12/2026', 'títulos e links'],
    ['Mídia NINJA · Encontro Estadual Clímax MG (2 matérias)', '06/12/2026', 'editorial'],
    ['Instagram @minasninja · cards da caravana (3 posts)', '06/12/2026', 'posts públicos'],
    ['Álbum da cobertura colaborativa (Google Fotos)', '08/12/2026', 'álbum colaborativo'],
    ['INB — Unidade em Descomissionamento de Caldas (inb.gov.br)', '08/12/2026', 'site oficial'],
    ['g1 Minas — rompimentos de barragem (11/03/2026)', '08/12/2026', 'editorial'],
    ['Fiocruz — Rev Bras Med Trab 17(1), 2020', '08/12/2026', 'artigo científico'],
    ['Relato do editor / comitiva (Clímax MG)', '08/12/2026', 'relato próprio'],
  ].map((s) => `<tr><td><b>${esc(s[0])}</b></td><td>${esc(s[1])}</td><td>${esc(s[2])}</td></tr>`).join('')
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(label)} · retrospectiva</div><div class="anton" style="font-size:44px">FONTES E EXPEDIENTE</div>`, { seed: 601, rot: 1.1, bg: '#ffd23f', tape: 1, pad: 14, shadow: 6 })}</div>
    <div class="abs" style="left:28px;top:150px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Fontes desta edição</div><table class="t" style="font-size:10px"><tr><th>Fonte</th><th>Coletado em</th><th>Licença / tipo</th></tr>${srcRows}</table><div class="cap">Cada afirmação desta edição vem de uma das fontes acima, com data. O relato da comitiva é identificado como relato próprio.</div>`, { seed: 602, rot: -.3, bg: '#f6f2ea', pad: 12, shadow: 5, tape: 1 })}</div>
    ${snapNote ? `<div class="abs" style="left:28px;top:470px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:4px">Sobre os números de mineração</div><div style="font-size:10px;line-height:1.5">${esc(snapNote)}</div>`, { seed: 603, rot: .4, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>` : ''}
    <div class="abs" style="left:28px;top:700px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Método</div><div style="font-size:10px;line-height:1.45">Toda semana (domingo) e todo mês (dia 1º) o Observatório fecha uma edição com o que as fontes públicas publicaram no período. Esta retrospectiva usa o mesmo método para o mês anterior ao início da série diária. Rascunhos e dados sem fonte não entram. O histórico de edições fica aberto no site.</div>`, { seed: 604, rot: .6, bg: '#f6f2ea', pad: 12, shadow: 5 })}</div>
    <div class="abs" style="left:408px;top:700px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Expediente</div><div style="font-size:9.5px;line-height:1.4">Jornal do Vulcão · Observatório do Planalto Alcalino, Earth Guardians<br>Edição mensal nº ${number} · ${esc(label)}<br>Fechada em 08/12/2026.<br>Site: guardioesdaterra.github.io/Vulcan-Observatory</div>`, { seed: 605, rot: -.6, bg: '#ffd23f', pad: 12, shadow: 5, tape: 1 })}</div>
    ${folio(6, 'Fontes')}</section>`)

  const rawNews = news.map((e) => ({ section: 'noticias', date: String(e.published_at || '').slice(0, 10), title: e.title || e.name || '', source: (e.source && e.source.name) || '', url: e.url || '', license: '', city: e.city || '' }))
  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = ['section,date,title,source,city,url,license', ...rawNews.map((i) => [i.section, i.date, i.title, i.source, i.city, i.url, i.license].map(csvEsc).join(','))].join('\n') + '\n'
  const raw = { id: `monthly-${end}`, kind: 'monthly', number, label, start, end, complete: true, retrospective: true, generated_at: new Date().toISOString(), featured: fp ? { slug: fp.slug, title: fp.title_pt, date: String(fp.published_at || '').slice(0, 10), credit: fp.credit, relato: !!(fx && fx.relato_pt), sources: [...(fp.sources || []), ...((fx && fx.extra_sources) || [])] } : null, items: rawNews, sources: ['Imprensa regional (coletas do Observatório)', 'Mídia NINJA', 'Instagram @minasninja', 'Álbum colaborativo (Google Fotos)', 'INB (inb.gov.br)', 'g1 Minas', 'Fiocruz (Rev Bras Med Trab)', 'Relato do editor / comitiva'] }

  return {
    makeHtml: (faces, imgSrc) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Jornal do Vulcão · ${esc(label)} · retrospectiva</title><style>${CSS(faces, grainPng())}${BACKDROP_CSS(grainPng())}</style></head><body>${decorate(pages, [...`retro${end}`].reduce((a, c) => a + c.charCodeAt(0), 0)).join('\n').replace(/@@FCOVER@@/g, imgSrc || (coverAbs ? 'file://' + coverAbs : ''))}</body></html>`,
    raw, csv,
    feat: coverAbs ? { path: coverAbs, name: coverAbs.split('/').pop() } : null,
    meta: { id: `monthly-${end}`, kind: 'monthly', number, label, start, window_start: start, end, complete: true, retrospective: true, data_as_of: '2026-12-07', pages: pages.length, headline_metrics: { noticias_mes: news.length, cidades: cities.length } },
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const end = arg('end', '2026-11-30')
  const root = arg('root', 'jornal'), dataDir = arg('data', 'public/data'), out = resolve(arg('out', 'jornal/out'))
  const pub = arg('publish', null)
  mkdirSync(out, { recursive: true })
  const { makeHtml, meta, raw, csv, feat } = buildRetro({ end, root, dataDir })
  const baseName = `jornal-vulcao-monthly-${end}`
  const printHtml = makeHtml(fontFaces((p) => 'file://' + p))
  assertClean(printHtml, `jornal-retro-${end}`)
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
    mkdirSync(pub, { recursive: true })
    if (meta.file) copyFileSync(base + '.pdf', join(pub, meta.file))
    if (feat) { meta.photo = 'destaque-' + feat.name; copyFileSync(feat.path, join(pub, meta.photo)) }
    const webHtml = makeHtml(fontFaces((p, file) => 'fonts/' + file), meta.photo || '')
    assertClean(webHtml, `jornal-retro-web-${end}`)
    writeFileSync(join(pub, meta.html), webHtml)
    writeFileSync(join(pub, meta.data_json), JSON.stringify(raw, null, 1))
    writeFileSync(join(pub, meta.data_csv), csv)
    const ip = join(root, 'issues/index.json'); mkdirSync(dirname(ip), { recursive: true })
    const ix = readJson(root, 'issues/index.json', { issues: [] })
    ix.issues = ix.issues.filter((i) => i.id !== meta.id).concat([meta]).sort((a, b) => b.end.localeCompare(a.end))
    writeFileSync(ip, JSON.stringify(ix, null, 1))
    writeFileSync(join(pub, 'index.json'), JSON.stringify(ix))
  }
  console.log(JSON.stringify(meta))
}
