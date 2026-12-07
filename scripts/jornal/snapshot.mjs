#!/usr/bin/env node
// Uso: node scripts/jornal/snapshot.mjs [--data public/data] [--root jornal] [--date AAAA-MM-DD]
// Escreve jornal/snapshots/DATA.json, jornal/diffs/DATA.json, jornal/state.json (+ state.prev.json),
// jornal/series.json e uma linha em jornal/CHANGELOG.md. Idempotente no mesmo dia.
import { mkdirSync, writeFileSync, existsSync, readFileSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { loadData, computeSnapshot, itemState, diffStates, diffMetrics, diffBreakdown, listSnapshots, readJson, fmt, sign, ymd } from './lib.mjs'

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d }
export function runSnapshot({ dataDir, root, date }) {
  mkdirSync(join(root, 'snapshots'), { recursive: true }); mkdirSync(join(root, 'diffs'), { recursive: true })
  const d = loadData(dataDir)
  const snap = computeSnapshot(d, date)
  const state = itemState(d)
  const statePath = join(root, 'state.json'), prevPath = join(root, 'state.prev.json')
  const cur = readJson(root, 'state.json', null)
  if (cur && cur.as_of && cur.as_of < date) copyFileSync(statePath, prevPath)
  const prevState = readJson(root, 'state.prev.json', null)
  const prevDate = prevState && prevState.as_of
  const stateDiff = prevState ? diffStates(prevState.items, state) : null
  const prevSnap = listSnapshots(root).filter((s) => s.as_of < date).pop() || null
  const diff = {
    schema: 1, as_of: date, since: prevSnap ? prevSnap.as_of : null,
    first: !prevSnap,
    metrics: diffMetrics(prevSnap && prevSnap.metrics, snap.metrics),
    breakdowns: Object.fromEntries(Object.keys(snap.breakdowns).map((k) => [k, diffBreakdown(prevSnap && prevSnap.breakdowns[k], snap.breakdowns[k])])),
    items: stateDiff,
  }
  writeFileSync(statePath, JSON.stringify({ as_of: date, items: state }))
  writeFileSync(join(root, 'snapshots', `${date}.json`), JSON.stringify(snap, null, 1))
  writeFileSync(join(root, 'diffs', `${date}.json`), JSON.stringify(diff))
  const series = listSnapshots(root).map((s) => ({ as_of: s.as_of, ...s.metrics }))
  writeFileSync(join(root, 'series.json'), JSON.stringify({ updated: date, series }, null, 1))
  appendChangelog(root, date, snap, diff)
  return { snap, diff }
}

function appendChangelog(root, date, snap, diff) {
  const p = join(root, 'CHANGELOG.md')
  const head = '# Jornal do Vulcão: registro diário de mudanças\n\nGerado por scripts/jornal/snapshot.mjs. Uma seção por dia, só dados já públicos no site.\n\n'
  let txt = existsSync(p) ? readFileSync(p, 'utf8') : head
  txt = txt.replace(new RegExp(`## ${date}[\\s\\S]*?(?=\\n## |$)`), '').trimEnd() + '\n'
  const M = diff.metrics
  const lines = [`\n## ${date}`, '']
  lines.push(`- Processos ANM: ${fmt(snap.metrics.processos)}${M.processos.delta != null ? ` (${sign(M.processos.delta)} desde ${diff.since})` : ' (primeiro registro)'}`)
  for (const k of ['terras_raras', 'agentes', 'lugares', 'noticias', 'posts', 'pnab_links']) {
    const m = M[k]; if (m && m.delta) lines.push(`- ${k.replace('_', ' ')}: ${fmt(m.to)} (${sign(m.delta)})`)
  }
  const it = diff.items
  if (it) {
    const pr = it.processos
    if (pr.added.length || pr.removed.length || pr.changed.length) lines.push(`- Processos: ${pr.added.length} novos, ${pr.removed.length} saíram, ${pr.changed.length} mudaram de fase`)
    if (it.noticias.added.length) lines.push(`- Notícias novas: ${it.noticias.added.length}`)
  }
  writeFileSync(p, txt + lines.join('\n') + '\n')
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const date = arg('date', ymd(new Date(Date.now() - 3 * 3600e3)))
  const r = runSnapshot({ dataDir: arg('data', 'public/data'), root: arg('root', 'jornal'), date })
  console.log(`snapshot ${date}: processos=${r.snap.metrics.processos} noticias=${r.snap.metrics.noticias} (since ${r.diff.since || '-'})`)
}
