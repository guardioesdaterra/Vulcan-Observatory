<template>
  <main class="cd">
    <PageHead
      :kicker="L('A caldeira', 'The caldera')"
      :title="L('O vulcão inteiro', 'The whole volcano')"
      :lede="L('O Maciço Alcalino de Poços de Caldas é o maior complexo alcalino do Brasil: uma caldeira vulcânica do Cretáceo Superior, com 800 km² e 33 km de largura.', 'The Poços de Caldas Alkaline Massif is the largest alkaline complex in Brazil: a Late Cretaceous volcanic caldera, 800 km² wide and 33 km across.')"
    />

    <ul class="cd-nums">
      <li v-for="(s, i) in CALDERA_STEPS" :key="s.n">
        <p class="mono cd-i">{{ String(i + 1).padStart(2, '0') }}</p>
        <b class="display">{{ s.n }}<small>{{ s.u }}</small></b>
        <p>{{ t(s.t) }}</p>
      </li>
    </ul>

    <section class="cd-fig">
      <figure>
        <div class="cd-frame"><img :src="img('fig-dem-3d')" :alt="t('Relevo 3D do maciço de Poços de Caldas, visto do sul para o norte')" loading="lazy" decoding="async" width="1600" height="1100" /></div>
        <figcaption class="mono">{{ t('Relevo SRTM em 3D, exagero vertical de 3,5×. Fonte: Grohmann, Riccomini e Alves, Computers & Geosciences 33 (2007)') }}</figcaption>
      </figure>
      <div class="cd-go">
        <NuxtLink class="btn line" to="/mapa">{{ t('Mapa vivo') }}</NuxtLink>
        <NuxtLink class="btn line" to="/barragens">{{ t('Barragens') }}</NuxtLink>
        <NuxtLink class="btn line" to="/terras-raras">{{ t('Terras raras') }}</NuxtLink>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
// The caldera block that used to live only inside the home: the four numbers and the 3D relief,
// from the same source (content/home.ts) and the same figure.
import { CALDERA_STEPS } from '~/content/home'
const { t, locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const img = useImg()
useHead({ title: 'A caldeira · Observatório do Vulcão' })
</script>

<style scoped>
.cd { max-width: 1100px; margin: 0 auto; padding: clamp(1.2rem, 3vw, 2.4rem) clamp(1rem, 3vw, 2rem) clamp(3rem, 6vw, 5rem) }
.cd-nums { list-style: none; margin: clamp(1.5rem, 3vw, 2.5rem) 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 1px solid var(--hair); border-bottom: 1px solid var(--hair) }
.cd-nums li { padding: 1.3rem 1.2rem 1.4rem; border-right: 1px solid var(--hair); display: flex; flex-direction: column; gap: .6rem }
.cd-nums li:last-child { border-right: 0 }
.cd-i { color: var(--acc); font-size: .58rem; letter-spacing: .16em; margin: 0 }
.cd-nums b { font-size: clamp(2rem, 3.6vw, 3.2rem); line-height: .88; letter-spacing: -.02em; font-weight: 400; font-variant-numeric: tabular-nums }
.cd-nums b small { font-size: .38em; letter-spacing: .06em; margin-left: .15rem; color: var(--acc) }
.cd-nums p:last-child { margin: 0; font-size: .88rem; line-height: 1.5; color: var(--mut) }
.cd-fig { margin-top: clamp(1.8rem, 3.5vw, 3rem) }
.cd-fig figure { margin: 0 }
.cd-frame { border: 1px solid var(--hair); border-radius: 16px; overflow: hidden; background: #000 }
.cd-frame img { display: block; width: 100%; height: auto }
.cd-fig figcaption { margin-top: .7rem; color: var(--mut); font-size: .62rem; line-height: 1.6; max-width: 80ch }
.cd-go { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1.4rem }
@media (max-width: 820px) {
  .cd-nums { grid-template-columns: repeat(2, minmax(0, 1fr)) }
  .cd-nums li:nth-child(2n) { border-right: 0 }
  .cd-nums li:nth-child(-n+2) { border-bottom: 1px solid var(--hair) }
}
</style>
