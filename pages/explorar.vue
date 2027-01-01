<template>
  <main>
    <PageHead :kicker="t('Diretório')" :title="t('Explorar')" :lede="t('Dados públicos do planalto em painéis, cada um com fonte e data. Abaixo, tudo o que a coleta diária junta de fontes públicas sobre o planalto: notícias, pesquisas, órgãos e registros. Cada item mostra a fonte, a licença e a data.')" />
    <div class="xp-body">
    <p class="xp-people"><NuxtLink to="/pessoas" class="btn line sm">{{ t('Ver perfis de pessoas') }}</NuxtLink> <NuxtLink to="/oportunidades" class="btn line sm">{{ t('Ver oportunidades') }}</NuxtLink> <NuxtLink to="/projetos" class="btn line sm">{{ t('Ver projetos') }}</NuxtLink> <NuxtLink to="/perguntas" class="btn line sm">{{ t('Perguntas sem resposta') }}</NuxtLink> <NuxtLink to="/boatos" class="btn line sm">{{ t('Boatos e fatos') }}</NuxtLink> <NuxtLink to="/quem-bebe" class="btn line sm">{{ t('Quem bebe daqui') }}</NuxtLink> <NuxtLink to="/agua-em-numeros" class="btn line sm">{{ t('Água em números') }}</NuxtLink> <NuxtLink to="/leitor" class="btn line sm">{{ t('Leitor de estudos') }}</NuxtLink> <NuxtLink to="/isso-me-afeta" class="btn line sm">{{ t('Isso me afeta?') }}</NuxtLink></p>
    <nav class="xp-index" :aria-label="t('Índice do Explorar')">
      <div class="xp-index-row">
        <p class="mono xp-index-k">{{ t('Painéis de dados') }}</p>
        <ul class="xp-index-l">
          <li v-for="p in PANELS" :key="p.id"><a :href="'#xp-' + p.id">{{ t(p.label) }}</a></li>
        </ul>
      </div>
      <div class="xp-index-row">
        <p class="mono xp-index-k">{{ t('Páginas do observatório') }}</p>
        <ul class="xp-index-l">
          <li v-for="p in PAGES" :key="p.to"><NuxtLink :to="p.to">{{ t(p.label) }}</NuxtLink></li>
        </ul>
      </div>
    </nav>
    <!-- Tudo daqui para baixo fica abaixo da dobra (o corpo da página começa em 493 px e o
         primeiro painel em 3.478 px num viewport de 844 px). O HTML do servidor continua igual,
         para SEO e links diretos; só a hidratação dessas seções espera a thread ficar ociosa,
         que é o que segurava a tela de carregamento por ~1,4 s. -->
    <LazyCityRing hydrate-on-idle />
    <!-- Keep the scroll targets mounted through locale changes and in-site navigation. -->
    <LazyExplorarPanels hydrate-on-idle />
    <LazyAnmProcessos hydrate-on-idle />
    <LazyFilmStatements hydrate-on-idle />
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
// The index at the top: the eight data panels below, and the pages that hold the deep material
// the home used to carry alone. Ids match the ones ExplorarPanels renders.
const PANELS = [
  { id: 'regiao', label: 'A região' },
  { id: 'municipios', label: 'Municípios' },
  { id: 'unidades', label: 'Unidades de conservação' },
  { id: 'bio', label: 'Biodiversidade' },
  { id: 'agua', label: 'Reservatórios do Rio Grande' },
  { id: 'prata', label: 'Águas da Prata' },
  { id: 'clima', label: 'Clima' },
  { id: 'minerio', label: 'Minério' },
]
const PAGES = [
  { to: '/manifesto', label: 'Manifesto' },
  { to: '/caldeira', label: 'A caldeira' },
  { to: '/terras-raras', label: 'Terras raras' },
  { to: '/figuras', label: 'Figuras' },
  { to: '/historia', label: 'História das águas' },
  { to: '/diretorio', label: 'Diretório' },
  { to: '/canais', label: 'Canais de denúncia' },
  { to: '/biblioteca', label: 'Biblioteca' },
]
usePageTitle('Explorar', 'Explore')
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
.xp-index { margin: clamp(1.2rem, 2.5vw, 2rem) 0 clamp(1.5rem, 3vw, 2.4rem); border-top: 1px solid var(--hair); border-bottom: 1px solid var(--hair); padding: .9rem 0 }
.xp-index-row { display: grid; grid-template-columns: 11rem minmax(0, 1fr); gap: .8rem; align-items: baseline; padding: .35rem 0 }
.xp-index-k { color: var(--mut); font-size: .54rem; letter-spacing: .16em; text-transform: uppercase; margin: 0 }
.xp-index-l { display: flex; flex-wrap: wrap; gap: .4rem; list-style: none; margin: 0; padding: 0 }
.xp-index-l a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 .7rem; border: 1px solid var(--hair); border-radius: 99px; font: 600 .58rem/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--ink); text-decoration: none; transition: border-color .2s, color .2s }
.xp-index-l a:hover, .xp-index-l a:focus-visible { border-color: var(--acc); color: var(--acc) }
@media (max-width: 760px) { .xp-index-row { grid-template-columns: 1fr; gap: .4rem } }
</style>
<style scoped>
.card-cover { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 10px; display: block; margin-bottom: .6rem; }
</style>
