<template>
  <main class="video-resource">
    <PageHead
      :kicker="l('ACERVO / ALMG · 18 NOV 2025', 'ARCHIVE / ALMG · NOV 18, 2025')"
      :title="l('Assembleia Legislativa de MG', 'Minas Gerais Legislative Assembly')"
      :lede="l('Audiência pública sobre mineração de terras raras no planalto vulcânico de Poços de Caldas.', 'Public hearing on rare-earth mining in the volcanic plateau of Poços de Caldas.')"
    />
    <nav class="crumb" aria-label="Acervo"><NuxtLink to="/videos/"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="vertical-align:-2px"><path d="M20 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg> {{ l('Todos os eventos', 'All events') }}</NuxtLink><span class="mono">ALMG</span></nav>

    <section class="resource-card" aria-labelledby="almg-official-title">
      <p class="mono eyebrow">{{ l('Fontes oficiais', 'Official sources') }}</p>
      <h2 id="almg-official-title" class="display">{{ l('Registro completo da audiência', 'Full hearing record') }}</h2>
      <p>{{ l('A gravação oficial pode ser assistida no canal público da ALMG. A pauta oficial identifica a 34ª Reunião Extraordinária da Comissão de Meio Ambiente e Desenvolvimento Sustentável.', 'The official recording can be watched on ALMG’s public channel. The official agenda identifies the 34th Extraordinary Meeting of the Environment and Sustainable Development Committee.') }}</p>
      <div class="resource-actions">
        <a class="btn line" href="https://www.youtube.com/watch?v=Ae3-z0W7oKM" target="_blank" rel="noopener noreferrer">{{ l('Assistir à gravação oficial', 'Watch the official recording') }}</a>
        <a class="btn line" href="https://www.almg.gov.br/participe/painel/19493" target="_blank" rel="noopener noreferrer">{{ l('Abrir a pauta oficial', 'Open the official agenda') }}</a>
      </div>
      <p v-if="!ready" class="availability" role="status">{{ l('Os 27 cortes em MP4 estão temporariamente indisponíveis. Não há botão de download ativo enquanto os arquivos não passam por uma nova verificação.', 'The 27 MP4 cuts are temporarily unavailable. No download button is active until the files pass a new verification.') }}</p>
    </section>

    <AlmgArchiveGallery :clips="cuts" :status="status" @retry="refresh()" />
  </main>
</template>

<script setup lang="ts">
import { almgGalleryReadyIds } from '~/utils/almgGalleryReady.mjs'
import { ALMG_ID, almgCutLabel } from '~/utils/almgPublication.mjs'
import { manifestUrl } from '~/utils/sessionGallery'

type PublicCut = { id?: string; speaker?: string; title?: string; url?: string; download_url?: string }
type PublicEvent = { id?: string; reels?: PublicCut[] }
type PublicManifest = { events?: PublicEvent[] }

definePageMeta({ dedicatedContribution: true })
const { locale } = useLocale()
const l = (pt: string, en: string) => locale.value === 'en' ? en : pt
useHead({ title: 'Assembleia Legislativa de MG · Vídeos do Observatório' })
const { data, status, refresh } = await useFetch<PublicManifest>(manifestUrl, { server: false, getCachedData: () => undefined })
const matches = computed(() => (data.value?.events || []).filter(event => event.id === ALMG_ID))
const event = computed(() => matches.value.length === 1 ? matches.value[0] : undefined)
const revision = useRuntimeConfig().public.almgPublication
const readyIds = computed(() => almgGalleryReadyIds(data.value?.events, revision))
const ready = computed(() => readyIds.value.size === 27)
const cuts = computed(() => event.value?.reels?.flatMap((cut, index) => {
  if (!cut.id) return []
  const playable = readyIds.value.has(cut.id)
  return [{ id: cut.id, title: almgCutLabel(index, locale.value), url: playable ? cut.url || '' : '', download: playable ? cut.download_url : undefined }]
}) || [])
</script>

<style scoped>
.video-resource { max-width:76rem; margin:auto; padding-bottom:calc(6rem + var(--dock-h, 0px)) !important }
.video-resource :deep(.page-head h1) { font-size:clamp(2.75rem,7vw,6.5rem); line-height:.97; overflow-wrap:anywhere }
.crumb { display:flex; justify-content:space-between; align-items:center; gap:.65rem; flex-wrap:wrap; margin:-.4rem 0 1.2rem; font-size:.82rem }
.resource-card { border:1px solid var(--hair); border-radius:var(--r); background:var(--surface); padding:clamp(1rem,3vw,2rem); margin:0 0 1rem }
.eyebrow { font-size:.68rem; letter-spacing:.09em; margin:0 0 .35rem; text-transform:uppercase; opacity:.72 }
.resource-card h2 { margin:0 0 .7rem; font-size:clamp(2rem,5vw,4rem); line-height:1; overflow-wrap:anywhere }
.resource-card p { max-width:72ch }
.resource-actions { display:flex; flex-wrap:wrap; gap:.65rem; margin:1rem 0 }
.availability { border:1px solid var(--hair); border-radius:.8rem; padding:.75rem .9rem; background:color-mix(in srgb,var(--acc) 10%,transparent) }
.cut-list { list-style:none; margin:0; padding:0; display:grid; gap:.55rem }
.cut-list li { display:grid; grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr) auto; align-items:center; gap:.7rem; border-top:1px solid var(--hair); padding:.75rem 0 }
.cut-title { font-weight:700; overflow-wrap:anywhere }
.cut-speaker { color:var(--mut); overflow-wrap:anywhere }
.text-btn { color:inherit; font:inherit; text-decoration:underline; background:none; border:0; padding:.25rem; cursor:pointer }
@media (max-width:720px) { .cut-list li { grid-template-columns:1fr; align-items:start; gap:.3rem } }
</style>
