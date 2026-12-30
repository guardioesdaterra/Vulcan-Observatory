<template>
  <main class="ft">
    <header class="ft-hero">
      <img class="ft-hero-mark" src="/marcas/titulos/hub-ferramentas.svg" :alt="L('Ferramentas', 'Tools')" width="218" height="48" />
      <p class="ft-lede">{{ L('Conversor, editor, áudio, docs, quadro e pintura. Tudo no navegador, sem instalar.', 'Converter, editor, audio, docs, whiteboard and paint. All in the browser, nothing to install.') }}</p>
    </header>


    <section class="ft-here" aria-labelledby="ft-here-t">
      <h2 id="ft-here-t" class="chap"><b>01</b> <i /> {{ L('Roda aqui', 'Runs here') }}</h2>
      <div class="ft-filtros" role="group" :aria-label="L('Filtrar por tipo', 'Filter by type')">
        <button v-for="c in HUB_CATS" :key="c.id" type="button" class="chip" :class="{ on: hubCat === c.id }" :aria-pressed="hubCat === c.id" @click="hubCat = c.id">{{ L(c.pt, c.en) }}<i>{{ c.id === 'tudo' ? HUB.length : HUB.filter((t) => t.cat === c.id).length }}</i></button>
      </div>
      <div class="ft-grid ft-grid-here">
        <NuxtLink v-for="t in hubLista" :id="'t-' + t.slug" :key="t.slug" :to="t.to" class="ft-tool" :style="{ '--tc': 'var(--tool-' + t.slug + ', var(--acc))' }">
          <div class="ft-tool-top">
            <img class="ft-tool-mark" :src="'/marcas/marcas/' + t.slug + '.svg'" alt="" aria-hidden="true" loading="lazy" />
            <span class="ft-tool-cat">{{ L(t.catPt, t.catEn) }}</span>
          </div>
          <img class="ft-tool-name" :src="'/marcas/nomes/' + t.slug + '.svg'" :alt="t.nome" loading="lazy" />
          <p class="ft-tool-d">{{ L(t.pt, t.en) }}</p>
        </NuxtLink>
      </div>
    </section>

    <div class="divider-pixel" aria-hidden="true" />

    <section aria-labelledby="ft-all-t">
      <h2 id="ft-all-t" class="chap"><b>02</b> <i /> {{ L('O acervo inteiro', 'The whole stack') }}</h2>
      <div class="filters">
        <label class="ft-search">
          <span class="sr">{{ L('Buscar ferramenta', 'Find a tool') }}</span>
          <input v-model="q" type="search" :placeholder="L('Buscar ferramenta', 'Find a tool')" />
        </label>
        <button type="button" class="chip" :class="{ on: cat === '' }" :aria-pressed="cat === ''" @click="cat = ''">{{ L('Todas', 'All') }}<i>{{ FERRAMENTAS.length }}</i></button>
        <button v-for="c in CATS" :key="c.id" type="button" class="chip" :class="{ on: cat === c.id }" :aria-pressed="cat === c.id" @click="cat = cat === c.id ? '' : c.id">{{ L(c.pt, c.en) }}<i>{{ porCat(c.id) }}</i></button>
      </div>
      <p class="mono ft-count" aria-live="polite">{{ L(`${lista.length} de ${FERRAMENTAS.length} ferramentas`, `${lista.length} of ${FERRAMENTAS.length} tools`) }}</p>

      <div class="ft-grid">
        <article v-for="f in lista" :id="'f-' + f.id" :key="f.id" class="card ft-c">
          <div class="ft-top">
            <h3 class="ft-name">{{ f.nome }}</h3>
            <span class="badge" :class="{ ok: f.tipo === 'aqui' }">{{ L(TIPOS[f.tipo].curtoPt, TIPOS[f.tipo].curtoEn) }}</span>
          </div>
          <p class="ft-d">{{ L(f.pt, f.en) }}</p>
          <p class="mono ft-meta">{{ f.lic }} · {{ f.up }}</p>
          <p v-if="f.tipo !== 'aqui'" class="ft-why">{{ L(TIPOS[f.tipo].pt, TIPOS[f.tipo].en) }}</p>
          <div class="ft-links">
            <a v-if="estatico(f.aberto)" :href="base + f.aberto!.slice(1)" class="ft-open">{{ L('Abrir aqui', 'Open here') }} →</a>
            <NuxtLink v-else-if="f.aberto" :to="f.aberto" class="ft-open">{{ L('Abrir aqui', 'Open here') }} →</NuxtLink>
            <a :href="'https://github.com/VulcanObservatory/' + f.repo" target="_blank" rel="noopener noreferrer">{{ L('código', 'code') }}</a>
            <a :href="'https://github.com/' + f.up" target="_blank" rel="noopener noreferrer">{{ L('original', 'upstream') }}</a>
            <a v-if="f.site" :href="f.site" target="_blank" rel="noopener noreferrer">{{ L('site', 'site') }}</a>
          </div>
        </article>
      </div>
      <p v-if="!lista.length" class="ft-none">{{ L('Nenhuma ferramenta com esse filtro.', 'No tools with this filter.') }}</p>
    </section>

    <p class="ft-nota mono">{{ L('Cada ferramenta tem sua cor. O preto é o mesmo em tudo; o resto segue o tema.', 'Each tool has its colour. The black is the same everywhere; the rest follows the theme.') }}</p>
    <p class="ft-nota mono">{{ L('O Photopea (Pintura) é grátis e proprietário, com anúncios e a marca dele. As outras rodam aqui com código aberto.', 'Photopea (Paint) is free and proprietary, with ads and its own branding. The others run here on open code.') }}</p>

    <p class="ft-more">
      <NuxtLink to="/contribuir" class="btn">{{ L('Contribuir', 'Contribute') }}</NuxtLink>
      <NuxtLink to="/ferramentas/editor" class="btn line">{{ L('Vulcão Editor · vídeo, conversão e áudio', 'Vulcão Editor · video, conversion and audio') }}</NuxtLink>
      <NuxtLink to="/ferramentas/reels" class="btn line">{{ L('Vulcão Edits · cortes, legendas e áudio', 'Vulcão Edits · cuts, captions and audio') }}</NuxtLink>
      <NuxtLink to="/ferramentas/legendas" class="btn line">{{ L('Vulcão Legendas · legendas de vídeo', 'Vulcão Legendas · video captions') }}</NuxtLink>
      <a href="https://github.com/VulcanObservatory" target="_blank" rel="noopener noreferrer" class="btn line">{{ L('Todos os repositórios', 'All repositories') }}</a>
    </p>
  </main>
</template>

<script setup lang="ts">
// O botao flutuante de contribuir cobre os cards do hub: aqui ele sai e o convite
// fica no fim da pagina, junto dos outros links.
definePageMeta({ dedicatedContribution: true })
import { CATS, FERRAMENTAS, TIPOS, type FerramentaCat } from '~/content/ferramentas'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const base = useRuntimeConfig().app.baseURL
usePageTitle('Ferramentas', 'Tools')
const q = ref('')
const cat = ref<'' | FerramentaCat>('')
const porCat = (id: FerramentaCat) => FERRAMENTAS.filter((f) => f.cat === id).length
const lista = computed(() => {
  const term = q.value.trim().toLowerCase()
  return FERRAMENTAS.filter((f) => (!cat.value || f.cat === cat.value) && (!term || `${f.nome} ${f.pt} ${f.en} ${f.up} ${f.repo}`.toLowerCase().includes(term)))
})
// Apps estáticos hospedados em public/ têm caminho terminando em barra e são abertos como página normal.
const estatico = (p?: string) => !!p && p.endsWith('/')

// Grade de marca: as nove ferramentas que rodam aqui, cada uma com a marca do kit.
const HUB: { slug: string; nome: string; to: string; cat: string; pt: string; en: string }[] = [
  { slug: 'editor', nome: 'Vulcão Editor', to: '/ferramentas/editor/', cat: 'video', pt: 'Vídeo, conversor e áudio num lugar só', en: 'Video, converter and audio in one place' },
  { slug: 'converter', nome: 'Conversor', to: '/ferramentas/converter/', cat: 'video', pt: 'Converte e corta vídeo e áudio no navegador', en: 'Converts and cuts video and audio in the browser' },
  { slug: 'audio', nome: 'Áudio', to: '/ferramentas/audio/', cat: 'audio', pt: 'Editor de áudio (Wavacity) no tema do Vulcão: corta, junta e normaliza', en: 'Audio editor (Wavacity) in the Vulcão theme: cut, join and normalise' },
  { slug: 'docs', nome: 'Docs', to: '/ferramentas/docs/', cat: 'docs', pt: 'Livros em páginas e arquivos do Word', en: 'Paged books and Word files' },
  { slug: 'planilhas', nome: 'Planilhas', to: '/ferramentas/planilhas/', cat: 'docs', pt: 'Planilhas no navegador, salvas no aparelho', en: 'Spreadsheets in the browser, saved on the device' },
  { slug: 'apresentacoes', nome: 'Apresentações', to: '/ferramentas/apresentacoes/', cat: 'docs', pt: 'Slides no navegador, com exportação para PowerPoint', en: 'Slides in the browser, with PowerPoint export' },
  { slug: 'excalidraw', nome: 'Excalidraw', to: '/ferramentas/excalidraw/', cat: 'imagem', pt: 'Quadro branco livre, desenho à mão', en: 'Free whiteboard, freehand drawing' },
  { slug: 'pintura', nome: 'Pintura', to: '/ferramentas/pintura/', cat: 'imagem', pt: 'Photopea: camadas, PSD e retoque de foto', en: 'Photopea: layers, PSD and photo retouching' },
  { slug: 'minipaint', nome: 'miniPaint', to: '/ferramentas/minipaint/', cat: 'imagem', pt: 'Pintura e retoque de imagem com camadas', en: 'Painting and retouching with layers' },
  { slug: 'reels', nome: 'Vulcão Edits', to: '/ferramentas/reels/', cat: 'video', pt: 'Cortes, legendas e áudio no navegador', en: 'Cuts, captions and audio in the browser' },
  { slug: 'legendas', nome: 'Vulcão Legendas', to: '/ferramentas/legendas/', cat: 'video', pt: 'Editor de legendas: tempos, atalhos, SRT/VTT e vídeo com a legenda queimada', en: 'Subtitle editor: timings, shortcuts, SRT/VTT and video with burned-in captions' },
  { slug: 'pdf', nome: 'Leitor PDF', to: '/ferramentas/pdf/', cat: 'docs', pt: 'Lê PDF sem sair do site', en: 'Reads PDF without leaving the site' },
  { slug: 'juntar', nome: 'Juntar PDF', to: '/ferramentas/pdf-juntar/', cat: 'docs', pt: 'Une PDFs em um arquivo, ou tira páginas', en: 'Joins PDFs into one file, or pulls pages out' },
]
const HUB_CATS = [
  { id: 'tudo', pt: 'Tudo', en: 'All' },
  { id: 'video', pt: 'Vídeo', en: 'Video' },
  { id: 'audio', pt: 'Áudio', en: 'Audio' },
  { id: 'docs', pt: 'Docs', en: 'Docs' },
  { id: 'imagem', pt: 'Imagem', en: 'Image' },
]
const CAT_PT: Record<string, [string, string]> = { video: ['Vídeo', 'Video'], audio: ['Áudio', 'Audio'], docs: ['Docs', 'Docs'], imagem: ['Imagem', 'Image'] }
const hubCat = ref('tudo')
const hubLista = computed(() => (hubCat.value === 'tudo' ? HUB : HUB.filter((t) => t.cat === hubCat.value)).map((t) => ({ ...t, catPt: CAT_PT[t.cat]?.[0] ?? t.cat, catEn: CAT_PT[t.cat]?.[1] ?? t.cat })))
</script>

<style scoped>
.ft { padding-bottom: calc(var(--dock-h, 0px) + clamp(6rem, 14vw, 11rem)) }
.ft-hero { padding-top: clamp(4.5rem, 9vw, 7rem) }
.ft-kick { margin: 0 0 .9rem; font-size: .72rem; letter-spacing: .16em; text-transform: uppercase; color: var(--mut) }
.ft-hero-mark { display: block; width: min(100%, 520px); height: auto; image-rendering: pixelated }
.ft-lede { max-width: 58ch; margin: 1.1rem 0 0; color: var(--mut); font-size: 1.0625rem }
.ft-hero .divider-pixel { margin: 1.4rem 0 0 }
.ft-filtros { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 clamp(1.2rem, 3vw, 2rem) }
.ft-filtros .chip i { margin-left: 6px; opacity: .7 }
.ft-tool { display: flex; flex-direction: column; gap: 12px; padding: 18px 20px 16px; background: #1f1b19; border: 1px solid #3a3330; border-left: 3px solid var(--tc, var(--acc)); border-radius: 0; color: var(--ink); text-decoration: none; transition: border-color .2s, background .2s }
.ft-tool-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px }
.ft-tool-cat { font: 600 .68rem/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--tc, var(--acc)) }
.ft-tool-name { display: block; align-self: flex-start; height: clamp(26px, 6.2vw, 32px); width: auto; max-width: 100%; object-fit: contain; object-position: left center; image-rendering: pixelated }
.ft-tool:hover, .ft-tool:focus-visible { border-color: color-mix(in srgb, var(--tc, var(--acc)) 55%, transparent); border-left-color: var(--tc, var(--acc)); transform: translateY(-2px) }
.ft-tool-mark { display: block; align-self: flex-start; flex: none; height: clamp(30px, 7vw, 38px); width: auto; image-rendering: pixelated }
.ft-tool-d { margin: 0; color: #a8a09a; font-size: .92rem; line-height: 1.4; flex: 1 }
.ft-tool-go { font: 600 .74rem/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--tc, var(--acc)) }
.ft :deep(.page-head) { padding-top: clamp(4.5rem, 9vw, 7rem) }
.ft :deep(.page-head h1) { font-size: clamp(2.8rem, 8vw, 7rem); margin-bottom: .9rem }
.ft :deep(.page-head .lede) { max-width: 58ch }
.ft :deep(.page-head .divider-pixel) { margin-top: 1.2rem; margin-bottom: 1.2rem }
.ft-intro { max-width: 62ch; font-size: 1.0625rem; color: var(--mut); margin: 0 0 clamp(2rem, 5vw, 3.5rem) }
.ft-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr)); gap: clamp(14px, 2vw, 24px) }
.ft-grid-here { grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr)) }
.ft-c { display: flex; flex-direction: column; gap: .55rem }
.ft-c-here { border-color: var(--ink) }
.ft-top { display: flex; align-items: baseline; justify-content: space-between; gap: .8rem }
.ft-name { margin: 0; font: 400 clamp(1.4rem, 2vw, 1.8rem)/1.05 var(--serif); letter-spacing: -.01em }
.ft-d { margin: 0; font-size: .98rem; line-height: 1.45 }
.ft-meta { color: var(--mut); font-size: .72rem; letter-spacing: .06em; text-transform: none; margin: 0 }
.ft-why { margin: 0; font-size: .82rem; color: var(--mut); border-left: 2px solid var(--hair); padding-left: .6rem }
.ft-links { display: flex; flex-wrap: wrap; gap: .4rem 1rem; align-items: center; margin-top: auto; padding-top: .5rem }
.ft-links a { font: 500 .8rem/1 var(--sans); letter-spacing: .06em; text-transform: uppercase; text-decoration: none; border-bottom: 1px solid currentColor; padding-bottom: 3px }
.ft-links .btn { border-bottom: 0; padding: 12px 20px }
.ft-open { color: var(--acc-t) }
.ft-search input { background: transparent; border: 0; border-bottom: 1px solid var(--ink); color: var(--ink); padding: 10px 0; font: 400 1.0625rem var(--sans); outline: 0; min-width: 13rem }
.ft-count { color: var(--mut); margin: 0 0 1.4rem }
.ft-none { color: var(--mut); margin-top: 1rem }
.ft-nota { margin: clamp(2rem,4vw,3rem) 0 1.2rem; color: var(--mut); font-size: .76rem; letter-spacing: .04em }
.ft-more { display: flex; flex-wrap: wrap; gap: .8rem; margin-top: clamp(2.5rem, 6vw, 4rem) }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0) }
@media (max-width: 800px) {
  .ft-grid, .ft-grid-here { grid-template-columns: 1fr }
  .ft-search input { min-width: 100%; width: 100% }
}
</style>
