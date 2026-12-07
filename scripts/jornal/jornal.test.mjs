import test from 'node:test'
import assert from 'node:assert/strict'
import { diffStates, holderSafe, assertClean, computeSnapshot } from './lib.mjs'
import { period } from './issue.mjs'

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
