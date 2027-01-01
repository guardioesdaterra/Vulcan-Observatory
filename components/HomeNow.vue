<template>
  <section id="home-second" class="sec hn" tabindex="-1" aria-labelledby="hn-h">
    <div class="hn-topline"><span class="mono">{{ en ? 'Territory in the record' : 'Território em registro' }} · {{ en ? 'now on the plateau' : 'agora no planalto' }}</span><span class="mono">{{ en ? 'Poços de Caldas · MG' : 'Poços de Caldas · MG' }} · ANM {{ damUntil }}</span></div>

    <div class="hn-mast">
      <div class="hn-mast-l">
        <h2 id="hn-h" class="display hn-h">{{ en ? 'Territory in' : 'Território em' }} <em>{{ en ? 'the record' : 'registro' }}</em></h2>
        <p class="hn-intro">{{ en ? 'Highlights, recent news and the field archive.' : 'Destaques, notícias recentes e o arquivo de campo.' }}</p>
      </div>
      <form class="hn-find" role="search" @submit.prevent="submitSearch">
        <svg class="hn-mag" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
        <input id="hn-q" v-model="q" class="hn-q" type="search" autocomplete="off" :placeholder="en ? 'Search the Volcano (theme, place, spring...)' : 'Buscar no Vulcão (tema, local, nascente...)'" :aria-label="t('Buscar no Observatório')" aria-describedby="hn-search-hint" />
        <button class="hn-sgo" type="submit">{{ t('Buscar') }}</button>
        <p id="hn-search-hint" class="hn-hint mono">{{ t('Busca por tema, nascente ou post. Duas letras já mostram sugestões.') }}</p>
        <p class="mono hn-empty" role="status">{{ q.trim().length >= 2 ? resultCount : '' }}</p>
        <ul v-if="results.length" class="hn-results" :aria-label="t('Resultados')">
          <li v-for="r in results" :key="r.g + r.label + JSON.stringify(r.to)">
            <NuxtLink :to="r.to" :external="typeof r.to === 'string' && /^https?:/.test(r.to)" class="gl gl-panel"><span class="mono">{{ r.g }}</span><b>{{ r.label }}</b><span v-if="r.sub" class="mono mut">{{ r.sub }}</span></NuxtLink>
          </li>
        </ul>
        <p v-else-if="q.trim()" class="mono mut hn-empty">{{ t('Ainda não achei nos dados carregados; a busca completa continua no topo do site.') }}</p>
      </form>
    </div>

    <div class="hn-grid">
      <!-- Coluna 1: destaques da região -->
      <article id="agora" ref="spotlight" class="hn-lead" :data-section-dock-overlap="dockOverlaps || undefined">
        <div class="hn-lead-head">
          <p class="mono hn-k"><i class="hn-dot" aria-hidden="true" />{{ en ? 'Volcano library' : 'Biblioteca do Vulcão' }}</p>
          <span class="mono hn-count">{{ slideCount }}</span>
        </div>
        <h3 class="hn-lead-t display">{{ en ? 'Regional highlights' : 'Destaques da Região' }}</h3>
        <template v-if="slide">
          <h4 class="hn-hl display">{{ slide.title }}</h4>
          <p class="hn-meta2 mono"><span aria-hidden="true">◈</span>{{ slide.kicker }}<template v-if="slide.city"> · {{ slide.city }}</template></p>
          <p class="hn-txt">{{ slide.text }}</p>
          <div class="hn-btns">
            <component :is="slide.ext ? 'a' : NuxtLink" v-bind="slide.ext ? { href: slide.to, target: '_blank', rel: 'noopener' } : { to: slide.to }" class="btn hn-go-solid">{{ slide.cta || t('Abrir') }}</component>
            <ContributeBtn :kind="slide.kind" :city="slide.city" :note="slide.title" class="hn-go-ghost" />
          </div>
          <div class="hn-art">
            <component :is="slide.ext ? 'a' : NuxtLink" v-bind="slide.ext ? { href: slide.to, target: '_blank', rel: 'noopener' } : { to: slide.to }" class="hn-art-media">
              <img :src="img(slide.img)" alt="" width="320" height="320" loading="lazy" decoding="async" />
              <span class="hn-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" /></svg></span>
            </component>
            <div class="hn-art-txt">
              <p class="mono hn-art-k">{{ en ? 'Art of the act' : 'Arte do ato' }}</p>
              <p class="hn-art-p">{{ artLine }}</p>
            </div>
          </div>
          <div class="hn-nav">
            <button type="button" class="hn-arrow-btn" :aria-label="t('Anterior')" @click="go(-1)"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6" /></svg></button>
            <button type="button" class="hn-arrow-btn" :aria-label="t('Próximo')" @click="go(1)"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6" /></svg></button>
          </div>
        </template>
      </article>

      <!-- Coluna 2: arquivo de campo + fontes públicas -->
      <div class="hn-col">
        <article id="arquivo" class="hn-panel">
          <header class="hn-ph"><h3 class="display">{{ en ? 'Field archive' : 'Arquivo de campo' }}</h3><NuxtLink to="/videos/" class="mono hn-pill">{{ en ? 'All videos' : 'Todos os vídeos' }}</NuxtLink></header>
          <div class="hn-rows">
            <NuxtLink v-for="item in archive" :key="item.to" :to="item.to" class="hn-row">
              <span class="hn-rtext"><span class="mono hn-k2">{{ en ? item.enKind : item.kind }}</span><strong class="display hn-rt">{{ en ? item.en : item.pt }}</strong></span>
              <span class="mono hn-rgo">{{ en ? item.enDesc : item.desc }} <span aria-hidden="true">→</span></span>
            </NuxtLink>
          </div>
        </article>

        <article class="hn-panel">
          <header class="hn-ph"><h3 class="display">{{ en ? 'Public sources' : 'Fontes públicas' }}</h3><NuxtLink :to="sources.to" class="mono hn-pill">{{ en ? 'Data and layers' : 'Dados e camadas' }} <span aria-hidden="true">→</span></NuxtLink></header>
          <p class="hn-panel-txt">{{ en ? sources.enDesc : sources.desc }}</p>
          <ul class="hn-chips"><li v-for="v in values" :key="v" class="mono">{{ v }}</li></ul>
          <p v-if="damLevels" class="hn-dam"><strong class="mono">{{ t('Barragens') }}: {{ damLevels }}</strong><span class="mono mut">{{ t('Boletim da ANM, dados até') }} {{ damUntil }}. {{ t('Nada aqui é acusação.') }}</span></p>
        </article>
      </div>

      <!-- Coluna 3: manchetes + reels -->
      <div class="hn-col">
        <article id="news" class="hn-panel">
          <header class="hn-ph"><h3 class="display">{{ en ? 'Filtered headlines' : 'Manchetes filtradas' }}</h3></header>
          <p class="hn-panel-txt hn-note">{{ t('Títulos e links, com cidade, fonte e data por item. A coleta é programada a cada 6 horas; as datas exibidas não indicam a última execução.') }}</p>
          <ul class="hn-news">
            <li v-for="n in news" :key="n.id">
              <a :href="n.url" target="_blank" rel="noopener">
                <span class="hn-nt"><time class="mono hn-nd" :datetime="n.published_at || ''">{{ newsDate(n) }}</time>{{ n.title }}</span>
                <span class="mono mut hn-nm">{{ n.city }} · {{ n.source?.name }}</span>
              </a>
            </li>
          </ul>
          <p v-if="!news.length" class="mono mut hn-panel-txt">{{ t('Nenhuma manchete disponível nesta seleção.') }}</p>
        </article>

        <article class="hn-panel">
          <header class="hn-ph"><h3 class="display">{{ en ? 'From the Observatory' : 'Do Observatório' }} <span class="hn-sep">·</span> {{ en ? 'Reels and posts' : 'Reels e posts' }}</h3><NuxtLink to="/posts?view=reels" class="mono hn-pill">{{ t('Abrir') }} <span aria-hidden="true">→</span></NuxtLink></header>
          <p class="hn-panel-txt">{{ t('Vídeos, matérias e registros publicados pelo Observatório.') }}</p>
          <ul class="hn-reels">
            <li v-for="r in reels" :key="r.key">
              <NuxtLink :to="r.to" class="hn-reel" data-cursor="ver">
                <img :src="r.img" alt="" width="220" height="220" :loading="r.key === reels[0]?.key || r.key === reels[1]?.key ? 'eager' : 'lazy'" decoding="async" />
                <span class="hn-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" /></svg></span>
              </NuxtLink>
            </li>
          </ul>
        </article>
      </div>
    </div>
  </section>
</template>


<script setup lang="ts">
import { NuxtLink } from '#components'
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
  const content = spotlight.value?.querySelectorAll('.hn-hl,.hn-btns,.hn-art,.hn-lead-t')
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

const titleKey = (s?: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3)
const similar = (a: string[], b: string[]) => {
  if (!a.length || !b.length) return false
  const hits = a.filter(w => b.includes(w)).length
  return hits / Math.min(a.length, b.length) > 0.6
}
const news = computed(() => {
  const seen = new Set(spotlightLinks.value)
  const keys: string[][] = []
  const out: NewsEntity[] = []
  for (const row of props.news) {
    const key = destination(row.url)
    if (!key || seen.has(key)) continue
    seen.add(key)
    const tk = titleKey(row.title)
    if (keys.some(k => similar(k, tk))) continue
    keys.push(tk); out.push(row)
    if (out.length === 3) break
  }
  return out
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

// Seção "Território em registro": destaque da região com navegação própria, arquivo, fontes, manchetes e reels.
const slideIx = ref(0)
const slide = computed(() => visibleSlides.value[slideIx.value] || visibleSlides.value[0])
const slideCount = computed(() => `${String((slideIx.value || 0) + 1).padStart(2, '0')} / ${String(visibleSlides.value.length).padStart(2, '0')}`)
function go(d: number) { const n = visibleSlides.value.length; if (!n) return; slideIx.value = (slideIx.value + d + n) % n }
const archive = computed(() => collections.filter(c => c.to !== '/explorar'))
const sources = computed(() => collections.find(c => c.to === '/explorar') || { to: '/explorar', pt: 'Dados e camadas', en: 'Data and layers', desc: '', enDesc: '', kind: '', enKind: '' })
const values = computed(() => en.value ? ['Water is a commons', 'Community evidence', 'Volcanic plateau'] : ['Água é bem comum', 'Evidência da comunidade', 'Planalto Vulcânico'])
const longDate = (iso?: string | null) => { if (!iso) return ''; const d = new Date(iso); return isNaN(d.getTime()) ? '' : d.toLocaleDateString(en.value ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long' }) }
const artLine = computed(() => {
  const p = p0.value
  if (!p) return slide.value?.text || ''
  const bits = [p.credit || p.gallery?.[0]?.credit, longDate(p.published_at)].filter(Boolean)
  return bits.length ? bits.join(' · ') : postExcerpt(p, en.value)
})
const reels = computed(() => props.posts
  .filter(p => p.slug && (p.video || p.poster || p.cover))
  .slice(0, 6)
  .map(p => ({ key: p.slug, to: { path: '/post', query: { id: p.slug } }, img: cover(p.poster || p.cover || '') })))
</script>

<style scoped>
/* Território em registro: grade editorial densa, preto AMOLED, laranja de acento. */
.hn{--ice:168,214,255;--ink:#f5efe8;--mut:rgba(240,235,228,.68);color:var(--ink);padding-top:0}
.hn-topline>span{min-width:0;overflow:hidden;text-overflow:ellipsis}
.hn-topline>span:last-child{white-space:nowrap;text-align:right}
/* Faixa preta nos dois temas: id vence a regra html.light .sec do main.css, que pinta o gradiente claro por cima.
   O fundo continua o do hero (.tupa-contour): mesmo preto e a mesma grade de 160px, sem troca de tom nem
   emenda. O background-position sobe o padrao pelo que o hero ja desenhou (100svh), senao as linhas da
   grade nascem fora de fase e a emenda aparece como um degrau. */
#home-second{background-color:#000;background-image:repeating-linear-gradient(90deg,#fff1 0 1px,transparent 1px 160px),repeating-linear-gradient(0deg,#fff1 0 1px,transparent 1px 160px);background-position:0 calc(0px - 100svh)}
.hn-topline{display:flex;justify-content:space-between;gap:1rem;padding:.55rem 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:.62rem;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.42)}
.hn-mast{display:grid;grid-template-columns:minmax(0,1fr) minmax(360px,540px);align-items:center;gap:clamp(1.2rem,3vw,2.6rem);padding:clamp(1.4rem,3vw,2.4rem) 0 clamp(.9rem,2vw,1.4rem)}
.hn-h{margin:0;font-size:clamp(2.6rem,6.4vw,5.9rem);line-height:.92;letter-spacing:-.015em;font-weight:400}
.hn-h em{font-style:italic;color:var(--acc)}
.hn-intro{margin:clamp(.7rem,1.6vw,1.1rem) 0 0;color:var(--mut);font-size:clamp(.95rem,1.2vw,1.05rem);line-height:1.4}
.hn-find{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.5rem;padding:.3rem .3rem .3rem .8rem;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:#131315}
.hn-mag{color:rgba(255,255,255,.4);flex:none}
.hn-q{min-height:40px;width:100%;border:0;background:none;color:inherit;font:inherit;font-size:.9rem;padding:0}
.hn-q{text-overflow:ellipsis}
.hn-q::placeholder{color:rgba(255,255,255,.36);text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
.hn-q:focus-visible{outline:none}
.hn-find:focus-within{border-color:var(--acc)}
.hn-sgo{min-height:36px;padding:0 1rem;border:0;border-radius:9px;background:var(--acc);color:#1a0a04;font:inherit;font-size:.82rem;font-weight:600;cursor:pointer}
.hn-sgo:hover{background:#ff6a3d}
.hn-hint{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.hn-empty{grid-column:1/-1;margin:.2rem 0;font-size:.7rem;color:var(--mut)}
.hn-results{grid-column:1/-1;list-style:none;margin:.35rem 0 0;padding:0;display:grid;gap:.3rem}
.hn-results a{display:grid;gap:.1rem;padding:.5rem .7rem;border:1px solid rgba(255,255,255,.1);border-radius:9px;background:rgba(255,255,255,.03);color:inherit;text-decoration:none}
.hn-results a:hover{border-color:var(--acc)}
.hn-results .mono{font-size:.66rem;color:var(--mut)}

.hn-grid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr) minmax(0,1.02fr);gap:clamp(.8rem,1.5vw,1.2rem);align-items:start}
.hn-col{display:grid;gap:clamp(.8rem,1.5vw,1.2rem);min-width:0;align-content:start}

.hn-lead{position:relative;display:grid;gap:.55rem;height:100%;align-content:start;padding:clamp(.9rem,1.6vw,1.15rem);border-radius:14px;background:#121213;border:1px solid rgba(255,255,255,.07)}
.hn-lead-head{display:flex;align-items:center;justify-content:space-between;gap:.6rem}
.hn-k{display:inline-flex;align-items:center;gap:.45rem;margin:0;color:var(--acc-t);letter-spacing:.14em;text-transform:uppercase;font-size:.64rem}
.hn-dot{width:6px;height:6px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 3px rgba(255,75,31,.2)}
.hn-count{font-size:.66rem;letter-spacing:.1em;padding:.18rem .5rem;border:1px solid rgba(255,75,31,.55);border-radius:99px;color:#ff9a7a;white-space:nowrap}
.hn-lead-t{margin:0;font-size:clamp(1.25rem,1.9vw,1.5rem);line-height:1.1;font-weight:400;color:rgba(255,255,255,.9)}
.hn-hl{margin:.15rem 0 0;font-size:clamp(1.65rem,2.9vw,2.3rem);line-height:1.04;font-weight:400}
.hn-meta2{display:flex;align-items:center;gap:.35rem;margin:0;font-size:.68rem;letter-spacing:.06em;text-transform:none;color:rgba(255,255,255,.5)}
.hn-meta2 span{color:var(--acc)}
.hn-txt{margin:.1rem 0 0;color:rgba(255,255,255,.66);font-size:.86rem;line-height:1.5}
.hn-btns{display:flex;flex-wrap:wrap;gap:.5rem;margin:.35rem 0 .1rem}
.hn-btns :deep(.btn),.hn-btns .hn-go-solid,.hn-btns :deep(.cb-l){border-radius:9px}
.hn-go-solid{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 1.05rem;border:1px solid var(--acc);border-radius:9px;background:var(--acc);color:#1a0a04;font-size:.84rem;font-weight:600;text-decoration:none}
.hn-go-solid:hover{background:#ff6a3d;border-color:#ff6a3d;color:#fff}
.hn-btns :deep(.cb-l){min-height:40px;padding:0 1rem;border:1px solid rgba(255,255,255,.2);background:none;color:#fff;font-size:.84rem;text-transform:none;letter-spacing:0;border-radius:9px}
.hn-btns :deep(.cb-l:hover){border-color:var(--acc);color:var(--acc)}
.hn-art{display:grid;grid-template-columns:104px minmax(0,1fr);gap:.7rem;align-items:center;margin-top:.35rem;padding:.5rem;border-radius:11px;background:#18181a;border:1px solid rgba(255,255,255,.06)}
.hn-art-media{position:relative;display:block;border-radius:8px;overflow:hidden;aspect-ratio:1/1;background:#0c0c0d}
.hn-art-media img{width:100%;height:100%;object-fit:cover;display:block}
.hn-play{position:absolute;inset:0;margin:auto;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.4);color:#fff}
.hn-art-k{margin:0 0 .2rem;font-size:.6rem;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.42)}
.hn-art-p{margin:0;font-size:.76rem;line-height:1.42;color:rgba(255,255,255,.72)}
.hn-nav{display:flex;gap:.4rem;justify-content:flex-end;margin-top:auto;padding-top:.35rem}
.hn-arrow-btn{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(255,255,255,.16);background:none;color:rgba(255,255,255,.75);cursor:pointer}
.hn-arrow-btn:hover{border-color:var(--acc);color:var(--acc)}

.hn-panel{padding:clamp(.85rem,1.5vw,1.05rem);border-radius:13px;background:#101011;border:1px solid rgba(255,255,255,.07);min-width:0}
.hn-ph{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-bottom:.5rem}
.hn-ph h3{margin:0;font-size:clamp(1.1rem,1.7vw,1.32rem);line-height:1.1;font-weight:400}
.hn-sep{color:var(--acc);padding:0 .1rem}
.hn-pill{display:inline-flex;align-items:center;gap:.25rem;min-height:28px;padding:.1rem .55rem;border:1px solid rgba(255,255,255,.18);border-radius:99px;font-size:.6rem;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.7);text-decoration:none;white-space:nowrap}
.hn-pill:hover{border-color:var(--acc);color:var(--acc)}
.hn-panel-txt{margin:.1rem 0 .5rem;font-size:.76rem;line-height:1.45;color:rgba(255,255,255,.55)}
.hn-note{margin-bottom:.45rem}
.hn-rows{display:grid}
.hn-row{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.62rem .1rem;border-top:1px solid rgba(255,255,255,.08);color:inherit;text-decoration:none}
.hn-row:first-child{border-top-color:transparent;padding-top:.1rem}
.hn-rtext{display:grid;gap:.1rem;min-width:0}
.hn-k2{font-size:.6rem;letter-spacing:.11em;text-transform:uppercase;color:rgba(255,255,255,.42)}
.hn-rt{font-size:clamp(1rem,1.5vw,1.18rem);line-height:1.1;font-weight:400}
.hn-rgo{font-size:.62rem;letter-spacing:.06em;text-transform:none;color:#ff9a7a;white-space:nowrap}
.hn-row:hover .hn-rt{color:var(--acc)}
.hn-row:hover .hn-rgo{color:#fff}
.hn-chips{display:flex;flex-wrap:wrap;gap:.3rem;list-style:none;margin:0 0 .5rem;padding:0}
.hn-chips li{padding:.24rem .55rem;border:1px solid rgba(255,255,255,.16);border-radius:99px;font-size:.6rem;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.62)}
.hn-dam{display:grid;gap:.15rem;margin:0;padding-top:.5rem;border-top:1px solid rgba(255,255,255,.08)}
.hn-dam strong{font-size:.68rem;letter-spacing:.06em;text-transform:none;color:#fff}
.hn-dam span{font-size:.66rem;line-height:1.4;text-transform:none}

.hn-news{list-style:none;margin:0;padding:0;display:grid;gap:.42rem}
.hn-news a{display:grid;gap:.1rem;color:inherit;text-decoration:none}
.hn-nt{font-size:.84rem;line-height:1.35;color:rgba(255,255,255,.88)}
.hn-nd{color:var(--acc);font-size:.66rem;letter-spacing:.04em;margin-right:.4rem;text-transform:none}
.hn-nm{font-size:.62rem;letter-spacing:.05em;text-transform:none;color:rgba(255,255,255,.42)}
.hn-news a:hover .hn-nt{color:var(--acc)}
.hn-reels li:last-child:nth-child(3n+2){grid-column:span 2}
.hn-reels{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.34rem}
.hn-reel{position:relative;display:block;border-radius:7px;overflow:hidden;aspect-ratio:16/10;background:#0b0b0c}
.hn-reel img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .35s var(--ease)}
.hn-reel:hover img{transform:scale(1.05)}
.hn-reel .hn-play{width:22px;height:22px}
.hn-reel .hn-play svg{width:10px;height:10px}

.hn :is(a,button,input):focus-visible{outline:2px solid #ffb199;outline-offset:3px}
#news,#agora,#arquivo,#home-second{scroll-margin-top:5rem}
@media (max-width:1080px){
  .hn-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .hn-lead{grid-column:1/-1}
  .hn-mast{grid-template-columns:1fr}
}
@media (max-width:760px){
  .hn-grid{grid-template-columns:1fr}
  .hn-topline{font-size:.5rem;letter-spacing:.08em;gap:.1rem .6rem;flex-wrap:wrap;line-height:1.35}
  /* Em 390 a linha do ANM era cortada com reticencias; aqui ela quebra em duas linhas. */
  .hn-topline>span:last-child{white-space:normal;text-align:left;overflow:visible;text-overflow:clip}
  .hn-h{font-size:clamp(2.3rem,11vw,3.2rem)}
  .hn-find{border-radius:12px}
  .hn-art{grid-template-columns:76px minmax(0,1fr);gap:.55rem;align-items:start}
  .hn-art-p{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
  .hn-reels{grid-template-columns:repeat(3,minmax(0,1fr));gap:.3rem}
  .hn-rgo{font-size:.58rem}
}
@media (prefers-reduced-motion:reduce){.hn-reel img{transition:none}.hn-reel:hover img{transform:none}}
</style>


<style>
/* O dock de seções não cobre o destaque quando ele está sob o polegar. */
html:not(.cm-lock-sn) .app:has(.hn-lead[data-section-dock-overlap]) > .sn-wrap .sn-dock:not(:focus-within),
html:not(.cm-lock-sn) .app:has(.hn-lead[data-section-dock-overlap]) > :is(.dock,.orn,.vdock,.casc-mini,.casc-hint):not(:focus-within) { visibility:hidden;pointer-events:none }
</style>
