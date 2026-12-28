<template>
  <main class="video-resource">
    <PageHead
      :kicker="l('ACERVO / DOCUMENTÁRIO · 2024', 'ARCHIVE / DOCUMENTARY · 2024')"
      :title="doc.title"
      :lede="l('Água, radioatividade e as disputas pelo território no Planalto Alcalino.', 'Water, radioactivity and disputes over territory on the alkaline plateau.')"
    />
    <nav class="crumb" aria-label="Acervo"><NuxtLink to="/videos/"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="vertical-align:-2px"><path d="M20 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg> {{ l('Todos os eventos', 'All events') }}</NuxtLink><span class="mono">PRATA ATIVA</span></nav>

    <section class="resource-card" aria-labelledby="prata-official-title">
      <p class="mono eyebrow">{{ l('Filme e ficha verificadas', 'Verified film and record') }}</p>
      <h2 id="prata-official-title" class="display">{{ l('Assistir e consultar', 'Watch and browse') }}</h2>
      <p>{{ l('O documentário completo está disponível para assistir na fonte oficial. A ficha pública do Observatório reúne créditos e contexto, e as falas do filme têm minutos e fontes na página Explorar.', 'The full documentary is available to watch from the official source. The Observatory’s public record gathers credits and context, and the film’s statements have timestamps and sources on the Explore page.') }}</p>
      <div class="resource-actions">
        <a class="btn line" :href="doc.source" target="_blank" rel="noopener noreferrer">{{ l('Assistir ao filme oficial', 'Watch the official film') }}</a>
        <NuxtLink class="btn line" to="/biblioteca/documentarios/prata-ativa/">{{ l('Abrir a ficha pública', 'Open the public record') }}</NuxtLink>
        <NuxtLink class="btn line" :to="doc.statements">{{ l('Ver falas com minuto e fonte', 'Browse statements with timestamps') }}</NuxtLink>
      </div>
      <p v-if="!prataPublication" class="availability" role="status">{{ l('Os cortes e arquivos para download ainda não estão publicados. Esta página não libera links internos ou não verificados.', 'Cuts and downloadable files are not published yet. This page does not expose internal or unverified links.') }}</p>
    </section>

    <PrataCuts listing />
    <section class="resource-card" aria-labelledby="prata-credits-title">
      <p class="mono eyebrow">{{ l('Ficha técnica', 'Credits') }}</p>
      <h2 id="prata-credits-title" class="display">{{ l('Equipe principal', 'Core team') }}</h2>
      <dl class="credit-grid">
        <div v-for="person in doc.people" :key="person.name"><dt>{{ l(person.pt, person.en) }}</dt><dd>{{ person.name }}</dd></div>
      </dl>
    </section>
  </main>
</template>

<script setup lang="ts">
import { PRATA_DOCUMENTARY as doc } from '~/content/prata-documentary'

definePageMeta({ dedicatedContribution: true })
const prataPublication = useRuntimeConfig().public.prataPublication
const { locale } = useLocale()
const l = (pt: string, en: string) => locale.value === 'en' ? en : pt
useHead({ title: `${doc.title} · Vídeos do Observatório` })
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
.credit-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr)); gap:.65rem; margin:0 }
.credit-grid div { border:1px solid var(--hair); border-radius:12px; padding:.85rem 1rem }
.credit-grid dt { color:var(--mut); font-size:.85rem }
.credit-grid dd { margin:.25rem 0 0 }
</style>
