<template>
  <main class="video-resource">
    <PageHead
      :kicker="l('ACERVO / ALMG · 18 NOV 2025', 'ARCHIVE / ALMG · NOV 18, 2025')"
      :title="l('Assembleia Legislativa de MG', 'Minas Gerais Legislative Assembly')"
      :lede="l('Audiência pública sobre mineração de terras raras no planalto vulcânico de Poços de Caldas.', 'Public hearing on rare-earth mining in the volcanic plateau of Poços de Caldas.')"
    />
    <nav class="crumb" aria-label="Acervo"><NuxtLink to="/videos/">← {{ l('Todos os eventos', 'All events') }}</NuxtLink><span class="mono">ALMG</span></nav>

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

    <section class="resource-card" aria-labelledby="almg-cuts-title">
      <p class="mono eyebrow">{{ l('Metadados públicos', 'Public metadata') }}</p>
      <h2 id="almg-cuts-title" class="display">{{ l('Cortes identificados', 'Identified cuts') }}</h2>
      <p v-if="status === 'pending' || status === 'idle'" role="status">{{ l('Carregando a lista pública…', 'Loading the public list…') }}</p>
      <p v-else-if="!cuts.length" role="status">{{ l('Não foi possível carregar a lista agora.', 'The list could not be loaded right now.') }} <button type="button" class="text-btn" @click="refresh()">{{ l('Tentar de novo', 'Try again') }}</button></p>
      <ol v-else class="cut-list">
        <li v-for="cut in cuts" :key="cut.id">
          <span class="cut-title">{{ cut.title }}</span>
          <span class="cut-speaker">{{ cut.speaker }}</span>
          <div v-if="ready" class="resource-actions">
            <NuxtLink class="btn line" :to="{ path: '/videos/', query: { reel: cut.id } }">{{ l('Assistir', 'Watch') }}</NuxtLink>
            <a class="btn line" :href="cut.download" target="_blank" rel="noopener noreferrer">{{ l('Baixar MP4', 'Download MP4') }}</a>
          </div>
          <span v-else class="badge warn">{{ l('Arquivo indisponível', 'File unavailable') }}</span>
        </li>
      </ol>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ALMG_ID, almgReady, almgCutLabel } from '~/utils/almgPublication.mjs'
import { manifestUrl } from '~/utils/sessionGallery'

type PublicCut = { id?: string; speaker?: string; title?: string; download_url?: string }
type PublicEvent = { id?: string; reels?: PublicCut[] }
type PublicManifest = { events?: PublicEvent[] }

definePageMeta({ dedicatedContribution: true })
const { locale } = useLocale()
const l = (pt: string, en: string) => locale.value === 'en' ? en : pt
useHead({ title: 'Assembleia Legislativa de MG · Vídeos do Observatório' })
const { data, status, refresh } = await useFetch<PublicManifest>(manifestUrl, { server: false, getCachedData: () => undefined })
const matches = computed(() => (data.value?.events || []).filter(event => event.id === ALMG_ID))
const event = computed(() => matches.value[0])
const revision = useRuntimeConfig().public.almgPublication
const ready = computed(() => matches.value.length === 1 && almgReady(event.value, revision))
const cuts = computed(() => event.value?.reels?.flatMap((cut, index) => {
  if (!cut.id) return []
  return [{ id: cut.id, title: almgCutLabel(index, locale.value), speaker: 'ALMG', download: ready.value ? cut.download_url : undefined }]
}) || [])
</script>

<style scoped>
.video-resource { max-width:76rem; margin:auto; padding-bottom:6rem }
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
