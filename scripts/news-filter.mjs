// Relevance filter for headlines: place + topic scoring with allow and deny lists. Pure functions, tested in news-filter.test.mjs.
export const PLACES = [
  { name: 'Poços de Caldas', re: /po[cç]os de caldas|pocense|po[cç]os-de-caldas/ },
  { name: 'Santa Rita de Caldas', re: /santa rita de caldas/ },
  { name: 'Águas da Prata', re: /[aá]guas da prata/ },
  { name: 'São João da Boa Vista', re: /s[aã]o jo[aã]o da boa vista|\bsjbv\b/ },
  { name: 'Ibitiura de Minas', re: /ibiti[uú]ra( de minas)?/ },
  { name: 'Santo Antônio do Jardim', re: /santo ant[oô]nio do jardim/ },
  { name: 'São Sebastião da Grama', re: /s[aã]o sebasti[aã]o da grama/ },
  { name: 'Vargem Grande do Sul', re: /vargem grande do sul/ },
  { name: 'Bandeira do Sul', re: /bandeira do sul/ },
  { name: 'Divinolândia', re: /divinol[aâ]ndia(?! de minas)/ },
  { name: 'Botelhos', re: /\bbotelhos\b/ },
  { name: 'Andradas', re: /(?<!dos |av\. |avenida dos )\bandradas\b(?! (novas|e silva))|andradense/ },
  // Plain "Caldas" only after the longer names are masked, and not the other Caldas of Brazil and Portugal.
  { name: 'Caldas', re: /projeto caldas|\bcaldas\b(?!\s+(novas|da rainha|country|junior|jr|do jorge|brandao|brand[aã]o))|caldense/ },
]
export const REGION = /planalto de po[cç]os|ma[cç]i[cç]o alcalino|caldeira (vulc[aâ]nica )?de po[cç]os|complexo alcalino|alkaline (complex|massif)|planalto alcalino/
const norm = (s) => s.normalize('NFC').toLowerCase()
const maskPlaces = (t) => PLACES.reduce((x, p) => x.replace(new RegExp(p.re.source, 'g'), (m) => ' '.repeat(m.length)), t)

/** Cities named in the text, in order of appearance. Longer names are masked so "Santa Rita de Caldas" is not also "Caldas". */
export function citiesIn(text) {
  let t = norm(text); const hits = []
  for (const p of PLACES) {
    const re = new RegExp(p.re.source, 'g'); let m
    while ((m = re.exec(t))) { hits.push({ name: p.name, at: m.index }); t = t.slice(0, m.index) + ' '.repeat(m[0].length) + t.slice(m.index + m[0].length); re.lastIndex = 0 }
  }
  return [...new Set(hits.sort((a, b) => a.at - b.at).map((h) => h.name))]
}

// [regex, weight, theme]
export const TOPICS = [
  [/terras[- ]raras?|\bree\b|elementos? de terras raras|neod[ií]mio|disp[rr][oó]sio|t[aá]lio|lit[ií]o|ni[oó]bio|minera[cç][aã]o de argila|argila i[oó]nica/, 4, 'terras raras'],
  [/radioativ|radioatividade|urânio|uranio|\binb\b|ind[uú]strias nucleares|t[oó]rio|\bcnen\b|nuclear|radon|r[aá]dio|rejeitos? (radio|de ur)|lagoa do cercado|cataldo/, 4, 'radioatividade'],
  [/barrag(em|ens)|rejeitos?|represa|reservat[oó]rio|bacia hidrogr|aqu[ií]fero|po[cç]os artesian|len[cç]ol fre[aá]tico/, 3, 'barragens'],
  [/[aá]gua mineral|[aá]guas? (potável|pot[aá]vel|contaminad|subterr)|nascentes?|manancial|mananciais|[aá]gua\b|[aá]guas\b|abastecimento|hidr[ií]c|\bdme\b|\bsaae\b|\bcopasa\b|saneamento|esgoto|\brio\b|\brios\b|c[oó]rrego|ribeir[aã]o (?!preto)|seca|estiagem|crise h[ií]drica/, 2, 'água'],
  [/minera[cç][aã]o|minerad|\banm\b|bauxita|alcoa|nordeste mineral|jazida|lavra|pesquisa mineral|projeto caldas|viridis|aclara|brazilian rare earths|mina\b|minas de|licen[cç]a ambiental|licenciamento|\bcopam\b|\bsemad\b|\bibama\b|ag[eê]ncia nacional de minera/, 3, 'mineração'],
  [/meio ambiente|ambiental|desmat|queimada|inc[eê]ndio florestal|fauna|flora|lobo[- ]guar[aá]|serra da pedra branca|mata atl[aâ]ntica|unidade de conserva[cç][aã]o|parque (estadual|municipal|nacional)|reserva biol[oó]gica|biodiversidade|nativ[ao]s?|polui[cç][aã]o|contamina|reciclagem|sustentab/, 2, 'ambiente'],
  [/geolog|vulc[aã]o|vulc[aâ]nic|alcalin|geoparque|geopark|unesp|usp\b|unifal|pesquisa|pesquisador|estudo|ci[eê]ncia|cient[ií]st|mineral[oó]gic|geoqu[ií]mic|sismo|terremoto|abalo/, 2, 'ciência'],
  [/chuva|enchente|alagamento|enxurrada|temporal|inunda|deslizamento|defesa civil|emerg[eê]ncia|clima|ressurg[eê]ncia|estiagem/, 2, 'clima'],
  [/audi[eê]ncia p[uú]blica|c[aâ]mara municipal|vereador|prefeitura|decreto|lei municipal|plano diretor|minist[eé]rio p[uú]blico|\bmpmg\b|\bmpf\b|licita[cç]|consulta p[uú]blica|comit[eê] de bacia|\bcbh\b|\bigam\b|comunidade|quilombo|ind[ií]gena|agricult|caf[eé]\b|turismo|patrim[oô]nio|cultura/, 1, 'poder público'],
]

// Words that mark celebrity, sports result, lottery, gossip and similar. A strong topic term can outweigh them, a weak one cannot.
export const DENY = [
  /famos[oa]s?|celebridad|fofoca|\bbbb\b|big brother|novela|reality|a fazenda|cantor|cantora|dupla sertaneja|sertanejo|show de|chitãozinho|xororó|roberto carlos|influenc(er|iador)|digital influencer|ator\b|atriz|hor[oó]scopo|signo|mapa astral|tarot/,
  /loteria|mega[- ]?sena|quina\b|lotof[aá]cil|jogo do bicho|aposta|bet\b|bets\b|cassino|tigrinho|cupom|promo[cç][aã]o|oferta|black friday|desconto|classificados/,
  /campeonato|brasileir[aã]o|libertadores|copa do (brasil|mundo)|\bnba\b|\bufc\b|f[oó]rmula 1|gol\b|\bgols\b|rodada|escala[cç][aã]o|tabela do|t[eé]cnico (do|da)|contrata[cç][aã]o do (atacante|zagueiro|goleiro)|corinthians|palmeiras|flamengo|s[aã]o paulo fc|santos fc|cruzeiro|atl[eé]tico[- ]mg|botafogo|vasco|gr[eê]mio|internacional|fifa\b|futsal|futebol|torneio|basquete|v[oô]lei|jiu[- ]?jitsu|capoeira|t[eê]nis de mesa|xadrez|enxadrista/,
  /^(pauta|ata|requerimento|indica[cç][aã]o|projeto de lei|mo[cç][aã]o|of[ií]cio|parecer|edital|extrato|portaria|decreto)\b|\bn[ºo°]\s?\d+\/\d{4}|concurso|calend[aá]rio d|di[aá]rio oficial|comprovante de publica|licita[cç]|preg[aã]o (eletr|presencial)|prefeitura informa|corridas?\b|meteored|previs[aã]o do tempo[^|]*dias|falecimento|processo seletivo|vagas?\b|sal[aá]rios? de|feriado|ponto facultativo|eleiç|candidat|local de vota|vota[cç][aã]o|furt|morre\b|morreu|afogad|agred|acusado|feminic[ií]dio|homic[ií]dio|assassin|estupro|latroc[ií]nio|tr[aá]fico de drogas|pres[oa]\b|preso\b|presos\b|flagrante|atropel|acidente (de tr[aâ]nsito|fatal)|golpe d[oa]|golpe do|viol[eê]ncia dom[eé]stica|medida protetiva|furto|roubo|sequestro|esfaque|baleado|tiroteio|morre (em|ap[oó]s)|achados e perdidos|obitu[aá]rio|missa de s[eé]timo/,
  /\bpolitica\b.*(lula|bolsonaro|moraes|stf)|bolsonaro|lula\b|\bstf\b|congresso|deputado federal|senador|trump|\bgaza\b|ucr[aâ]nia|israel|b[ií]blia/,
]
const STRONG = 4

export function scoreItem({ title, snippet = '', municipal = null, targetCity = null }) {
  const head0 = norm(title), body0 = norm(`${title} ${snippet}`)
  const inTitle = citiesIn(head0), inBody = citiesIn(body0)
  const head = maskPlaces(head0), body = maskPlaces(body0)
  const cities = [...new Set([...inTitle, ...inBody, ...(municipal ? [municipal] : [])])]
  const region = REGION.test(body0)
  let place = 0
  if (inTitle.length) place = 3
  else if (municipal) place = 3
  else if (inBody.length) place = 2
  else if (region) place = 2
  const themes = {}
  let topic = 0, strongest = 0
  for (const [re, w, theme] of TOPICS) {
    const inH = re.test(head), inB = re.test(body)
    if (inH || inB) { const x = inH ? w : Math.max(1, w - 1); themes[theme] = x; strongest = Math.max(strongest, x) }
  }
  const ranked = Object.values(themes).sort((a, b) => b - a)
  topic = (ranked[0] ?? 0) + Math.min(2, ranked.slice(1).reduce((a, b) => a + b, 0) / 3)
  const deny = DENY.filter((re) => re.test(head)).length
  const denyBody = DENY.filter((re) => re.test(body) && !re.test(head)).length
  const penalty = deny * 4 + denyBody * 1
  const score = place * 2 + topic - penalty
  return { score, place, topic, strongest, deny, cities, primary: inTitle[0] ?? municipal ?? inBody[0] ?? (region ? 'Região' : null), themes: Object.keys(themes), region }
}

/** tier 'core': place and a real topic. tier 'wide': place and any topic, used only for cities that would otherwise have no headlines. */
export function decide(s, { wide = false, city = false } = {}) {
  if (!s.primary) return { keep: false, reason: 'sem município ou região do planalto no texto' }
  if (s.deny && s.strongest < STRONG) return { keep: false, reason: 'assunto fora do tema (lista de bloqueio)' }
  if (s.deny && s.strongest >= STRONG && s.place < 3) return { keep: false, reason: 'lista de bloqueio e lugar só no resumo' }
  if (s.place < 2) return { keep: false, reason: 'lugar fraco' }
  if ((s.topic >= 2 && s.score >= 8) || (s.strongest >= 3 && s.place >= 2 && !s.deny)) return { keep: true, tier: 'core' }
  if (wide && s.topic >= 1 && s.score >= 7 && !s.deny) return { keep: true, tier: 'wide' }
  if (city && !s.deny && s.place >= 3 && s.cities.length) return { keep: true, tier: 'cidade' }
  return { keep: false, reason: s.topic < 1 ? 'sem tema (água, mineração, ambiente...)' : 'pontuação baixa' }
}
