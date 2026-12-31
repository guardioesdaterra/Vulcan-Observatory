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
    <ol v-if="rows.length" class="prata-cuts-grid">
      <li v-for="(row, i) in visibleRows" :key="row.id" class="pc-card">
        <div class="pc-inner">
          <button v-if="!listing" type="button" class="pc-poster" :aria-pressed="selected?.id === row.id" :aria-label="name(row.number)" @click="choose(row.id)">
            <span class="pc-thumb pc-thumb-ph" aria-hidden="true"><b>{{ row.number }}</b></span>
            <video class="pc-thumb" :src="row.url + '#t=0.1'" preload="metadata" muted playsinline aria-hidden="true" />
            <span class="pc-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg></span>
          </button>
          <NuxtLink v-else class="pc-poster" :to="{ path: PRATA_FICHA, query: { corte: row.id }, hash: '#prata-corte-player' }" :aria-label="name(row.number)">
            <span class="pc-thumb pc-thumb-ph" aria-hidden="true"><b>{{ row.number }}</b></span>
            <video class="pc-thumb" :src="row.url + '#t=0.1'" preload="metadata" muted playsinline aria-hidden="true" />
            <span class="pc-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg></span>
          </NuxtLink>
          <p class="pc-cap">{{ name(row.number) }}</p>
          <button type="button" class="pc-more" :aria-expanded="open[i] === true" @click="toggle(i)">{{ open[i] ? l('menos','less') : l('mais','more') }}</button>
          <div v-if="open[i]" class="pc-extra">
            <p>{{ l('Documentário Prata Ativa · 2024. O filme completo e a ficha técnica estão na ficha do documentário.', 'Prata Ativa documentary · 2024. The full film and credits are on the documentary record.') }}</p>
            <a :href="row.url + '?download=1'" target="_blank" rel="noopener noreferrer">{{ l('Baixar MP4', 'Download MP4') }}</a>
          </div>
        </div>
      </li>
    </ol>
    <button v-if="rows.length > perPage" type="button" class="btn line pc-vermais" :aria-expanded="expanded" @click="expanded = !expanded">
      {{ expanded ? l('Ver menos', 'Show less') : l('Ver mais', 'Show more') }} <span class="mono">({{ expanded ? rows.length : rows.length - perPage }})</span>
    </button>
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
// Galeria: tres fileiras de cards + "Ver mais". Colunas seguem a largura.
const cols = ref(4), expanded = ref(false)
const open = ref<Record<number, boolean>>({})
const perPage = computed(() => cols.value * 3)
const visibleRows = computed(() => expanded.value ? rows.value : rows.value.slice(0, perPage.value))
const measure = () => { const w = typeof window === 'undefined' ? 1280 : window.innerWidth; cols.value = w >= 1100 ? 4 : w >= 760 ? 3 : 2 }
const toggle = (i: number) => { open.value = { ...open.value, [i]: !open.value[i] } }
function showSelection(focus = true) {
  if (focus) heading.value?.focus({ preventScroll: true })
  heading.value?.scrollIntoView({ block:'start', behavior:'instant' })
}
watch(() => selected.value?.id, () => { failed.value = false })
onMounted(() => {
  measure(); addEventListener('resize', measure, { passive: true })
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
onBeforeUnmount(() => removeEventListener('resize', measure))
async function choose(id: string) {
  await router.push({ query:{ ...route.query, corte:id }, hash:'#prata-corte-player' })
  await nextTick()
  showSelection()
}
</script>

<style scoped>
/* Galeria de cortes: cards com preview, play e caption. */
.prata-cuts-grid { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .8rem; }
@media (min-width: 760px) { .prata-cuts-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (min-width: 1100px) { .prata-cuts-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.pc-inner { display: flex; flex-direction: column; gap: .35rem; min-width: 0; }
.pc-poster { position: relative; display: block; width: 100%; aspect-ratio: 4 / 5; border: 1px solid var(--g-br, #2a2a2a); border-radius: 14px; overflow: hidden; background: #0a0a0a; padding: 0; cursor: pointer; }
.pc-poster[aria-pressed="true"] { border-color: var(--acc, #ff5b00); }
.pc-thumb { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.pc-thumb-ph { display: grid; place-items: center; background: linear-gradient(160deg, #1b1209, #0a0a0a); color: var(--acc, #ff5b00); font: 600 1.5rem var(--mono); }
.pc-play { position: absolute; right: 8px; bottom: 8px; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--acc, #ff5b00); color: #000; box-shadow: 0 6px 18px rgba(0,0,0,.45); pointer-events: none; }
.pc-cap { margin: 0; font: 500 .82rem/1.25 var(--sans, system-ui); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pc-more { all: unset; cursor: pointer; font: 500 .7rem var(--mono); text-transform: uppercase; letter-spacing: .08em; color: var(--acc, #ff5b00); }
.pc-more:focus-visible { outline: 2px solid var(--acc, #ff5b00); outline-offset: 3px; }
.pc-extra p { margin: .3rem 0; font-size: .76rem; line-height: 1.35; opacity: .85; }
.pc-extra a { font-size: .76rem; }
.pc-vermais { margin-top: 1rem; width: 100%; }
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
