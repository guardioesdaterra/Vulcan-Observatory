<template>
  <main>
    <PageHead :kicker="t('Diretório')" :title="t('Explorar')" :lede="t('Dados públicos do planalto em painéis, cada um com fonte e data. Abaixo, tudo o que a coleta diária junta de fontes públicas sobre o planalto: notícias, pesquisas, órgãos e registros. Cada item mostra a fonte, a licença e a data.')" />
    <div class="xp-body">
    <p class="xp-people"><NuxtLink to="/pessoas" class="btn line sm">{{ t('Ver perfis de pessoas') }}</NuxtLink> <NuxtLink to="/oportunidades" class="btn line sm">{{ t('Ver oportunidades') }}</NuxtLink> <NuxtLink to="/projetos" class="btn line sm">{{ t('Ver projetos') }}</NuxtLink> <NuxtLink to="/perguntas" class="btn line sm">{{ t('Perguntas sem resposta') }}</NuxtLink> <NuxtLink to="/boatos" class="btn line sm">{{ t('Boatos e fatos') }}</NuxtLink> <NuxtLink to="/quem-bebe" class="btn line sm">{{ t('Quem bebe daqui') }}</NuxtLink> <NuxtLink to="/agua-em-numeros" class="btn line sm">{{ t('Água em números') }}</NuxtLink> <NuxtLink to="/leitor" class="btn line sm">{{ t('Leitor de estudos') }}</NuxtLink> <NuxtLink to="/isso-me-afeta" class="btn line sm">{{ t('Isso me afeta?') }}</NuxtLink></p>
    <CityRing />
    <!-- Keep the scroll targets mounted through locale changes and in-site navigation. -->
    <ExplorarPanels />
    <AnmProcessos />
    <FilmStatements />
    <div class="chap mono dir-chap"><b>—</b><i /><span>{{ t('Diretório') }}</span></div>
    <h2 id="dir" class="display dir-h" style="font-size:clamp(2rem,5vw,4rem);line-height:1.02;margin:0 0 1.5rem;max-width:20ch">{{ t('Diretório de notícias, pesquisas e órgãos') }}</h2>
    <div class="filters" role="search">
      <input v-model="raw" type="search" :placeholder="t('Buscar por nome')" :aria-label="t('Buscar por nome')" />
      <select v-model="city" :aria-label="t('Todas as cidades')"><option value="">{{ t('Todas as cidades') }}</option><option v-for="c in CITIES" :key="c" :value="c">{{ cityLabel(c) }}</option></select>
      <select v-model="type" :aria-label="t('Todos os tipos')"><option value="">{{ t('Todos os tipos') }}</option><option v-for="(l, k) in TYPE_LABEL" :key="k" :value="k">{{ t(l) }}</option></select>
      <button v-if="raw || city || type" type="button" class="btn-clear mono" @click="raw = ''; city = ''; type = ''">{{ t('Limpar filtros') }}</button>
      <span class="badge ok" aria-live="polite">{{ filtered.length }} {{ t('resultados') }}</span>
    </div>
    <p v-if="!filtered.length" class="dir-empty" role="status">{{ t('Nada encontrado com esses filtros. Tente outra cidade ou tipo, ou limpe os filtros.') }}</p>
    <p class="dir-addperson"><AddPersonBtn :text="t('Adicionar Pessoa')" solid /></p>
    <div class="grid">
      <article v-for="e in visible" :key="e.id" class="card velvet">
        <img v-if="e.cover" :src="e.cover" :alt="t('Foto de') + ' ' + e.name" class="card-cover" loading="lazy" @error="hideImg" />
        <div class="card-badges"><span class="badge ok">{{ t(TYPE_LABEL[e.type] ?? e.type) }}</span> <span class="badge">{{ cityLabel(e.city) }}</span></div>
        <h3><NuxtLink v-if="isPlaceId(e.id)" class="dir-page" :to="placeProfileLink(e.id)">{{ e.name }}</NuxtLink><template v-else>{{ e.name }}</template></h3>
        <p v-if="e.description" class="dir-desc">{{ e.description }}</p>
        <NuxtLink v-if="isPlaceId(e.id)" class="dir-open" :to="placeProfileLink(e.id)">{{ t('Ver página completa') }}</NuxtLink>
        <ContributeBtn :city="e.city" :kind="e.type === 'noticia' ? 'noticia' : 'agente_cultural'" :note="e.name" :text="t('Sugerir correção')" sm />
        <a v-if="e.url" :href="e.url" target="_blank" rel="noopener" class="dir-open">{{ t('Abrir a matéria') }}</a>
        <p class="muted" style="font-size:.85rem">{{ t('Fonte') }}: <a :href="e.source.url" target="_blank" rel="noopener">{{ e.source.name }}</a><span v-if="e.source.license"> · {{ e.source.license }}</span> · {{ t('coletado em') }} {{ e.source.collected_at.slice(0, 10) }}</p>
      </article>
    </div>
    <div v-if="filtered.length > 6" class="ml-m"><button type="button" class="btn line ml-b" :aria-expanded="limit > 6" @click="visible.length < filtered.length ? (limit += 12) : (limit = 6)">{{ visible.length < filtered.length ? t('Ver mais') : t('Ver menos') }}<span class="mono ml-c">{{ visible.length < filtered.length ? ` +${filtered.length - visible.length}` : '' }}</span></button></div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { placeProfileLink } from '~/composables/culturalAgentRoutes'
const route = useRoute()
const { t } = useLocale()
const entities = await useEntities()
const raw = ref('')
const qRaw = refDebounced(raw, 150)
const city = ref('')
const type = ref('')
// Query string is only known in the browser (static build), so read it after mount.
onMounted(() => { city.value = String(route.query.cidade ?? ''); type.value = String(route.query.tipo ?? '') })
watch([() => route.query.cidade, () => route.query.tipo], ([c, k]) => { city.value = String(c ?? ''); type.value = String(k ?? '') })
const limit = ref(6)
const searchNames = computed(() => entities.value.entities.map((e) => e.name.toLowerCase()))
const filtered = computed(() => {
  const s = qRaw.value.trim().toLowerCase(), c = city.value, kind = type.value
  const names = s ? searchNames.value : undefined
  return entities.value.entities.filter((e, i) => (!c || e.city === c) && (!kind || e.type === kind) && (!names || names[i]!.includes(s)))
})
const isPlaceId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)
const visible = computed(() => filtered.value.slice(0, limit.value))
watch([city, type, qRaw], () => (limit.value = 6))
useHead({ title: 'Explorar · Vulcan Observatory' })
</script>

<style scoped>
@media (min-width:1280px) { .xp-body { margin-left:250px } }
.card-badges { display: flex; gap: calc(var(--px)*2); flex-wrap: wrap }
.more { margin-top: calc(var(--px)*10) }
.dir-empty { color:var(--mut); max-width:60ch; margin:1.5rem 0 }
.dir-desc { color:var(--mut); margin:.25rem 0 .5rem; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden }
.btn-clear { min-height:44px; padding:0 1rem; border-radius:99px; border:1px solid var(--hair); background:transparent; color:var(--ink); cursor:pointer; font-size:.75rem; letter-spacing:.06em; text-transform:uppercase }
.btn-clear:hover { border-color:var(--acc) }
.filters { align-items:center }
.dir-open { display:inline-flex; align-items:center; min-height:44px }
.dir-page { color:inherit; text-decoration:none } .dir-page:hover { color:var(--acc-t) }
.dir-chap { margin-top:clamp(3rem,7vw,6rem) }
</style>
<style scoped>
.card-cover { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 10px; display: block; margin-bottom: .6rem; }
</style>
