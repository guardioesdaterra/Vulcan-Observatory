// ANM monthly mining-dam safety bulletin (PDF): picks the newest published one and extracts the dams in alert/emergency in the 7 municipalities.
import { execFileSync } from 'node:child_process'
import { writeFileSync, mkdirSync } from 'node:fs'
import { UA } from './lib.mjs'

const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const MES_PT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const url = (m, y) => `https://www.gov.br/anm/pt-br/assuntos/barragens/boletim-de-barragens-de-mineracao/boletim-mensal-${m}-${y}.pdf`
const REGION = [['MG', 'CALDAS'], ['MG', 'POCOS DE CALDAS'], ['MG', 'ANDRADAS'], ['MG', 'SANTA RITA DE CALDAS'], ['MG', 'IBITIURA DE MINAS'], ['SP', 'AGUAS DA PRATA'], ['SP', 'SAO JOAO DA BOA VISTA']]
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim()

export async function collectDam() {
  const now = new Date()
  for (let i = 0; i < 4; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1), y = d.getFullYear(), mi = d.getMonth()
    const u = url(MESES[mi], y)
    const res = await fetch(u, { headers: { 'user-agent': UA } })
    if (!res.ok || !(res.headers.get('content-type') || '').includes('pdf')) continue
    mkdirSync('/tmp/dam', { recursive: true })
    writeFileSync('/tmp/dam/b.pdf', Buffer.from(await res.arrayBuffer()))
    const txt = execFileSync('pdftotext', ['-layout', '/tmp/dam/b.pdf', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 })
    const upto = txt.match(/entre \d{2}\/\d{2}\/\d{4} e (\d{2})\/(\d{2})\/(\d{4})/)
    const cad = txt.match(/havia (\d[\d.]*) barragens de minera[cç][aã]o cadastradas/)
    const nat = txt.match(/existiam (\d+) barragens em situa[cç][aã]o de alerta ou emerg/)
    const dams = [], seen = new Set()
    for (const raw of txt.split('\n')) {
      const m = raw.match(/^(.*?)\s+(MG|SP)\s+(.+?)\s{2,}(N[ií]vel de (?:Alerta|Emerg[eê]ncia ?\d?))\s*$/)
      if (!m) continue
      const [, nm, uf, mun, lvl] = m
      if (!REGION.some(([u2, c]) => u2 === uf && c === norm(mun))) continue
      const name = nm.replace(/\s{2,}.*/, '').replace(/\s+INDUSTRIAS NUCLEARES.*/i, '').trim()
      const level = /Alerta/i.test(lvl) ? 'Alerta' : 'Emergência ' + (lvl.match(/\d/)?.[0] || '1')
      const key = name + uf + norm(mun)
      if (seen.has(key)) continue
      seen.add(key)
      dams.push({ name, uf, city: mun.trim().toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()), level, lvl: /Alerta/i.test(lvl) ? 1 : 2 })
    }
    if (!upto || !dams.length && !cad) continue
    return { generated_at: new Date().toISOString(), source: { name: `ANM, Boletim Mensal de Segurança de Barragens, ${MES_PT[mi]}/${y}`, url: u }, data_until: `${upto[3]}-${upto[2]}-${upto[1]}`, registered: cad ? +cad[1].replace(/\./g, '') : null, national_alert_or_emergency: nat ? +nat[1] : null, region_dams: dams }
  }
  throw new Error('no ANM bulletin found in the last 4 months')
}
if (process.argv[1]?.endsWith('collect-dam.mjs')) console.log(JSON.stringify(await collectDam(), null, 1))
