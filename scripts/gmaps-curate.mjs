// Cleaning, classification and dedupe for Google Maps candidates. Pure functions, no network. Used by collect-gmaps.mjs.
import { km } from './lib.mjs'

export const CITY_NAMES = ['Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas', 'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiúra de Minas', 'Bandeira do Sul', 'Divinolândia', 'Santo Antônio do Jardim', 'Botelhos', 'São Sebastião da Grama', 'Vargem Grande do Sul']
export const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const CITY_N = new Set([...CITY_NAMES.map(norm), 'minas gerais'])
const CITY_WORDS = new Set(['pocos', 'caldas', 'prata', 'aguas', 'andradas', 'santa', 'rita', 'joao', 'boa', 'ibitiura', 'minas', 'gerais', 'divinolandia', 'botelhos', 'vargem', 'grama', 'sebastiao'])
const SMALL = new Set(['de', 'da', 'do', 'dos', 'das', 'e', 'a', 'o', 'em', 'no', 'na'])

// "Cachoeira Dos Duendes - Caldas MG" -> "Cachoeira dos Duendes"; ALL CAPS -> Title Case; trailing dots/dashes dropped.
export function cleanName(raw) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim()
  const cs = [...CITY_NAMES].sort((x, y) => y.length - x.length).join('|')
  s = s.replace(new RegExp('\\s*[-,–|]\\s*(' + cs + ')(\\s*[-,]?\\s*(MG|SP|Minas Gerais))?\\.?\\s*$', 'i'), '')
  s = s.replace(new RegExp('\\s+(' + cs + ')\\s+(MG|SP)\\.?\\s*$', 'i'), '')
  s = s.replace(new RegExp('^(.+?[^\\s])(?<!\\b(?:de|da|do|dos|das|em|no|na|e))\\s+(' + cs + ')\\.?\\s*$', 'i'), '$1')
  s = s.replace(/\s*[-,–|]\s*(MG|SP|Minas Gerais|Brasil)\.?\s*$/i, '')
  s = s.replace(/[\s.\-–,|]+$/, '').trim()
  const letters = s.replace(/[^A-Za-zÀ-ÿ]/g, '')
  if (letters.length > 4 && letters === letters.toUpperCase()) s = s.toLowerCase().split(' ').map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ')
  s = s.split(' ').map((w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0) === w.charAt(0).toLowerCase() && /^[a-zà-ÿ]/.test(w) && i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(' ')
  s = s.split(' ').map((w) => (w.length > 3 && /^[A-ZÀ-Þ]+$/.test(w) ? w.charAt(0) + w.slice(1).toLowerCase() : w)).join(' ')
  return s
}

// Maps categories that are businesses, private land, offices or services: not visitable public places.
const DROP_CAT = /(hotel|pousada|hostel|camping|chal[eé]|restaurante|lanchonete|padaria|sorveteria|cafeteria|bar$|loja|sal[aã]o|escola|igreja|banco|farm[aá]cia|mercado|posto|academia|cl[ií]nica|consult[oó]rio|escrit[oó]rio|imobili|advoc|auto|oficina|ag[eê]ncia|fornecedor|reparti[cç][aã]o|servi[cç]os? administrativ|secretaria|departamento|prefeitura|fazenda|casa de campo|s[ií]tio|ch[aá]cara|club|associa[cç][aã]o|ong$|festival|informa[cç][oõ]es? (ao|tur)|informa[cç][aã]o tur|centro de informa|empresa|ind[uú]stria|local para eventos|espa[cç]o para eventos|casa de show|buffet)/i
const DROP_NAME = [
  [/^parque de exposi/i, 'recinto de eventos, não atração'],
  [/^(eu amo|festa |feira |festival |fetem|cia\.? |companhia |associa[cç][aã]o |instituto |grupo |secretaria |departamento |prefeitura |c[aâ]mara )/i, 'não é lugar visitável (evento, grupo ou órgão)'],
  [/(passeio de |turismo e aventura|\bturismo\b.*\b(ltda|eireli)\b|yoga|\bagência\b|\bexperienciar\b|\bsafari\b|\bdigitalmuseum\b)/i, 'serviço ou empresa'],
  [/^(torre de |antena)/i, 'infraestrutura, não atração'],
  [/^(ch[aá]cara|fazenda|s[ií]tio|pousada|hotel|restaurante) /i, 'propriedade privada ou comércio'],
  [/,\s*(MG|SP)\b|\b(acalypha|gracilis)\b/i, 'registro estranho (espécie ou endereço como nome)'],
]
const CULT_CAT = /(museu|teatro|biblioteca|centro cultural|casa de cultura|galeria|cinema|esta[cç][aã]o|espa[cç]o cultural|sala de|arquivo|memorial|casar[aã]o)/i
const CULT_NAME = /\b(teatro|theater|theatre|museu|biblioteca|centro cultural|casa de cultura|casa da cultura|espa[cç]o cultural|galeria|cinema|estac[aã]o|cidade das artes|casa da arte|vereda cultural)\b/i
const WATER = /\b(cachoeira|cachoeirinha|cascata|queda|quedas|salto|po[cç]o natural)\b/i

export function classify(c) {
  const nm = norm(c.name).replace(new RegExp('\\b(' + [...CITY_N].join('|') + ')\\b', 'g'), ' ')
  if (WATER.test(nm) && !CULT_NAME.test(nm) && !/\b(parque|jardim|zoo|teleferico|fundacao)\b/.test(nm)) return 'nascente'
  if (/\b(mirante|pedra|pico|serra|trilha)\b/.test(nm)) return 'ponto_turistico'
  if (CULT_NAME.test(c.name) || CULT_CAT.test(c.gmaps_category || '')) return 'espaco_cultural'
  return 'ponto_turistico'
}

// Words that say what a place IS; two spots <150 m apart with the same one are the same place.
const CLASS_WORD = /(teatro|theater|museu|biblioteca|mirante|parque|cachoeira|cascata|trilha|estacao|praca|bosque|fonte|pedra|centro cultural|casa da cultura)/
const stem = (w) => w.replace(/(inha|inho)$/, '').replace(/(s|es)$/, '')
const NUM = { '1': 'um', '2': 'dois', '3': 'tres', '4': 'quatro', '5': 'cinco', '6': 'seis', '7': 'sete', '8': 'oito', '9': 'nove' }
const SYN = { theater: 'teatro', theatre: 'teatro', quedas: 'cachoeira', queda: 'cachoeira', cascata: 'cachoeira', cascatinha: 'cachoeira', cachoeiras: 'cachoeira' }
export function toks(name) {
  return new Set(norm(name).replace(/\b(\d)\b ?(o|a|º|°)?/g, (m, d) => (NUM[d] || d) + ' ').split(' ').filter((w) => w && !SMALL.has(w) && !['municipal', 'oficial', 'cidade', 'trilha', 'complexo', 'sitio'].includes(w) && !CITY_N.has(w) && !CITY_WORDS.has(w)).map((w) => stem(SYN[w] || w)).filter((w) => w.length > 1))
}
const overlap = (a, b) => { const A = toks(a), B = toks(b); const i = [...A].filter((w) => B.has(w)).length; return { i, min: Math.min(A.size, B.size) } }
export function sameThing(a, b) {
  const d = km({ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon })
  if (norm(a.name) === norm(b.name) && d < 8) return true
  const { i, min } = overlap(a.name, b.name)
  if (d < 0.35 && i >= 1 && i >= min * 0.5) return true
  if (d < 1.5 && min > 0 && i === min) return true
  const ca = (norm(a.name).match(CLASS_WORD) || [])[1], cb = (norm(b.name).match(CLASS_WORD) || [])[1]
  const al = { theater: 'teatro' }
  if (d < 0.15 && ca && cb && (al[ca] || ca) === (al[cb] || cb)) return true
  return false
}

/** list: base candidates; known: places already on the platform (OSM, approved, ...). Returns { kept, stats }. */
export function curate(list, known) {
  const stats = {}, examples = {}
  const drop = (c, why) => { stats[why] = (stats[why] || 0) + 1; (examples[why] ||= []).length < 4 && examples[why].push(c.name) }
  const stage = []
  for (const c0 of list) {
    const c = { ...c0, name: cleanName(c0.name) }
    if (!c.name || c.name.length < 3) { drop(c0, 'nome vazio'); continue }
    const stripUF = (x) => norm(x).replace(/ (mg|sp|minas gerais)$/, '')
    if (CITY_N.has(norm(c0.name)) || CITY_N.has(stripUF(c0.name)) || CITY_N.has(stripUF(c.name)) || CITY_N.has(norm(c.name)) || CITY_N.has(norm(c.name).replace(/ (mg|sp)$/, ''))) { drop(c0, 'nome é só a cidade'); continue }
    const dn = DROP_NAME.find(([rx]) => rx.test(c.name) || rx.test(c0.name)); if (dn) { drop(c0, dn[1]); continue }
    const cats = [c.gmaps_category]; if (cats.some((x) => x && DROP_CAT.test(x))) { drop(c0, 'comércio, órgão público ou propriedade privada (categoria do Maps)'); continue }
    c.kind = classify(c); c.category_label = { nascente: 'Cachoeira', ponto_turistico: 'Ponto turístico', espaco_cultural: 'Espaço cultural' }[c.kind]
    stage.push(c)
  }
  const out = []
  for (const c of stage.sort((a, b) => (b.reviews || 0) - (a.reviews || 0))) {
    const k = known.find((x) => sameThing(c, x))
    if (k) { drop(c, `já existe no site ou no OSM (${k.src || 'lugar existente'})`); continue }
    const o = out.find((x) => x.city_slug === c.city_slug && sameThing(c, x) || sameThing(c, x) && km(c, x) < 0.2)
    if (o) { drop(c, 'duplicado entre os próprios achados (grafia ou ponto repetido)'); continue }
    out.push(c)
  }
  return { kept: out, stats, examples }
}
