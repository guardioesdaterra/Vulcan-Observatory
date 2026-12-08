// Fundos do Jornal do Vulcão: metade das páginas no modo escuro (céu estrelado), metade no claro
// (dia, com campos, colinas e curvas de nível). Tudo desenhado em vetor, sem imagens, com grão por cima.
import { rng } from './collage.mjs'

const W = 794, H = 1123
const f = (n) => n.toFixed(1)
const INK = '#0e0e0c', PAPER = '#efeae2', ORG = '#ff4b1f', YEL = '#ffd23f', GRN = '#1f7a4d'

// estrela de 4 pontas, marca deliberada
const star4 = (x, y, r) => `M${f(x)} ${f(y - r)}Q${f(x + r * .14)} ${f(y - r * .14)} ${f(x + r)} ${f(y)}Q${f(x + r * .14)} ${f(y + r * .14)} ${f(x)} ${f(y + r)}Q${f(x - r * .14)} ${f(y + r * .14)} ${f(x - r)} ${f(y)}Q${f(x - r * .14)} ${f(y - r * .14)} ${f(x)} ${f(y - r)}Z`

function ringsMandala(cx, cy, R, n, stroke, op, sw = 1.1) {
  let d = ''
  for (let i = 1; i <= n; i++) { const r = (R * i) / n; d += `<circle cx="${cx}" cy="${cy}" r="${f(r)}" fill="none" stroke="${stroke}" stroke-opacity="${op}" stroke-width="${sw}" ${i % 3 === 0 ? 'stroke-dasharray="2 5"' : ''}/>` }
  let rays = ''
  for (let a = 0; a < 48; a++) { const t = (a / 48) * Math.PI * 2; rays += `M${f(cx + Math.cos(t) * R * .18)} ${f(cy + Math.sin(t) * R * .18)}L${f(cx + Math.cos(t) * R)} ${f(cy + Math.sin(t) * R)}` }
  return d + `<path d="${rays}" stroke="${stroke}" stroke-opacity="${op * .8}" stroke-width=".7" fill="none"/>`
}

// faixa orgânica: ondas arredondadas alternadas (divider integrado, sem corte reto)
function zigzag(y, h, w, c1, c2, step = 26) {
  const wave = (dy, ph) => { let d = `M-20 ${f(y + dy)}`; for (let x = -20; x < w + 40; x += step) d += `Q${f(x + step / 2)} ${f(y + dy + (ph ? -h : h) * .9)} ${f(x + step)} ${f(y + dy)}`; return d }
  return `<path d="${wave(0, 0)}L${w + 20} ${f(y + h + 14)}L-20 ${f(y + h + 14)}Z" fill="${c1}"/><path d="${wave(h * .55, 1)}L${w + 20} ${f(y + h + 14)}L-20 ${f(y + h + 14)}Z" fill="${c2}"/>`
}
// barra de rodapé com topo curvo (entra no cenário em vez de cortar)
function footBar(c) {
  return `<path d="M0 ${H}L0 ${H - 15}Q${W / 2} ${H - 26} ${W} ${H - 15}L${W} ${H}Z" fill="${c}"/>`
}

export function darkSky(seed) {
  const r = rng(seed * 977 + 13)
  let s1 = '', s2 = '', s3 = '', big = ''
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H * .9; const k = r(); if (k < .72) s1 += `M${f(x)} ${f(y)}h0`; else if (k < .93) s2 += `M${f(x)} ${f(y)}h0`; else s3 += `M${f(x)} ${f(y)}h0` }
  for (let i = 0; i < 16; i++) big += star4(r() * W, r() * H * .85, 5 + r() * 9)
  // constelações: linhas finas ligando estrelas grandes
  let con = ''; let px = r() * W, py = 120 + r() * 300
  for (let i = 0; i < 6; i++) { const nx = px + (r() - .3) * 150, ny = py + (r() - .5) * 120; con += `M${f(px)} ${f(py)}L${f(nx)} ${f(ny)}`; big += star4(nx, ny, 6 + r() * 3); px = nx; py = ny }
  const mx = 140 + r() * 520, my = 180 + r() * 220
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
  <rect width="${W}" height="${H}" fill="#0a0912"/>
  ${ringsMandala(mx, my, 330, 14, YEL, .16)}
  ${ringsMandala(W - mx * .4, H - 260, 240, 10, ORG, .2)}
  <path d="${s1}" stroke="#efeae2" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>
  <path d="${s2}" stroke="#efeae2" stroke-width="2.8" stroke-linecap="round"/>
  <path d="${s3}" stroke="${YEL}" stroke-width="3.6" stroke-linecap="round"/>
  <path d="${con}" stroke="${YEL}" stroke-width=".9" stroke-opacity=".7" fill="none" stroke-dasharray="3 4"/>
  <path d="${big}" fill="#efeae2"/>
  ${zigzag(H - 70, 52, W, ORG, '#161224')}
  ${footBar(YEL)}
</svg>`
}

export function dayFields(seed) {
  const r = rng(seed * 811 + 7)
  // sol: raios e círculos concêntricos
  const sx = 600 + r() * 120, sy = 70 + r() * 30
  let rays = ''
  for (let a = 0; a < 36; a++) { const t = (a / 36) * Math.PI * 2; rays += `M${f(sx + Math.cos(t) * 52)} ${f(sy + Math.sin(t) * 52)}L${f(sx + Math.cos(t) * (a % 2 ? 110 : 150))} ${f(sy + Math.sin(t) * (a % 2 ? 110 : 150))}` }
  // estrelas de dia: marcas pequenas escuras
  let st = ''
  for (let i = 0; i < 34; i++) st += star4(r() * W, 30 + r() * 420, 3 + r() * 4)
  // colinas em faixas: cada faixa com sulcos paralelos que seguem a curva (campo arado) e curvas de nível
  let hills = ''
  const bands = 6, top = 470
  for (let b = 0; b < bands; b++) {
    const y0 = top + b * ((H - top) / bands), ph = r() * 6, amp = 24 + r() * 26, fq = .006 + r() * .006
    const curve = (dy) => { let d = ''; for (let x = -10; x <= W + 10; x += 14) d += `${x === -10 ? 'M' : 'L'}${f(x)} ${f(y0 + dy + Math.sin(x * fq + ph) * amp)}`; return d }
    const fill = [GRN, '#efeae2', '#d6c25a', GRN, '#efeae2', INK][b % 6]
    hills += `<path d="${curve(0)}L${W + 10} ${H}L-10 ${H}Z" fill="${fill}"/>`
    const line = fill === INK || fill === GRN ? PAPER : INK
    const sp = 7 + (b % 3) * 2
    let fur = ''
    for (let k = 1; k * sp < (H - top) / bands - 4; k++) fur += curve(k * sp)
    hills += `<path d="${fur}" fill="none" stroke="${line}" stroke-width="${b % 2 ? 1.1 : .8}" stroke-opacity=".85"/>`
    hills += `<path d="${curve(0)}" fill="none" stroke="${INK}" stroke-width="2.4"/>`
  }
  // água: ondas no topo da faixa final e geometria de azulejo
  let wave = ''
  for (let k = 0; k < 4; k++) { let d = ''; for (let x = 0; x <= W; x += 10) d += `${x ? 'L' : 'M'}${x} ${f(H - 60 + k * 11 + Math.sin(x * .05 + k) * 4)}`; wave += `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="1.4"/>` }
  // vegetação: palmas/folhas simples (losangos) em linha na colina do meio
  let leaf = ''
  for (let i = 0; i < 22; i++) { const x = r() * W, y = top + 40 + r() * 330, s = 5 + r() * 7; leaf += `M${f(x)} ${f(y)}Q${f(x + s)} ${f(y - s * 1.6)} ${f(x)} ${f(y - s * 3)}Q${f(x - s)} ${f(y - s * 1.6)} ${f(x)} ${f(y)}Z` }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  ${ringsMandala(sx, sy, 190, 9, INK, .16, 1)}
  <circle cx="${f(sx)}" cy="${f(sy)}" r="46" fill="${YEL}" stroke="${INK}" stroke-width="3"/>
  <path d="${rays}" stroke="${INK}" stroke-width="2" fill="none" stroke-opacity=".3"/>
  <path d="${st}" fill="${INK}"/>
  ${zigzag(top - 40, 34, W, INK, ORG, 30)}
  ${hills}
  <path d="${leaf}" fill="${INK}" opacity=".9"/>
  ${wave}
  ${footBar(ORG)}
</svg>`
}

// aplica o fundo a cada página: índices pares escuros, ímpares claros (metade e metade)
export function decorate(pages, seed = 1) {
  return pages.map((p, i) => {
    // página de cartaz (.post): sem cenário vetorial, só o grão por cima do preto
    if (p.startsWith('<section class="page post">')) return p.replace('<section class="page post">', '<section class="page post"><div class="bd"></div>')
    const dark = i % 2 === 0
    const svg = dark ? darkSky(seed * 31 + i) : dayFields(seed * 31 + i)
    return p.replace('<section class="page">', `<section class="page ${dark ? 'dk' : 'lt'}"><div class="bd">${svg}</div>`)
  })
}

export const BACKDROP_CSS = (grain) => `
@media screen {
  body { padding: 22px 0 }
  .page { border-radius: 18px; margin: 0 auto 26px; box-shadow: 0 10px 34px rgba(14,14,12,.28) }
}
@media screen and (max-width: 820px) {
  body { padding: 10px 0 }
  .page { border-radius: 12px; margin-bottom: 16px }
  html, body { overflow-x: hidden }
  .page { transform: scale(calc(100vw / 794px)); transform-origin: top left; margin-bottom: calc((100vw - 794px) * 1.41436); margin-right: calc(100vw - 794px) }
}
.bd { position: absolute; inset: 0; z-index: 0 } .bd svg { position: absolute; inset: 0; display: block }
.bd::after { content: ''; position: absolute; inset: 0; background: url(data:image/png;base64,${grain}) }
.folio { bottom: 28px !important } .folio span { padding: 4px 7px 3px }
.page.dk .folio span { background: #0a0912; color: #efeae2; border: 1px solid #efeae2 } .page.dk::before { background: none }
.page.lt .folio span { background: #efeae2; color: #0e0e0c; border: 1px solid #0e0e0c }
.page.dk > .abs.lbl, .page.dk > .abs.ital { color: #efeae2 }
`
