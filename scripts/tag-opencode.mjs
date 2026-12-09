// Tags public text (headlines, event titles) with the opencode CLI, free models, no API key.
// Input: JSON array of {id,title}. Output: {id: {tipo, cidade, tema}}. Falls back to rules if opencode fails or hits its free limit.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'

const MODEL = process.env.OC_MODEL || 'opencode/big-pickle'
const CITIES = ['Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas', 'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiura de Minas', 'Bandeira do Sul', 'Divinolândia', 'Santo Antônio do Jardim', 'Botelhos', 'São Sebastião da Grama', 'Vargem Grande do Sul']
const TIPOS = ['evento', 'manifestacao', 'noticia', 'ciencia', 'cultura', 'ambiente', 'poder_publico', 'outro']

function rules(t) {
  const s = t.toLowerCase()
  const cidade = CITIES.find((c) => s.includes(c.toLowerCase())) ?? ''
  const tipo = /show|festival|feira|oficina|exposi|sarau|cinema|apresenta/.test(s) ? 'evento' : /protesto|manifesta|ato |mobiliza/.test(s) ? 'manifestacao' : /mina|água|agua|nascente|ambient|polui|desmat/.test(s) ? 'ambiente' : /prefeit|câmara|camara|vereador/.test(s) ? 'poder_publico' : 'noticia'
  return { tipo, cidade, tema: '' }
}

function ask(batch) {
  const prompt = `Classifique cada item. Responda SOMENTE um array JSON, sem texto extra, no formato [{"id":"...","tipo":"${TIPOS.join('|')}","cidade":"uma de ${CITIES.join(', ')} ou vazio","tema":"1 a 2 palavras"}].\nItens:\n${batch.map((b) => `${b.id}\t${b.title}`).join('\n')}`
  const out = execFileSync('npx', ['--yes', 'opencode-ai', 'run', '--format', 'json', '-m', MODEL, prompt], { encoding: 'utf8', timeout: 90000, maxBuffer: 1 << 24 })
  // --format json prints one JSON event per line; the answer is the concatenated "text" parts.
  const text = out.split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l) } catch { return null } }).filter((e) => e?.type === 'text').map((e) => e.part?.text ?? '').join('')
  const m = text.match(/\[[\s\S]*\]/)
  if (!m) throw new Error('no json array in model output')
  return JSON.parse(m[0])
}

const items = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const result = {}
let useModel = true
for (let i = 0; i < items.length; i += 20) {
  const batch = items.slice(i, i + 20)
  let got = null
  if (useModel) { try { got = ask(batch) } catch (e) { console.error('opencode failed, using rules:', String(e.message).slice(0, 120)); useModel = false } }
  for (const b of batch) {
    const g = got?.find((x) => x.id === b.id)
    const ok = g && TIPOS.includes(g.tipo)
    result[b.id] = ok ? { tipo: g.tipo, cidade: CITIES.includes(g.cidade) ? g.cidade : rules(b.title).cidade, tema: String(g.tema ?? '').slice(0, 30), by: 'model' } : { ...rules(b.title), by: 'rules' }
  }
}
fs.writeFileSync(process.argv[3] || '/dev/stdout', JSON.stringify(result, null, 1))
