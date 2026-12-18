<template>
  <section id="home-second" class="sec hn" tabindex="-1" aria-labelledby="hn-h">
    <header id="agora" class="hn-head">
      <div><p class="mono hn-k">{{ en ? 'Territory in the record' : 'Território em registro' }}</p><h2 id="hn-h" class="display hn-h">{{ t('Agora no planalto') }}</h2><p class="hn-intro">{{ en ? 'Highlights, recent news and the field archive.' : 'Destaques, notícias recentes e o arquivo de campo.' }}</p></div>
      <div class="hn-actions"><NuxtLink v-if="!spotlightHas('/mapa')" to="/mapa" class="btn hn-map">{{ t('Abrir o mapa vivo') }}</NuxtLink><NuxtLink :to="libraryPath" class="btn line hn-library">{{ t('Biblioteca do Vulcão') }}</NuxtLink></div>
    </header>
    <div ref="spotlight" class="hn-spotlight" :data-section-dock-overlap="dockOverlaps || undefined"><HeroSlider :slides="visibleSlides" /></div>
    <section id="arquivo" class="hn-archive" aria-labelledby="hn-archive-title">
      <header><h3 id="hn-archive-title" class="display">{{ en ? 'Field archive' : 'Arquivo de campo' }}</h3><NuxtLink to="/videos/" class="hn-go">{{ en ? 'All videos' : 'Todos os vídeos' }}</NuxtLink></header>
      <div class="hn-archive-grid">
        <NuxtLink v-for="item in collections" :key="item.to" :to="item.to" class="hn-archive-card" :class="{ 'hn-archive-photo': item.image }">
          <img v-if="item.image" :src="img(item.image)" alt="" width="640" height="360" loading="lazy" decoding="async" />
          <span class="mono hn-k">{{ en ? item.enKind : item.kind }}</span><strong class="display">{{ en ? item.en : item.pt }}</strong><span class="hn-archive-desc">{{ en ? item.enDesc : item.desc }}</span>
        </NuxtLink>
      </div>
    </section>
    <p class="hn-values mono"><span>{{ t('Água é bem comum') }}</span><span>{{ t('Evidência da comunidade') }}</span><span>{{ t('Planalto Vulcânico') }}</span></p>

    <form class="hn-search" role="search" @submit.prevent="submitSearch">
      <label class="mono hn-k" for="hn-q">{{ t('Buscar no Observatório') }}</label>
      <p id="hn-search-hint" class="hn-search-hint mut">{{ t('Tema, nascente, post…') }}</p>
      <div class="hn-srow">
        <input id="hn-q" v-model="q" class="hn-q" type="search" autocomplete="off" aria-describedby="hn-search-hint" />
        <button class="btn hn-sgo" type="submit">{{ t('Buscar') }}</button>
      </div>
      <p class="mono mut hn-empty" role="status">{{ q.trim().length >= 2 ? resultCount : '' }}</p>
      <ul v-if="results.length" class="hn-results" :aria-label="t('Resultados')">
        <li v-for="r in results" :key="r.g + r.label + JSON.stringify(r.to)">
          <NuxtLink :to="r.to" :external="typeof r.to === 'string' && /^https?:/.test(r.to)" class="gl gl-panel"><span class="mono">{{ r.g }}</span><b>{{ r.label }}</b><span v-if="r.sub" class="mono mut">{{ r.sub }}</span></NuxtLink>
        </li>
      </ul>
      <p v-else-if="q.trim()" class="mono mut hn-empty">{{ t('Ainda não achei nos dados carregados; a busca completa continua no topo do site.') }}</p>
    </form>

    <div class="hn-grid">
      <article id="news" class="hn-main gl gl-panel">
        <p class="mono hn-k">{{ t('Manchetes filtradas') }}</p>
        <ul class="hn-news">
          <li v-for="n in news" :key="n.id">
            <a :href="n.url" target="_blank" rel="noopener">
              <time class="mono" :datetime="n.published_at || ''">{{ newsDate(n) }}</time>
              <span class="hn-nt display">{{ n.title }}</span>
              <span class="mono mut">{{ n.city }} · {{ n.source?.name }}</span>
            </a>
          </li>
        </ul>
        <p v-if="!news.length" class="mono mut">{{ t('Nenhuma manchete disponível nesta seleção.') }}</p>
        <p class="mono hn-note">{{ t('Títulos e links, com cidade, fonte e data por item. A coleta é programada a cada 6 horas; as datas exibidas não indicam a última execução.') }}</p>
      </article>

      <div class="hn-side">
        <article v-if="p0" class="hn-post gl gl-panel">
          <p class="mono hn-k">{{ t('Do Observatório') }}</p>
          <NuxtLink :to="{ path: '/post', query: { id: p0.slug } }" class="hn-pl" data-cursor="ver">
            <img v-if="postMedia(p0)" :src="postMedia(p0)" :alt="postAlt(p0, en)" loading="lazy" decoding="async" />
            <span class="display hn-pt">{{ postTitle(p0, en) }}</span>
            <span class="hn-px">{{ postExcerpt(p0, en) }}</span>
            <span class="mono hn-go">{{ t('Ler o post') }}</span>
          </NuxtLink>
        </article>
        <article v-if="damLevels" class="hn-dam gl gl-panel">
          <p class="mono hn-k">{{ t('Barragens') }}</p>
          <p class="hn-dl display">{{ damLevels }}</p>
          <p class="mono mut">{{ t('Boletim da ANM, dados até') }} {{ damUntil }}. {{ t('Nada aqui é acusação.') }}</p>
          <NuxtLink v-if="!spotlightHas('/#barragem')" to="/#barragem" class="mono hn-go">{{ t('Ver fontes') }}</NuxtLink>
        </article>
      </div>
    </div>

    <NuxtLink v-if="!spotlightHas('/posts?view=reels')" to="/posts?view=reels" class="hn-lane" data-cursor="ver"><span class="display hn-ll">{{ t('Reels e posts') }}</span><span class="hn-lt">{{ t('Vídeos, matérias e registros publicados pelo Observatório.') }}</span><span class="mono hn-go">{{ t('Abrir') }}</span></NuxtLink>
  </section>
</template>

<script setup lang="ts">
import { postTitle, postExcerpt, postAlt } from '~/composables/usePosts'
import { TYPE_LABEL } from '~/composables/useEntities'
import { useCommandSearch } from '~/composables/useCommandSearch'
import type { HeroSlide } from '~/components/HeroSlider.vue'
type NewsEntity = { id?: string; title?: string; url?: string; city?: string; published_at?: string; source?: { name?: string; collected_at?: string } }
type AnyEntity = Record<string, any>
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const props = defineProps<{
  slides: HeroSlide[]
  news: NewsEntity[]
  posts: any[]
  entities: AnyEntity[]
  damLevels: string
  damUntil: string
}>()
const img = useImg()
const collections = [
  {to:'/videos/prata-ativa/',kind:'Arquivo documental',enKind:'Documentary archive',pt:'Prata Ativa',en:'Prata Ativa',desc:'Ver a coleção',enDesc:'Browse the collection',image:'sc-04'},
  {to:'/videos/almg/',kind:'Audiência pública',enKind:'Public hearings',pt:'ALMG',en:'ALMG',desc:'Ver a coleção',enDesc:'Browse the collection',image:'/reels/thumbs/almg-2025-11-18-reel-03.webp'},
  {to:'/jornal',kind:'Edições locais',enKind:'Local editions',pt:'Jornal do Vulcão',en:'The newspaper',desc:'Ver as edições',enDesc:'Browse editions',image:''},
  {to:'/explorar',kind:'Fontes públicas',enKind:'Public sources',pt:'Dados e camadas',en:'Data and layers',desc:'Cidades, águas, ciência e arquivo completo com fontes.',enDesc:'Cities, water, science and the full archive with sources.',image:''},
]
function destination(raw?: string) {
  if(!raw) return ''
  try {
    const url=new URL(raw,'https://vulcao.org/')
    if(!['https:','http:'].includes(url.protocol)) return ''
    for(const key of [...url.searchParams.keys()]) if(/^utm_/i.test(key)) url.searchParams.delete(key)
    url.searchParams.sort()
    const path=url.pathname.replace(/\/+$/,'') || '/'
    return (['vulcao.org','www.vulcao.org'].includes(url.hostname)?'':url.origin)+path+url.search+url.hash
  }catch{return ''}
}
const visibleSlides = computed(()=>{
  const seen=new Set<string>()
  return props.slides.filter(slide=>{const key=destination(slide.to);if(!key)return true;if(seen.has(key))return false;seen.add(key);return true})
})
const spotlightLinks = computed(()=>new Set(visibleSlides.value.map(slide=>destination(slide.to)).filter(Boolean)))
const spotlightHas = (path:string) => spotlightLinks.value.has(destination(path))
const spotlight = ref<HTMLElement | null>(null), dockOverlaps = ref(false)
let dockFrame = 0, spotlightSize: ResizeObserver | undefined
function measureDockOverlap() {
  dockFrame = 0
  const dockTop = document.querySelector('.app > .sn-wrap.show .sn-dock')?.getBoundingClientRect().top ?? innerHeight
  const overlayStart = Math.min(dockTop - 4, innerHeight - 144)
  const content = spotlight.value?.querySelectorAll('.hs-h,.hs-act,.hs-ctl')
  dockOverlaps.value = !!content && [...content].some(el => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && r.bottom > overlayStart && r.top < innerHeight
  })
}
const queueDockMeasure = () => { if (!dockFrame) dockFrame = requestAnimationFrame(measureDockOverlap) }
onMounted(() => {
  addEventListener('scroll', queueDockMeasure, { passive:true }); addEventListener('resize', queueDockMeasure)
  if (spotlight.value) { spotlightSize = new ResizeObserver(queueDockMeasure); spotlightSize.observe(spotlight.value) }
  queueDockMeasure()
})
onBeforeUnmount(() => {
  removeEventListener('scroll', queueDockMeasure); removeEventListener('resize', queueDockMeasure)
  if (dockFrame) cancelAnimationFrame(dockFrame)
  spotlightSize?.disconnect()
})
watch(visibleSlides, queueDockMeasure, { flush:'post' })

const news = computed(() => {
  const seen=new Set(spotlightLinks.value)
  return props.news.filter(row=>{const key=destination(row.url);if(!key || seen.has(key))return false;seen.add(key);return true}).slice(0,3)
})
const p0 = computed(() => props.posts.find(p=>p.slug && !spotlightHas('/post?id='+encodeURIComponent(p.slug))))
const { requestOpen } = useCommandSearch()
const q = ref('')
const resultCount = computed(() => `${results.value.length} ${results.value.length === 1 ? t('resultado') : t('resultados')}`)
type HomeResult = { g: string; label: string; sub?: string; to: string | Record<string, any>; kw: string }
const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const score = (it: { label: string; kw: string }, nq: string) => {
  const l = norm(it.label)
  if (l.startsWith(nq)) return 4
  if (l.split(/\s+/).some((w) => w.startsWith(nq))) return 3
  if (l.includes(nq)) return 2
  if (norm(it.kw).includes(nq)) return 1
  return 0
}
const libraryPath = '/biblioteca/'
const prataPath = `${libraryPath}documentarios/prata-ativa/`
const postLink = (p: any) => ({ path: '/post', query: { id: p.slug } })
const pool = computed<HomeResult[]>(() => {
  const P = t('Páginas'), Gp = 'Posts', Gn = t('Manchetes'), Gg = t('Lugares')
  const rows: HomeResult[] = [
    { g: P, label: t('Biblioteca do Vulcão'), to: libraryPath, kw: 'biblioteca library acervo catalog catálogo documentary documentário pesquisa research' },
    { g: P, label: 'Prata Ativa', sub: t('Ficha do documentário'), to: prataPath, kw: 'prata ativa documentary documentário film filme' },
    { g: P, label: t('Mapa'), sub: t('processos e camadas'), to: '/mapa', kw: 'map mapa territorio' },
    { g: P, label: t('Explorar'), sub: t('dados'), to: '/explorar', kw: 'explore explorar dados data' },
    { g: P, label: 'Posts', to: '/posts', kw: 'posts noticias artigos reels videos' },
    { g: P, label: t('Fontes'), to: '/fontes', kw: 'fontes sources dados abertos' },
    { g: P, label: t('Jornal'), to: '/jornal', kw: 'jornal journal edicao' },
    { g: P, label: t('Boletim'), sub: t('por cidade'), to: '/boletim', kw: 'boletim newsletter email cidade' },
  ]
  for (const p of props.posts.slice(0, 25)) rows.push({ g: Gp, label: postTitle(p, en.value), sub: t('Post'), to: postLink(p), kw: `${postExcerpt(p, en.value)} ${(p.tags || []).join(' ')}` })
  for (const n of props.news.slice(0, 12)) if (n.title && /^https?:\/\//.test(n.url || '')) rows.push({ g: Gn, label: n.title || '', sub: n.city, to: n.url || '#', kw: `${n.city || ''} ${n.source?.name || ''}` })
  for (const e of props.entities.filter((x: AnyEntity) => ['nascente', 'espaco_cultural', 'ponto_turistico'].includes(x.type) && x.name && /^(https?:\/\/|\/(?!\/))/.test(x.url || '')).slice(0, 150)) rows.push({ g: Gg, label: e.name || '', sub: `${t(TYPE_LABEL[e.type] || e.type)} · ${e.city}`, to: e.url || '#', kw: `${e.type} ${e.city} ${Object.values(e.tags || {}).join(' ')}` })
  return rows
})
const results = computed(() => {
  const nq = norm(q.value.trim())
  if (nq.length < 2) return []
  const caps: Record<string, number> = { [t('Cidades')]: 4, [t('Lugares')]: 4, Posts: 3, [t('Manchetes')]: 3 }
  const seen: Record<string, number> = {}
  return pool.value.map((i) => ({ i, s: score(i, nq) })).filter((x) => x.s).sort((a, b) => b.s - a.s || a.i.label.localeCompare(b.i.label)).filter(({ i }) => { const c = caps[i.g]; if (!c) return true; seen[i.g] = (seen[i.g] || 0) + 1; return seen[i.g] <= c }).slice(0, 8).map(({ i }) => i)
})
function submitSearch() {
  if (results.value[0]) { const to = results.value[0].to; navigateTo(to, { external: typeof to === 'string' && /^https?:/.test(to) }) }
  else { q.value = ''; requestOpen() }
}
const newsDate = (n: NewsEntity) => n.published_at?.slice(5, 10).split('-').reverse().join('/') || n.source?.collected_at || ''
const cover = usePostCover()
const postMedia = (p: any) => cover(p.poster || p.cover)
</script>

<style scoped>
.hn { color:var(--ink);padding-top:clamp(1.25rem,3vw,2.6rem) }
.hn-intro{margin:.7rem 0 0;line-height:1.4;color:var(--mut)}
.hn-head .hn-k{margin-bottom:.65rem}.hn-spotlight{position:relative;overflow:hidden;isolation:isolate;background:#100d0b;border-radius:var(--r)}
.hn-archive{margin-block:clamp(1.5rem,4vw,3rem)}.hn-archive header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.7rem;margin-bottom:.8rem}.hn-archive header h3{font-size:clamp(1.75rem,4vw,3.25rem);line-height:1;margin:0}.hn-archive header a{min-height:44px;display:inline-flex;align-items:center}
.hn-archive-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.7rem}.hn-archive-card{display:grid;align-content:end;gap:.32rem;position:relative;isolation:isolate;min-height:124px;padding:.9rem;border:1px solid var(--hair);border-radius:.8rem;color:inherit;text-decoration:none;overflow:hidden;overflow-wrap:anywhere}.hn-archive-card:hover{border-color:var(--acc-t)}.hn-archive-card .hn-k{margin:0;font-size:.67rem}.hn-archive-card strong{font-size:clamp(1.25rem,2.3vw,2.05rem);font-weight:400;line-height:1.01}.hn-archive-desc{font-size:.8rem}.hn-archive-photo{color:#f8efe8;background:#1c1310;min-height:165px}.hn-archive-photo img{position:absolute;inset:0;z-index:-2;width:100%;height:100%;object-fit:cover;object-position:center 39%}.hn-archive-photo::after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,#110a07 0%,#110a07db 32%,#110a0740 90%)}.hn-archive-photo .hn-k{color:#ffab8b}.hn-values{display:flex;flex-wrap:wrap;gap:.45rem 1rem;margin:0 0 1.15rem;color:var(--mut);font-size:.75rem}.hn-values span+span::before{content:'·';color:var(--acc-t);margin-right:.5rem}
@media(max-width:760px){.hn-archive-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.hn-archive-card{padding:.66rem}.hn-archive-photo{min-height:138px}}

.hn-head { display:flex; flex-wrap:wrap; gap:1.2rem 2rem; align-items:end; justify-content:space-between; margin-bottom:1.6rem }
.hn-h { font-size:clamp(2.6rem,7vw,6.5rem); line-height:.92; margin:0 }
.hn-actions { display:flex; flex-wrap:wrap; gap:.7rem }
.hn-library { min-width:0; white-space:normal; text-align:center }
.hn-map { background:var(--acc); border-color:var(--acc); color:#fff }
.hn-map:hover { background:var(--ink); border-color:var(--ink); color:var(--bg) }
.hn :is(a,button,input):focus-visible { outline:2px solid var(--acc-t); outline-offset:3px }
.hn :is(a,button,input) { scroll-margin-block: 5rem 10rem }
#news, #agora, #arquivo, #home-second { scroll-margin-top: 5rem }
.hn-grid { display:grid; grid-template-columns:minmax(0,7fr) minmax(0,5fr); gap:clamp(1rem,2.5vw,2rem); align-items:start }
.hn-main, .hn-post, .hn-dam { border:1px solid var(--hair); border-radius:var(--r); padding:clamp(1rem,2.4vw,1.7rem); min-width:0 }
.hn-k { color:var(--acc-t); letter-spacing:.14em; text-transform:uppercase; font-size:.78rem; margin:0 0 .9rem }
.hn-news { list-style:none; margin:0; padding:0 }
.hn-news li + li { border-top:1px solid var(--hair) }
.hn-news a { display:grid; grid-template-columns:4.6rem 1fr; grid-template-rows:auto auto; column-gap:1rem; padding:.85rem 0; color:inherit; text-decoration:none }
.hn-news time { grid-row:1 / 3; padding-top:.35em; font-size:.8rem; color:var(--mut) }
.hn-nt { font-size:clamp(1.25rem,2.6vw,1.9rem); line-height:1.05 }
.hn-news .mut { font-size:.8rem; margin-top:.25rem }
.hn-note { margin:1rem 0 0; color:var(--mut); font-size:.78rem; line-height:1.45 }
.hn-side { display:grid; gap:clamp(1rem,2.5vw,2rem); min-width:0 }
.hn-pl { display:grid; gap:.65rem; color:inherit; text-decoration:none }
.hn-pl img { width:100%; aspect-ratio:16/9; object-fit:cover; border-radius:calc(var(--r) - 4px); background:var(--dk-hair) }
.hn-pt { font-size:clamp(1.4rem,3vw,2.1rem); line-height:1.05 }
.hn-px { line-height:1.45; opacity:.85 }
.hn-go { color:var(--acc-t); letter-spacing:.12em; text-transform:uppercase; font-size:.8rem; text-decoration:underline; text-underline-offset:3px; width:fit-content }
.hn-dl { font-size:clamp(1.6rem,4vw,2.6rem); line-height:1; margin:0 0 .5rem }
.hn-dam p { margin:0 0 .8rem }
.hn-search { container-type:inline-size; margin-bottom:clamp(1rem,2.5vw,2rem); padding:clamp(1rem,2.4vw,1.7rem); border:1px solid var(--hair); border-radius:var(--r) }
.hn-search-hint { margin:.25rem 0 .65rem; line-height:1.35; overflow-wrap:anywhere }
.hn-srow { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:.7rem }
.hn-q { min-height:48px; padding:0 1rem; border:1.5px solid var(--ink); border-radius:99px; background:var(--bg); color:inherit; font:inherit }
.hn-sgo { border-color:var(--ink) }
/* The rem threshold tracks text size as well as the available search width. */
@container (max-width:19rem) {
  .hn-srow { grid-template-columns:minmax(0,1fr) }
  .hn-q { width:100%; padding-inline:.65rem }
  .hn-sgo { justify-self:start }
}
.hn-results { list-style:none; margin:1rem 0 0; padding:0; display:grid; gap:.5rem }
.hn-results a { display:grid; gap:.15rem; padding:.7rem .9rem; border:1px solid var(--hair); border-radius:12px; color:inherit; text-decoration:none }
.hn-results a:hover { border-color:var(--acc) }
.hn-results .mono { font-size:.75rem; color:var(--mut) }
.hn-empty { margin-top:.8rem }
.hn-lane { margin-top:clamp(1rem,2.5vw,2rem) }
.hn-lane { display:grid; gap:.6rem; align-content:start; min-height:100%; padding:clamp(1rem,2.4vw,1.6rem); border:1px solid var(--hair); border-radius:var(--r); color:inherit; text-decoration:none; transition:border-color .25s, transform .25s }
.hn-lane:hover { border-color:var(--acc); transform:translateY(-2px) }
.hn-ll { font-size:clamp(1.7rem,3.6vw,2.7rem); line-height:1 }
.hn-lt { line-height:1.45; opacity:.85 }
@media (max-width:900px) { .hn-grid { grid-template-columns:1fr } .hn-news a { grid-template-columns:1fr } .hn-news time { grid-row:auto; padding:0 } .hn-head { align-items:start } }
@media (prefers-reduced-motion: reduce) { .hn-lane { transition:none } .hn-lane:hover { transform:none } }
@media(max-width:355px){.hn-archive-card .hn-k{font-size:.6rem;letter-spacing:.075em;overflow-wrap:normal}}
</style>

<style>
/* Leave section navigation in place except where it would cover a slide headline or control. */
html:not(.cm-lock-sn) .app:has(.hn-spotlight[data-section-dock-overlap]) > .sn-wrap .sn-dock:not(:focus-within),
html:not(.cm-lock-sn) .app:has(.hn-spotlight[data-section-dock-overlap]) > :is(.dock,.orn,.vdock,.casc-mini,.casc-hint):not(:focus-within) { visibility:hidden;pointer-events:none }
</style>
