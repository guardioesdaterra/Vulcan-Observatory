<template>
  <main>
    <PageHead num="" :kicker="t('Projetos')" :title="t('Projetos')" :lede="t('Iniciativas de pessoas e lugares do planalto, com ficha, cronograma e formas de contribuir. Só entra o que tem fonte.')">
      <div class="pjs-intake">
        <NuxtLink class="btn lava" to="/projetos/enviar">{{ pt ? 'Enviar um projeto' : 'Submit a project' }}</NuxtLink>
        <small>{{ pt ? 'Sem cadastro. Publicação só após revisão.' : 'No account needed. Published only after review.' }}</small>
      </div>
    </PageHead>
    <VoSlider :items="slides" :label="t('Projetos')" />
    <div class="pjs-body">
      <div class="filters" role="search">
        <select v-model="area" :aria-label="t('Área')"><option value="">{{ t('Todas as áreas') }}</option><option v-for="a in areas" :key="a">{{ a }}</option></select>
        <select v-model="city" :aria-label="t('Cidade')"><option value="">{{ t('Todas as cidades') }}</option><option v-for="c in cities" :key="c" :value="c">{{ cityLabel(c) }}</option></select>
        <select v-model="owner" :aria-label="t('Tipo de responsável')"><option value="">{{ t('Pessoas e lugares') }}</option><option value="person">{{ t('Pessoas') }}</option><option value="place">{{ t('Lugares') }}</option></select>
        <button v-if="area || city || owner" type="button" class="btn-clear mono" @click="area = ''; city = ''; owner = ''">{{ t('Limpar filtros') }}</button>
      </div>
      <p class="mono mut pjs-count" role="status" aria-live="polite">{{ state === 'ok' ? `${shown.length} ${shown.length === 1 ? (pt ? 'projeto' : 'project') : t('projetos')}` : '' }}</p>
      <p v-if="state === 'error'" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>
      <ul v-else-if="state === 'loading'" class="pjs-list" aria-busy="true"><li v-for="n in 4" :key="n" class="pjs-card pjs-sk" aria-hidden="true" /></ul>
      <p v-else-if="!shown.length" class="mono mut">{{ t('Nenhum projeto com esses filtros.') }}</p>
      <ul v-else class="pjs-list">
        <li v-for="p in shown" :key="p.id">
          <NuxtLink class="pjs-card" :to="{ path: '/projeto', query: { slug: p.slug } }">
            <b class="display">{{ p.title }}</b>
            <span v-if="p.summary" class="pjs-s">{{ p.summary }}</span>
            <span class="mono pjs-m"><i v-if="p.city">{{ cityLabel(p.city) }}</i><i v-for="a in (p.areas || []).slice(0, 3)" :key="a">{{ a }}</i></span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </main>
</template>

<script setup lang="ts">
type P = { id: string; slug: string; title: string; summary?: string | null; owner_type: string; areas?: string[] | null; city?: string | null }
const { t, locale } = useLocale()
const pt = computed(() => locale.value === 'pt')
const api = useApiBase()
const state = ref<'loading' | 'ok' | 'error'>('loading')
const all = shallowRef<P[]>([])
const area = ref(''), city = ref(''), owner = ref('')
const areas = computed(() => [...new Set(all.value.flatMap((p) => p.areas || []))].sort((a, b) => a.localeCompare(b, 'pt')))
const cities = computed(() => [...new Set(all.value.map((p) => p.city).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, 'pt')))
const slides = computed(() => all.value.slice(0, 10).map((p) => ({ id: p.id, title: p.title, area: (p.areas || [])[0], city: p.city || undefined, to: { path: '/projeto', query: { slug: p.slug } } })))
const shown = computed(() => all.value.filter((p) => (!area.value || (p.areas || []).includes(area.value)) && (!city.value || p.city === city.value) && (!owner.value || p.owner_type === owner.value)))
onMounted(async () => { try { all.value = (await $fetch<{ projects: P[] }>(`${api}/api/projects`)).projects || []; state.value = 'ok' } catch { state.value = 'error' } })
useHead(() => ({ title: `${t('Projetos')} · Vulcan Observatory`, meta: [{ name: 'description', content: t('Projetos de pessoas e lugares do planalto, com ficha, cronograma e fontes.') }] }))
</script>

<style scoped>
.pjs-intake { display: flex; flex-wrap: wrap; align-items: center; gap: .7rem 1rem; margin-top: 1.5rem }
.pjs-intake .btn { min-height: 44px; margin: 0 }
.pjs-intake small { font-size: .9rem }
.pjs-body { padding-bottom: calc(7rem + var(--dock-h, 0px)) }
.filters { display: flex; flex-wrap: wrap; gap: .6rem; margin: 0 0 1rem }
.filters select { min-height: 44px; border: 1px solid var(--hair); border-radius: 99px; background: var(--surface); color: var(--ink); padding: 0 1.1rem; font: inherit; font-size: 0.875rem; flex: 1 1 11rem; min-width: 0 }
.btn-clear { min-height: 44px; padding: 0 1rem; border-radius: 99px; border: 1px solid var(--hair); background: transparent; color: inherit; cursor: pointer; font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase }
@media (max-width: 640px) { .filters select { flex: 1 1 calc(50% - .3rem); padding: 0 .8rem; font-size: 0.8125rem } }
.pjs-count { font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase; min-height: 1.2em; margin: 0 0 1rem }
.pjs-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: .9rem }
.pjs-card { display: grid; gap: .5rem; align-content: start; padding: 1.1rem 1.2rem; border: 1px solid var(--hair); border-radius: 22px; background: var(--surface); color: var(--ink); text-decoration: none; height: 100%; transition: border-color .2s } a.pjs-card:hover, a.pjs-card:focus-visible { border-color: var(--acc); outline: 0 }
.pjs-card b { font-size: 1.5rem; line-height: 1.05; font-weight: 400; overflow-wrap: anywhere } .pjs-s { font-size: 0.8438rem; line-height: 1.55; opacity: .88 }
.pjs-m { display: flex; flex-wrap: wrap; gap: .2rem .7rem; font-size: 0.7812rem; letter-spacing: .08em; text-transform: uppercase } .pjs-m i { font-style: normal; color: var(--acc-t) }
.pjs-sk { min-height: 150px; animation: pjs-sh 1.4s ease-in-out infinite alternate } @keyframes pjs-sh { to { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .pjs-sk { animation: none } }
</style>
