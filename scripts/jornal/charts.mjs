// Gráficos SVG do Jornal. Sem dependências. Estilo: traço grosso de tinta, rótulos em caixa alta, pílulas pretas.
export const C = { ink: '#0e0e0c', paper: '#efeae2', acc: '#ff4b1f', green: '#1f7a4d', yellow: '#ffd23f', mut: '#6d675d', hair: '#c9c2b4', blue: '#2b3ad8' }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const nf = (n) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
const dm = (s) => { const [, m, d] = String(s).slice(0, 10).split('-'); return `${d}/${m}` }
const tx = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-family="Inter Tight Variable, sans-serif" font-weight="${o.w || 600}" font-size="${o.s || 9}" letter-spacing="${o.ls ?? 0.6}" fill="${o.fill || C.ink}" text-anchor="${o.a || 'start'}" ${o.rot ? `transform="rotate(${o.rot} ${x} ${y})"` : ''}>${esc(t)}</text>`
const pill = (x, y, t, bg = C.ink, fg = C.paper, a = 'start') => {
  const w = String(t).length * 6.2 + 10
  const rx = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x
  return `<rect x="${rx}" y="${y - 11}" width="${w}" height="15" fill="${bg}"/>${tx(rx + w / 2, y, t, { fill: fg, a: 'middle', s: 9, w: 700 })}`
}

// Séries no tempo. series: [{label,color,points:[[AAAA-MM-DD, valor]...], dash?}]
export function lineChart({ series, w = 360, h = 200, yMin = null, area = true, xLabelEvery = null, endLabels = true }) {
  const pad = { l: 40, r: 56, t: 14, b: 26 }
  const all = series.flatMap((s) => s.points).filter((p) => p[1] != null)
  if (!all.length) return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${tx(w / 2, h / 2, 'sem dados no período', { a: 'middle', fill: C.mut })}</svg>`
  const dates = [...new Set(all.map((p) => p[0]))].sort()
  const t0 = Date.parse(dates[0]), t1 = Date.parse(dates[dates.length - 1])
  const X = (d) => pad.l + (dates.length === 1 || t1 === t0 ? (w - pad.l - pad.r) / 2 : ((Date.parse(d) - t0) / (t1 - t0)) * (w - pad.l - pad.r))
  let lo = yMin ?? Math.min(...all.map((p) => p[1])), hi = Math.max(...all.map((p) => p[1]))
  if (yMin == null && lo > 0 && lo === hi) lo = 0
  if (yMin == null) lo = Math.min(lo, 0) === 0 && lo < hi * 0.6 ? 0 : lo
  if (hi === lo) hi = lo + 1
  const Y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * (h - pad.t - pad.b)
  let g = ''
  for (let i = 0; i <= 4; i++) {
    const v = lo + ((hi - lo) * i) / 4, y = Y(v)
    g += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y}" y2="${y}" stroke="${C.ink}" stroke-opacity="${i ? 0.14 : 0.6}" stroke-width="${i ? 0.8 : 1.4}" ${i ? 'stroke-dasharray="2 3"' : ''}/>${tx(pad.l - 6, y + 3, nf(v), { a: 'end', s: 8, fill: C.mut, w: 500 })}`
  }
  const every = xLabelEvery || Math.max(1, Math.ceil(dates.length / 6))
  dates.forEach((d, i) => { if (i % every === 0 || i === dates.length - 1) g += tx(X(d), h - 8, dm(d), { a: 'middle', s: 8, fill: C.mut, w: 500 }) })
  series.forEach((s) => {
    const pts = s.points.filter((p) => p[1] != null)
    if (!pts.length) return
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ')
    if (area && pts.length > 1) g += `<path d="${d} L${X(pts[pts.length - 1][0])},${Y(lo)} L${X(pts[0][0])},${Y(lo)} Z" fill="${s.color}" fill-opacity="0.16"/>`
    if (pts.length > 1) g += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="square" ${s.dash ? 'stroke-dasharray="6 4"' : ''}/>`
    if (pts.length <= 40) pts.forEach((p) => { g += `<rect x="${X(p[0]) - 3.5}" y="${Y(p[1]) - 3.5}" width="7" height="7" fill="${C.paper}" stroke="${s.color}" stroke-width="2"/>` })
    const last = pts[pts.length - 1]
    if (endLabels) g += pill(Math.min(X(last[0]) + 8, w - 4), Y(last[1]) + 3, nf(last[1]), s.color, s.color === C.yellow ? C.ink : C.paper)
  })
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`
}

// Barras horizontais. items: [[rótulo, valor, delta?]]
export function barsH({ items, w = 360, rowH = 20, color = C.ink, hi = 0, labelW = 118, max = null, deltas = false }) {
  const h = items.length * rowH + 6
  const m = max ?? Math.max(1, ...items.map((i) => i[1]))
  const bw = w - labelW - 70
  let g = ''
  items.forEach((it, i) => {
    const y = i * rowH + 3, len = Math.max(2, (it[1] / m) * bw)
    const lab = String(it[0]).length > 21 ? String(it[0]).slice(0, 20) + '…' : it[0]
    g += tx(labelW - 6, y + 12, String(lab).toUpperCase(), { a: 'end', s: 8, w: 600 })
    g += `<rect x="${labelW}" y="${y + 2}" width="${len}" height="${rowH - 7}" fill="${i < (hi || 0) ? C.acc : color}"/>`
    g += tx(labelW + len + 5, y + 12, nf(it[1]), { s: 9.5, w: 800 })
    if (deltas && it[2]) g += pill(w - 2, y + 12, (it[2] > 0 ? '+' : '−') + nf(Math.abs(it[2])), it[2] > 0 ? C.acc : C.ink, C.paper, 'end')
  })
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`
}

// Entradas e saídas por dia. days: [{date, added, removed}]
export function diffBars({ days, w = 360, h = 160 }) {
  const pad = { l: 36, r: 8, t: 12, b: 24 }
  const mx = Math.max(1, ...days.map((d) => Math.max(d.added, d.removed)))
  const mid = pad.t + (h - pad.t - pad.b) / 2, half = (h - pad.t - pad.b) / 2 - 4
  const bw = Math.min(26, ((w - pad.l - pad.r) / days.length) * 0.62), step = (w - pad.l - pad.r) / days.length
  let g = `<line x1="${pad.l}" x2="${w - pad.r}" y1="${mid}" y2="${mid}" stroke="${C.ink}" stroke-width="1.6"/>`
  g += tx(pad.l - 5, pad.t + 8, '+' + nf(mx), { a: 'end', s: 8, fill: C.acc, w: 700 }) + tx(pad.l - 5, h - pad.b - 2, '−' + nf(mx), { a: 'end', s: 8, w: 700 })
  days.forEach((d, i) => {
    const x = pad.l + i * step + (step - bw) / 2
    const ha = (d.added / mx) * half, hr = (d.removed / mx) * half
    if (d.added) g += `<rect x="${x}" y="${mid - ha}" width="${bw}" height="${ha}" fill="${C.acc}"/>` + tx(x + bw / 2, mid - ha - 3, d.added, { a: 'middle', s: 8, w: 800 })
    if (d.removed) g += `<rect x="${x}" y="${mid}" width="${bw}" height="${hr}" fill="${C.ink}"/>` + tx(x + bw / 2, mid + hr + 10, d.removed, { a: 'middle', s: 8, w: 800 })
    if (!d.added && !d.removed) g += `<rect x="${x}" y="${mid - 1.5}" width="${bw}" height="3" fill="${C.green}"/>`
    g += tx(x + bw / 2, h - 8, dm(d.date), { a: 'middle', s: 8, fill: C.mut, w: 500 })
  })
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`
}

// Antes e depois por categoria (haltere). items: [{key, from, to}]
export function dumbbell({ items, w = 360, rowH = 22, labelW = 118 }) {
  const h = items.length * rowH + 14
  const m = Math.max(1, ...items.flatMap((i) => [i.from, i.to]))
  const bw = w - labelW - 54
  const X = (v) => labelW + (v / m) * bw
  let g = ''
  items.forEach((it, i) => {
    const y = i * rowH + 14
    const lab = String(it.key).length > 21 ? String(it.key).slice(0, 20) + '…' : it.key
    g += tx(labelW - 6, y + 3, String(lab).toUpperCase(), { a: 'end', s: 8 })
    g += `<line x1="${labelW}" x2="${labelW + bw}" y1="${y}" y2="${y}" stroke="${C.ink}" stroke-opacity=".15" stroke-dasharray="2 3"/>`
    g += `<line x1="${X(it.from)}" x2="${X(it.to)}" y1="${y}" y2="${y}" stroke="${it.to >= it.from ? C.acc : C.ink}" stroke-width="4"/>`
    g += `<circle cx="${X(it.from)}" cy="${y}" r="4.5" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><circle cx="${X(it.to)}" cy="${y}" r="5" fill="${C.ink}"/>`
    g += tx(X(Math.max(it.from, it.to)) + 9, y + 3, nf(it.to) + (it.to !== it.from ? ` (${it.to > it.from ? '+' : '−'}${nf(Math.abs(it.to - it.from))})` : ''), { s: 8.5, w: 800 })
  })
  g += tx(labelW, 8, '○ antes   ● agora', { s: 7.5, fill: C.mut, w: 600 })
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`
}

// Mapa de pontos (lon/lat plano). dots: [{lon,lat,r,c}] labels: [{lon,lat,t}]
export function dotMap({ dots, labels = [], w = 360, h = 300, bbox = null, dark = false, frame = true, grid = true, labelPos = 'point' }) {
  const xs = dots.map((d) => d.lon).concat(labels.map((l) => l.lon)), ys = dots.map((d) => d.lat).concat(labels.map((l) => l.lat))
  const b = bbox || [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  const kx = Math.cos((((b[1] + b[3]) / 2) * Math.PI) / 180)
  const spanX = (b[2] - b[0]) * kx, spanY = b[3] - b[1], pad = 14
  const s = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY)
  const ox = (w - spanX * s) / 2, oy = (h - spanY * s) / 2
  const X = (lon) => ox + (lon - b[0]) * kx * s, Y = (lat) => oy + (b[3] - lat) * s
  const fr = dark ? C.paper : C.ink
  let g = frame ? `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="none" stroke="${fr}" stroke-opacity="${dark ? 0.3 : 1}" stroke-width="1.5"/>` : ''
  if (grid) for (let i = 1; i < 4; i++) g += `<line x1="${(w * i) / 4}" x2="${(w * i) / 4}" y1="0" y2="${h}" stroke="${fr}" stroke-opacity=".08"/><line y1="${(h * i) / 4}" y2="${(h * i) / 4}" x1="0" x2="${w}" stroke="${fr}" stroke-opacity=".08"/>`
  dots.forEach((d) => { g += `<circle cx="${X(d.lon).toFixed(1)}" cy="${Y(d.lat).toFixed(1)}" r="${d.r || 2}" fill="${d.c || C.ink}" fill-opacity="${d.o ?? 0.55}"/>` })
  labels.forEach((l, i) => {
    const x = X(l.lon), y = Y(l.lat)
    g += `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="${C.yellow}" stroke="${dark ? C.paper : C.ink}" stroke-width="1.5"/>`
    if (labelPos === 'corner') { if (i === 0) g += pill(7, 17, String(l.t).toUpperCase(), dark ? C.paper : C.ink, dark ? C.ink : C.paper) }
    else g += pill(x + 7, y + 3, String(l.t).toUpperCase(), dark ? C.paper : C.ink, dark ? C.ink : C.paper)
  })
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`
}

// Colunas mensais (clima). items: [{label, v}]
export function columns({ items, w = 360, h = 120, color = C.blue, unit = '' }) {
  const pad = { l: 30, r: 4, t: 8, b: 18 }
  const m = Math.max(1, ...items.map((i) => i.v))
  const step = (w - pad.l - pad.r) / items.length, bw = Math.max(2, step * 0.7)
  let g = `<line x1="${pad.l}" x2="${w - pad.r}" y1="${h - pad.b}" y2="${h - pad.b}" stroke="${C.ink}" stroke-width="1.4"/>` + tx(pad.l - 4, pad.t + 6, nf(m) + unit, { a: 'end', s: 8, fill: C.mut })
  items.forEach((it, i) => {
    const x = pad.l + i * step + (step - bw) / 2, bh = (it.v / m) * (h - pad.t - pad.b)
    g += `<rect x="${x}" y="${h - pad.b - bh}" width="${bw}" height="${bh}" fill="${color}"/>`
    if (i % Math.ceil(items.length / 8) === 0) g += tx(x + bw / 2, h - 5, it.label, { a: 'middle', s: 7.5, fill: C.mut, w: 500 })
  })
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`
}
