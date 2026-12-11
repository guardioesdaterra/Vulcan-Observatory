<template>
  <main class="pr">
    <nav class="pr-nav"><NuxtLink to="/projetos" class="mono">{{ t('Projetos') }}</NuxtLink></nav>
    <p v-if="state === 'loading'" class="mono mut" role="status" aria-busy="true">{{ t('Carregando…') }}</p>
    <p v-else-if="state === 'missing'" class="mono mut" role="status">{{ t('Este projeto não existe ou ainda não foi aprovado.') }}</p>
    <p v-else-if="state === 'error'" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>
    <article v-else-if="p">
      <header class="pr-h">
        <h1 class="display">{{ p.title }}</h1>
        <p v-if="p.summary" class="pr-sum">{{ p.summary }}</p>
        <p class="mono pr-meta"><span v-if="p.city">{{ cityLabel(p.city) }}</span><span v-for="a in p.areas || []" :key="a">{{ a }}</span>
          <NuxtLink v-if="p.owner_type === 'place'" :to="placeProfileLink(p.owner_id)">{{ t('Ver o lugar') }}</NuxtLink></p>
      </header>
      <section v-for="(b, i) in p.blocks || []" :key="i" class="pr-b" :class="'t-' + b.type">
        <h2 class="mono">{{ b.title || t(TYPE[b.type] || '') }}</h2>
        <p v-if="b.body" class="pr-body">{{ b.body }}</p>
        <ul v-if="b.type === 'ficha_tecnica' && b.items?.length" class="pr-dl"><li v-for="(it, k) in b.items" :key="k"><span class="mono">{{ it.role || it.label }}</span><b>{{ it.name || it.detail }}</b></li></ul>
        <ol v-else-if="b.type === 'cronograma' && b.items?.length" class="pr-tl"><li v-for="(it, k) in b.items" :key="k"><span class="mono">{{ it.when }}</span><div><b>{{ it.what || it.name }}</b><em v-if="it.status" class="mono">{{ it.status }}</em></div></li></ol>
        <ul v-else-if="b.type === 'contribuicao' && b.items?.length" class="pr-ct"><li v-for="(it, k) in b.items" :key="k"><span class="mono">{{ it.kind }}</span><b>{{ it.label || it.what }}</b><span v-if="it.detail">{{ it.detail }}</span><a v-if="it.url" :href="it.url" target="_blank" rel="noopener" class="btn line sm ext-ind">{{ t('Abrir') }}</a></li></ul>
        <ul v-else-if="b.type === 'links' && b.items?.length" class="pr-ln"><li v-for="(it, k) in b.items" :key="k"><a v-if="it.url" :href="it.url" :target="it.url.startsWith('/') ? undefined : '_blank'" rel="noopener">{{ it.label || it.url }}</a><span v-else>{{ it.label }}</span></li></ul>
        <ul v-else-if="b.type === 'galeria' && b.items?.length" class="pr-gl"><li v-for="(it, k) in b.items" :key="k"><img v-if="it.url" :src="it.url" :alt="it.alt || ''" loading="lazy" decoding="async"><span v-if="it.credit" class="mono">{{ t('Foto') }}: {{ it.credit }}</span></li></ul>
        <ul v-else-if="b.items?.length" class="pr-ln"><li v-for="(it, k) in b.items" :key="k">{{ Object.values(it).filter((x) => x && typeof x === 'string' && !x.startsWith('http')).join(' · ') }}</li></ul>
      </section>
      <section v-if="p.sources?.length" class="pr-b pr-src"><h2 class="mono">{{ t('Fontes') }}</h2>
        <ul class="pr-ln"><li v-for="(s, i) in p.sources" :key="i"><a v-if="s.url" :href="s.url" target="_blank" rel="noopener" class="ext-ind">{{ s.system }}</a><span v-else>{{ s.system }}</span><span v-if="s.license" class="mono mut"> · {{ s.license }}</span></li></ul></section>
    </article>
  </main>
</template>

<script setup lang="ts">
import { placeProfileLink } from '~/composables/culturalAgentRoutes'
type It = Record<string, string>
type Blk = { type: string; title?: string; body?: string; items?: It[] }
type Pj = { id: string; slug: string; title: string; summary?: string | null; owner_type: string; owner_id: string; areas?: string[] | null; city?: string | null; blocks?: Blk[] | null; sources?: { system: string; url?: string; license?: string }[] | null }
const { t } = useLocale()
const api = useApiBase()
const route = useRoute()
const TYPE: Record<string, string> = { descricao: 'Sobre', texto: 'Texto', ficha_tecnica: 'Ficha técnica', cronograma: 'Cronograma', contribuicao: 'Como contribuir', links: 'Links', galeria: 'Galeria' }
const state = ref<'loading' | 'ok' | 'missing' | 'error'>('loading')
const p = ref<Pj | null>(null)
async function load() {
  const slug = String(route.query.slug || '')
  if (!slug) { state.value = 'missing'; return }
  state.value = 'loading'
  try { p.value = (await $fetch<{ project: Pj }>(`${api}/api/project`, { query: { slug } })).project; state.value = p.value ? 'ok' : 'missing' }
  catch (e: any) { state.value = e?.statusCode === 404 || e?.status === 404 ? 'missing' : 'error' }
}
onMounted(() => { window.scrollTo(0, 0); load() })
watch(() => route.query.slug, load)
useHead(() => ({ title: `${p.value?.title || t('Projeto')} · Vulcan Observatory`, meta: [{ name: 'description', content: p.value?.summary || t('Projeto no Vulcan Observatory.') }, ...(state.value === 'missing' ? [{ name: 'robots', content: 'noindex' }] : [])] }))
</script>

<style>
main.pr.pr { padding: clamp(7rem, 14vw, 10rem) var(--pad) clamp(6rem, 10vw, 7rem); max-width: 900px; margin: 0 auto }
.pr-nav { margin: 0 0 1.5rem } .pr-nav a { font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase; display: inline-block; padding: .6rem 0 }
.pr-h h1 { font-size: clamp(2.4rem, 8vw, 4.4rem); line-height: .98; font-weight: 400; margin: 0 0 1rem; overflow-wrap: anywhere }
.pr-sum { font-size: 1.15rem; line-height: 1.5; margin: 0 0 1rem }
.pr-meta { display: flex; flex-wrap: wrap; gap: .3rem 1rem; font-size: 0.7812rem; letter-spacing: .1em; text-transform: uppercase; color: var(--acc-t) } .pr-meta a { color: inherit }
.pr-b { border-top: 1px solid var(--hair); margin-top: 2rem; padding-top: 1.3rem } .pr-b h2 { margin: 0 0 .9rem; font-size: 0.8125rem; letter-spacing: .12em; text-transform: uppercase; opacity: .7 }
.pr-body { margin: 0 0 1rem; line-height: 1.65; white-space: pre-line; overflow-wrap: anywhere }
.pr-b ul, .pr-b ol { list-style: none; margin: 0; padding: 0; display: grid; gap: .6rem }
.pr-dl li, .pr-ct li { display: grid; gap: .2rem; padding: .8rem 1rem; border: 1px solid var(--hair); border-radius: 18px; background: var(--surface) } .pr-dl .mono, .pr-ct .mono, .pr-tl .mono { font-size: 0.7812rem; letter-spacing: .1em; text-transform: uppercase; color: var(--acc-t) } .pr-dl b, .pr-ct b, .pr-tl b { font-weight: 500 } .pr-ct .btn { justify-self: start; margin-top: .3rem }
.pr-tl li { display: grid; grid-template-columns: 7rem 1fr; gap: .8rem; padding: .7rem 0; border-bottom: 1px solid var(--hair) } .pr-tl em { display: block; font-style: normal; opacity: .75 }
@media (max-width: 520px) { .pr-tl li { grid-template-columns: 1fr; gap: .2rem } }
.pr-ln a { display: inline-block; padding: .35rem 0; text-decoration: underline; text-underline-offset: 3px; overflow-wrap: anywhere }
.pr-gl { grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)) !important } .pr-gl li { display: grid; gap: .3rem } .pr-gl img { width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: 16px; background: var(--surface) } .pr-gl .mono { font-size: 0.7812rem; letter-spacing: .08em; text-transform: uppercase; opacity: .7 }
</style>
