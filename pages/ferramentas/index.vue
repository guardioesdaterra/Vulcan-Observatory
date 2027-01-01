<template>
  <main class="ft">
    <header class="ft-hero">
      <img class="ft-hero-mark" src="/marcas/titulos/hub-ferramentas.svg" :alt="L('Ferramentas', 'Tools')" width="218" height="48" />
      <p class="ft-lede">{{ L('Editor, conversor, docs, PDF e mais. Tudo no navegador, sem instalar e sem conta.', 'Editor, converter, docs, PDF and more. All in the browser, nothing to install, no account.') }}</p>
    </header>

    <section class="ft-here" aria-labelledby="ft-here-t">
      <h2 id="ft-here-t" class="chap"><b>01</b> <i /> {{ L('Roda aqui', 'Runs here') }}</h2>

      <div class="ft-big-grid">
        <article v-for="g in GRANDES" :key="g.slug" class="ft-big" :style="{ '--tc': 'var(--tool-' + g.slug + ', var(--acc))' }">
          <div class="ft-big-top">
            <img class="ft-tool-mark" :src="'/marcas/marcas/' + g.slug + '.svg'" alt="" aria-hidden="true" loading="lazy" />
            <span class="ft-tool-cat">{{ L(g.catPt, g.catEn) }}</span>
          </div>
          <img class="ft-tool-name" :src="'/marcas/nomes/' + g.slug + '.svg'" :alt="g.nome" loading="lazy" />
          <p class="ft-big-d">{{ L(g.pt, g.en) }}</p>
          <ul class="ft-big-links">
            <li v-for="(a, i) in g.acesso" :key="a.to">
              <NuxtLink :to="a.to" class="ft-big-link" :class="{ principal: i === 0 }">
                {{ L(a.pt, a.en) }} <span aria-hidden="true">→</span>
              </NuxtLink>
            </li>
          </ul>
        </article>
      </div>

      <h3 class="ft-sub">{{ L('Outras ferramentas', 'Other tools') }}</h3>
      <div class="ft-filtros" role="group" :aria-label="L('Filtrar por tipo', 'Filter by type')">
        <button v-for="c in HUB_CATS" :key="c.id" type="button" class="chip" :class="{ on: hubCat === c.id }" :aria-pressed="hubCat === c.id" @click="hubCat = c.id">{{ L(c.pt, c.en) }}<i>{{ c.id === 'tudo' ? OUTRAS.length : OUTRAS.filter((t) => t.cat === c.id).length }}</i></button>
      </div>
      <ul class="ft-strip">
        <li v-for="t in outrasLista" :id="'t-' + t.slug" :key="t.slug">
          <NuxtLink :to="t.to" class="ft-strip-item" :style="{ '--tc': 'var(--tool-' + t.slug + ', var(--acc))' }">
            <img class="ft-strip-mark" :src="'/marcas/marcas/' + t.slug + '.svg'" alt="" aria-hidden="true" loading="lazy" />
            <span class="ft-strip-id">
              <strong>{{ t.nome }}</strong>
              <span>{{ L(t.pt, t.en) }}</span>
            </span>
            <span class="ft-strip-go" aria-hidden="true">→</span>
          </NuxtLink>
        </li>
      </ul>
      <p v-if="!outrasLista.length" class="ft-none">{{ L('Nenhuma ferramenta com esse filtro.', 'No tools with this filter.') }}</p>
    </section>

    <div class="divider-pixel" aria-hidden="true" />

    <details class="ft-acervo" :open="acervoAberto" @toggle="onAcervoToggle">
      <summary class="ft-acervo-sum">
        <span class="chap"><b>02</b> <i /> {{ L('De onde vem cada ferramenta', 'Where each tool comes from') }}</span>
        <span class="mono ft-acervo-count">{{ FERRAMENTAS.length }}</span>
      </summary>
      <p class="ft-acervo-lede">{{ L('Licença, código e projeto original de cada peça que roda aqui ou que serve de base.', 'Licence, code and original project for each piece that runs here or that we build on.') }}</p>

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
    </details>

    <p class="ft-nota mono">{{ L('Cada ferramenta tem sua cor. O preto é o mesmo em tudo; o resto segue o tema.', 'Each tool has its colour. The black is the same everywhere; the rest follows the theme.') }}</p>

    <p class="ft-more">
      <NuxtLink to="/contribuir" class="btn">{{ L('Contribuir', 'Contribute') }}</NuxtLink>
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

// Os quatro programas grandes, cada um com os seus acessos. O resto vai na faixa compacta.
type Acesso = { to: string; pt: string; en: string }
const GRANDES: { slug: string; nome: string; catPt: string; catEn: string; pt: string; en: string; acesso: Acesso[] }[] = [
  {
    slug: 'editor',
    nome: 'Vulcão Editor',
    catPt: 'Imagem · Áudio · Vídeo',
    catEn: 'Image · Audio · Video',
    pt: 'Um editor só, três abas: imagem com camadas, filtros e PSD; áudio que corta, junta, aplica fade e normaliza; vídeo com cortes, reels e legendas.',
    en: 'One editor, three tabs: image with layers, filters and PSD; audio that cuts, joins, fades and normalises; video with cuts, reels and captions.',
    acesso: [
      { to: '/ferramentas/editor/#pintura', pt: 'Abrir o editor', en: 'Open the editor' },
      { to: '/ferramentas/editor/#audio', pt: 'Áudio', en: 'Audio' },
      { to: '/ferramentas/editor/#video', pt: 'Vídeo e reels', en: 'Video and reels' },
    ],
  },
  {
    slug: 'converter',
    nome: 'Conversor',
    catPt: 'Vídeo e áudio',
    catEn: 'Video and audio',
    pt: 'Converte e corta vídeo e áudio direto no navegador, sem mandar arquivo para servidor nenhum.',
    en: 'Converts and cuts video and audio right in the browser, without sending any file to a server.',
    acesso: [{ to: '/ferramentas/converter/', pt: 'Abrir o conversor', en: 'Open the converter' }],
  },
  {
    slug: 'docs',
    nome: 'Vulcão Docs',
    catPt: 'Textos · Planilhas · Slides',
    catEn: 'Text · Sheets · Slides',
    pt: 'Três modos do mesmo programa: livros em páginas e arquivos do Word, planilhas salvas no aparelho e slides com exportação para PowerPoint.',
    en: 'Three modes of the same program: paged books and Word files, spreadsheets saved on the device, and slides with PowerPoint export.',
    acesso: [
      { to: '/ferramentas/docs/', pt: 'Abrir os textos', en: 'Open text' },
      { to: '/ferramentas/planilhas/', pt: 'Planilhas', en: 'Sheets' },
      { to: '/ferramentas/apresentacoes/', pt: 'Apresentações', en: 'Slides' },
    ],
  },
  {
    slug: 'pdf',
    nome: 'PDF',
    catPt: 'Ler · Juntar · Dividir',
    catEn: 'Read · Merge · Split',
    pt: 'Lê PDF sem sair do site e junta vários arquivos num só, ou tira páginas de um deles. O arquivo não sai do seu aparelho.',
    en: 'Reads PDF without leaving the site and joins several files into one, or pulls pages out. The file never leaves your device.',
    acesso: [
      { to: '/ferramentas/pdf/', pt: 'Ler um PDF', en: 'Read a PDF' },
      { to: '/ferramentas/pdf-juntar/', pt: 'Juntar e dividir', en: 'Merge and split' },
    ],
  },
]

// O que não é um dos quatro grandes aparece na faixa compacta.
const OUTRAS = [
  { slug: 'legendas', nome: 'Vulcão Legendas', to: '/ferramentas/legendas/', cat: 'video', pt: 'Editor de legendas: tempos, atalhos, SRT/VTT e vídeo com a legenda queimada', en: 'Subtitle editor: timings, shortcuts, SRT/VTT and video with burned-in captions' },
  { slug: 'excalidraw', nome: 'Excalidraw', to: '/ferramentas/excalidraw/', cat: 'imagem', pt: 'Quadro branco livre, desenho à mão', en: 'Free whiteboard, freehand drawing' },
  { slug: 'pintura', nome: 'Pintura', to: '/ferramentas/pintura/', cat: 'imagem', pt: 'Pintura e foto: camadas, filtros, seleção e PSD', en: 'Painting and photo: layers, filters, selection and PSD' },
]
const HUB_CATS = [
  { id: 'tudo', pt: 'Tudo', en: 'All' },
  { id: 'video', pt: 'Vídeo', en: 'Video' },
  { id: 'imagem', pt: 'Imagem', en: 'Image' },
]
const hubCat = ref('tudo')
const outrasLista = computed(() => (hubCat.value === 'tudo' ? OUTRAS : OUTRAS.filter((t) => t.cat === hubCat.value)))

// O acervo começa fechado; a busca abre sozinha quando alguém procura alguma coisa.
const acervoAberto = ref(false)
function onAcervoToggle(event: Event) {
  const el = event.target as HTMLDetailsElement
  acervoAberto.value = el.open
}
watch(q, (termo) => { if (termo.trim()) acervoAberto.value = true })
</script>

<style scoped>
.ft { padding-bottom: calc(var(--dock-h, 0px) + clamp(6rem, 14vw, 11rem)) }
.ft-hero { padding-top: clamp(4.5rem, 9vw, 7rem) }
.ft-kick { margin: 0 0 .9rem; font-size: .72rem; letter-spacing: .16em; text-transform: uppercase; color: var(--mut) }
.ft-hero-mark { display: block; width: min(100%, 520px); height: auto; image-rendering: pixelated }
.ft-lede { max-width: 58ch; margin: 1.1rem 0 0; color: var(--mut); font-size: 1.0625rem }
.ft-hero .divider-pixel { margin: 1.4rem 0 0 }

/* quatro programas grandes */
.ft-here { margin-top: clamp(2rem, 5vw, 3.4rem) }
.ft-big-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(14px, 2vw, 22px) }

/* P37: o cenario pixelado (.orn, camada fixa atras do conteudo) nao pode
   aparecer no vao entre as duas colunas de cartoes. As bordas ficam: mascara
   so do miolo, da margem esquerda do conteudo ate a margem direita. */
@media (min-width: 761px) {
  :global(html:has(main.ft) .orn) {
    --ft-edge: calc(max(0px, (100% - 1440px) / 2) + var(--pad, 56px));
    -webkit-mask-image: linear-gradient(90deg, #000 0 var(--ft-edge), transparent var(--ft-edge) calc(100% - var(--ft-edge)), #000 calc(100% - var(--ft-edge)) 100%);
    mask-image: linear-gradient(90deg, #000 0 var(--ft-edge), transparent var(--ft-edge) calc(100% - var(--ft-edge)), #000 calc(100% - var(--ft-edge)) 100%);
  }
}

/* P40: a mesma mascara vale para o canvas do dock vulcao (canvas.vdock-cv), que
   tambem desenha pixel art em tela cheia por baixo do conteudo. Se ele estiver
   montado nesta rota, para de vazar pelo vao; se nao estiver, a regra e inerte. */
@media (min-width: 761px) {
  :global(html:has(main.ft) canvas.vdock-cv) {
    /* --ft-edge so existia em .orn; sem a definicao aqui o var() invalida a mascara */
    --ft-edge: calc(max(0px, (100% - 1440px) / 2) + var(--pad, 56px));
    -webkit-mask-image: linear-gradient(90deg, #000 0 var(--ft-edge), transparent var(--ft-edge) calc(100% - var(--ft-edge)), #000 calc(100% - var(--ft-edge)) 100%);
    mask-image: linear-gradient(90deg, #000 0 var(--ft-edge), transparent var(--ft-edge) calc(100% - var(--ft-edge)), #000 calc(100% - var(--ft-edge)) 100%);
  }
}
.ft-big { display: flex; flex-direction: column; gap: 12px; padding: 20px 22px 18px; background: #1f1b19; border: 1px solid #3a3330; border-left: 3px solid var(--tc, var(--acc)); color: var(--ink) }
.ft-big-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px }
.ft-tool-cat { font: 600 .68rem/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--tc, var(--acc)) }
.ft-tool-name { display: block; align-self: flex-start; height: clamp(26px, 6.2vw, 32px); width: auto; max-width: 100%; object-fit: contain; object-position: left center; image-rendering: pixelated }
.ft-tool-mark { display: block; align-self: flex-start; flex: none; height: clamp(30px, 7vw, 38px); width: auto; image-rendering: pixelated }
.ft-big-d { margin: 0; color: #a8a09a; font-size: .94rem; line-height: 1.45; flex: 1 }
.ft-big-links { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin: 4px 0 0; padding: 0; list-style: none }
.ft-big-link { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; font: 600 .78rem/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; text-decoration: none; color: var(--ink); border-bottom: 1px solid transparent }
.ft-big-link:hover, .ft-big-link:focus-visible { border-bottom-color: currentColor }
.ft-big-link.principal { padding: 0 18px; border: 1px solid var(--tc, var(--acc)); border-radius: 99px; color: var(--tc, var(--acc)) }
.ft-big-link.principal:hover { background: color-mix(in srgb, var(--tc, var(--acc)) 16%, transparent) }

/* faixa compacta */
.ft-sub { margin: clamp(2rem, 4vw, 2.6rem) 0 .9rem; font: 600 .74rem/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--mut) }
.ft-filtros { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 1rem }
.ft-filtros .chip i { margin-left: 6px; opacity: .7 }
.ft-strip { margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--hair, #2a231c) }
.ft-strip-item { display: grid; grid-template-columns: 30px minmax(0, 1fr) auto; align-items: center; gap: 14px; padding: 14px 4px; border-bottom: 1px solid var(--hair, #2a231c); color: var(--ink); text-decoration: none }
.ft-strip-item:hover, .ft-strip-item:focus-visible { background: color-mix(in srgb, var(--tc, var(--acc)) 9%, transparent) }
.ft-strip-mark { width: auto; height: 26px; image-rendering: pixelated }
.ft-strip-id { display: grid; gap: 3px; min-width: 0 }
.ft-strip-id strong { font: 600 1rem/1.2 var(--sans) }
.ft-strip-id span { font-size: .86rem; line-height: 1.35; color: #a8a09a }
.ft-strip-go { color: var(--tc, var(--acc)); font-size: 1.1rem }

/* acervo recolhido */
.ft-acervo { margin-top: clamp(1.6rem, 3vw, 2.4rem); border-top: 1px solid var(--hair, #2a231c); border-bottom: 1px solid var(--hair, #2a231c) }
.ft-acervo-sum { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: clamp(1rem, 2.4vw, 1.5rem) 4px; cursor: pointer; list-style: none }
.ft-acervo-sum::-webkit-details-marker { display: none }
.ft-acervo-sum .chap { margin: 0 }
.ft-acervo-sum::after { content: "▾"; color: var(--acc-t); font-size: .9rem; transition: transform .2s }
.ft-acervo[open] .ft-acervo-sum::after { transform: rotate(180deg) }
.ft-acervo-count { color: var(--mut); font-size: .78rem }
.ft-acervo-lede { max-width: 62ch; margin: .2rem 0 1.4rem; color: var(--mut); font-size: .92rem }

.ft-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr)); gap: clamp(14px, 2vw, 24px) }
.ft-c { display: flex; flex-direction: column; gap: .55rem }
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
@media (max-width: 760px) {
  .ft-big-grid { grid-template-columns: 1fr }
}
@media (max-width: 800px) {
  .ft-grid { grid-template-columns: 1fr }
  .ft-search input { min-width: 100%; width: 100% }
}
</style>
