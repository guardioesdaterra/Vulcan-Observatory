import { readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const origin = 'https://vulcao.org'
const core = [
  '/', '/agua-em-numeros/', '/boatos/', '/boletim/', '/cameras/', '/contribuir/',
  '/evento-12-dez/', '/explorar/', '/fontes/', '/isso-me-afeta/', '/jornal/',
  '/leitor/', '/links/', '/mapa/', '/oportunidades/', '/perguntas/', '/pessoas/',
  '/posts/', '/privacidade/', '/projetos/', '/quem-bebe/', '/radio/', '/sobre/',
  '/soberania/', '/superficie-exposta/', '/termos/', '/videos/', '/videos/10.12/',
]
const disallowed = /<meta\b(?=[^>]*\bname\s*=\s*["'](?:robots|googlebot)["'])(?=[^>]*\bcontent\s*=\s*["'][^"']*\b(?:noindex|none)\b)[^>]*>/i
const editionName = /^jornal-vulcao-[a-z0-9-]+\.(?:html|pdf)$/
const safeSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const xmlEscape = (s) => s.replace(/[<>&'\"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c])

async function regularFile(path) {
  try { return (await stat(path)).isFile() } catch (error) {
    if (error.code === 'ENOENT') return false
    throw error
  }
}

export async function sitemapUrls(root) {
  const municipalities = await readdir(join(root, 'municipio'), { withFileTypes: true })
  const pages = [...core, ...municipalities.filter((d) => d.isDirectory() && safeSlug.test(d.name)).map((d) => `/municipio/${d.name}/`)]
  const paths = new Set()
  for (const route of pages) {
    const html = await readFile(join(root, route.slice(1), 'index.html'), 'utf8')
    if (!disallowed.test(html)) paths.add(route)
  }
  const studio = join(root, 'ferramentas/reels/index.html')
  if (await regularFile(studio) && !disallowed.test(await readFile(studio, 'utf8'))) paths.add('/ferramentas/reels/')
  async function issues(dir, records) {
    if (!Array.isArray(records)) throw new Error('Invalid public Jornal index')
    for (const issue of records) {
      // Prefer the HTML edition over its duplicate PDF. Include published PDF-only editions.
      for (const [field, extension] of [['html', '.html'], ['file', '.pdf']]) {
        const name = issue?.[field]
        if (typeof name !== 'string' || !editionName.test(name) || !name.endsWith(extension)) continue
        const target = join(root, dir, name)
        if (!await regularFile(target)) continue
        if (extension === '.html' && disallowed.test(await readFile(target, 'utf8'))) continue
        paths.add(`/${dir}/${name}`)
        break
      }
    }
  }
  const readIndex = async (dir) => JSON.parse(await readFile(join(root, dir, 'index.json'), 'utf8'))
  await issues('jornal', (await readIndex('jornal')).issues)
  const { cities } = await readIndex('jornal/cidades')
  if (!Array.isArray(cities)) throw new Error('Invalid public Jornal city index')
  for (const { slug, issues: published } of cities) {
    if (typeof slug === 'string' && safeSlug.test(slug)) await issues(`jornal/cidades/${slug}`, published)
  }
  return [...paths].sort().map((path) => new URL(path, origin).href)
}

export async function writeSitemap(root) {
  const urls = await sitemapUrls(root)
  if (urls.length > 50_000) throw new Error('Sitemap needs to be split at 50,000 URLs')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${xmlEscape(url)}</loc></url>`).join('\n')}\n</urlset>\n`
  await writeFile(join(root, 'sitemap.xml'), xml)
  return urls.length
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const count = await writeSitemap(process.argv[2] || '.output/public')
  console.log(`Sitemap: ${count} canonical public URLs`)
}
