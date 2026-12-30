// Escolas por município a partir dos microdados do Censo Escolar (INEP).
// Lê o CSV oficial (microdados_ed_basica_<ano>.csv, latin1, separado por ';'),
// filtra as cidades do planalto e escreve um JSON por cidade em public/data/escolas/.
// Nada aqui é publicado: o bloco de escolas nas páginas de município ainda não existe.
//
// Uso: node scripts/inep-escolas.mjs /caminho/microdados_ed_basica_2023.csv [ano]
import { createReadStream, writeFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { createInterface } from 'node:readline'

const csv = process.argv[2]
const ano = Number(process.argv[3] || 2023)
const matriculaCsv = process.argv[4] && process.argv[4] !== '-' ? process.argv[4] : null
const OUT = process.argv[5] || 'public/data/escolas'
if (!csv) {
  console.error('uso: node scripts/inep-escolas.mjs <microdados_ed_basica_AAAA.csv> [ano]')
  process.exit(1)
}

// Cidades do planalto, lidas dos próprios docs do site (slug + código IBGE).
const cidades = []
for (const f of readdirSync('public/data/municipios')) {
  if (!f.endsWith('.json') || f.startsWith('_') || f === 'index.json' || f === 'sedes-ibge.json') continue
  const d = JSON.parse(readFileSync(`public/data/municipios/${f}`, 'utf8'))
  if (d?.ibge) cidades.push({ slug: d.slug, nome: d.name, uf: d.uf, ibge: String(d.ibge) })
}
const porCodigo = new Map(cidades.map((c) => [c.ibge, c]))

const DEP = { 1: 'Federal', 2: 'Estadual', 3: 'Municipal', 4: 'Privada' }
const LOC = { 1: 'Urbana', 2: 'Rural' }
const SIT = { 1: 'Em atividade', 2: 'Paralisada', 3: 'Extinta', 4: 'Em atividade (outra)' }

const COL = {}
const MAT = new Map() // CO_ENTIDADE -> {total, infantil, fundamental, medio, eja}
if (matriculaCsv) {
  const linhasMat = createInterface({ input: createReadStream(matriculaCsv, { encoding: 'latin1' }), crlfDelay: Infinity })
  let h = true
  let mcol = {}
  for await (const linha of linhasMat) {
    const c = linha.split(';')
    if (h) { c.forEach((n, i) => { mcol[n.trim()] = i }); h = false; continue }
    const ent = String(c[mcol.CO_ENTIDADE] || '').trim()
    if (!ent) continue
    const g = MAT.get(ent) || { total: 0, infantil: 0, fundamental: 0, medio: 0, eja: 0 }
    const v = (k) => Number(c[mcol[k]] || 0)
    g.total += v('QT_MAT_BAS'); g.infantil += v('QT_MAT_INF'); g.fundamental += v('QT_MAT_FUND'); g.medio += v('QT_MAT_MED'); g.eja += v('QT_MAT_EJA')
    MAT.set(ent, g)
  }
}
const linhas = createInterface({ input: createReadStream(csv, { encoding: 'latin1' }), crlfDelay: Infinity })
let header = true
const porCidade = new Map()
let lidas = 0
for await (const linha of linhas) {
  const c = linha.split(';')
  if (header) {
    c.forEach((nome, i) => { COL[nome.trim()] = i })
    for (const k of ['CO_MUNICIPIO', 'NO_ENTIDADE', 'CO_ENTIDADE', 'TP_DEPENDENCIA', 'TP_LOCALIZACAO', 'TP_SITUACAO_FUNCIONAMENTO']) {
      if (COL[k] == null) { console.error('coluna ausente no CSV:', k); process.exit(2) }
    }
    // A partir de 2025 as matrículas saíram da tabela de escola: vêm em Tabela_Matricula, uma linha por escola/etapa.
    if (COL.QT_MAT_BAS == null && !matriculaCsv) {
      console.error('esta edição não traz QT_MAT_BAS na tabela de escola: passe a Tabela_Matricula como 4º argumento')
      process.exit(2)
    }
    header = false
    continue
  }
  lidas++
  const mun = String(c[COL.CO_MUNICIPIO] || '').trim()
  const cidade = porCodigo.get(mun)
  if (!cidade) continue
  const num = (k) => (COL[k] == null ? null : Number(c[COL[k]] || 0))
  const txt = (k) => (COL[k] == null ? '' : String(c[COL[k]] || '').trim())
  const situacao = num('TP_SITUACAO_FUNCIONAMENTO')
  if (situacao !== 1) continue // só escola em atividade
  const doMapa = MAT.get(txt('CO_ENTIDADE'))
  const item = {
    co_entidade: txt('CO_ENTIDADE'),
    nome: txt('NO_ENTIDADE'),
    rede: DEP[num('TP_DEPENDENCIA')] || null,
    localizacao: LOC[num('TP_LOCALIZACAO')] || null,
    bairro: txt('NO_BAIRRO') || null,
    matriculas: doMapa || {
      total: num('QT_MAT_BAS'),
      infantil: num('QT_MAT_INF'),
      fundamental: num('QT_MAT_FUND'),
      medio: num('QT_MAT_MED'),
      eja: num('QT_MAT_EJA'),
    },
  }
  if (!porCidade.has(cidade.slug)) porCidade.set(cidade.slug, { cidade, escolas: [] })
  porCidade.get(cidade.slug).escolas.push(item)
}

mkdirSync(OUT, { recursive: true })
const resumo = []
for (const { cidade, escolas } of [...porCidade.values()].sort((a, b) => a.cidade.slug.localeCompare(b.cidade.slug))) {
  escolas.sort((a, b) => b.matriculas.total - a.matriculas.total || a.nome.localeCompare(b.nome, 'pt'))
  const soma = (k) => escolas.reduce((s, e) => s + (e.matriculas[k] || 0), 0)
  const porRede = {}
  for (const e of escolas) porRede[e.rede] = (porRede[e.rede] || 0) + 1
  const doc = {
    slug: cidade.slug,
    nome: cidade.nome,
    uf: cidade.uf,
    ibge: cidade.ibge,
    fonte: {
      nome: 'INEP — Censo Escolar da Educação Básica',
      edicao: ano,
      url: `https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/microdados/censo-escolar`,
      arquivo: matriculaCsv ? 'Tabela_Escola + Tabela_Matricula ' + ano : 'microdados_ed_basica_' + ano + '.csv',
      criterio: 'escolas com TP_SITUACAO_FUNCIONAMENTO = 1 (em atividade)',
      coletado_em: new Date().toISOString().slice(0, 10),
    },
    totais: { escolas: escolas.length, por_rede: porRede, matriculas: { total: soma('total'), infantil: soma('infantil'), fundamental: soma('fundamental'), medio: soma('medio'), eja: soma('eja') } },
    escolas,
  }
  writeFileSync(`${OUT}/${cidade.slug}.json`, JSON.stringify(doc, null, 1) + '\n')
  resumo.push(`${cidade.slug}: ${escolas.length} escolas, ${soma('total')} matrículas`)
}
console.log('linhas lidas:', lidas)
console.log('cidades escritas:', resumo.length, 'de', cidades.length)
console.log(resumo.join('\n'))
const faltando = cidades.filter((c) => !porCidade.has(c.slug)).map((c) => c.slug)
if (faltando.length) console.log('sem escola no Censo (ou código errado):', faltando.join(', '))
