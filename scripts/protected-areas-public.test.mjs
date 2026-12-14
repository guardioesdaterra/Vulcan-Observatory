import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { collectEg } from './collect-eg.mjs'
import { publicProtectedFeatures } from './protected-areas-public.mjs'

const feature = (name, municipality, kind = 'ti') => ({
  type: 'Feature', properties: { name, municipality, kind },
  geometry: { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] },
})
const withheld = [feature('Xucuru-Kariri', 'Caldas'), feature('Xukurú Kariri', 'Poços de Caldas')]
const intact = [feature('Kiriri', 'Caldas'), feature('Xukuru Kariri', 'Other municipality'), feature('Conservation Unit', 'Caldas', 'conservation_unit')]

test('public protection filter omits the whole sensitive feature and preserves unrelated records', () => {
  assert.deepEqual(publicProtectedFeatures([withheld[0], ...intact, withheld[1]]), intact)
})

test('collector regeneration cannot restore excluded geometry or count it', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/protected-areas.geojson')) return Response.json({ features: [...withheld, ...intact] })
    if (url.endsWith('/anm-processos.geojson')) return Response.json({ features: [intact[0]] })
    if (url.endsWith('/anm-processos.json')) return Response.json({ meta: { count: 1, ree_count: 0 }, processes: [] })
    return Response.json({ features: [] })
  })
  const { protectedAreas, summary } = await collectEg()
  assert.deepEqual(JSON.parse(JSON.stringify(protectedAreas.features)), intact)
  assert.equal(summary.protected_areas, intact.length)
})

test('checked-in public snapshot and summary agree and contain no excluded geometry', async () => {
  const read = async (name) => JSON.parse(await readFile(new URL(`../public/data/${name}`, import.meta.url), 'utf8'))
  const { features } = await read('eg-protected.geojson')
  assert.deepEqual(publicProtectedFeatures(features), features)
  assert.equal((await read('eg-summary.json')).protected_areas, features.length)
})
