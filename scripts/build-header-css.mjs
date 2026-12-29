// Publica o CSS do cabeçalho compartilhado como um arquivo servido, para que
// qualquer app do site (inclusive os que não são Nuxt, como a Rede) use a MESMA
// folha em vez de manter uma cópia. A fonte continua sendo o SiteHeader.vue.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'

const raiz = process.cwd()
const origem = join(raiz, 'components/SiteHeader.vue')
const destino = join(raiz, 'public/tema/site-header.css')

const fonte = readFileSync(origem, 'utf8')
const blocos = [...fonte.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1].trim())
if (!blocos.length) {
  console.error('build-header-css: nenhum <style> encontrado em components/SiteHeader.vue')
  process.exit(1)
}

const banner = `/* Cabecalho do Observatorio do Vulcao - folha compartilhada.
   Gerada de components/SiteHeader.vue por scripts/build-header-css.mjs.
   Quem consome (site, Rede, ferramentas) aponta para este arquivo:
   https://vulcao.org/tema/site-header.css
   Nao editar a mao: a fonte e o componente. */
`
mkdirSync(dirname(destino), { recursive: true })
writeFileSync(destino, banner + blocos.join('\n\n') + '\n')
console.log(`build-header-css: ${blocos.length} bloco(s) em public/tema/site-header.css`)
