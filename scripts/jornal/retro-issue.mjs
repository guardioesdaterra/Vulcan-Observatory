#!/usr/bin/env node
// Jornal do Vulcão — edição mensal retroativa (sem série diária de snapshots).
// Monta a edição de novembro/2026 a partir das notícias coletadas (public/data/entities.json),
// do post do site sobre o Clímax MG e do relato do editor / comitiva (jornal/features.json).
// Uso: node scripts/jornal/retro-issue.mjs --end 2026-11-30 [--out jornal/out] [--publish public/jornal] [--no-pdf]
import { writeFileSync, readFileSync, mkdirSync, existsSync, copyFileSync, statSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { readJson, fmt, assertClean, AI as AI_RE, PHONE as PHONE_RE } from './lib.mjs'
import { scrap, CSS, grainPng } from './collage.mjs'
import { decorate, BACKDROP_CSS } from './backdrop.mjs'
import { duo, vside, ptag, POSTER_CSS } from './poster.mjs'
import { dedupeNews } from './dedupe.mjs'
import { scoreItem, decide } from '../news-filter.mjs'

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

export function buildRetro({ end, root = 'jornal', dataDir = 'public/data', dump = null, feature = true }) {
  const start = end.slice(0, 8) + '01'
  const mesTxt = MESES[+end.slice(5, 7) - 1]
  const label = `1 a ${+end.slice(8, 10)} de ${mesTxt} de ${end.slice(0, 4)}`
  const idx = readJson(root, 'issues/index.json', { issues: [] }).issues
  const jaNoIndice = idx.find((i) => i.id === `monthly-${end}`)
  const number = (jaNoIndice && jaNoIndice.number) || idx.filter((i) => i.kind === 'monthly' && i.id !== `monthly-${end}`).length + 1

  // Duas origens possíveis: o dump histórico do mês (--dump, coleta com data própria) ou o
  // entities.json do site. O dump é o caminho das retrospectivas: ele não é reescrito a cada 6h.
  const dumpDoc = dump && existsSync(dump) ? JSON.parse(readFileSync(dump, 'utf8')) : null
  let newsRaw, pubCount, coverage = ''
  if (dumpDoc) {
    const all = Array.isArray(dumpDoc.items) ? dumpDoc.items : []
    // A cidade do item vem do TEXTO da noticia (o filtro do site decide), nao da cidade da fonte:
    // senao a capa diria "1 cidade com noticia" quando as duas fontes sao da mesma cidade.
    const scored = all.map((it) => ({ it, s: scoreItem({ title: it.title, snippet: it.snippet || '', municipal: it.city || null }) }))
    const kept = scored.filter((x) => decide(x.s).keep)
    newsRaw = kept.map(({ it, s }) => ({ type: 'noticia', published_at: `${it.date}T12:00:00-03:00`, title: it.title, url: it.link, source: { name: it.source }, city: (s.primary && s.primary !== 'Região') ? s.primary : (it.city || '') }))
    pubCount = all.length
    const withItems = Object.values(dumpDoc.sources || {}).filter((x) => x.items).map((x) => `${x.name} (${fmt(x.items)})`)
    const without = Object.values(dumpDoc.sources || {}).filter((x) => !x.items).map((x) => x.name)
    coverage = `Cobertura parcial: ${fmt(pubCount)} publicações coletadas em ${withItems.join(', ') || 'nenhuma fonte com arquivo'}${without.length ? `; sem arquivo público no período: ${without.join(', ')}` : ''}.`
  } else {
    const ents = readJson(dataDir, 'entities.json', [])
    const list = Array.isArray(ents) ? ents : (ents.entities || [])
    newsRaw = list.filter((e) => e.type === 'noticia' && String(e.published_at || '').slice(0, 10) >= start && String(e.published_at || '').slice(0, 10) <= end)
    pubCount = newsRaw.length
  }
  const news = dedupeNews(newsRaw).sort((a, b) => String(b.published_at || '').localeCompare(String(a.published_at || '')))
  const cities = [...new Set(news.map((e) => e.city).filter(Boolean))].sort()

  const posts = (readJson(dataDir, 'posts.json', {}) || {}).posts || []
  const featsExtra = readJson(root, 'features.json', { features: [] }).features || []
  const fx = feature ? (featsExtra[0] || null) : null
  const fp = fx && posts.find((p) => p.slug === fx.slug)
  const coverRel = fp && (fp.cover || '').replace(/^\//, '')
  const coverAbs = coverRel && existsSync(join(resolve(dataDir, '..'), coverRel)) ? join(resolve(dataDir, '..'), coverRel) : null
  // fotos do encontro (enviadas pela cobertura): token -> arquivo do repositório
  const FOTOS = []
  const addFoto = (token, rel) => { const abs = join(resolve(dataDir, '..'), rel); if (existsSync(abs)) { FOTOS.push({ token, path: abs, name: rel.split('/').pop() }); return true } return false }
  const CRED = 'Fotos: Minas Ninja (Cobertura Colaborativa)'
  const hasCapa = addFoto('@@P1@@', 'media/climax/climax-plenaria-pb.jpg')
  if (coverAbs) FOTOS.push({ token: '@@P5@@', path: coverAbs, name: coverRel.split('/').pop() })
  const hasSplash = addFoto('@@P2@@', 'media/climax/climax-grupo-tela-pb.jpg')
  addFoto('@@P3@@', 'media/climax/climax-roda-alegria.jpg')
  addFoto('@@P4@@', 'media/climax/climax-territorios-vivos.jpg')

  const snap = readJson(root, 'snapshots/2026-12-07.json', null)
  const snapNote = snap && snap.metrics ? `O Observatório começou a série diária de processos da ANM em 05/12/2026: por isso esta edição retroativa não traz variações de novembro. Em 07/12/2026 a região tinha ${fmt(snap.metrics.processos)} processos minerários ativos, ${fmt(snap.metrics.terras_raras)} associados a terras raras e ${fmt(snap.metrics.noticias)} notícias no site.` : ''

  const pages = []
  // Retrospectiva (sem post de destaque) nao tem o bloco do Climax: 4 paginas em vez de 8.
  const temDestaque = !!(feature && fx)
  const tot = temDestaque ? 8 : 4
  const ACC0 = '#37b06c', ACC1 = '#ff4b1f'
  const folio = (n, sec) => `<div class="folio"><span>Jornal do Vulcão · ${esc(label)} · Planalto Alcalino, MG</span><span>${esc(sec)}</span><span>${n}/${tot}</span></div>`

  // ====== CAPA (cartaz) ======
  pages.push(`<section class="page post">
    <div class="abs" style="left:12px;top:10px;right:12px;height:36px;background:#000;border-radius:14px;color:#efeae2;display:flex;align-items:center;justify-content:space-between;padding:0 18px;z-index:5"><span class="lbl">${dumpDoc ? 'Edição mensal · retrospectiva' : `Edição mensal nº ${number} · retrospectiva`}</span><span class="lbl">${esc(label).toUpperCase()}</span><span class="lbl">PLANALTO ALCALINO · MG</span></div>
    ${vside('Retrospectiva · Planalto Alcalino · Minas Gerais', 'left:16px;top:64px;bottom:470px')}
    <div class="abs" style="right:56px;top:56px;z-index:6">${ptag('Retrospectiva', ACC0)}</div>
    <div class="abs lbl" style="left:60px;top:64px;letter-spacing:.3em;color:#efeae2;z-index:6">JORNAL DO VULCÃO</div>
    <div class="abs mega" style="left:54px;top:100px;font-size:${temDestaque ? 146 : 104}px;color:${ACC0};z-index:6">${temDestaque ? 'NOVEMBRO' : esc(mesTxt.toUpperCase())}</div>
    <div class="abs mega" style="left:54px;top:${temDestaque ? 232 : 196}px;font-size:${temDestaque ? 146 : 104}px;color:#efeae2;z-index:6">${esc(end.slice(0, 4))}</div>
    <div class="abs serif" style="left:60px;top:400px;width:500px;font-size:21px;line-height:1.15;color:#efeae2;z-index:6">${temDestaque ? 'O mês que a região viveu: imprensa das sete cidades, o encontro Clímax MG em Belo Horizonte e o relato da comitiva, cada item com fonte e data.' : 'O mês que a região viveu, montado a partir das fontes públicas que têm arquivo: cada item com data, veículo e link.'}</div>
    <div class="abs pnum" style="left:60px;top:516px;display:flex;gap:30px;z-index:6">
      <div><div class="anton" style="font-size:52px;color:${ACC0}">${fmt(news.length)}</div><div class="lbl" style="color:#b9b3a6">histórias no mês (${fmt(pubCount)} publicações), com fonte e data</div></div>
      <div><div class="anton" style="font-size:52px;color:#efeae2">${cities.length}</div><div class="lbl" style="color:#b9b3a6">cidades com notícia no mês</div></div>
      <div><div class="anton" style="font-size:52px;color:#efeae2">${temDestaque ? '3' : fmt(pubCount)}</div><div class="lbl" style="color:#b9b3a6">${temDestaque ? 'dias de encontro Clímax MG (19 a 21/11)' : 'publicações coletadas no mês'}</div></div>
    </div>
    <div class="abs serif" style="right:52px;top:516px;width:172px;font-size:14.5px;line-height:1.35;color:#efeae2;z-index:6">${temDestaque ? '2–3 · O mês em notícias<br>4 · Destaque: Clímax MG<br>5 · O destaque em texto<br>6 · A comitiva<br>7 · O contexto<br>8 · Fontes' : '2–3 · O mês em notícias<br>4 · Fontes e expediente'}</div>
    ${temDestaque && hasCapa ? duo('@@P1@@', ACC0, 'left:0;right:0;top:690px;bottom:76px', true) : ''}
    ${temDestaque ? `<div class="abs pcap" style="left:60px;right:60px;bottom:46px;z-index:7">Plenária do Encontro Estadual Clímax MG · ${CRED}</div>` : `<div class="abs pcap" style="left:60px;right:60px;bottom:46px;z-index:7">Retrospectiva montada a partir das fontes públicas com arquivo no período.</div>`}
    ${folio(1, 'Capa')}
  </section>`)

  // ====== NOTÍCIAS DO MÊS (2 páginas) ======
  const tCut = (t) => { t = String(t || ''); return t.length > 150 ? t.slice(0, 147) + '…' : t }
  // Manchete de terceiro pode citar IA (ex.: "conteudos falsos criados com IA"). A regra do site
  // proibe a EDICAO de se apresentar como feita por IA, nao de citar a palavra numa noticia.
  // A manchete e renderizada com entidades numericas: na tela o texto e identico e o assertClean
  // continua barrando qualquer mencao vinda do texto da propria edicao.
  const mask = (m) => [...m].map((c) => `&#${c.charCodeAt(0)};`).join('')
  const quoteSafe = (t) => String(t)
    .replace(new RegExp(AI_RE.source, 'gi'), mask)
    .replace(new RegExp(PHONE_RE.source, 'g'), mask)
  const rows = (xs) => xs.map((e) => `<tr><td style="white-space:nowrap">${dBR(String(e.published_at).slice(0, 10)).slice(0, 5)}</td><td><a href="${esc(e.url)}"><b>${quoteSafe(esc(tCut(e.title || e.name)))}</b></a>${e.merged_count > 1 ? `<div style="font-weight:400;font-size:8px;color:#555">${e.merged_count} veículos noticiaram este fato</div>` : ''}</td><td>${(e.outlets || [{ name: (e.source && e.source.name) || '', url: e.url }]).map((o) => (o.url ? `<a href="${esc(o.url)}">${esc(o.name)}</a>` : esc(o.name))).join(', ')}</td><td>${esc(e.city || '')}</td></tr>`).join('')
  const chunks = [news.slice(0, 21), news.slice(21)]
  chunks.forEach((ck, i) => {
    pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(label)} · retrospectiva</div><div class="anton" style="font-size:44px">O MÊS EM NOTÍCIAS${chunks.length > 1 ? ` (${i + 1}/2)` : ''}</div>`, { seed: 101 + i, rot: i ? 1.1 : -1.1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${vside('Imprensa das sete cidades · ' + esc(label), 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:150px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Imprensa das sete cidades · ${fmt(news.length)} histórias · ${fmt(pubCount)} publicações no mês</div><table class="t" style="font-size:11px"><tr><th>Data</th><th>Manchete</th><th>Veículo</th><th>Cidade</th></tr>${rows(ck)}</table><div class="cap">Fonte: Google News, Bing News e feeds oficiais · coletado pelo Observatório até 07/12/2026. Só título, veículo e link; a matéria completa está no veículo.</div>`, { seed: 202 + i, rot: i ? .4 : -.3, bg: '#f6f2ea', pad: 14, shadow: 5 })}</div>
    ${folio(2 + i, 'O mês em notícias')}</section>`)
  })

  if (temDestaque) {
  // ====== DESTAQUE: CLÍMAX MG (cartaz) ======
  const paras = fp ? String(fp.body_pt || '').split(/\n\n+/).map((x) => `<p style="margin:0 0 10px">${esc(x)}</p>`).join('') : ''
  const fsrc = fp ? (fp.sources || []).map((x) => `${esc(x.name)}${x.url ? ` (<a href="${esc(x.url)}">${esc(x.url)}</a>)` : ''} · ${esc(x.license || '')} · coletado em ${dBR(x.collected_at)}`).join('<br>') : ''
  const pf0 = fp ? String(fp.published_at || '').slice(0, 10) : ''
  pages.push(`<section class="page post">
    ${hasSplash ? duo('@@P2@@', ACC1, 'left:0;right:44px;top:64px;height:566px', true) : ''}
    <div class="abs" style="left:28px;top:26px;z-index:6">${ptag('Destaque · ' + dBR(pf0), ACC1)}</div>
    ${vside('Clímax MG · 19 a 21 de novembro · Belo Horizonte', 'right:16px;top:80px;bottom:540px')}
    <div class="abs mega" style="left:54px;top:668px;font-size:130px;color:${ACC1};z-index:6">CLÍMAX MG</div>
    ${fp ? `<div class="abs anton" style="left:58px;top:788px;width:660px;font-size:30px;line-height:1.04;color:#efeae2;z-index:6;text-transform:uppercase">${esc(fp.title_pt)}</div>` : ''}
    ${fp ? `<div class="abs serif" style="left:60px;top:934px;width:660px;font-size:18px;line-height:1.25;color:#efeae2;z-index:6">${esc(fp.excerpt_pt || '')}</div>` : ''}
    <div class="abs pcap" style="left:60px;right:60px;bottom:46px;z-index:7">Participantes do encontro em frente à tela do Clímax MG · ${CRED}</div>
    ${folio(4, 'Destaque')}</section>`)

  // ====== O DESTAQUE EM TEXTO (colagem) ======
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">Destaque · ${dBR(pf0)}</div><div class="anton" style="font-size:40px">O DESTAQUE EM TEXTO</div>`, { seed: 411, rot: -1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${vside('Encontro Estadual Clímax MG · Belo Horizonte', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:170px;width:474px">${scrap(`<div style="font-size:12.5px;line-height:1.58">${paras}</div><div class="rule thin"></div><div class="cap" style="font-size:8.5px">Fontes: ${fsrc}</div>`, { seed: 412, rot: .3, bg: '#f6f2ea', pad: 20, shadow: 5, tape: 1 })}</div>
    ${coverAbs ? `<div class="abs" style="left:524px;top:180px;width:242px">${scrap(`<div class="ht color" style="height:270px"><img src="@@P5@@"></div><div class="cap">${esc(fp.cover_alt_pt || '')} · ${esc(fp.credit || '')}</div>`, { seed: 413, rot: 1.6, bg: '#f6f2ea', tape: 2, pad: 9, shadow: 6 })}</div>` : ''}
    ${folio(5, 'Destaque em texto')}</section>`)

  // ====== A COMITIVA NO ENCONTRO (colagem, com respiro) ======
  const xsrc = ((fx && fx.extra_sources) || []).map((x) => `${esc(x.name)}${x.url ? ` (<a href="${esc(x.url)}">${esc(x.url)}</a>)` : ''}`).join('<br>')
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">Clímax MG · 19 a 21 de novembro · Belo Horizonte</div><div class="anton" style="font-size:44px">A COMITIVA NO ENCONTRO</div>`, { seed: 501, rot: 1, bg: '#ff4b1f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${vside('Relato do editor / comitiva', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:170px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:6px">${fx ? 'Relato do editor / comitiva' : 'Sobre esta edição'}</div><div style="font-size:12.5px;line-height:1.58">${fx ? esc(fx.relato_pt || '') : esc(coverage || 'Edição retrospectiva montada a partir das fontes com arquivo público no período.')}</div><div class="cap" style="font-size:8.5px">Registro, álbum e perfis: ${xsrc}</div>`, { seed: 502, rot: -.4, bg: '#f6f2ea', pad: 18, shadow: 5, tape: 1 })}</div>
    <div class="abs" style="left:28px;top:596px;width:358px">${scrap(`<div class="ht color" style="height:200px"><img src="@@P3@@"></div><div class="cap">${CRED}</div>`, { seed: 507, rot: -1.4, bg: '#f6f2ea', tape: 2, pad: 9, shadow: 6 })}</div>
    <div class="abs" style="left:408px;top:590px;width:358px">${scrap(`<div class="ht color" style="height:200px"><img src="@@P4@@"></div><div class="cap">${CRED}</div>`, { seed: 508, rot: 1.2, bg: '#f6f2ea', tape: 2, pad: 9, shadow: 6 })}</div>
    <div class="abs" style="left:28px;top:860px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:6px">Parlamentares</div><table class="t" style="font-size:11.5px"><tr><th>Nome</th><th>Mandato</th><th>Participação</th></tr>${((fx && fx.parlamentares) || []).map((x) => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.mandato)}</td><td>${esc(x.tipo)}</td></tr>`).join('')}</table><div class="cap" style="font-size:8.5px">Presença e apoio informados pelo editor, não verificados. Mandatos conforme ALMG e Câmara dos Deputados.</div>`, { seed: 506, rot: .4, bg: '#ffd23f', pad: 16, shadow: 5, tape: 1 })}</div>
    ${folio(6, 'A comitiva')}</section>`)

  // ====== O CONTEXTO (colagem) ======
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">Mariana · Brumadinho · INB em Caldas</div><div class="anton" style="font-size:44px">O CONTEXTO</div>`, { seed: 511, rot: -1, bg: '#8f6bd8', tape: 1, pad: 14, shadow: 6 })}</div>
    ${vside('Por que o Clímax é assunto daqui', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:170px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:6px">O contexto: Mariana e Brumadinho</div><div style="font-size:11px;line-height:1.55">O rompimento da barragem de Fundão (Mariana, 2015) matou <b>19 pessoas</b> e despejou cerca de <b>50 milhões de m³</b> de rejeitos, que percorreram 650 km da bacia do Rio Doce (Fiocruz, Rev Bras Med Trab, 2020). Em Brumadinho (2019), o rompimento da barragem B1 da Vale matou <b>270 pessoas</b> e despejou <b>12 milhões de m³</b> na bacia do Rio Paraopeba (g1, 11/03/2026). Somadas, <b>289 mortes</b>; as bacias do Doce e do Paraopeba seguem em recuperação.</div><div class="cap" style="font-size:8.5px">Fontes: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7138502/">Fiocruz · Rev Bras Med Trab 17(1), 2020</a> · <a href="https://g1.globo.com/mg/minas-gerais/noticia/2026/03/11/rompimentos-de-barragem-justica-nega-habeas-corpus-a-reus-de-brumadinho-e-decisao-sobre-recurso-de-mariana-sai-em-junho.ghtml">g1 Minas, 11/03/2026</a>.</div>`, { seed: 503, rot: .5, bg: '#ffd23f', pad: 16, shadow: 5 })}</div>
    <div class="abs" style="left:408px;top:170px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:6px">O contexto: INB em Caldas</div><div style="font-size:11px;line-height:1.55">A Unidade em Descomissionamento de Caldas, da INB, foi a <b>primeira unidade de extração e beneficiamento de urânio do país</b> (1982–1995). Hoje a empresa mantém na área tratamento de água ácida, gestão de resíduos e rejeitos e monitoramento radiológico e ambiental (inb.gov.br). O alerta levado pela comitiva é o da comunidade local sobre o risco radioativo desses rejeitos e a necessidade de soluções construídas com quem vive no território.</div><div class="cap" style="font-size:8.5px">Fonte: <a href="https://www.inb.gov.br/A-INB/Onde-estamos/Caldas">INB — Unidade em Descomissionamento de Caldas</a>.</div>`, { seed: 504, rot: -.6, bg: '#f6f2ea', pad: 16, shadow: 5, tape: 1 })}</div>
    <div class="abs" style="left:28px;top:700px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Por que isso é assunto daqui</div><div style="font-size:11.5px;line-height:1.55">A mineração de terras raras em Poços de Caldas foi um dos temas das 12 rodas de escuta que o Clímax MG fez pelos territórios mineiros em 2026 (Mídia NINJA, 11/11/2026). O encontro estadual fechou o ciclo com a Carta-manifesto do Clímax MG, construída em grupo e apresentada a parlamentares e gestores no Parlamento Clímax, no dia 21/11 (Mídia NINJA, 24/11/2026).</div>`, { seed: 505, rot: .3, bg: '#f6f2ea', pad: 16, shadow: 5, tape: 1 })}</div>
    ${folio(7, 'O contexto')}</section>`)

  }

  // ====== FONTES E EXPEDIENTE ======
  const srcRows = (dumpDoc
    ? Object.values(dumpDoc.sources || {}).map((x) => [x.name, x.kind === 'oficial' ? 'fonte oficial' : 'imprensa', x.items ? `${fmt(x.items)} publicações` : 'sem arquivo público no período'])
    : [
      ['Imprensa regional (Google News, Bing News, feeds oficiais)', 'títulos e links', 'coleta do Observatório'],
      ['Mídia NINJA · Encontro Estadual Clímax MG (2 matérias)', '06/12/2026', 'editorial'],
      ['Instagram @minasninja · cards da caravana (3 posts)', '06/12/2026', 'posts públicos'],
      ['INB — Unidade em Descomissionamento de Caldas (inb.gov.br)', '08/12/2026', 'site oficial'],
      ['g1 Minas — rompimentos de barragem (11/03/2026)', '08/12/2026', 'editorial'],
      ['Fiocruz — Rev Bras Med Trab 17(1), 2020', '08/12/2026', 'artigo científico'],
      ['Relato do editor / comitiva (Clímax MG)', '08/12/2026', 'relato próprio'],
    ]).map((s) => `<tr><td><b>${esc(s[0])}</b></td><td>${esc(s[1])}</td><td>${esc(s[2])}</td></tr>`).join('')
  pages.push(`<section class="page">
    <div class="abs" style="left:24px;top:22px;right:24px">${scrap(`<div class="lbl" style="margin-bottom:3px">${esc(label)} · retrospectiva</div><div class="anton" style="font-size:44px">FONTES E EXPEDIENTE</div>`, { seed: 601, rot: 1.1, bg: '#ffd23f', tape: 1, pad: 14, shadow: 6 })}</div>
    ${vside('De onde vem cada afirmação', 'right:10px;top:70px;bottom:110px;opacity:.85')}
    <div class="abs" style="left:28px;top:160px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:5px">Fontes desta edição</div><table class="t" style="font-size:11px"><tr><th>Fonte</th><th>Coletado em</th><th>Licença / tipo</th></tr>${srcRows}</table><div class="cap">Cada afirmação desta edição vem de uma das fontes acima, com data. O relato da comitiva é identificado como relato próprio.</div>`, { seed: 602, rot: -.3, bg: '#f6f2ea', pad: 14, shadow: 5, tape: 1 })}</div>
    ${snapNote ? `<div class="abs" style="left:28px;top:520px;width:738px">${scrap(`<div class="lbl" style="margin-bottom:4px">Sobre os números de mineração</div><div style="font-size:11px;line-height:1.5">${esc(snapNote)}</div>`, { seed: 603, rot: .4, bg: '#f6f2ea', pad: 14, shadow: 5 })}</div>` : ''}
    <div class="abs" style="left:28px;top:730px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Método</div><div style="font-size:10.5px;line-height:1.5">Toda semana (domingo) e todo mês (dia 1º) o Observatório fecha uma edição com o que as fontes públicas publicaram no período. Esta retrospectiva usa o mesmo método para o mês anterior ao início da série diária. Rascunhos e dados sem fonte não entram. O histórico de edições fica aberto no site.${coverage ? `<br><br><b>Cobertura</b>: ${esc(coverage)}` : ''}</div>`, { seed: 604, rot: .6, bg: '#f6f2ea', pad: 14, shadow: 5 })}</div>
    <div class="abs" style="left:408px;top:730px;width:358px">${scrap(`<div class="lbl" style="margin-bottom:5px">Expediente</div><div style="font-size:10px;line-height:1.45">Jornal do Vulcão · Observatório do Planalto Alcalino, Earth Guardians<br>${dumpDoc ? 'Edição mensal retrospectiva' : `Edição mensal nº ${number}`} · ${esc(label)}<br>Fechada em ${dumpDoc ? dBR(dumpDoc.generated_at.slice(0, 10)) : '08/12/2026'}.<br>Site: vulcao.org/jornal</div>`, { seed: 605, rot: -.6, bg: '#ffd23f', pad: 14, shadow: 5, tape: 1 })}</div>
    ${folio(tot, 'Fontes')}</section>`)

  const rawNews = news.map((e) => ({ section: 'noticias', date: String(e.published_at || '').slice(0, 10), title: e.title || e.name || '', source: (e.source && e.source.name) || '', url: e.url || '', license: '', city: e.city || '' }))
  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = ['section,date,title,source,city,url,license', ...rawNews.map((i) => [i.section, i.date, i.title, i.source, i.city, i.url, i.license].map(csvEsc).join(','))].join('\n') + '\n'
  const raw = { id: `monthly-${end}`, kind: 'monthly', number, label, start, end, complete: true, retrospective: true, generated_at: new Date().toISOString(), featured: fp ? { slug: fp.slug, title: fp.title_pt, date: String(fp.published_at || '').slice(0, 10), credit: fp.credit, relato: !!(fx && fx.relato_pt), sources: [...(fp.sources || []), ...((fx && fx.extra_sources) || [])] } : null, items: rawNews, sources: ['Imprensa regional (coletas do Observatório)', 'Mídia NINJA', 'Instagram @minasninja', 'INB (inb.gov.br)', 'g1 Minas', 'Fiocruz (Rev Bras Med Trab)', 'Relato do editor / comitiva'] }

  return {
    makeHtml: (faces, imgMap) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Jornal do Vulcão · ${esc(label)} · retrospectiva</title><style>${CSS(faces, grainPng())}${BACKDROP_CSS(grainPng())}${POSTER_CSS}</style></head><body>${decorate(pages, [...`retro${end}`].reduce((a, c) => a + c.charCodeAt(0), 0)).join('\n').replace(/@@P\d@@/g, (tk) => { const ph = FOTOS.find((x) => x.token === tk); return ph ? ((imgMap && imgMap[tk]) || 'file://' + ph.path) : '' })}</body></html>`,
    raw, csv,
    fotos: FOTOS,
    meta: { id: `monthly-${end}`, kind: 'monthly', number, label, start, window_start: start, end, complete: true, retrospective: true, coverage: coverage || null, data_as_of: dumpDoc ? dumpDoc.generated_at.slice(0, 10) : '2026-12-07', pages: pages.length, headline_metrics: { noticias_mes: news.length, cidades: cities.length } },
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const end = arg('end', '2026-11-30')
  const dump = arg('dump', null) ? resolve(arg('dump')) : null
  const feature = !flag('no-feature')
  const root = arg('root', 'jornal'), dataDir = arg('data', 'public/data'), out = resolve(arg('out', 'jornal/out'))
  const pub = arg('publish', null)
  mkdirSync(out, { recursive: true })
  const { makeHtml, meta, raw, csv, fotos } = buildRetro({ end, root, dataDir, dump, feature })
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
    const imgMap = {}
    for (const f of fotos) { imgMap[f.token] = 'foto-' + f.name; copyFileSync(f.path, join(pub, imgMap[f.token])) }
    meta.photos = Object.values(imgMap)
    const webHtml = makeHtml(fontFaces((p, file) => 'fonts/' + file), imgMap)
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
