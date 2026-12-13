import { buildAgentRoutes, baseAgentSlug } from './agent-slugs.mjs'
const id = (h) => `${h.repeat(8)}-0000-4000-8000-000000000000`
let fails = 0
const eq = (a, b, msg) => { if (a !== b) { console.error('FAIL', msg, JSON.stringify(a), '!==', JSON.stringify(b)); fails++ } }
eq(baseAgentSlug('Danilo Abreus'), 'daniloabreus', 'merged two tokens')
eq(baseAgentSlug('Daniloabreus'), 'daniloabreus', 'single nick kept')
eq(baseAgentSlug('Ágata Núñez'), 'agatanunez', 'accents stripped')
eq(baseAgentSlug('João'), 'joao', 'single name')
eq(baseAgentSlug('  '), '', 'blank')
// collision: same base, distinct ids
const rows = [
  { id: id('a'), name: 'Ana Souza', kind: 'agente_cultural' },
  { id: id('b'), name: 'Ana Souza', kind: 'agente_cultural' },
  { id: id('c'), name: 'Ana Souza', kind: 'agente_cultural' },
  { id: id('d'), name: 'Other Place', kind: 'espaco_cultural' },
  { id: 'not-a-uuid', name: 'Bad', kind: 'agente_cultural' },
  { id: id('e'), name: 'sem nome', kind: 'agente_cultural' },
]
const { active, reserved } = buildAgentRoutes(rows)
eq(Object.keys(active).length, 3, 'only eligible agents')
const slugs = Object.values(active)
eq(new Set(slugs).size, 3, 'all unique')
eq(active[id('a')], 'anasouza', 'first keeps base')
if (!/^anasouzab{8}/.test(active[id('b')])) { console.error('FAIL suffix', active[id('b')]); fails++ }
// pathological: identical id prefix (should be impossible, but must terminate)
const dup = [ { id: id('a'), name: 'Ana Souza', kind: 'agente_cultural' }, { id: id('a').replace('aaaa','aaaa'), name: 'Ana Souza', kind: 'agente_cultural' } ]
const t0 = Date.now(); buildAgentRoutes(dup); if (Date.now() - t0 > 5000) { console.error('FAIL termination'); fails++ }
// same full-id collision via fabricated reserved entry forces counter fallback and terminates
const forced = buildAgentRoutes(rows, { [id('f')]: 'anasouza' + 'b'.repeat(32) })
if (forced.reserved[id('f')] !== 'anasouza' + 'b'.repeat(32)) { console.error('FAIL reserved kept'); fails++ }
if (Object.values(forced.active).includes('anasouza' + 'b'.repeat(32))) { console.error('FAIL retired slug reused'); fails++ }
// refresh keeps previously assigned slugs; retired moves to reserved
const again = buildAgentRoutes(rows.slice(1), active)
eq(again.active[id('b')], active[id('b')], 'stable slug on refresh')
eq(again.reserved[id('a')], 'anasouza', 'retired route reserved')
eq(Object.keys(again.active).length, 2, 'retired left active')
console.log(fails ? `${fails} FAILURES` : 'all slug tests passed')
process.exit(fails ? 1 : 0)
