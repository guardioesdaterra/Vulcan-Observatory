// Collects public data for the Explorar dashboard into public/data/explorar/*.json.
// Every source is written only if it passes a guard; a failing source keeps its last good file and the run exits non-zero.
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs'

const OUT = 'public/data/explorar'
mkdirSync(OUT, { recursive: true })

// IBGE municipality codes (checked against servicodados.ibge.gov.br/api/v1/localidades).
const CITIES = [
  ['Caldas', 3110301, 'MG'], ['Poços de Caldas', 3151800, 'MG'], ['Águas da Prata', 3500402, 'SP'],
  ['Andradas', 3102605, 'MG'], ['Santa Rita de Caldas', 3159209, 'MG'], ['São João da Boa Vista', 3549102, 'SP'],
  ['Ibitiúra de Minas', 3129905, 'MG'],
  ['Bandeira do Sul', 3105301, 'MG'], ['Divinolândia', 3513900, 'SP'], ['Santo Antônio do Jardim', 3548104, 'SP'],
  ['Botelhos', 3108404, 'MG'], ['São Sebastião da Grama', 3550803, 'SP'], ['Vargem Grande do Sul', 3556404, 'SP'],
]
const now = new Date().toISOString()
const failures = []
const only = process.argv.slice(2)

async function get(url, as = 'text') {
  const r = await fetch(url, { headers: { 'user-agent': 'vulcan-observatory-collector (github.com/guardioesdaterra/Vulcan-Observatory)' }, signal: AbortSignal.timeout(90000) })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return as === 'json' ? r.json() : as === 'latin1' ? new TextDecoder('latin1').decode(await r.arrayBuffer()) : r.text()
}
function save(name, data, minItems = 1) {
  if (!data.items?.length || data.items.length < minItems) throw new Error(`${name}: guard failed, ${data.items?.length ?? 0} items`)
  const p = `${OUT}/${name}.json`
  if (existsSync(p)) {
    const prev = JSON.parse(readFileSync(p, 'utf8'))
    if (prev.items?.length && data.items.length < prev.items.length * 0.7) throw new Error(`${name}: guard failed, items fell from ${prev.items.length} to ${data.items.length}`)
  }
  writeFileSync(p, JSON.stringify({ fetched_at: now, ...data }, null, 1))
  console.log(`ok ${name}: ${data.items.length} items`)
}
async function run(name, fn) {
  if (only.length && !only.includes(name)) return
  try { await fn() } catch (e) { failures.push(name); console.error(`FAIL ${name}: ${e.message}`) }
}

await run('populacao', async () => {
  const url = `https://apisidra.ibge.gov.br/values/t/4714/n6/${CITIES.map((c) => c[1]).join(',')}/v/93/p/2022?formato=json`
  const rows = (await get(url, 'json')).slice(1)
  const items = CITIES.map(([name, code]) => {
    const r = rows.find((x) => +x.D1C === code)
    if (!r || !/^\d+$/.test(r.V)) throw new Error(`populacao: no value for ${name}`)
    return { city: name, ibge: code, population: +r.V }
  })
  save('populacao', { source: 'IBGE, Censo Demográfico 2022 (SIDRA tabela 4714)', source_url: 'https://sidra.ibge.gov.br/tabela/4714', period: '2022', items }, CITIES.length)
})

await run('reservatorios', async () => {
  const year = new Date().getFullYear()
  const WANT = { FURNAS: 'Furnas', CACONDE: 'Caconde' }
  let csv
  try { csv = await get(`https://ons-aws-prod-opendata.s3.amazonaws.com/dataset/ear_reservatorio_di/EAR_DIARIO_RESERVATORIOS_${year}.csv`) } catch { csv = await get(`https://ons-aws-prod-opendata.s3.amazonaws.com/dataset/ear_reservatorio_di/EAR_DIARIO_RESERVATORIOS_${year - 1}.csv`) }
  const [head, ...lines] = csv.trim().split(/\r?\n/)
  const h = head.split(';'), iN = h.indexOf('nom_reservatorio'), iD = h.indexOf('ear_data'), iP = h.indexOf('ear_reservatorio_percentual')
  if (iN < 0 || iD < 0 || iP < 0) throw new Error('reservatorios: columns changed')
  const by = {}
  for (const l of lines) {
    const c = l.split(';'); const k = WANT[c[iN]]; if (!k || c[iP] === '') continue
    ;(by[k] ||= []).push([c[iD], Math.round(+c[iP] * 10) / 10])
  }
  const items = Object.entries(by).map(([name, s]) => { s.sort(); return { reservoir: name, latest: s.at(-1), series: s.slice(-120) } })
  save('reservatorios', { source: 'ONS, Energia Armazenada Diária por Reservatório (dados abertos, CC-BY)', source_url: 'https://dados.ons.org.br/dataset/ear-diario-por-reservatorio', note: 'Percentual de energia armazenada (EAR). Furnas e Caconde ficam na bacia do Rio Grande.', items }, 2)
})

await run('unidades', async () => {
  const csv = await get('https://dados.mma.gov.br/dataset/44b6dc8a-dc82-4a84-8d95-1b0da7c85dac/resource/bab6d474-d38d-457c-9092-755f23ebdc76/download/cnuc_2026_03_atualizado.csv', 'latin1')
  const rows = []; let cur = [], f = '', q = false
  for (let i = 0; i < csv.length; i++) { const ch = csv[i]
    if (q) { if (ch === '"') { if (csv[i + 1] === '"') { f += '"'; i++ } else q = false } else f += ch }
    else if (ch === '"') q = true
    else if (ch === ';') { cur.push(f); f = '' }
    else if (ch === '\n') { cur.push(f.replace(/\r$/, '')); rows.push(cur); cur = []; f = '' }
    else f += ch }
  const h = rows[0]; const ix = (n) => h.indexOf(n)
  const cols = { name: ix('Nome da UC'), esfera: ix('Esfera Administrativa'), cat: ix('Categoria de Manejo'), uf: ix('UF'), year: ix('Ano de Criação'), ato: ix('Ato Legal de Criação'), muni: ix('Municípios Abrangidos') }
  if (Object.values(cols).some((v) => v < 0)) throw new Error('unidades: columns changed')
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
  const names = CITIES.map(([n, , uf]) => `${norm(n)} (${uf})`)
  const items = rows.slice(1).filter((r) => r[cols.muni] && names.some((n) => norm(r[cols.muni]).split(' - ').map((x) => x.trim()).includes(n)))
    .map((r) => ({ name: r[cols.name], sphere: r[cols.esfera], category: r[cols.cat], uf: r[cols.uf], year: +r[cols.year] || null, act: r[cols.ato], municipalities: r[cols.muni] }))
  save('unidades', { source: 'MMA, Cadastro Nacional de Unidades de Conservação (CNUC), atualização de março de 2026 (CC-BY)', source_url: 'https://dados.mma.gov.br/dataset/cnuc', note: 'Lista por município. Não inclui polígonos.', items }, 1)
})

await run('clima', async () => {
  const y = new Date().getFullYear()
  const url = `https://power.larc.nasa.gov/api/temporal/monthly/point?parameters=T2M,PRECTOTCORR&community=AG&longitude=-46.56&latitude=-21.79&start=${y - 10}&end=${y - 1}&format=JSON`
  const p = (await get(url, 'json')).properties.parameter
  const items = Object.keys(p.T2M).filter((k) => !k.endsWith('13') && p.T2M[k] > -90).map((k) => ({ ym: k, t2m: p.T2M[k], rain_mm_day: p.PRECTOTCORR[k] }))
  save('clima', { source: 'NASA POWER (reanálise, dado modelado, não é estação meteorológica)', source_url: 'https://power.larc.nasa.gov/', point: [-21.79, -46.56], items }, 100)
})

if (failures.length) { console.error('failed sources: ' + failures.join(', ')); process.exit(1) }
