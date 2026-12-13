import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { sitemapUrls, writeSitemap } from './discoverability.mjs'

const core = ' agua-em-numeros boatos boletim cameras contribuir evento-12-dez explorar fontes isso-me-afeta jornal leitor links mapa oportunidades perguntas pessoas posts privacidade projetos quem-bebe radio sobre soberania superficie-exposta termos videos videos/10.12'.split(' ')

test('includes canonical public output and manifest-listed editions only', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'discoverability-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  async function put(path, data = '<html></html>') {
    const target = join(root, path)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, data)
  }
  for (const p of core) await put(join(p, 'index.html'))
  await put('municipio/caldas/index.html')
  await put('municipio/teste/index.html', '<meta content="noindex,follow" name="robots">')
  for (const p of ['admin-interface', 'conta', 'legacy', 'agente/teste', 'pessoa/teste', 'post']) await put(`${p}/index.html`)
  await put('jornal/index.json', JSON.stringify({ issues: [
    { html: 'jornal-vulcao-one.html', file: 'jornal-vulcao-one.pdf' },
    { html: '../jornal-vulcao-three.html', file: 'jornal-vulcao-two.pdf' },
    { file: 'jornal-vulcao-missing.pdf' },
  ] }))
  await put('jornal/cidades/index.json', JSON.stringify({ cities: [{ slug: 'caldas', issues: [{ file: 'jornal-vulcao-caldas.pdf' }] }] }))
  for (const f of ['one.html', 'one.pdf', 'two.pdf', 'unlisted.pdf', 'cidades/caldas/jornal-vulcao-caldas.pdf']) {
    await put(`jornal/${f.includes('/') ? f : `jornal-vulcao-${f}`}`)
  }
  const urls = await sitemapUrls(root)
  const expected = [...core.map((p) => p ? `/${p}/` : '/'), '/municipio/caldas/', '/jornal/jornal-vulcao-one.html', '/jornal/jornal-vulcao-two.pdf', '/jornal/cidades/caldas/jornal-vulcao-caldas.pdf'].sort().map((p) => `https://vulcao.org${p}`)
  assert.deepEqual(urls, expected)
  assert.equal(await writeSitemap(root), expected.length)
  assert.match(await readFile(join(root, 'sitemap.xml'), 'utf8'), /xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9"/)
})
