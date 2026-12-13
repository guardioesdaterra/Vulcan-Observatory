import test from 'node:test'
import assert from 'node:assert/strict'
import { diffStates, holderSafe, assertClean, computeSnapshot } from './lib.mjs'
import { period } from './issue.mjs'
import { dedupeNews } from './dedupe.mjs'

test('diffStates: novos, saíram, mudaram de fase, baseline', () => {
  const prev = { processos: { a: ['LAVRA', 'AREIA', 1, ''], b: ['PESQUISA', 'OURO', 2, ''] }, noticias: {} }
  const cur = { processos: { a: ['PESQUISA', 'AREIA', 1, ''], c: ['LAVRA', 'FERRO', 3, ''] }, noticias: { n1: ['t', 's', 'd', 'c', 'u'] } }
  const d = diffStates(prev, cur)
  assert.deepEqual(d.processos.added.map((r) => r[0]), ['c'])
  assert.deepEqual(d.processos.removed.map((r) => r[0]), ['b'])
  assert.equal(d.processos.changed.length, 1)
  assert.equal(d.noticias.baseline, true)
})
test('holderSafe omite pessoa física', () => {
  assert.equal(holderSafe('Mineração Feldspato Ourofinense Ltda'), 'Mineração Feldspato Ourofinense Ltda')
  assert.equal(holderSafe('Maria da Silva'), '')
})
test('assertClean bloqueia telefone e menção a IA', () => {
  assert.throws(() => assertClean('<p>ligue (35) 99123-4567</p>'))
  assert.throws(() => assertClean('<p>texto feito por IA</p>'))
  assert.doesNotThrow(() => assertClean('<p>2.047 processos, edição 12/2026</p>'))
})
test('period semanal e mensal', () => {
  assert.deepEqual(period('weekly', '2026-12-07'), { start: '2026-12-01', end: '2026-12-07', complete: true })
  assert.equal(period('monthly', '2026-11-30').complete, true)
  assert.equal(period('monthly', '2026-12-07').complete, false)
})
test('computeSnapshot tolera dados ausentes', () => {
  const s = computeSnapshot({ summary: {}, processos: [], agents: [], entities: [], health: { sources: [] }, posts: [], canais: [], muni: [], protectedAreas: [], has: {} }, '2026-01-01')
  assert.equal(s.metrics.processos, null)
  assert.equal(s.metrics.noticias, null)
})

test('dedupeNews junta o mesmo fato em veículos diferentes e não funde fatos distintos', () => {
  const mk = (title, name, day, city = 'Poços de Caldas') => ({ title, published_at: `2026-12-${day}T10:00:00-03:00`, url: `https://${name.toLowerCase().replace(/\s/g, '')}.example/${day}`, city, source: { name } })
  const items = [
    mk('Poços de Caldas decreta situação de emergência devido às chuvas', 'G1', '06'),
    mk('Poços de Caldas decreta emergência após chuvas fortes', 'CNN Brasil', '07'),
    mk('Chuvas: Poços de Caldas decreta situação de emergência', 'Terra', '07'),
    mk('Prefeitura de Poços de Caldas decreta situação de emergência por causa das chuvas', 'Agência Brasil', '05'),
    mk('Vereadores de Poços de Caldas aprovam lei de incentivo à cultura', 'G1', '06'),
    mk('Caldas decreta situação de emergência devido às chuvas', 'G1', '06', 'Caldas'),
  ]
  const out = dedupeNews(items)
  assert.equal(out.length, 3)
  const emerg = out.find((x) => x.outlet_count === 4)
  assert.ok(emerg, 'decreto de emergência deve juntar os 4 veículos')
  assert.equal(emerg.published_at.slice(0, 10), '2026-12-05')
  assert.deepEqual(emerg.outlets.map((o) => o.name).sort(), ['Agência Brasil', 'CNN Brasil', 'G1', 'Terra'])
  assert.ok(emerg.outlets.every((o) => o.url.startsWith('http')))
  assert.ok(!/(…|\.\.\.)\s*$/.test(emerg.title))
  assert.ok(out.some((x) => /cultura/.test(x.title) && x.outlet_count === 1), 'fato distinto na mesma cidade não funde')
  assert.ok(out.some((x) => x.city === 'Caldas' && x.outlet_count === 1), 'mesmo fato em outra cidade não funde')
})
