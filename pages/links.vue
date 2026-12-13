<template>
  <main class="links-page">
    <div class="lk-directory">
      <h1 class="lk-title">Links</h1>
      <nav :aria-label="label('Links do Observatório', 'Observatory links')">
        <ul class="lk-grid">
          <li v-for="link in links" :key="link.to">
            <NuxtLink :to="link.to" class="lk-link">
              <span>{{ label(link.pt, link.en) }}</span><span class="lk-arrow" aria-hidden="true">→</span>
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <section class="lk-cities" aria-labelledby="lk-cities-title">
        <h2 id="lk-cities-title" class="lk-title">{{ label('Cidades do planalto', 'Plateau cities') }}</h2>
        <div class="lk-filter">
          <label class="lk-search">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>
            <input v-model="query" type="search" :placeholder="label('Buscar cidade', 'Find a city')" :aria-label="label('Buscar cidade', 'Find a city')" />
          </label>
          <div class="lk-chips" role="group" :aria-label="label('Filtrar por estado', 'Filter by state')">
            <button type="button" class="lk-chip" :aria-pressed="uf === ''" @click="uf = ''">{{ label('Todas', 'All') }}</button>
            <button v-for="state in states" :key="state" type="button" class="lk-chip" :aria-pressed="uf === state" @click="uf = uf === state ? '' : state">{{ state }}</button>
          </div>
        </div>
        <ul class="lk-grid lk-city-grid">
          <li v-for="city in cities" :key="city.slug">
            <NuxtLink :to="'/municipio/' + city.slug" class="lk-link lk-city">
              <span>{{ city.name }}</span>
              <span class="lk-city-tail"><span class="lk-state">{{ city.uf }}</span><span class="lk-arrow" aria-hidden="true">→</span></span>
            </NuxtLink>
          </li>
        </ul>
        <p v-if="data?.cities?.length && !cities.length" class="lk-empty" role="status">{{ label('Nenhuma cidade encontrada.', 'No cities found.') }}</p>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
const { locale } = useLocale()
const label = (pt: string, en: string) => locale.value === 'en' ? en : pt
useHead({ title: 'Links · Observatório do Vulcão' })

const links = [
  { to: '/', pt: 'Início', en: 'Home' },
  { to: '/explorar', pt: 'Explorar', en: 'Explore' },
  { to: '/mapa', pt: 'Mapa', en: 'Map' },
  { to: '/videos', pt: 'Vídeos', en: 'Videos' },
  { to: '/jornal', pt: 'Jornal', en: 'Journal' },
  { to: '/boletim', pt: 'Boletim', en: 'Bulletin' },
  { to: '/radio', pt: 'Rádio', en: 'Radio' },
  { to: '/fontes', pt: 'Fontes', en: 'Sources' },
  { to: '/soberania', pt: 'Soberania', en: 'Sovereignty' },
  { to: '/contribuir', pt: 'Contribuir', en: 'Contribute' },
]

type CityIndex = { cities: { slug: string; name: string; uf: string }[] }
const base = useRuntimeConfig().app.baseURL
const { data } = await useFetch<CityIndex>(() => `${base}data/municipios/index.json`, { server: false, default: () => ({ cities: [] }) })
const query = ref('')
const uf = ref('')
const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR')
const states = computed(() => [...new Set((data.value?.cities || []).map((city) => city.uf))].sort())
const cities = computed(() => {
  const needle = normalize(query.value.trim())
  return (data.value?.cities || [])
    .filter((city) => (!uf.value || city.uf === uf.value) && normalize(city.name).includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
})
</script>

<style scoped>
.lk-directory {
  --lk-bg: #fff7ee;
  --lk-border: #906c58;
  --lk-accent: #a32f0a;
  --lk-hover: #f5e0ce;
  max-width: 60rem;
  margin-inline: auto;
  padding-top: clamp(4rem, 9vw, 5.25rem);
}
:global(html.dark .lk-directory) {
  --lk-bg: #080808;
  --lk-border: #81685c;
  --lk-accent: #ff9e74;
  --lk-hover: #251710;
}
.lk-title { margin: 0 0 .65rem; font-size: 1.3rem; line-height: 1.15; font-weight: 700 }
.lk-cities { margin-top: 1.35rem }
.lk-cities .lk-title { font-size: 1rem }
.lk-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 6.5rem), 1fr)); gap: .35rem; margin: 0; padding: 0; list-style: none }
.lk-city-grid { grid-template-columns: repeat(auto-fill, minmax(min(100%, 12rem), 1fr)) }
.lk-link, .lk-search, .lk-chip { border: 1px solid var(--lk-border); border-radius: .45rem; background: var(--lk-bg); color: var(--ink); min-height: 44px }
.lk-link { height: 100%; display: flex; align-items: center; justify-content: space-between; gap: .4rem; padding: .4rem .65rem; text-decoration: none; font-size: .82rem; line-height: 1.2; font-weight: 650; overflow-wrap: anywhere }
.lk-link:hover, .lk-chip:hover { background-color: var(--lk-hover); border-color: var(--lk-accent) }
.lk-arrow, .lk-state { flex: none; color: var(--lk-accent) }
.lk-city-tail { display: inline-flex; align-items: center; gap: .4rem }
.lk-state { font-size: .67rem; font-weight: 700 }
.lk-filter { display: flex; align-items: center; flex-wrap: wrap; gap: .4rem; margin-bottom: .5rem }
.lk-search { flex: 1 1 12rem; min-width: 0; display: flex; align-items: center; gap: .4rem; padding: .35rem .65rem }
.lk-search svg { flex: none; color: var(--lk-accent) }
.lk-search input { flex: 1; min-width: 0; border: 0; padding: 0; background: none; color: inherit; font: inherit; font-size: .82rem; outline: none }
.lk-search input::placeholder { opacity: 1; color: var(--mut) }
.lk-chips { display: flex; flex-wrap: wrap; gap: .25rem }
.lk-chip { padding: .25rem .55rem; min-width: 44px; font: inherit; font-size: .75rem; font-weight: 650; cursor: pointer }
.lk-chip[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--bg) }
.lk-link:focus-visible, .lk-chip:focus-visible, .lk-search:focus-within { outline: 2px solid var(--lk-accent); outline-offset: 2px }
.lk-empty { margin: .4rem 0 0; font-size: .85rem }
</style>
