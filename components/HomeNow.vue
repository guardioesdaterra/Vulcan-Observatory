<template>
  <section id="agora" class="sec hn" aria-labelledby="hn-h">
    <div class="chap mono"><b>02</b><i /><span>{{ t('Agora no planalto') }}</span></div>
    <div class="hn-head">
      <h2 id="hn-h" class="display hn-h">{{ t('O que está acontecendo') }}</h2>
      <div class="hn-actions"><NuxtLink to="/mapa" class="btn hn-map">{{ t('Abrir o mapa vivo') }}</NuxtLink><NuxtLink to="/explorar" class="btn line">{{ t('Explorar os dados') }}</NuxtLink><NuxtLink :to="libraryPath" class="btn line hn-library">{{ t('Biblioteca do Vulcão') }}</NuxtLink></div>
    </div>


    <form class="hn-search" role="search" @submit.prevent="submitSearch">
      <label class="mono hn-k" for="hn-q">{{ t('Buscar no Observatório') }}</label>
      <p id="hn-search-hint" class="hn-search-hint mut">{{ t('Tema, nascente, perfil, Jornal ou post…') }}</p>
      <div class="hn-srow">
        <input id="hn-q" v-model="q" class="hn-q" type="search" autocomplete="off" maxlength="120" aria-describedby="hn-search-hint" />
        <button class="btn hn-sgo" type="submit">{{ t('Buscar') }}</button>
      </div>
      <p v-if="active" class="mono mut hn-empty" role="status">{{ pending ? t('Carregando resultados…') : resultCount }}{{ partial ? ` · ${t('Algumas fontes não carregaram.')}` : '' }}</p>
      <ul v-if="results.length" class="hn-results" :aria-label="t('Resultados')">
        <li v-for="r in results" :key="r.kind + r.label + JSON.stringify(r.to)">
          <NuxtLink :to="r.to" :external="r.external || (typeof r.to === 'string' && /^https?:/.test(r.to))" class="gl gl-panel">
            <span class="mono">{{ group(r.kind) }}</span><b>{{ r.label }}</b>
            <ObservatorySearchQuote v-if="r.quote" :quote="r.quote" />
            <span v-if="r.sub" class="mono mut">{{ r.sub }}</span>
          </NuxtLink>
        </li>
      </ul>
      <div v-if="active" class="hn-search-actions">
        <button v-if="ranked.length > limit" class="btn line hn-more" type="button" @click="limit += 12">{{ t('Mostrar mais resultados') }}</button>
        <button class="btn line hn-more" type="button" @click="requestOpen(q)">{{ t('Buscar no site inteiro') }}</button>
      </div>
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
          <NuxtLink to="/#barragem" class="mono hn-go">{{ t('Ver fontes') }}</NuxtLink>
        </article>
      </div>
    </div>

    <div class="hn-lanes">
      <NuxtLink to="/mapa" class="hn-lane" data-cursor="ver"><span class="display hn-ll">{{ t('Mapa vivo') }}</span><span class="hn-lt">{{ t('Processos da ANM, áreas protegidas e agentes culturais em camadas.') }}</span><span class="mono hn-go">{{ t('Abrir') }}</span></NuxtLink>
      <NuxtLink to="/explorar" class="hn-lane" data-cursor="ver"><span class="display hn-ll">{{ t('Dados e camadas') }}</span><span class="hn-lt">{{ t('Cidades, águas, ciência e o arquivo completo com fontes.') }}</span><span class="mono hn-go">{{ t('Abrir') }}</span></NuxtLink>
      <NuxtLink to="/posts?view=reels" class="hn-lane" data-cursor="ver"><span class="display hn-ll">{{ t('Reels e posts') }}</span><span class="hn-lt">{{ t('Vídeos, matérias e registros publicados pelo Observatório.') }}</span><span class="mono hn-go">{{ t('Abrir') }}</span></NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { postTitle, postExcerpt, postAlt, type Post } from '~/composables/usePosts'
import { matchLabel, normalizeSearch, rankSearch, type SearchQuote } from '~/utils/observatorySearch.mjs'
import { TYPE_LABEL } from '~/composables/useEntities'
type NewsEntity = { id?: string; title?: string; url?: string; city?: string; published_at?: string; source?: { name?: string; collected_at?: string } }
type AnyEntity = Record<string, any>
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const props = defineProps<{
  news: NewsEntity[]
  posts: Post[]
  entities: AnyEntity[]
  damLevels: string
  damUntil: string
}>()
const news = computed(() => props.news.slice(0, 3))
const p0 = computed(() => props.posts[0])
const q = ref('')
const { requestOpen } = useCommandSearch()
const nq = computed(() => normalizeSearch(q.value))
const active = computed(() => nq.value.length >= 2)
const limit = ref(8)
watch(q, () => { limit.value = 8 })
const { matches, pending, partial, load } = useObservatorySearch(q, toRef(props, 'posts'))
const resultCount = computed(() => `${ranked.value.length} ${ranked.value.length === 1 ? t('resultado') : t('resultados')}`)
type Kind = 'page' | 'place' | 'news' | 'profile' | 'post' | 'jornal'
type HomeResult = { kind: Kind; label: string; sub?: string; to: string; external?: boolean; quote?: SearchQuote; score: number; order?: number }
const group = (kind: Kind) => t({ page: 'Páginas', place: 'Lugares', news: 'Manchetes', profile: 'Perfis', post: 'Posts', jornal: 'Jornal' }[kind])
const libraryPath = '/biblioteca/'
const prataPath = `${libraryPath}documentarios/prata-ativa/`
const pool = computed(() => {
  const rows: (Omit<HomeResult, 'score'> & { kw: string })[] = [
    { kind: 'page', label: t('Biblioteca do Vulcão'), to: libraryPath, kw: 'biblioteca library acervo catalog catálogo documentary documentário pesquisa research' },
    { kind: 'page', label: 'Prata Ativa', sub: t('Ficha do documentário'), to: prataPath, kw: 'prata ativa documentary documentário film filme' },
    { kind: 'page', label: t('Mapa'), sub: t('processos e camadas'), to: '/mapa', kw: 'map mapa territorio' },
    { kind: 'page', label: t('Explorar'), sub: t('dados'), to: '/explorar', kw: 'explore explorar dados data' },
    { kind: 'page', label: t('Pessoas'), to: '/pessoas', kw: 'perfis pessoas directory profiles' },
    { kind: 'page', label: 'Posts', to: '/posts', kw: 'posts noticias artigos reels videos' },
    { kind: 'page', label: t('Fontes'), to: '/fontes', kw: 'fontes sources dados abertos' },
    { kind: 'page', label: t('Jornal'), to: '/jornal', kw: 'jornal journal edicao' },
    { kind: 'page', label: t('Boletim'), sub: t('por cidade'), to: '/boletim', kw: 'boletim newsletter email cidade' },
  ]
  for (const n of props.news.slice(0, 12)) if (n.title && n.url && /^https?:\/\//.test(n.url)) rows.push({ kind: 'news', label: n.title, sub: n.city, to: n.url, kw: `${n.city || ''} ${n.source?.name || ''}` })
  for (const e of props.entities.filter((x: AnyEntity) => ['nascente', 'espaco_cultural', 'ponto_turistico'].includes(x.type) && x.name && /^(https?:\/\/|\/(?!\/))/.test(x.url || '')).slice(0, 150)) rows.push({ kind: 'place', label: e.name, sub: `${t(TYPE_LABEL[e.type] || e.type)} · ${e.city}`, to: e.url, kw: `${e.type} ${e.city} ${Object.values(e.tags || {}).join(' ')}` })
  return rows
})
const ranked = computed(() => active.value ? rankSearch<HomeResult>([
  ...pool.value.map((r) => ({ ...r, score: matchLabel(r.label, nq.value, r.kw) })), ...matches.value,
], {}) : [])
const results = computed(() => ranked.value.slice(0, limit.value))
function submitSearch() { load() }
const newsDate = (n: NewsEntity) => n.published_at?.slice(5, 10).split('-').reverse().join('/') || n.source?.collected_at || ''
const cover = usePostCover()
const postMedia = (p: Post) => cover(p.poster || p.cover)
</script>

<style scoped>
.hn { color: var(--ink) }
.hn-head { display:flex; flex-wrap:wrap; gap:1.2rem 2rem; align-items:end; justify-content:space-between; margin-bottom:1.6rem }
.hn-h { font-size:clamp(2.6rem,7vw,6.5rem); line-height:.92; margin:0 }
.hn-actions { display:flex; flex-wrap:wrap; gap:.7rem }
.hn-library { min-width:0; white-space:normal; text-align:center }
.hn-map { background:var(--acc); border-color:var(--acc); color:#fff }
.hn-map:hover { background:var(--ink); border-color:var(--ink); color:var(--bg) }
.hn :is(a,button,input):focus-visible { outline:2px solid var(--acc-t); outline-offset:3px }
.hn :is(a,button,input) { scroll-margin-block: 5rem 10rem }
#news, #agora { scroll-margin-top: 5rem }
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
.hn-empty, .hn-more { margin-top:.8rem }
.hn-search-actions { display:flex; flex-wrap:wrap; gap:0 .65rem }
.hn-lanes { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:clamp(.8rem,2vw,1.4rem); margin-top:clamp(1rem,2.5vw,2rem) }
.hn-lane { display:grid; gap:.6rem; align-content:start; min-height:100%; padding:clamp(1rem,2.4vw,1.6rem); border:1px solid var(--hair); border-radius:var(--r); color:inherit; text-decoration:none; transition:border-color .25s, transform .25s }
.hn-lane:hover { border-color:var(--acc); transform:translateY(-2px) }
.hn-ll { font-size:clamp(1.7rem,3.6vw,2.7rem); line-height:1 }
.hn-lt { line-height:1.45; opacity:.85 }
@media (max-width:900px) { .hn-grid { grid-template-columns:1fr } .hn-lanes { grid-template-columns:1fr } .hn-news a { grid-template-columns:1fr } .hn-news time { grid-row:auto; padding:0 } .hn-head { align-items:start } }
@media (prefers-reduced-motion: reduce) { .hn-lane { transition:none } .hn-lane:hover { transform:none } }
</style>
