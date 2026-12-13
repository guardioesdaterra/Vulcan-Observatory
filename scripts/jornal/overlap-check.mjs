// Verificador de sobreposição de texto nas edições do Jornal.
// Uso: node scripts/jornal/overlap-check.mjs [arquivo.html ...]  (sem args: todos em public/jornal)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'

const CHROME = ['/opt/google/chrome/google-chrome', 'google-chrome', 'chromium'].find((c) => { try { execFileSync(c, ['--version'], { stdio: 'ignore' }); return true } catch { return false } })

const PROBE = `
window.addEventListener('load', () => {
  const SKIP = new Set(['tape','sh','grain','backdrop'])
  const out = []
  const pages = [...document.querySelectorAll('section.page')]
  const inter = (a, b) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left); const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return (x > 1.5 && y > 1.5) ? { x, y, area: x * y } : null }
  const txt = (el) => { let t = ''; for (const n of el.childNodes) if (n.nodeType === 3) t += n.textContent; return t.trim() }
  pages.forEach((pg, pi) => {
    const pr = pg.getBoundingClientRect()
    const els = [...pg.querySelectorAll('*')].filter((el) => {
      if (SKIP.has(el.className)) return false
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false
      const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false
      if (!txt(el)) return false
      for (const k of el.children) if (txt(k)) return false
      return true
    }).map((el) => ({ el, r: el.getBoundingClientRect(), cls: (typeof el.className === 'string' ? el.className : '') || el.tagName, t: (el.textContent || '').trim().slice(0, 40) }))
    // caixas de linha renderizadas (Range.getClientRects por nó de texto): pega texto impresso
    // por cima de outro texto mesmo quando as caixas dos elementos não se intersectam
    const lines = []
    els.forEach((e, ei) => {
      const tw = document.createTreeWalker(e.el, NodeFilter.SHOW_TEXT)
      let n
      const clips = []
      for (let a = e.el; a && a !== pg; a = a.parentElement) {
        const co = getComputedStyle(a)
        if (/(hidden|clip)/.test(co.overflow + co.overflowX + co.overflowY)) clips.push(a.getBoundingClientRect())
      }
      while ((n = tw.nextNode())) {
        if (!n.textContent.trim()) continue
        const rg = document.createRange(); rg.selectNodeContents(n)
        for (let q of rg.getClientRects()) {
          for (const c of clips) { // texto visível = caixa de linha cortada pelos ancestrais com overflow oculto
            q = { left: Math.max(q.left, c.left), right: Math.min(q.right, c.right), top: Math.max(q.top, c.top), bottom: Math.min(q.bottom, c.bottom) }
          }
          // erode 2.5px top/bottom: glyph boxes, not line-leading boxes (ignores slivers from line-height edges)
          const r = { left: q.left, right: q.right, top: q.top + 2.5, bottom: q.bottom - 2.5 }
          if (r.right - r.left > 1 && r.bottom - r.top > 1) lines.push({ ei, r, t: n.textContent.trim().slice(0, 30) })
        }
      }
    })
    const seenPair = new Set()
    for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
      const L = lines[i], M = lines[j]; if (L.ei === M.ei) continue
      const key = L.ei + '-' + M.ei; if (seenPair.has(key)) continue
      const ov = inter(L.r, M.r); if (!ov) continue
      const a = els[L.ei], b = els[M.ei]
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue
      if (/^(TD|TH)/.test(a.cls) && /^(TD|TH)/.test(b.cls)) continue
      if (a.el.parentElement === b.el.parentElement && !/\babs\b/.test(a.cls) && !/\babs\b/.test(b.cls)) continue
      if ((/ptag/.test(a.cls) && /mega/.test(b.cls)) || (/mega/.test(a.cls) && /ptag/.test(b.cls))) continue // pill acima do título: verificado visualmente, a caixa de linha do Anton sobe além dos glifos
      seenPair.add(key)
      out.push({ page: pi + 1, kind: 'line-line', a: a.cls, b: b.cls, ta: L.t, tb: M.t, ov: Math.round(ov.area) })
    }
    const imgs = [...pg.querySelectorAll('img')].map((el) => ({ el, r: el.getBoundingClientRect() }))
    for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
      const a = els[i], b = els[j]
      const ov = inter(a.r, b.r); if (!ov) continue
      const smaller = Math.min(a.r.width * a.r.height, b.r.width * b.r.height)
      if (ov.area < smaller * 0.12 && ov.y < 4) continue
      const anc = (p, c) => p.el.contains(c.el)
      if (anc(a, b) || anc(b, a)) continue
      // padrões verificados visualmente como não-sobreposição (caixas de métrica de fonte/bordas):
      if (/^(TD|TH)/.test(a.cls) && /^(TD|TH)/.test(b.cls)) continue // células de tabela dividem borda
      if (a.el.parentElement === b.el.parentElement && !/\babs\b/.test(a.cls) && !/\babs\b/.test(b.cls)) continue // irmãos em fluxo (kicker+título, negritos na mesma linha)

      out.push({ page: pi + 1, kind: 'text-text', a: a.cls, b: b.cls, ta: a.t, tb: b.t, ov: Math.round(ov.area) })
    }
    for (const e of els) for (const im of imgs) {
      if (im.el.contains(e.el) || e.el.contains(im.el)) continue
      const pp = (x) => x.el.closest('.pp'); if (pp(e) && pp(e) === pp(im)) continue // legenda dentro do mesmo cartão da foto (verificado)

      const ov = inter(e.r, im.r); if (!ov) continue
      if (ov.area < (e.r.width * e.r.height) * 0.25) continue
      out.push({ page: pi + 1, kind: 'text-img', a: e.cls, ta: e.t, ov: Math.round(ov.area) })
    }
    for (const e of els) {
      if (e.r.bottom > pr.bottom - 2 || e.r.right > pr.right - 0.5 || e.r.left < pr.left - 0.5)
        out.push({ page: pi + 1, kind: 'overflow', a: e.cls, ta: e.t, bottom: Math.round(e.r.bottom - pr.bottom), right: Math.round(e.r.right - pr.right), left: Math.round(pr.left - e.r.left) })
    }
  })
  const pre = document.createElement('pre'); pre.id = 'ovr-out'; pre.textContent = JSON.stringify(out)
  document.body.appendChild(pre)
})
`

const files = process.argv.slice(2).length ? process.argv.slice(2)
  : ['public/jornal', ...readdirSync('public/jornal/cidades', { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join('public/jornal/cidades', e.name))]
    .flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.html')).map((f) => join(d, f)))

let total = 0
for (const f of files) {
  const abs = resolve(f)
  let html = readFileSync(abs, 'utf8')
  html = html.replace('<head>', `<head><base href="file://${dirname(abs)}/">`).replace('</body>', `<script>${PROBE}</script></body>`)
  const tmp = join('/tmp', 'ovr-' + Math.random().toString(36).slice(2) + '.html')
  writeFileSync(tmp, html)
  let dom = ''
  try { dom = execFileSync(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--virtual-time-budget=8000', '--dump-dom', 'file://' + tmp], { maxBuffer: 64 * 1024 * 1024, timeout: 60000 }).toString() } catch (e) { console.log(f, 'ERRO chrome', e.message.slice(0, 120)); continue }
  const m = dom.match(/<pre id="ovr-out">([^]*?)<\/pre>/)
  const res = m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : []
  total += res.length
  if (res.length) {
    console.log(`\n== ${f} (${res.length})`)
    for (const r of res.slice(0, 30)) console.log(' p' + r.page, r.kind, `[${r.a}] "${r.ta}"`, r.b ? `x [${r.b}] "${r.tb}"` : '', r.ov ?? '', r.bottom > 0 ? `bottom+${r.bottom}` : '', r.right > 0 ? `right+${r.right}` : '', r.left > 0 ? `left+${r.left}` : '')
  }
}
console.log(`\nTOTAL: ${total}`)
