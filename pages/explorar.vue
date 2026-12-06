<template>
  <main>
    <PageHead kicker="Diretório" title="Explorar" lede="Dados públicos do planalto em painéis, cada um com fonte e data. Abaixo, tudo o que a coleta diária junta de fontes públicas sobre o planalto: notícias, pesquisas, órgãos e registros. Cada item mostra a fonte, a licença e a data." />
    <ExplorarSideNav />
    <div class="xp-body">
    <ExplorarPanels />
    <AnmProcessos />
    <FilmStatements />
    <h2 id="dir" class="display dir-h" style="font-size:clamp(2rem,5vw,4rem);line-height:1.02;margin:clamp(3rem,7vw,6rem) 0 1.5rem;max-width:20ch">{{ t('Diretório de notícias, pesquisas e órgãos') }}</h2>
    <div class="filters">
      <input v-model="raw" type="search" placeholder="Buscar por nome" />
      <select v-model="city"><option value="">Todas as cidades</option><option v-for="c in CITIES" :key="c">{{ c }}</option></select>
      <select v-model="type"><option value="">Todos os tipos</option><option v-for="(l, t) in TYPE_LABEL" :key="t" :value="t">{{ l }}</option></select>
      <span class="badge ok">{{ filtered.length }} resultados</span>
    </div>
    <div class="grid">
      <article v-for="e in visible" :key="e.id" class="card velvet">
        <div class="card-badges"><span class="badge ok">{{ TYPE_LABEL[e.type] ?? e.type }}</span> <span class="badge">{{ e.city }}</span></div>
        <h3>{{ e.name }}</h3>
        <ContributeBtn :city="e.city" :kind="e.type === 'noticia' ? 'noticia' : 'agente_cultural'" :note="e.name" text="Sugerir correção" sm />
        <a v-if="e.url" :href="e.url" target="_blank" rel="noopener">Abrir a matéria</a>
        <p class="muted" style="font-size:.85rem">Fonte: <a :href="e.source.url" target="_blank" rel="noopener">{{ e.source.name }}</a><span v-if="e.source.license"> · {{ e.source.license }}</span> · coletado em {{ e.source.collected_at.slice(0, 10) }}</p>
      </article>
    </div>
    <p v-if="visible.length < filtered.length" class="more"><button class="btn lava" @click="limit += 60">Mostrar mais</button></p>
    </div>
  </main>
</template>

<script setup lang="ts">
const route = useRoute()
const { t } = useLocale()
const entities = await useEntities()
const raw = ref('')
const qRaw = refDebounced(raw, 150)
const city = ref('')
const type = ref('')
// Query string is only known in the browser (static build), so read it after mount.
onMounted(() => { city.value = String(route.query.cidade ?? ''); type.value = String(route.query.tipo ?? '') })
watch(() => route.query, (q) => { city.value = String(q.cidade ?? ''); type.value = String(q.tipo ?? '') })
const limit = ref(60)
const filtered = computed(() => {
  const s = qRaw.value.trim().toLowerCase()
  return entities.value.entities.filter((e) => (!city.value || e.city === city.value) && (!type.value || e.type === type.value) && (!s || e.name.toLowerCase().includes(s)))
})
const visible = computed(() => filtered.value.slice(0, limit.value))
watch([city, type, qRaw], () => (limit.value = 60))
useHead({ title: 'Explorar · Vulcan Observatory' })
</script>

<style scoped>
@media (min-width:1280px) { .xp-body { margin-left:250px } }
.card-badges { display: flex; gap: calc(var(--px)*2); flex-wrap: wrap }
.more { margin-top: calc(var(--px)*10) }
</style>
