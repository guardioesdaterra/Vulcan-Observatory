// Build public/data/comitiva.json: the "Comitiva do Vulcão" (delegation linked to the
// 12 Dec 2026 march in Poços de Caldas) matched against the Vulcan places and people.
// Only sourced memberships are emitted:
//   - people: the 10 caravan profiles approved by the editor (migration 036, 07/12/2026),
//     with their public evidence (verified @minasninja IG posts, migrations 010-012;
//     Mídia NINJA Clímax especial; local news). Nanci Ferreira stays OUT: the IG tag was
//     checked and is unconfirmed (migration 012).
//   - places: exact-name matches against the live places bank, each with its own evidence:
//       Movimento Rara é a Vida – Zona Sul  -> organizer of the 12 Dec march (event page + IG)
//       Casa Ninja Poços de Caldas (Minas NINJA) -> partner of the march, producer of the caravan cards
//       Casa Nós -> space of Cia Nós de Teatro (Évila dos Anjos and Gilbão Leeu, comitiva)
// Usage: node scripts/places/build-comitiva.mjs [--api https://vulcan-preview.earthguardians-host.workers.dev]
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d }
const API = opt('api', 'https://vulcan-preview.earthguardians-host.workers.dev')
const OUT = join(here, '..', '..', 'public', 'data', 'comitiva.json')

const norm = (s) => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return 'fonte' } }

// The march (facts reviewed for the event page): Sat 12 Dec 2026, 16h30,
// Alameda Poços -> Arena Cascatinha, Poços de Caldas.
const EVENT = {
  path: '/evento-12-dez',
  date: '2026-12-12',
  organizers: ['Rara é a Vida Zona Sul', 'Terra Viva Água Rara'],
  partner: 'Minas Ninja'
}

// IG posts by @minasninja verified on 2026-12-06 (migration 012): tagged-member lists confirmed
// for 17/11 and 18/11. The 19/11 post shows NO visible tagged users, so appearing in its card
// set is source-stated only (cards produced by @minasninja), NOT a verified tag.
const VERIFIED_POSTS = ['Df2Z8AyGhtR', 'Df5IeyImrn9']
const CARD_ONLY_POST = 'Df64y_lEdZj'
const CLIMAX_HOST = 'midianinja.org/especial/climax'

// Editor-approved comitiva (migration 036, featured_rank 5-14, 07/12/2026).
const MEMBERS = [
  'carol-gatti', 'eloa-souza', 'evila-dos-anjos', 'fernanda-caravana', 'gilbao-leeu',
  'giulianne-caravana', 'padu-caravana', 'pamela-nogueira', 'rose-caravana', 'tassio-lopes'
]

// Places matched by exact normalized name, each with the evidence for the badge.
const PLACE_MATCHES = [
  {
    name: 'Movimento Rara é a Vida – Zona Sul',
    role_pt: 'Organiza a passeata de 12 de dezembro',
    role_en: 'Organizes the 12 December march',
    evidence: [
      { label: 'Evento de 12/12 neste site', url: '/evento-12-dez' },
      { label: '@rara_e_a_vida (Instagram)', url: 'https://www.instagram.com/rara_e_a_vida/' }
    ]
  },
  {
    name: 'Casa Ninja Poços de Caldas (Minas NINJA)',
    role_pt: 'Parceira da passeata de 12 de dezembro; produziu os cards da caravana Clímax MG',
    role_en: 'Partner of the 12 December march; produced the Clímax MG caravan cards',
    evidence: [
      { label: 'Evento de 12/12 neste site', url: '/evento-12-dez' },
      { label: '@minasninja (Instagram)', url: 'https://www.instagram.com/minasninja/' },
      { label: 'Especial Clímax (Mídia NINJA)', url: 'https://midianinja.org/especial/climax/climax-1/' }
    ]
  },
  {
    name: 'Casa Nós',
    role_pt: 'Sede da Cia Nós de Teatro, de Évila dos Anjos e Gilbão Leeu (comitiva)',
    role_en: 'Home of Cia Nós de Teatro (Évila dos Anjos and Gilbão Leeu, delegation)',
    evidence: [
      { label: 'Prefeitura de Poços de Caldas (2026)', url: 'https://pocosdecaldas.mg.gov.br/noticias/cia-nos-de-teatro-inaugura-casa-nos-espaco-colaborativo-que-reune-artistas-e-iniciativas-culturais-de-pocos-de-caldas-e-regiao/' },
      { label: 'TV Poços (2026)', url: 'https://tvpocos.com.br/cia-nos-de-teatro-inaugura-casa-nos-11-anos-de-resistencia-artistica-ganham-endereco-fixo-em-pocos-de-caldas/' }
    ]
  }
]

const [peopleR, placesR] = await Promise.all([
  fetch(`${API}/api/people`).then((r) => r.json()),
  fetch(`${API}/api/places`).then((r) => r.json())
])
const people = peopleR.people || []
const places = placesR.places || []

const outPeople = []
for (const slug of MEMBERS) {
  const p = people.find((x) => x.slug === slug)
  if (!p) { console.warn('member not in /api/people:', slug); continue }
  const urls = (p.sources || []).map((s) => s && s.url).filter(Boolean)
  const posts = VERIFIED_POSTS.filter((c) => urls.some((u) => u.includes(c)))
  const cardOnly = urls.some((u) => u.includes(CARD_ONLY_POST))
  const climax = urls.some((u) => u.includes(CLIMAX_HOST))
  const evidence = []
  for (const c of posts) evidence.push({ label: `Post @minasninja, ${c === 'Df2Z8AyGhtR' ? '17' : '18'}/11/2026 (Instagram)`, url: `https://www.instagram.com/p/${c}/` })
  if (!posts.length && cardOnly) evidence.push({ label: 'Aparece em card do post @minasninja de 19/11/2026 (Instagram; marcações não verificadas)', url: `https://www.instagram.com/p/${CARD_ONLY_POST}/` })
  if (climax) evidence.push({ label: 'Especial Clímax (Mídia NINJA)', url: 'https://midianinja.org/especial/climax/climax-1/' })
  for (const l of p.links || []) if (l && l.url && /instagram\.com/.test(l.url) && evidence.length < 3) evidence.push({ label: l.label || 'Instagram', url: l.url })
  // no caravan post/especial: keep the cited public profiles as evidence of who the person is
  if (!evidence.length) for (const s of p.sources || []) if (s && s.url && evidence.length < 2) evidence.push({ label: hostOf(s.url), url: s.url })
  outPeople.push({
    slug: p.slug,
    name: p.display_name,
    city: p.city || null,
    // verified: a tag list confirmed in the 17-18/11 posts or the Mídia NINJA especial;
    // card: appears in the 19/11 post card set (source-stated, tag list not verified);
    // editor: editor approval (07/12/2026) plus the cited profiles
    basis: posts.length || climax ? 'verified' : cardOnly ? 'card' : 'editor',
    evidence: evidence.slice(0, 3)
  })
}

const byNorm = new Map(places.map((x) => [norm(x.name), x]))
const outPlaces = []
for (const m of PLACE_MATCHES) {
  const hit = byNorm.get(norm(m.name))
  if (!hit) { console.warn('place not matched:', m.name); continue }
  outPlaces.push({
    id: hit.id, kind: hit.kind, name: hit.name, city: hit.city || null,
    role_pt: m.role_pt, role_en: m.role_en, evidence: m.evidence
  })
}

const doc = {
  generated_at: new Date().toISOString(),
  label_pt: 'Comitiva do Vulcão',
  label_en: 'Volcano delegation',
  event: EVENT,
  people: outPeople,
  places: outPlaces
}
writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n')
console.log(`comitiva.json: ${outPeople.length} people (${outPeople.filter((p) => p.basis === 'verified').length} verified, ${outPeople.filter((p) => p.basis === 'card').length} card-only), ${outPlaces.length} places`)
