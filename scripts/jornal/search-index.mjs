// Build a text-only index from the editions listed in the public Jornal manifests.
// PDF results link to the original page. Structured data, where published, links
// to its own edition JSON instead of implying a headline was printed in the PDF.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const segment = (s) => String(s || '').replace(/\s+/gu, ' ').trim()
const filename = (name, ext) => typeof name === 'string' && new RegExp(`^jornal-vulcao-[a-z0-9-]+\\.${ext}$`).test(name)

export function editionDataText(data) {
  const featured = data.featured ? [data.featured.title, data.featured.relato] : []
  return [...new Set([...featured, ...data.items.map((item) => item.title)].map(segment).filter(Boolean))]
}

export async function pdfPages(path) {
  const task = getDocument({ data: new Uint8Array(await readFile(path)), isEvalSupported: false, useSystemFonts: true, disableFontFace: true })
  try {
    const pdf = await task.promise
    const pages = []
    for (let page = 1; page <= pdf.numPages; page++) {
      const { items } = await (await pdf.getPage(page)).getTextContent({ disableNormalization: true })
      let line = '', previous
      const lines = []
      const flush = () => { if (segment(line)) lines.push(segment(line)); line = ''; previous = undefined }
      for (const item of items) {
        if (!('str' in item)) continue
        const [a, b, , , x, y] = item.transform
        if (Math.abs(b) > Math.abs(a) * 0.25) continue // decorative vertical text
        if (previous && (Math.abs(y - previous.y) > 4 || x - previous.end > 14 || x < previous.x - 4)) flush()
        line += item.str
        previous = { x, y, end: x + item.width }
        if (item.hasEOL) flush()
      }
      flush()
      if (lines.length) pages.push({ page, lines })
    }
    if (pages.length !== pdf.numPages) throw new Error(`Edition has pages without extractable text: ${path}`)
    return pages
  } finally { await task.destroy() }
}

export async function buildSearchIndex(publicDir, out) {
  const regional = await readJson(resolve(publicDir, 'jornal/index.json'))
  const municipal = await readJson(resolve(publicDir, 'jornal/cidades/index.json'))
  const input = [
    ...regional.issues.map((issue) => ({ issue, dir: 'jornal/' })),
    ...municipal.cities.flatMap(({ slug, name, issues }) => {
      if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('Invalid Jornal municipality slug')
      return issues.map((issue) => ({ issue, city: name, dir: `jornal/cidades/${slug}/` }))
    }),
  ]
  const issues = []
  for (const { issue, dir, city } of input) {
    const { file, data_json: data, label, end } = issue
    if (!filename(file, 'pdf') || (data && !filename(data, 'json'))) throw new Error(`Invalid Jornal filenames: ${issue.id}`)
    const pdf = dir + file
    const pages = await pdfPages(resolve(publicDir, pdf))
    const entry = { label, end, city, pdf, pages }
    if (data) {
      entry.data = dir + data
      entry.headlines = editionDataText(await readJson(resolve(publicDir, entry.data)))
    }
    issues.push(entry)
  }
  issues.sort((a, b) => b.end.localeCompare(a.end) || Number(!!a.city) - Number(!!b.city) || a.pdf.localeCompare(b.pdf))
  await mkdir(out, { recursive: true })
  await writeFile(resolve(out, 'jornal-search.json'), JSON.stringify({ version: 1, issues }))
  return issues
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const out = process.argv[2] || 'public/data'
  const issues = await buildSearchIndex('public', out)
  console.log(`[busca] ${issues.length} edições públicas; ${issues.reduce((n, i) => n + i.pages.length, 0)} páginas indexadas.`)
}
