// Peças de colagem de rua: papel rasgado, fita, meio-tom, grão, adesivos. Só vetor e CSS (PDF leve).
import { deflateSync } from 'node:zlib'

export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) }

// Borda rasgada: polígono em % com serrilhado nos quatro lados.
export function tornClip(seed, amp = 1.1, step = 3.4) {
  const r = rng(seed), p = []
  for (let x = 0; x <= 100; x += step * (0.6 + r() * 0.8)) p.push([x, r() * amp])
  for (let y = 0; y <= 100; y += step * (0.6 + r() * 0.8)) p.push([100 - r() * amp, y])
  for (let x = 100; x >= 0; x -= step * (0.6 + r() * 0.8)) p.push([x, 100 - r() * amp])
  for (let y = 100; y >= 0; y -= step * (0.6 + r() * 0.8)) p.push([r() * amp, y])
  return `polygon(${p.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(',')})`
}

// Uma peça: sombra dura em preto + papel rasgado + fita opcional.
export function scrap(html, { seed = 1, rot = 0, bg = '#f6f2ea', style = '', cls = '', tape = 0, tapeLeft = null, shadow = 5, amp = 1.1, pad = 14 } = {}) {
  const clip = tornClip(seed, amp)
  const r = rng(seed * 7)
  const tapes = Array.from({ length: tape }, (_, i) => {
    const left = tapeLeft != null && i === 0 ? tapeLeft : i % 2 ? 62 + r() * 24 : 4 + r() * 24, rt = (r() - 0.5) * 24
    return `<i class="tape" style="left:${left.toFixed(0)}%;top:-9px;transform:rotate(${rt.toFixed(1)}deg)"></i>`
  }).join('')
  return `<div class="scrap ${cls}" style="transform:rotate(${rot}deg);${style}"><div class="sh" style="clip-path:${clip};transform:translate(${shadow}px,${shadow}px)"></div><div class="pp" style="clip-path:${clip};background:${bg};padding:${pad}px">${html}</div>${tapes}</div>`
}

// Textura de grão: PNG de ruído em tom de papel, embutido em base64.
function crc32(buf) { let c, crc = ~0; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c } return ~crc >>> 0 }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]) }
export function grainPng(size = 160, seed = 3) {
  const r = rng(seed), raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; for (let x = 0; x < size; x++) { const o = y * (size * 4 + 1) + 1 + x * 4, v = r() < 0.5 ? 20 : 255; raw[o] = raw[o + 1] = raw[o + 2] = v; raw[o + 3] = Math.floor(r() * (v < 100 ? 34 : 24)) } }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]).toString('base64')
}

export const CSS = (fontFaces, grain) => `
${fontFaces}
@page { size: 210mm 297mm; margin: 0 }
* { box-sizing: border-box; margin: 0 }
html, body { background: #d9d3c7 }
body { text-rendering: geometricPrecision; font-kerning: normal; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-family: 'Inter Tight Variable', 'Inter Tight', sans-serif; color: #0e0e0c; font-size: 11px; line-height: 1.38 }
.page { width: 794px; height: 1123px; position: relative; overflow: hidden; page-break-after: always; break-after: page; background: #efeae2 url(data:image/png;base64,${grain}); }
.page:last-child { page-break-after: auto; break-after: auto }
.page::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, transparent 49.7%, rgba(14,14,12,.07) 50%, transparent 50.4%), linear-gradient(0deg, transparent 66.5%, rgba(14,14,12,.05) 66.7%, transparent 67.2%); pointer-events: none; z-index: 50 }
.abs { position: absolute }
.scrap { position: relative }
.scrap .sh { position: absolute; inset: 0; background: #0e0e0c }
.scrap .pp { position: relative; height: 100% }
.tape { position: absolute; width: 74px; height: 22px; background: rgba(255,210,63,.82); border-left: 2px dotted rgba(14,14,12,.25); border-right: 2px dotted rgba(14,14,12,.25); z-index: 3 }
.anton { font-family: 'Anton', Impact, sans-serif; text-transform: uppercase; letter-spacing: .005em; line-height: .92; font-weight: 400 }
.serif { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400 }
.ital { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-weight: 400 }
.lbl { font-weight: 700; font-size: 8.5px; letter-spacing: .14em; text-transform: uppercase }
.mut { color: #6d675d }
.acc { color: #ff4b1f }
.hl { background: linear-gradient(180deg, transparent 52%, #ffd23f 52%, #ffd23f 92%, transparent 92%); padding: 0 2px }
.ransom span { display: inline-block; padding: 2px 7px 1px; margin: 0 3px 5px 0; box-shadow: 2px 2px 0 #0e0e0c }
.stamp { display: inline-block; border: 3px solid currentColor; padding: 3px 9px; font: 400 15px/1 'Anton'; text-transform: uppercase; letter-spacing: .06em; transform: rotate(-6deg) }
.pillb { display: inline-block; font: 800 9px/1 'Inter Tight Variable'; letter-spacing: .06em; padding: 3px 6px; background: #0e0e0c; color: #efeae2 }
.pillb.up { background: #ff4b1f; color: #0e0e0c } .pillb.eq { background: transparent; color: #0e0e0c; border: 1.5px solid #0e0e0c; padding: 1.5px 5px }
.pillb.nd { background: #c9c2b4; color: #0e0e0c }
.ht { position: relative; overflow: hidden; background: #0e0e0c }
.ht img { display: block; width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) contrast(1.35) brightness(1.05); mix-blend-mode: normal }
.ht::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at center, #ff4b1f 0 38%, transparent 40%) 0 0/5px 5px; mix-blend-mode: multiply; opacity: .55 }
.ht.color img { filter: none } .ht.color::after { opacity: .0 }
.cap { font-size: 7.5px; letter-spacing: .04em; line-height: 1.3; color: #3a3731; margin-top: 3px }
table.t { width: 100%; border-collapse: collapse; font-size: 9.5px }
table.t th { text-align: left; font: 700 7.5px/1 'Inter Tight Variable'; letter-spacing: .13em; text-transform: uppercase; padding: 4px 4px 5px; border-bottom: 2px solid #0e0e0c }
table.t td { padding: 3.5px 4px; border-bottom: 1px solid rgba(14,14,12,.22); vertical-align: top }
a { color: inherit; text-decoration: none }
.rule { height: 4px; background: #0e0e0c; margin: 6px 0; border-radius: 4px } .rule.thin { height: 1.5px; border-radius: 2px }
.folio { position: absolute; bottom: 16px; left: 28px; right: 28px; display: flex; justify-content: space-between; font: 700 8px/1 'Inter Tight Variable'; letter-spacing: .14em; text-transform: uppercase; z-index: 60 }
`
