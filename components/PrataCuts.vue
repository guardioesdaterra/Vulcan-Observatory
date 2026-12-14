<template>
  <section v-if="publication" id="prata-cortes" class="prata-cuts" aria-labelledby="prata-cuts-title">
    <h2 id="prata-cuts-title" class="display">{{ listing ? 'Prata Ativa' : l('Cortes do documentário', 'Documentary clips') }}</h2>
    <p v-if="rows.length" class="mono">{{ l('Documentário · 2024 · 44 cortes', 'Documentary · 2024 · 44 clips') }}</p>
    <p v-else role="status">{{ status === 'pending'  ? l('Carregando cortes…', 'Loading clips…') : l('Os cortes não estão disponíveis agora.', 'The clips are currently unavailable.') }}</p>
    <template v-if="!listing && rows.length">
      <p v-if="queryId && !selected" role="status">{{ l('Corte não encontrado.', 'Clip not found.') }}</p>
      <div v-if="selected" class="prata-cuts-player">
        <h3 id="prata-corte-player" data-anchor-scroll-margin="true" ref="heading" tabindex="-1">{{ name(selected.number) }}</h3>
        <video :key="selected.id" controls playsinline preload="none" :src="selected.url" :aria-label="name(selected.number)" @error="failed = true" />
        <a class="btn line" :href="selected.url + '?download=1'" target="_blank" rel="noopener noreferrer">{{ l('Baixar MP4', 'Download MP4') }}</a>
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
const publication = useRuntimeConfig().public.prataPublication
const { data, status } = useFetch<unknown>(publication ? PRATA_CATALOG : '', { immediate: !!publication, key:'prata-documentary-cuts-v1', server:false, lazy:true, credentials:'omit', redirect:'error', timeout:8000, retry:0 })
const rows = computed(() => parsePrataCuts(data.value, publication))
const queryId = computed(() => typeof route.query.corte === 'string' ? route.query.corte : '')
const selected = computed(() => rows.value.find(row => row.id === queryId.value))
const failed = ref(false)
const heading = ref<HTMLElement>()
function showSelection(focus = true) {
  if (focus) heading.value?.focus({ preventScroll: true })
  heading.value?.scrollIntoView({ block:'start', behavior:'instant' })
}
watch(() => selected.value?.id, () => { failed.value = false })
onMounted(() => {
  const initialId = queryId.value
  if (props.listing || !initialId) return
  const stop = watchEffect(() => {
    if (!heading.value || !selected.value) return
    if (queryId.value === initialId && selected.value.id === initialId) {
      showSelection(document.activeElement === document.body || document.activeElement === document.querySelector('#prata-cortes'))
    }
    queueMicrotask(stop)
  }, { flush:'post' })
})
async function choose(id: string) {
  await router.push({ query:{ ...route.query, corte:id }, hash:'#prata-corte-player' })
  await nextTick()
  showSelection()
}
</script>

<style scoped>
.prata-cuts { margin: 2.5rem 0; scroll-margin-top: max(6.5rem, calc(var(--hh, 64px) + 1.5rem)); padding-bottom: calc(max(var(--dock-h, 0px), 3rem) + 1rem); }
.prata-cuts-list { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,14rem),1fr)); gap: .5rem; }
.prata-cuts-list .btn { width: 100%; min-height: 44px; scroll-margin-block: max(6.5rem, calc(var(--dock-h, 0px) + 1rem)); white-space: normal; text-align: start; }
.prata-cuts-list [aria-pressed=true] { border-color: var(--acc); }
.prata-cuts-player video { display: block; width: min(100%,29rem); height: clamp(168px, 43svh, 360px); object-fit: contain; background:#080808; }
.prata-cuts-player h3 { scroll-margin-top: max(175px, calc(var(--hh, 64px) + 6rem)); }
@media (min-width: 801px) and (min-height: 750px) {
  .prata-cuts-player h3 { scroll-margin-top: max(255px, calc(var(--hh, 64px) + 8rem)); }
}
@media (max-height: 660px) {
  .prata-cuts-player h3 { scroll-margin-top: max(76px, calc(var(--hh, 64px) + 12px)); }
  .prata-cuts-player video { height: clamp(150px, 34svh, 225px); }
}
.prata-cuts-player h3:focus-visible { outline:2px solid var(--acc); outline-offset:.25rem; }
</style>
