// Aggregates public/data/eg-processos.json (ANM/SIGMINE via EG-Maps) into public/data/terras-raras.json for the home section.
// Row layout: [processo, titular, substância, fase, área ha, terras raras ou associadas (0/1), ano do processo, UF].
import { readFileSync, writeFileSync } from 'node:fs'
const rows = JSON.parse(readFileSync('public/data/eg-processos.json', 'utf8'))
const sum = JSON.parse(readFileSync('public/data/eg-summary.json', 'utf8'))
const NA = 'DADO NÃO CADASTRADO'
const GROUPS = {
  pedido_pesquisa: ['REQUERIMENTO DE PESQUISA'],
  pesquisa: ['AUTORIZAÇÃO DE PESQUISA', 'RECONHECIMENTO GEOLÓGICO'],
  pedido_lavra: ['REQUERIMENTO DE LAVRA', 'DIREITO DE REQUERER A LAVRA'],
  lavra: ['CONCESSÃO DE LAVRA'],
  disponibilidade: ['DISPONIBILIDADE', 'APTO PARA DISPONIBILIDADE'],
  licenciamento: ['LICENCIAMENTO', 'REQUERIMENTO DE LICENCIAMENTO', 'REGISTRO DE EXTRAÇÃO', 'REQUERIMENTO DE REGISTRO DE EXTRAÇÃO'],
}
const grp = (f) => Object.keys(GROUPS).find((k) => GROUPS[k].includes(f)) || 'outros'
const cnt = (arr, key) => { const m = new Map(); for (const r of arr) { const k = key(r); m.set(k, (m.get(k) || 0) + 1) } return m }
const top = (m, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n)
const ree = rows.filter((r) => r[5] === 1)
const phase = (arr) => Object.fromEntries([...Object.keys(GROUPS), 'outros'].map((k) => [k, arr.filter((r) => grp(r[3]) === k).length]))
const isCo = (n) => n !== NA && /\b(LTDA|S\.?\/?A\.?|EIRELI|COMPANHIA|CIA|LIMITED|MINERA[ÇC][ÃA]O|MINERALS|MINERAIS|EMPREENDIMENTOS|PARTICIPA[ÇC][ÕO]ES|EXTRA[ÇC][ÃA]O|IND[ÚU]STRIA|COM[ÉE]RCIO)\b/i.test(n)
const title = (s) => s.toLowerCase().replace(/(^|[\s.\-/(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(Ltda|Eireli|Sa|S\.a\.|Epp|Me|Da|De|Do|Dos|Das|E)\b/g, (m) => (['Ltda', 'Eireli', 'Epp', 'Me'].includes(m) ? m.toUpperCase().replace('LTDA', 'Ltda').replace('EIRELI', 'Eireli') : m.toLowerCase()))
const hold = new Map()
for (const r of rows) { if (!isCo(r[1])) continue; const k = r[1].toUpperCase().trim(); const h = hold.get(k) || { name: title(r[1].trim()), n: 0, ree: 0, lavra: 0, ha: 0 }; h.n++; h.ree += r[5]; h.lavra += grp(r[3]) === 'lavra' ? 1 : 0; h.ha += r[4]; hold.set(k, h) }
const fix = (s) => s.replace(/Mineracao/g, 'Mineração').replace(/Aluminio/g, 'Alumínio')
const holders = [...hold.values()].sort((a, b) => b.n - a.n).slice(0, 8).map((h) => ({ ...h, name: fix(h.name), ha: Math.round(h.ha) }))
const out = {
  as_of: sum.anm.fetched_at, generated_at: new Date().toISOString(), source_url: sum.anm.source_url,
  total: rows.length, ree: ree.length, ha_total: Math.round(rows.reduce((a, r) => a + r[4], 0)), ha_ree: Math.round(ree.reduce((a, r) => a + r[4], 0)),
  phase: phase(rows), phase_ree: phase(ree),
  phase_raw: Object.fromEntries(top(cnt(rows, (r) => r[3]), 20)),
  substances: top(cnt(rows.filter((r) => r[2] !== NA), (r) => r[2]), 10).map(([k, n]) => ({ k, n, ree: ree.some((r) => r[2] === k) })),
  substances_na: rows.filter((r) => r[2] === NA).length,
  ree_substances: top(cnt(ree, (r) => r[2]), 8),
  holders, holders_na: rows.filter((r) => r[1] === NA).length,
  decades: [...cnt(rows, (r) => Math.floor(r[6] / 10) * 10).entries()].sort((a, b) => a[0] - b[0]).map(([d, n]) => ({ d, n, ree: ree.filter((r) => Math.floor(r[6] / 10) * 10 === d).length })),
  years_ree_since_2020: [...cnt(ree.filter((r) => r[6] >= 2018), (r) => r[6]).entries()].sort((a, b) => a[0] - b[0]),
  uf: Object.fromEntries(top(cnt(rows, (r) => r[7]), 5)),
}
writeFileSync('public/data/terras-raras.json', JSON.stringify(out))
console.log(JSON.stringify(out).length, out.holders.map((h) => h.name + ' ' + h.n).join(' | '), JSON.stringify(out.years_ree_since_2020))
