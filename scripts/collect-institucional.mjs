// "Institucional" section shown in every city: INB, CNEN, ANSN, LAPOC, IRD, Ibama items about the Caldas plateau nuclear/mining sites.
// Everything is discovered and read live from the official sites (sitemaps, list pages, RSS); each item keeps title, date and link.
// Output: public/data/institucional.json. Nothing is typed by hand except the list of official sources and the topic keywords.
import { writeFileSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { UA } from './lib.mjs'

const OUT = 'public/data/institucional.json'
const today = new Date().toISOString().slice(0, 10)
// Only items about the Caldas plateau sites: other INB units (Caetité, Resende) and national news are left out.
const KEY = /caldas|pocos|udc|lapoc|torta|terras-raras|ribeirao-das-antas/i
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const ent = (s) => String(s || '').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&([a-zA-Z]+);/g, (m, n) => ({ aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', atilde: 'ã', otilde: 'õ', ccedil: 'ç', acirc: 'â', ecirc: 'ê', ocirc: 'ô', agrave: 'à', Aacute: 'Á', Eacute: 'É', Ccedil: 'Ç' }[n] ?? m)).replace(/\s+/g, ' ').trim()
const iso = (d) => { const m = String(d || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : null }
const get = async (u, o = {}) => { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 ' + UA }, signal: AbortSignal.timeout(25000), redirect: 'follow' }); if (!r.ok) throw new Error(u + ' ' + r.status); return o.buf ? Buffer.from(await r.arrayBuffer()) : r.text() }
const sources = [], items = new Map()
const seenT = new Set()
const add = (it) => { const tk = norm(it.title).replace(/[^a-z0-9]/g, ''); if (seenT.has(tk)) return; if (it.url && it.title && it.date && !items.has(it.url) && seenT.add(tk)) items.set(it.url, { id: 'inst-' + Buffer.from(it.url).toString('base64url').slice(-14), ...it, source: { name: it.org, url: it.url, collected_at: today } }) }
const log = (id, name, url, status, n, err) => sources.push({ id, name, url, status, items: n, ...(err ? { error: String(err).slice(0, 120) } : {}) })

// 1. INB: dam news page (title carries the date) and the general news list (filtered to the plateau).
async function inb() {
  const base = 'https://www.inb.gov.br'
  try {
    const t = await get(base + '/Media-Center/Barragem-Caldas'); let n = 0
    for (const m of t.matchAll(/<a[^>]*href="(\/pt-BR\/Detalhe\/Conteudo\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const txt = ent(m[2].replace(/<[^>]+>/g, ' ')); const d = txt.match(/\((\d{2}\/\d{2}\/\d{4})\)\s*$/); if (!d) continue
      add({ org: 'INB', kind: 'noticia', topic: 'barragens', title: txt.replace(/\s*\(\d{2}\/\d{2}\/\d{4}\)\s*$/, '').trim(), url: base + m[1].replace(/\?.*$/, ''), date: iso(d[1]) }); n++
    }
    log('inb-barragem-caldas', 'INB, Barragem Caldas', base + '/Media-Center/Barragem-Caldas', n ? 'ok' : 'vazio', n)
  } catch (e) { log('inb-barragem-caldas', 'INB, Barragem Caldas', base + '/Media-Center/Barragem-Caldas', 'falhou', 0, e.message) }
  try {
    const t = await get(base + '/Media-Center/Noticias'); let n = 0
    for (const m of t.matchAll(/<a href="(\/pt-BR\/Detalhe\/Conteudo\/[^"]+)">[\s\S]*?<h[24][^>]*>([\s\S]*?)<\/h[24]>/g)) {
      const title = ent(m[2].replace(/<[^>]+>/g, '')); if (!/caldas|\budc\b|pocos|barragem|descomission/.test(norm(title))) continue
      const url = base + m[1].replace(/\?.*$/, ''), d = iso(((await get(url)).match(/id="data_conteudo"[^>]*><p>(\d{2}\/\d{2}\/\d{4})/) || [])[1])
      add({ org: 'INB', kind: 'noticia', topic: 'unidade de Caldas', title, url, date: d }); n++
    }
    log('inb-noticias', 'INB, Notícias (filtradas por Caldas, UDC, barragem)', base + '/Media-Center/Noticias', 'ok', n)
  } catch (e) { log('inb-noticias', 'INB, Notícias', base + '/Media-Center/Noticias', 'falhou', 0, e.message) }
}

// 2. gov.br sites (CNEN, ANSN, IRD, LAPOC): the lists are rendered by JavaScript, so discover pages from each site's sitemap, keep the newest that match the topic, read title and date from the page.
const GOV = [
  { id: 'cnen', org: 'CNEN', site: 'cnen', rx: /\/assunto\/ultimas-noticias\/[^/]+$/ },
  { id: 'ansn', org: 'ANSN', site: 'ansn', rx: /\/assuntos\/noticias\/(\d{4}\/)?[^/]+$|\/upc\/assuntos\/noticias\/[^/]+$/ },
  { id: 'ird', org: 'IRD/CNEN', site: 'ird', rx: /\/assuntos\/noticias\/[^/]+\/[^/]+$/ },
  { id: 'lapoc', org: 'LAPOC/CNEN', site: 'lapoc', rx: /\/assuntos\/noticias\/[^/]+$/ },
]
async function gov(g) {
  const root = `https://www.gov.br/${g.site}/sitemap.xml.gz`
  try {
    const idx = gunzipSync(await get(root, { buf: true })).toString('utf8')
    const maps = [...idx.matchAll(/<loc>([^<]+sitemap\d*\.xml\.gz)<\/loc>/g)].map((m) => m[1])
    const found = []
    for (const m of maps.length ? maps : [root]) {
      const x = gunzipSync(await get(m, { buf: true })).toString('utf8')
      for (const u of x.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) {
        const url = u[1].replace(/^http:\/\/[\d.:]+(?=https)/, ''); if (!/^https:\/\/www\.gov\.br\//.test(url) || /\.(jpe?g|png|pdf|gif)$/i.test(url) || !g.rx.test(url)) continue
        if (!KEY.test(norm(url)) || /linda-caldas|palacio-do-planalto/.test(url)) continue; found.push({ url, lastmod: u[2].slice(0, 10) })
      }
    }
    found.sort((a, b) => b.lastmod.localeCompare(a.lastmod)); let n = 0
    for (const f of found.slice(0, 25)) {
      try {
        const h = await get(f.url); const title = ent((h.match(/property="og:title" content="([^"]+)"/) || [])[1] || '').replace(/\s+[—-]\s+(Comissão Nacional.*|Ministério.*|Ibama|Autoridade.*|Instituto.*|Laborat.*)$/i, '')
        const pub = iso((h.match(/Publicado em\s*(\d{2}\/\d{2}\/\d{4})/) || [])[1]) || f.lastmod
        if (!title || /^not[ií]cias$/i.test(title) || /pal[aá]cio do planalto|falecimento/i.test(title) || !KEY.test(norm(title + ' ' + f.url))) continue
        add({ org: g.org, kind: 'noticia', topic: 'órgão regulador e pesquisa', title, url: f.url, date: pub }); n++
      } catch { /* one page failing does not stop the source */ }
    }
    log(g.id, g.org + ' (via sitemap gov.br)', `https://www.gov.br/${g.site}/`, n ? 'ok' : 'vazio', n)
  } catch (e) { log(g.id, g.org, `https://www.gov.br/${g.site}/`, 'falhou', 0, e.message) }
}

// 3. Ibama notices (RSS) that mention the INB units or the Caldas dams.
async function ibama() {
  const u = 'https://www.gov.br/ibama/pt-br/assuntos/noticias/RSS'
  try {
    const x = await get(u); let n = 0
    for (const m of x.matchAll(/<item[\s\S]*?<\/item>/g)) {
      const b = m[0], title = ent((b.match(/<title>([\s\S]*?)<\/title>/) || [])[1]?.replace(/<!\[CDATA\[|\]\]>/g, '')), link = (b.match(/<link>([^<]+)<\/link>/) || [])[1], pd = (b.match(/<(?:pubDate|dc:date)>([^<]+)</) || [])[1]
      if (!link || !/\binb\b|caldas|uranio|urânio|pocos|poços/.test(norm(title))) continue
      add({ org: 'Ibama', kind: 'noticia', topic: 'licenciamento', title, url: link.trim(), date: pd ? new Date(pd).toISOString().slice(0, 10) : null }); n++
    }
    log('ibama', 'Ibama, notícias (filtradas por INB, Caldas, urânio)', u, 'ok', n)
  } catch (e) { log('ibama', 'Ibama', u, 'falhou', 0, e.message) }
}

// 4. Public reports on the Caldas decommissioning unit (LAPOC/ANSN page lists them with their issue dates).
async function relatorios() {
  const u = 'https://www.gov.br/ansn/pt-br/upc/assuntos/noticias/disponibiliza-relatorios-publicos-sobre-as-atividades-na'
  try {
    const h = (await get(u)).replace(/\\u002F/g, '/'); let n = 0
    for (const m of h.matchAll(/(Relat[óo]rio de Situa[^"<]{0,90}?n[^\d"<]{0,4}\d+\/\d{4})\s*[-–]\s*Emiss[ãa]o em\s*(\d{2}\/\d{2}\/\d{4})/g)) { add({ org: 'LAPOC/CNEN', kind: 'relatorio', topic: 'UDC Caldas', title: ent(m[1]).replace(/\s+/g, ' ') + ', emissão em ' + m[2], url: u + '#' + (m[2] || '').replace(/\//g, '-'), link_label: 'Página dos relatórios públicos da UDC', date: iso(m[2]) }); n++ }
    log('lapoc-relatorios', 'LAPOC/ANSN, relatórios públicos da UDC', u, n ? 'ok' : 'vazio', n)
  } catch (e) { log('lapoc-relatorios', 'LAPOC/ANSN, relatórios públicos da UDC', u, 'falhou', 0, e.message) }
}

// 5. Reference pages that stay in the section as permanent official sources; each one is checked live and shows its own title.
const REFS = [
  ['https://www.inb.gov.br/Sociedade-e-Meio-Ambiente/Meio-Ambiente/monitoracao-ambiental', 'INB', 'Monitoração ambiental'],
  ['https://www.inb.gov.br/Sociedade-e-Meio-Ambiente/Resultados-do-monitoramento-ambiental', 'INB', 'Resultado do monitoramento ambiental'],
  ['https://www.inb.gov.br/A-INB/Onde-estamos/Caldas', 'INB', 'Unidade de Caldas'],
  ['https://www.inb.gov.br/Media-Center/Barragem-Caldas', 'INB', 'Barragem Caldas'],
  ['https://www.gov.br/ansn/pt-br/upc/assuntos/noticias/disponibiliza-relatorios-publicos-sobre-as-atividades-na', 'LAPOC/ANSN', 'Relatórios públicos da UDC'],
  ['https://www.gov.br/anm/pt-br/assuntos/barragens/boletim-de-barragens-de-mineracao', 'ANM', 'Boletim mensal de barragens de mineração'],
]
const refs = []
for (const [url, org, fallback] of REFS) {
  try { const h = await get(url); const t = ent((h.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || '').replace(/\s*[—|-]\s*(inb\.gov\.br|gov\.br).*$/i, ''); const mod = iso((h.match(/Modificado em\s*(\d{2}\/\d{2}\/\d{4})/) || [])[1]); refs.push({ org, title: fallback, page_title: t || null, url, checked_at: today, modified: mod, status: 'ok' }) }
  catch (e) { refs.push({ org, title: fallback, url, checked_at: today, status: 'falhou' }) }
}

await Promise.all([inb(), ibama(), relatorios(), ...GOV.map(gov)])
let prevItems = []; try { prevItems = JSON.parse(readFileSync(OUT, 'utf8')).items ?? [] } catch { /* first run */ }
// A source that failed today keeps its previous items so a temporary outage does not empty the section.
const okOrgs = new Set(sources.filter((s) => s.status !== 'falhou').map((s) => s.id))
const list = [...items.values()]
for (const p of prevItems) if (!items.has(p.url) && !okOrgs.has(srcId(p))) list.push(p)
function srcId(p) { return { INB: 'inb-noticias', CNEN: 'cnen', ANSN: 'ansn', 'IRD/CNEN': 'ird', 'LAPOC/CNEN': p.kind === 'relatorio' ? 'lapoc-relatorios' : 'lapoc', Ibama: 'ibama' }[p.org] }
list.sort((a, b) => b.date.localeCompare(a.date))
const cutoff = new Date(Date.now() - 3 * 365 * 864e5).toISOString().slice(0, 10)
const final = list.filter((i) => i.kind === 'relatorio' || i.date >= cutoff).slice(0, 80)
writeFileSync(OUT, JSON.stringify({ generated_at: new Date().toISOString(), scope: 'all_cities', note: 'Seção geral para todas as cidades (uma anomalia afeta a região inteira). Itens lidos dos sites oficiais; cada um traz órgão, título, data e link.', sources, references: refs, items: final }))
console.log(sources.map((s) => `${s.id}: ${s.status} ${s.items}`).join('\n'), '\nreferences', refs.map((r) => r.status).join(','), '\nitems', final.length)
