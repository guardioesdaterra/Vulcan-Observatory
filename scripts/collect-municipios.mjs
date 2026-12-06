// Per-municipality collector: one JSON per city in public/data/municipios/, built only from public sources.
// Every item keeps its source, URL and a date. A source that fails keeps the city's previous data for that block
// (marked stale) and is listed in "status", so the page never shows invented or silently missing data.
// Usage: node scripts/collect-municipios.mjs [slug ...]
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { decodeEntities, parseFeed } from './lib.mjs'

const OUT = 'public/data/municipios'
const UA = 'VulcanObservatoryBot/0.3 (+https://github.com/guardioesdaterra/Vulcan-Observatory; contato via repositorio)'
const WORKER = process.env.VULCAN_API || 'https://vulcan-preview.earthguardians-host.workers.dev'
const now = new Date().toISOString()
const CITIES = JSON.parse(readFileSync(new URL('./municipios-config.json', import.meta.url), 'utf8')).cities
const argv = process.argv.slice(2)
const onlyBlocks = (argv.find((a) => a.startsWith('--blocks=')) ?? '').replace('--blocks=', '').split(',').filter(Boolean)
const only = argv.filter((a) => !a.startsWith('--'))
mkdirSync(OUT, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function get(url, { as = 'json', headers = {}, timeout = 40000, tries = 2 } = {}) {
  let err
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*', ...headers }, signal: AbortSignal.timeout(timeout), redirect: 'follow' })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return as === 'json' ? await r.json() : as === 'buf' ? Buffer.from(await r.arrayBuffer()) : await r.text()
    } catch (e) { err = e; await sleep(1200) }
  }
  throw new Error(`${err.message} ${url.slice(0, 120)}`)
}
const strip = (s) => decodeEntities(String(s ?? '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const iso = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null)
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// ---------- sources ----------
async function wikipedia(c) {
  const sum = await get(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(c.wiki)}`)
  const rev = await get(`https://pt.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=timestamp&titles=${encodeURIComponent(c.wiki)}&format=json&formatversion=2`)
  const en = await get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(c.wiki_en || c.wiki)}`).catch(() => null)
  return {
    title: sum.title, description: sum.description ?? null, extract: sum.extract, url: sum.content_urls.desktop.page,
    revised: iso(rev.query?.pages?.[0]?.revisions?.[0]?.timestamp) ?? iso(sum.timestamp), license: 'CC BY-SA 4.0',
    en: en?.extract ? { extract: en.extract, url: en.content_urls.desktop.page } : null,
    image: sum.originalimage?.source ? { url: sum.thumbnail?.source ?? sum.originalimage.source, page: `https://pt.wikipedia.org/wiki/${encodeURIComponent(c.wiki)}` } : null,
  }
}
async function wikidata(c) {
  const j = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&sites=ptwiki&titles=${encodeURIComponent(c.wiki)}&props=claims&format=json`)
  const [id, e] = Object.entries(j.entities)[0]
  const cl = e.claims ?? {}
  const val = (p) => cl[p]?.map((x) => x.mainsnak?.datavalue?.value).filter(Boolean) ?? []
  const pops = (cl.P1082 ?? []).map((x) => ({ n: +x.mainsnak?.datavalue?.value?.amount, y: x.qualifiers?.P585?.[0]?.datavalue?.value?.time?.slice(1, 5) })).filter((x) => x.n && x.y).sort((a, b) => +b.y - +a.y)
  const area = val('P2046')[0]
  const ele = val('P2044')[0]
  return { qid: id, url: `https://www.wikidata.org/wiki/${id}`, population: pops[0] ? { value: pops[0].n, year: +pops[0].y } : null, area_km2: area ? +area.amount : null, elevation_m: ele ? +ele.amount : null, website: val('P856')[0] ?? null, ibge: val('P1585')[0] ?? null, license: 'CC0' }
}
async function photos(c) {
  const meta = (m, k) => strip(m?.[k]?.value ?? '')
  const q = `https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch&ggscoord=${c.lat}|${c.lon}&ggsradius=10000&ggslimit=40&ggsnamespace=6&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=800&format=json&formatversion=2`
  const j = await get(q)
  const pages = j.query?.pages ?? []
  const items = pages.map((p) => { const ii = p.imageinfo?.[0]; if (!ii || !/^image\/(jpeg|png|webp)/.test(ii.mime)) return null; const m = ii.extmetadata
    return { title: p.title.replace(/^File:/, ''), url: ii.thumburl || ii.url, page: ii.descriptionurl, author: meta(m, 'Artist') || null, license: meta(m, 'LicenseShortName') || null, license_url: m?.LicenseUrl?.value ?? null, date: meta(m, 'DateTimeOriginal').slice(0, 40) || null, description: meta(m, 'ImageDescription').slice(0, 220) || null } }).filter((x) => x && x.license && x.author)
  if (!items.length) throw new Error('commons: no licensed images with author near the city')
  return { items: items.slice(0, 18), license_note: 'Wikimedia Commons: cada foto com autoria e licença própria', url: `https://commons.wikimedia.org/wiki/Special:NearBy#/coord/${c.lat},${c.lon}` }
}
async function inat(c) {
  const pl = await get(`https://api.inaturalist.org/v1/places/autocomplete?q=${encodeURIComponent(c.name)}`)
  const p = pl.results.find((x) => x.admin_level === 20 && new RegExp(`, ${c.uf}, BR$`).test(x.display_name) && norm(x.name) === norm(c.name))
  if (!p) throw new Error('inaturalist: municipality place not found')
  const base = `https://api.inaturalist.org/v1/observations/species_counts?place_id=${p.id}&quality_grade=research&locale=pt-BR`
  const top = await get(`${base}&per_page=12&rank=species`)
  await sleep(700)
  const iconic = await get(`${base}&per_page=0&hrank=species`).catch(() => null)
  const grp = {}
  for (const k of ['Aves', 'Mammalia', 'Reptilia', 'Amphibia', 'Insecta', 'Plantae', 'Fungi', 'Arachnida', 'Actinopterygii']) {
    await sleep(500)
    const r = await get(`${base}&per_page=0&iconic_taxa=${k}`).catch(() => null); if (r) grp[k] = r.total_results
  }
  const obs = await get(`https://api.inaturalist.org/v1/observations?place_id=${p.id}&quality_grade=research&per_page=0`).catch(() => null)
  return {
    place_id: p.id, place: p.display_name, url: `https://www.inaturalist.org/observations?place_id=${p.id}&quality_grade=research`, species_url: `https://www.inaturalist.org/observations?place_id=${p.id}&quality_grade=research&view=species`,
    species_total: top.total_results, observations_total: obs?.total_results ?? null, by_group: grp, quality: 'grau pesquisa (identificação confirmada pela comunidade)',
    top: top.results.map((r) => ({ name: r.taxon.name, common: r.taxon.preferred_common_name ?? null, count: r.count, url: `https://www.inaturalist.org/taxa/${r.taxon.id}`, photo: r.taxon.default_photo?.square_url ?? null, photo_credit: r.taxon.default_photo?.attribution ?? null, photo_license: r.taxon.default_photo?.license_code ?? null })),
    license: 'dados CC0/CC BY-NC por observador; fotos conforme crédito', iconic_ignored: iconic ? undefined : undefined,
  }
}
function dsDate(s) { const m = s.match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : null }
async function camara(c) {
  const k = c.camara
  const out = { name: k.name, site: k.site, items: [], method: k.kind }
  if (k.kind === 'sapl') {
    const j = await get(`${k.api}/api/materia/materialegislativa/?o=-data_apresentacao&page_size=40`)
    const tipos = new Map()
    const tj = await get(`${k.api}/api/materia/tipomaterialegislativa/?page_size=100`).catch(() => null)
    for (const t of tj?.results ?? []) tipos.set(t.id, t.descricao)
    out.items = j.results.filter((m) => m.ementa).map((m) => ({ title: m.__str__, text: strip(m.ementa).slice(0, 320), type: tipos.get(m.tipo) ?? null, date: m.data_apresentacao, url: `${k.api}${m.link_detail_backend}` })).slice(0, 15)
    out.what = 'matérias legislativas mais recentes (SAPL, API aberta da Câmara)'
  } else if (k.kind === 'wp') {
    const xml = await get(k.feed, { as: 'text' })
    out.items = parseFeed(xml).slice(0, 15).map((i) => ({ title: i.title, date: iso(i.date), url: i.link }))
    out.what = 'notícias do site da Câmara (feed RSS)'
  } else if (k.kind === 'ds') {
    const html = await get(k.site, { as: 'text' })
    const blocks = html.split('<article class="ds-noticia">').slice(1, 9)
    for (const b of blocks) {
      const h = b.match(/ds-noticia__cabecalho"[^>]*href="([^"]+)"[\s\S]*?ds-noticia__titulo">([\s\S]*?)<\/h3>/)
      if (!h) continue
      const url = new URL(decodeEntities(h[1]), k.site).href
      let date = null
      try { date = dsDate(await get(url, { as: 'text', tries: 1 })) } catch {}
      if (!date) continue // without a full date the item is not shown
      out.items.push({ title: strip(h[2]), date, url }); await sleep(400)
    }
    out.what = 'notícias do site da Câmara (leitura da página inicial, data lida na própria notícia)'
  } else if (k.kind === 'link') { out.what = 'sem coleta automática: o site da Câmara não oferece feed nem API aberta'; return out
  } else throw new Error('camara: unknown collector')
  if (!out.items.length) throw new Error('camara: nothing parsed')
  return out
}
async function culture(c, ctx) {
  const rows = ctx.places.filter((p) => p.city === c.name || (c.alias && p.city === c.alias))
  const kinds = {}
  for (const p of rows) kinds[p.kind] = (kinds[p.kind] ?? 0) + 1
  const list = rows.filter((p) => p.kind !== 'ponto_turistico' || true).map((p) => ({ name: p.name, kind: p.kind, subtype: p.tags?.subtype ?? null, url: p.url ?? p.sources?.[0]?.url ?? null, source: p.sources?.[0]?.system ?? null, license: p.sources?.[0]?.license ?? null, verified: !!p.verified, lat: p.lat, lon: p.lon, updated: iso(p.updated_at) }))
  return { counts: kinds, total: rows.length, items: list, api: `${WORKER}/api/places`, note: 'Dados do banco de lugares do Vulcan (Mapa da Cultura, OpenStreetMap e contribuições aprovadas).' }
}
async function munic(c) {
  const out = []
  const tabs = [[9703, 'Plano Municipal de Cultura'], [9706, 'Fundo Municipal (cultura e saúde)'], [9702, 'Conferência Municipal de Cultura nos últimos 4 anos'], [9705, 'Legislação municipal de proteção ao patrimônio cultural']]
  for (const [t, label] of tabs) {
    try {
      const md = await get(`https://servicodados.ibge.gov.br/api/v3/agregados/${t}/metadados`)
      const cls = (md.classificacoes ?? []).filter((x) => !/Classe de tamanho/i.test(x.nome))
      const path = cls.map((x) => `c${x.id}/all`).join('/')
      const rows = await get(`https://apisidra.ibge.gov.br/values/t/${t}/n6/${c.ibge}/v/all/p/last/${path}/c12446/47692?formato=json`)
      const head = rows[0], dims = Object.keys(head).filter((k) => /^D\dN$/.test(k))
      const data = rows.slice(1).filter((r) => /^\d+$/.test(r.V) && +r.V > 0)
      const answers = data.map((r) => ({ variable: r.D2N, value: +r.V, cats: cls.map((x) => { const k = dims.find((d) => head[d] === x.nome); return k ? r[k] : null }).filter((v) => v && v !== 'Total') })).filter((a) => a.cats.length)
      out.push({ table: t, label, year: rows[1]?.D3N ?? null, answers, url: `https://sidra.ibge.gov.br/tabela/${t}` })
    } catch (e) { out.push({ table: t, label, error: String(e.message).slice(0, 140) }) }
    await sleep(300)
  }
  return { survey: 'IBGE, Pesquisa de Informações Básicas Municipais (MUNIC) 2021, bloco Cultura', items: out }
}
async function pnab(c) {
  const links = JSON.parse(readFileSync('scripts/sources/pnab.json', 'utf8')).cities[c.pnab_key ?? c.name] ?? []
  const snc = c.ibge ? { name: 'Sistema Nacional de Cultura, adesão do município', url: `https://snc.cultura.gov.br/adesao/detalhar/${c.ibge}` } : null
  return { links, snc, note: 'Links oficiais e de imprensa levantados por cidade. O "status" diz o que cada link é. Valores e prazos devem ser lidos na fonte.', checked: JSON.parse(readFileSync('scripts/sources/pnab.json', 'utf8')).note ? '2026-12-05' : null }
}
let overpassDown = false
async function overpass(c) {
  if (overpassDown) throw new Error('overpass: unavailable (skipped after earlier failure in this run)')
  const area = `area["name"="${c.osm_name ?? c.name}"]["boundary"="administrative"]["admin_level"="8"]["ISO3166-2"~"BR-${c.uf}"]->.a;`
  const q = (body) => `[out:json][timeout:60];${area}${body}`
  const run = async (data) => {
    for (const host of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
      try { const r = await fetch(host, { method: 'POST', headers: { 'user-agent': UA, 'content-type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(data), signal: AbortSignal.timeout(70000) }); if (r.ok) return await r.json() } catch {}
      await sleep(1500)
    }
    overpassDown = true
    throw new Error('overpass: unavailable')
  }
  const prot = await run(q('(nwr(area.a)["boundary"="protected_area"];nwr(area.a)["leisure"="nature_reserve"];);out tags center 60;'))
  const wat = await run(q('(way(area.a)["waterway"~"^(river|stream)$"];);out count;'))
  const lakes = await run(q('(nwr(area.a)["natural"="water"]["water"~"^(reservoir|lake|pond)$"];);out count;'))
  const seen = new Set()
  const areas = prot.elements.filter((e) => e.tags?.name && !seen.has(e.tags.name) && seen.add(e.tags.name)).map((e) => ({ name: e.tags.name, class: e.tags.protect_class ?? null, designation: e.tags.designation ?? e.tags.protection_title ?? null, url: `https://www.openstreetmap.org/${e.type}/${e.id}` }))
  return { areas, waterways: +(wat.elements?.[0]?.tags?.total ?? 0), water_bodies: +(lakes.elements?.[0]?.tags?.total ?? 0), license: 'ODbL, © colaboradores do OpenStreetMap', url: 'https://www.openstreetmap.org/', note: 'Contagem de elementos mapeados no OSM, não é medição oficial.' }
}
function cnuc(c, ctx) {
  const items = ctx.unidades.filter((u) => u.municipalities.split(' - ').map((x) => norm(x.trim())).includes(`${norm(c.name)} (${c.uf.toLowerCase()})`))
  return { items: items.map((u) => ({ name: u.name, sphere: u.sphere, category: u.category, year: u.year, act: u.act })), source: ctx.unidadesMeta.source, source_url: ctx.unidadesMeta.source_url, fetched_at: ctx.unidadesMeta.fetched_at }
}
function news(c, ctx) {
  const ents = ctx.entities.filter((e) => e.type === 'noticia' && (e.city === c.name || e.city === c.alias))
  const fromPipe = ctx.news.filter((n) => n.city === c.name || n.city === c.alias)
  const items = [...fromPipe.map((n) => ({ title: n.title, url: n.url ?? n.link, source: n.source?.name ?? n.source, date: (n.published_at ?? n.date ?? '').slice(0, 10) || null })), ...ents.map((e) => ({ title: e.name, url: e.url, source: e.source.name, date: (e.published_at ?? e.source.collected_at ?? '').slice(0, 10), collected: !e.published_at }))]
  const seen = new Set()
  return { items: items.filter((i) => i.url && !seen.has(i.url) && seen.add(i.url)).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).slice(0, 40) }
}

// ---------- run ----------
const ctx = { places: [], unidades: [], unidadesMeta: {}, entities: [], news: [] }
try { ctx.places = (await get(`${WORKER}/api/places`)).places } catch (e) { console.error('places API:', e.message); if (existsSync(OUT + '/_places.json')) ctx.places = JSON.parse(readFileSync(OUT + '/_places.json', 'utf8')) }
if (ctx.places.length) writeFileSync(OUT + '/_places.json', JSON.stringify(ctx.places))
if (existsSync('public/data/explorar/unidades.json')) { const u = JSON.parse(readFileSync('public/data/explorar/unidades.json', 'utf8')); ctx.unidades = u.items; ctx.unidadesMeta = u }
if (existsSync('public/data/entities.json')) ctx.entities = JSON.parse(readFileSync('public/data/entities.json', 'utf8')).entities
for (const f of ['public/data/news.json', 'public/data/noticias.json']) if (existsSync(f)) { const j = JSON.parse(readFileSync(f, 'utf8')); ctx.news = j.items ?? j.entities ?? (Array.isArray(j) ? j : []); break }

const BLOCKS = [['wikipedia', wikipedia], ['wikidata', wikidata], ['photos', photos], ['inat', inat], ['camara', camara], ['culture', culture], ['munic', munic], ['pnab', pnab], ['osm', overpass], ['cnuc', cnuc], ['news', news]]
const index = { generated_at: now, cities: [] }
let failed = 0
for (const c of CITIES) {
  if (only.length && !only.includes(c.slug)) continue
  const file = `${OUT}/${c.slug}.json`
  const prev = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { blocks: {} }
  const doc = { slug: c.slug, name: c.name, uf: c.uf, ibge: c.ibge, lat: c.lat, lon: c.lon, generated_at: now, blocks: {}, status: [] }
  for (const [id, fn] of BLOCKS) {
    if (onlyBlocks.length && !onlyBlocks.includes(id)) { if (prev.blocks?.[id]) doc.blocks[id] = prev.blocks[id]; doc.status.push({ id, ok: true, kept: true }); continue }
    try { doc.blocks[id] = { fetched_at: now, ...(await fn(c, ctx)) }; doc.status.push({ id, ok: true }) }
    catch (e) { failed++; console.error(`FAIL ${c.slug}/${id}: ${e.message}`); if (prev.blocks?.[id]) doc.blocks[id] = { ...prev.blocks[id], stale: true }; doc.status.push({ id, ok: false, error: String(e.message).slice(0, 160), kept_previous: !!prev.blocks?.[id] }) }
    await sleep(250)
  }
  writeFileSync(file, JSON.stringify(doc, null, 1))
  const b = doc.blocks
  const counts = { news: b.news?.items?.length ?? 0, camara: b.camara?.items?.length ?? 0, photos: b.photos?.items?.length ?? 0, species: b.inat?.species_total ?? 0, culture: b.culture?.total ?? 0, pnab_links: b.pnab?.links?.length ?? 0, ucs: b.cnuc?.items?.length ?? 0, osm_areas: b.osm?.areas?.length ?? 0 }
  index.cities.push({ slug: c.slug, name: c.name, uf: c.uf, counts, failed: doc.status.filter((s) => !s.ok).map((s) => s.id) })
  console.log(c.slug, JSON.stringify(counts))
}
if (!only.length) writeFileSync(`${OUT}/index.json`, JSON.stringify(index, null, 1))
if (failed) console.error(`${failed} block(s) failed (previous data kept where it existed)`)
