<template>
  <main class="prata-doc">
    <PageHead :kicker="l('Biblioteca do Vulcão · Documentário · 2024', 'Volcano Library · Documentary · 2024')" :title="doc.title" :lede="l('Um documentário sobre água, radioatividade e as disputas pelo território no Planalto Alcalino.', 'A documentary about water, radioactivity and disputes over territory on the alkaline plateau.')" />
    <div class="prata-doc-body">
      <NuxtLink to="/biblioteca/" class="prata-back">{{ l('Voltar à Biblioteca', 'Back to the Library') }}</NuxtLink>
      <p class="prata-doc-links">
        <a class="btn line" :href="doc.source" target="_blank" rel="noopener noreferrer">{{ l('Ver o filme completo', 'Watch the full film') }}</a>
        <NuxtLink class="btn line" :to="doc.statements">{{ l('Consultar falas com minuto e fonte', 'Browse statements with timestamps and sources') }}</NuxtLink>
      </p>
      <PrataCuts />
      <section aria-labelledby="prata-doc-credits">
        <h2 id="prata-doc-credits" class="display">{{ l('Ficha técnica', 'Credits') }}</h2>
        <p>{{ l('Créditos publicados na descrição do filme. Apoio ao filme não é o mesmo que prestar depoimento.', 'Credits from the film description. Supporting the film is not the same as giving testimony.') }}</p>
        <dl class="prata-doc-team">
          <div v-for="p in doc.people" :key="p.name"><dt>{{ l(p.pt, p.en) }}</dt><dd>{{ p.name }}</dd></div>
          <div><dt>{{ l('Produção', 'Production') }}</dt><dd>{{ doc.production.join(', ') }}</dd></div>
          <div><dt>{{ l('Realização', 'Film by') }}</dt><dd>{{ doc.realization.join(', ') }}</dd></div>
        </dl>
        <h3>{{ l('Apoio', 'Support') }}</h3>
        <ul><li v-for="name in doc.support" :key="name">{{ name }}</li></ul>
        <p class="mono"><a :href="doc.source" target="_blank" rel="noopener noreferrer">{{ l('Fonte: ficha na descrição original do filme', 'Source: credits in the original film description') }}</a></p>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { PRATA_DOCUMENTARY as doc } from '~/content/prata-documentary'
definePageMeta({ dedicatedContribution: true, quietLibraryOrnaments: true })
const { locale } = useLocale()
const l = (pt: string, en: string) => locale.value === 'en' ? en : pt
useHead({ title: `${doc.title} · Biblioteca do Vulcão`, meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<style scoped>
.prata-doc :deep(.page-head h1) { font-size: clamp(2.75rem,7vw,6.5rem); line-height: .97; overflow-wrap: anywhere; }
.prata-doc-body { max-width: 74rem; margin: 0 auto; padding: 0 clamp(1rem,5vw,4rem) 8rem; }
@media (max-width: 800px) {
  :global(html:has(.prata-doc)) { scroll-padding-block: 5rem calc(max(9rem, var(--dock-h, 0px)) + env(safe-area-inset-bottom, 0px)); }
  .prata-doc-body { padding-bottom: calc(max(10rem, var(--dock-h, 0px)) + env(safe-area-inset-bottom, 0px)); }
  .prata-doc a { scroll-margin-block-end: 1rem; }
}
.prata-back { display:inline-flex; align-items:center; min-height:44px; margin-bottom:.6rem }
.prata-doc-links { display: flex; flex-wrap: wrap; gap: .65rem; margin: 0 0 2.5rem; }
.prata-doc-links a { min-height: 44px; white-space: normal; text-align: start; }
.prata-doc h2 { font-size: clamp(2rem,5vw,4rem); margin: 0 0 .75rem; }
.prata-doc-team { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,15rem),1fr)); gap: .65rem; }
.prata-doc-team div { border: 1px solid var(--hair); border-radius: 12px; padding: .85rem 1rem; }
.prata-doc-team dt { color: var(--mut); font-size: .85rem; }
.prata-doc-team dd { margin: .25rem 0 0; }
.prata-doc li { margin: .35rem 0; }
.prata-doc a:focus-visible { outline: 2px solid var(--acc); outline-offset: 3px; }
</style>
