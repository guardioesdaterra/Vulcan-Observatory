<template>
  <main class="hs">
    <PageHead
      :kicker="L('História das águas', 'History of the waters')"
      :title="L(`Um fio d'água, cinco séculos`, 'One thread of water, five centuries')"
      :lede="L('Do território indígena ao licenciamento das terras raras: o que a água atravessou até aqui.', 'From the indigenous territory to the rare earth licensing: what the water has been through to get here.')"
    />

    <ol class="hs-list">
      <li v-for="(e, i) in TIMELINE" :key="e.y">
        <p class="mono hs-y">{{ e.y }}</p>
        <div class="hs-b">
          <p>{{ t(e.t) }}</p>
          <figure v-if="e.img" class="hs-fig"><img :src="img(e.img)" alt="" loading="lazy" decoding="async" width="900" height="600" /></figure>
        </div>
        <span class="mono hs-i">{{ String(i + 1).padStart(2, '0') }}</span>
      </li>
    </ol>

    <p class="mono hs-src">{{ t('Fonte: documentário PRATA ATIVA (Bhumisparsha School, 2024), citando a pesquisa do historiador Rodrigo Falcone.') }}</p>
    <p class="hs-go"><NuxtLink class="btn line" to="/biblioteca/documentarios/prata-ativa">{{ t('Abrir a ficha do filme') }}</NuxtLink> <NuxtLink class="btn line" to="/manifesto">{{ t('Manifesto') }}</NuxtLink></p>
  </main>
</template>

<script setup lang="ts">
// The history timeline that used to live only inside the home, from the same source (content/home.ts).
import { TIMELINE } from '~/content/home'
const { t, locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const img = useImg()
useHead({ title: 'História das águas · Observatório do Vulcão' })
</script>

<style scoped>
.hs { max-width: 1000px; margin: 0 auto; padding: clamp(1.2rem, 3vw, 2.4rem) clamp(1rem, 3vw, 2rem) clamp(3rem, 6vw, 5rem) }
.hs-list { list-style: none; margin: clamp(1.6rem, 3vw, 2.6rem) 0 0; padding: 0; border-top: 1px solid var(--hair) }
.hs-list li { position: relative; display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: clamp(1rem, 3vw, 2.5rem); padding: clamp(1.2rem, 2.4vw, 2rem) 2.4rem clamp(1.2rem, 2.4vw, 2rem) 0; border-bottom: 1px solid var(--hair) }
.hs-y { color: var(--acc); font-size: .66rem; letter-spacing: .14em; margin: 0; padding-top: .3rem }
.hs-b p { margin: 0; font-size: clamp(.98rem, 1.2vw, 1.08rem); line-height: 1.6; max-width: 66ch }
.hs-fig { margin: 1rem 0 0; max-width: 34rem }
.hs-fig img { display: block; width: 100%; height: auto; border-radius: 12px; border: 1px solid var(--hair) }
.hs-i { position: absolute; right: 0; top: clamp(1.2rem, 2.4vw, 2rem); color: var(--mut); font-size: .54rem; letter-spacing: .14em }
.hs-src { color: var(--mut); font-size: .64rem; line-height: 1.6; margin: 1.4rem 0 0; max-width: 80ch }
.hs-go { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1.2rem }
@media (max-width: 700px) {
  .hs-list li { grid-template-columns: 1fr; gap: .5rem; padding-right: 0 }
  .hs-i { display: none }
}
</style>
