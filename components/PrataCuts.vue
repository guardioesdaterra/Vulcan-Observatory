<template>
  <section v-if="rows.length || (!listing && queryId)" id="prata-cortes" class="prata-cuts" aria-labelledby="prata-cuts-title">
    <h2 id="prata-cuts-title" class="display">{{ listing ? 'Prata Ativa' : l('Cortes do documentário', 'Documentary clips') }}</h2>
    <p v-if="rows.length" class="mono">{{ l('Documentário · 2024 · 44 cortes', 'Documentary · 2024 · 44 clips') }}</p>
    <p v-else role="status">{{ status === 'pending' || status === 'idle' ? l('Carregando cortes…', 'Loading clips…') : l('Os cortes não estão disponíveis agora.', 'The clips are currently unavailable.') }}</p>
    <template v-if="!listing && rows.length">
      <p v-if="queryId && !selected" role="status">{{ l('Corte não encontrado.', 'Clip not found.') }}</p>
      <div v-if="selected" class="prata-cuts-player">
        <h3 id="prata-corte-player" ref="heading" tabindex="-1">{{ name(selected.number) }}</h3>
        <video :key="selected.id" controls playsinline preload="none" :src="selected.url" :aria-label="name(selected.number)" @error="failed = true" />
        <p v-if="failed" role="status">{{ l('Este corte não pôde ser carregado. Tente de novo mais tarde.', 'This clip could not load. Try again later.') }}</p>
      </div>
    </template>
    <ol v-if="rows.length" class="prata-cuts-list">
      <li v-for="row in rows" :key="row.id">
        <NuxtLink v-if="listing" :to="{ path: PRATA_FICHA, query: { corte: row.id }, hash: '#prata-corte-player' }" class="btn line">{{ name(row.number) }}</NuxtLink>
        <button v-else type="button" class="btn line" :aria-pressed="selected?.id === row.id" @click="choose(row.id)">{{ name(row.number) }}</button>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import { PRATA_CATALOG, PRATA_FICHA, parsePrataCuts } from '~/utils/prataCuts.mjs'
const props = defineProps<{ listing?: boolean }>()
const { locale } = useLocale()
const route = useRoute()
const router = useRouter()
const l = (pt: string, en: string) => locale.value === 'en' ? en : pt
const name = (num: string) => l(`Corte ${num} · Prata Ativa`, `Clip ${num} · Prata Ativa`)
const { data, status } = useFetch<unknown>(PRATA_CATALOG, { key:'prata-documentary-cuts-v1', server:false, lazy:true, credentials:'omit', redirect:'error', timeout:8000, retry:0 })
const rows = computed(() => parsePrataCuts(data.value))
const queryId = computed(() => typeof route.query.corte === 'string' ? route.query.corte : '')
const selected = computed(() => rows.value.find(row => row.id === queryId.value))
const failed = ref(false)
const heading = ref<HTMLElement>()
watch(() => selected.value?.id, () => { failed.value = false })
onMounted(() => {
  const initialId = queryId.value
  if (props.listing || !initialId) return
  const stop = watchEffect(() => {
    if (!heading.value || !selected.value) return
    if (queryId.value === initialId && selected.value.id === initialId &&
        (document.activeElement === document.body || document.activeElement === document.querySelector('#prata-cortes'))) {
      heading.value.focus()
    }
    queueMicrotask(stop)
  }, { flush:'post' })
})
async function choose(id: string) {
  await router.push({ query:{ ...route.query, corte:id }, hash:'#prata-corte-player' })
  await nextTick()
  heading.value?.focus()
}
</script>

<style scoped>
.prata-cuts { margin: 2.5rem 0; scroll-margin-top: 6rem; }
.prata-cuts-list { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,14rem),1fr)); gap: .5rem; }
.prata-cuts-list .btn { width: 100%; min-height: 44px; white-space: normal; text-align: start; }
.prata-cuts-list [aria-pressed=true] { border-color: var(--acc); }
.prata-cuts-player video { display: block; width: min(100%,29rem); max-height: 72svh; background:#080808; }
.prata-cuts-player h3 { scroll-margin-top: 6rem; }
.prata-cuts-player h3:focus-visible { outline:2px solid var(--acc); outline-offset:.25rem; }
</style>
