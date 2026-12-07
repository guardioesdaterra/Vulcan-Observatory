#!/usr/bin/env node
// Reconstrói snapshots antigos a partir do histórico do git (um por dia, último commit do dia em public/data).
// Uso: node scripts/jornal/backfill.mjs [--root jornal]   (precisa de clone com histórico: fetch-depth 0)
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runSnapshot } from './snapshot.mjs'

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d }
const root = arg('root', 'jornal')
const out = execFileSync('git', ['log', '--reverse', '--format=%H %cd', '--date=format:%Y-%m-%d', '--', 'public/data'], { encoding: 'utf8' }).trim().split('\n')
const byDay = {}
for (const l of out) { const [sha, day] = l.split(' '); byDay[day] = sha }
const today = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10)
for (const [day, sha] of Object.entries(byDay)) {
  if (day >= today) continue
  if (existsSync(join(root, 'snapshots', `${day}.json`))) continue
  const tmp = mkdtempSync(join(tmpdir(), 'jornal-'))
  try {
    execFileSync('bash', ['-c', `git archive ${sha} public/data | tar -x -C ${tmp}`])
    const r = runSnapshot({ dataDir: join(tmp, 'public/data'), root, date: day })
    console.log(`backfill ${day} @${sha.slice(0, 7)} processos=${r.snap.metrics.processos}`)
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}
