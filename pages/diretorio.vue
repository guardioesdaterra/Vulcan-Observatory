<template>
  <main class="dr">
    <PageHead
      :kicker="L('Diretório vivo', 'Living directory')"
      :title="L('Coletivos, espaços e movimentos', 'Collectives, spaces and movements')"
      :lede="L('Quem já está no mapa do planalto: agentes culturais do Mapa Cultura Viva e da Floresta Ativista, com o tipo de atuação e o link de cada um. Tudo de fonte pública, atualizado pela coleta diária.', 'Who is already on the plateau map: cultural agents from Mapa Cultura Viva and Floresta Ativista, with what each one does and a link. All from public sources, refreshed by the daily collection.')"
    />

    <p class="dr-count mono"><b>{{ filtered.length }}</b> {{ t('de') }} {{ agents.length }} {{ t('registros públicos. Fonte: Mapa Cultura Viva e Floresta Ativista, atualizados pela coleta diária.') }}</p>

    <div class="dr-bar">
      <input v-model="q" type="search" :placeholder="t('Buscar por nome')" :aria-label="t('Buscar no diretório')" />
      <button v-for="k in kinds" :key="k.k" type="button" class="chip" :class="{ on: kind === k.k }" @click="kind = kind === k.k ? '' : k.k">{{ t(k.label) }} <i>{{ k.n }}</i></button>
    </div>

    <p class="dr-add"><ContributeBtn kind="agente_cultural" :text="t('Adicionar um coletivo ou espaço')" solid /> <AddPersonBtn solid /></p>

    <ul class="dr-list">
      <li v-for="a in shown" :key="a[4] + a[2]">
        <a :href="a[4]" target="_blank" rel="noopener">
          <span class="mono dr-t">{{ t(labelOf(a[5])) }}</span>
          <span class="dr-n">{{ a[2] }}</span>
          <span class="mono dr-s">{{ a[3] === 'f' ? 'Floresta Ativista' : 'Mapa Cultura Viva' }}</span>
        </a>
      </li>
    </ul>
    <div v-if="filtered.length > 8" class="dr-more"><button type="button" class="btn line" :aria-expanded="limit > 8" @click="filtered.length > limit ? (limit += 12) : (limit = 8)">{{ filtered.length > limit ? t('Ver mais') : t('Ver menos') }}<span class="mono">{{ filtered.length > limit ? ` +${filtered.length - limit}` : '' }}</span></button></div>

    <section class="dr-ig">
      <h2 class="display">{{ t('Posts de coletivos') }}</h2>
      <p class="mono dr-note">{{ t('Posts públicos do Instagram, incorporados pelo player oficial a partir de links curados. Sem raspagem.') }}</p>
      <LazyInstagramGrid />
    </section>

    <p class="dr-go"><NuxtLink class="btn line" to="/explorar#dir">{{ t('Explorar os dados') }}</NuxtLink> <NuxtLink class="btn line" to="/pessoas">{{ t('Ver perfis de pessoas') }}</NuxtLink></p>
  </main>
</template>

<script setup lang="ts">
// The directory that used to live only inside the home, with the same sources and the same filters.
const { t, locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const KIND_LABEL: Record<string, string> = { artist_group: 'Coletivo artístico', cultural_center: 'Espaço cultural', rural: 'Rural e agroecologia' }
const labelOf = (k: string) => KIND_LABEL[k] ?? k
const base0 = useRuntimeConfig().app.baseURL
const { data: agentsData } = await useFetch<any[]>(`${base0}data/eg-agents.json`, { server: false, default: () => [] })
const { places: apiPlaces, loaded: placesLoaded } = usePlaces()
const agents = computed<any[]>(() => placesLoaded.value
  ? apiPlaces.value.filter((p) => p.kind === 'agente_cultural' && p.scope === 'plateau' && p.lat != null && p.lon != null).map((p) => [p.lon, p.lat, p.name, p.sources?.some((s) => s.system === 'floresta_ativista') ? 'f' : 'm', p.url || '', p.tags?.subtype || 'cultural_center'])
  : (agentsData.value ?? []))
const q = ref(''), kind = ref(''), limit = ref(8)
const kinds = computed(() => { const m: Record<string, number> = {}; agents.value.forEach((a) => (m[a[5]] = (m[a[5]] || 0) + 1)); return Object.entries(m).map(([k, n]) => ({ k, n, label: labelOf(k) })).sort((a, b) => b.n - a.n) })
const filtered = computed(() => agents.value.filter((a) => (!kind.value || a[5] === kind.value) && (!q.value || a[2].toLowerCase().includes(q.value.toLowerCase()))))
const shown = computed(() => filtered.value.slice(0, limit.value))
watch([q, kind], () => (limit.value = 8))
useHead({ title: 'Diretório · Observatório do Vulcão' })
</script>

<style scoped>
.dr { max-width: 1100px; margin: 0 auto; padding: clamp(1.2rem, 3vw, 2.4rem) clamp(1rem, 3vw, 2rem) clamp(3rem, 6vw, 5rem) }
.dr-count { color: var(--mut); font-size: .66rem; letter-spacing: .1em; text-transform: uppercase; margin: 1rem 0 0 }
.dr-count b { color: var(--acc); font-size: .8rem }
.dr-bar { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; margin: 1.4rem 0 1rem }
.dr-bar input { flex: 1 1 16rem; min-height: 44px; padding: 0 1rem; border-radius: 99px; border: 1px solid var(--hair); background: transparent; color: var(--ink); font-size: .9rem }
.dr-add { display: flex; flex-wrap: wrap; gap: .6rem; margin: 0 0 1.4rem }
.dr-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--hair) }
.dr-list li { border-bottom: 1px solid var(--hair) }
.dr-list a { display: grid; grid-template-columns: minmax(0, 10rem) minmax(0, 1fr) minmax(0, 11rem); gap: 1rem; align-items: baseline; padding: .95rem .2rem; text-decoration: none; color: inherit }
.dr-list a:hover, .dr-list a:focus-visible { background: color-mix(in srgb, var(--acc) 6%, transparent) }
.dr-t { color: var(--acc-t, var(--acc)); font-size: .56rem; letter-spacing: .14em; text-transform: uppercase }
.dr-n { font-family: var(--serif); font-size: clamp(1.05rem, 1.5vw, 1.3rem) }
.dr-s { color: var(--mut); font-size: .55rem; letter-spacing: .14em; text-transform: uppercase; text-align: right }
.dr-more { margin-top: 1rem }
.dr-ig { margin-top: clamp(2.4rem, 5vw, 4rem) }
.dr-ig h2 { font-size: clamp(1.6rem, 3vw, 2.4rem); margin: 0 }
.dr-note { color: var(--mut); font-size: .64rem; line-height: 1.6; max-width: 70ch; margin: .6rem 0 1.2rem }
.dr-go { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 2rem }
@media (max-width: 760px) { .dr-list a { grid-template-columns: 1fr; gap: .3rem } .dr-s { text-align: left } }
</style>
