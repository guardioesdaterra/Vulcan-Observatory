// Checks normalizing, literal quotes, source-only Jornal inputs and the published PDF corpus.
import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { bestPassage, matchLabel, normalizeSearch, rankSearch, searchText } from './observatorySearch.mjs'
import { buildSearchIndex, editionDataText } from '../scripts/jornal/search-index.mjs'

test('accent-insensitive full words and phrases, with literal original characters', () => {
  assert.equal(normalizeSearch('  TUPA\u0303   LEVI '), 'tupa levi')
  assert.equal(searchText('O relato cita Tupã Levi.', 'tupa levi').quote.match, 'Tupã Levi')
  assert.equal(searchText('O relato cita Tupa\u0303.', 'tupa').quote.match, 'Tupa\u0303')
  assert.equal(searchText('⛰️ Clímax MG no jornal.', 'climax mg').quote.match, 'Clímax MG')
  assert.equal(searchText('terras secas e metais raros', 'terras raras'), null)
  assert.equal(searchText('esta palavra existe', 'outra'), null)
  assert.equal(searchText('palavra', ''), null)
  assert.equal(matchLabel('Cidades', '', 'municípios'), 0)
})

test('whole words outrank partials and a later body match is quoted', () => {
  assert.equal(bestPassage(['A expansão de mineração', 'O projeto de ação local.'], 'acao').quote.match, 'ação')
  assert.equal(matchLabel('Tupã Levi', 'tupa') > matchLabel('Contato', 'tupa', 'tupã'), true)
  const hits = [{ kind: 'jornal', score: 78, label: 'Jornal' }, { kind: 'profile', score: 98, label: 'Tupã Levi' }]
  assert.equal(rankSearch(hits, {}, 1)[0].kind, 'profile')
})

test('only published content fields are selected, never source metadata', () => {
  assert.deepEqual(editionDataText({ sources: [{ name: 'Metadata only' }], featured: { title: 'Notícia', relato: 'Citação' }, items: [{ title: 'Manchete', contact: 'private@example.com', source: 'name' }, { title: 'Manchete' }] }), ['Notícia', 'Citação', 'Manchete'])
})

test('build index from current edition manifests, keeping data and PDF provenance separate', async () => {
  const out = await mkdtemp(join(tmpdir(), 'vulcan-jornal-search-'))
  try {
    const issues = await buildSearchIndex(new URL('../public/', import.meta.url).pathname, out)
    const body = JSON.parse(await readFile(join(out, 'jornal-search.json'), 'utf8'))
    assert.equal(body.version, 1)
    assert.equal(body.issues.length, issues.length)
    assert.ok(issues.some((i) => !i.city && i.pages.some((p) => p.lines.some((l) => l.includes('associados a terras raras')))))
    assert.ok(issues.filter((i) => i.city).every((i) => i.pdf.startsWith('jornal/cidades/')))
    const prata = issues.find((i) => i.pdf.endsWith('aguas-da-prata-weekly-2026-12-13.pdf'))
    if (prata) assert.ok(prata.data.endsWith('.json') && prata.headlines.includes('TUPÃ LEVI'))
  } finally { await rm(out, { recursive: true, force: true }) }
})
