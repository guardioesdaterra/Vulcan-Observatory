// Local preview of the e-mail bulletin (no database, sends nothing): node scripts/send-boletim.mjs --kind weekly --sample caldas,andradas
// The real sending runs in the Worker (workers/vulcan-api/boletim.mjs, Cron Trigger, Resend).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { build } from '../workers/vulcan-api/boletim.mjs'
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1] }
const kind = arg('kind') === 'monthly' ? 'monthly' : 'weekly'
const slugs = String(arg('sample') || 'caldas').split(',')
const load = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return null } }
const data = { dam: load('public/data/dam-board.json'), cities: Object.fromEntries(slugs.map((s) => [s, load(`public/data/municipios/${s}.json`)])) }
const m = build({ email: 'leitor@example.org', home: slugs[0], visits: slugs.slice(1), unsub_token: 'a'.repeat(64) }, kind, data)
mkdirSync('/tmp/boletim-preview', { recursive: true }); writeFileSync('/tmp/boletim-preview/preview.html', m.html)
console.log(m.subject, `(${m.total} items)`); console.log(m.text.slice(0, 1500))
