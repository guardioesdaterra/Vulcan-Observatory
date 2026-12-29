<template>
  <main class="tr">
    <PageHead
      :kicker="L('A corrida das terras raras', 'The rare earth rush')"
      :title="L('Água não é minério', 'Water is not ore')"
      :lede="L('O que a ANM tem registrado no planalto, quem pediu o quê, e o que já foi licenciado em cima da área de recarga do aquífero alcalino.', 'What the ANM has on record across the plateau, who asked for what, and what has already been licensed over the recharge area of the alkaline aquifer.')"
    />

    <p class="tr-note mono">{{ t('Um processo é um direito ou um pedido, não uma licença ambiental. Tudo aqui tem fonte e data.') }}</p>

    <section class="tr-s" aria-labelledby="tr-1">
      <p class="mono tr-k"><b>01</b><i /><span>{{ t('Os números da ANM') }}</span></p>
      <h2 id="tr-1" class="display">{{ t('O que se quer tirar do planalto') }}</h2>
      <Defer><LazyRushDeep hydrate-on-visible /></Defer>
    </section>

    <section class="tr-s" aria-labelledby="tr-2">
      <p class="mono tr-k"><b>02</b><i /><span>{{ t('Os casos') }}</span></p>
      <h2 id="tr-2" class="display">{{ t('O que já foi licenciado') }}</h2>
      <RareEarthCases />
    </section>

    <section class="tr-s" aria-labelledby="tr-3">
      <p class="mono tr-k"><b>03</b><i /><span>{{ t('As 12 demandas') }}</span></p>
      <h2 id="tr-3" class="display">{{ t('O que as entidades pedem') }}</h2>
      <p class="mono tr-note">{{ t('Da Agenda de Reivindicações Terras Raras no Planalto Vulcânico, Terra Viva / Água Rara, Poços de Caldas, 25 de junho de 2026. Resumo do site, a íntegra está na fonte.') }}</p>
      <ol class="tr-dem">
        <li v-for="(d, i) in DEMANDS12" :key="i">
          <details :open="i === 0">
            <summary><span class="mono">{{ String(i + 1).padStart(2, '0') }}</span><b>{{ locale === 'en' ? d.en : d.pt }}</b></summary>
            <p>{{ locale === 'en' ? d.den : d.dpt }}</p>
          </details>
        </li>
      </ol>
      <p class="mono tr-note">{{ t('Fonte') }}: <a :href="DEMANDS_SRC" target="_blank" rel="noopener">terravivaaguarara.org/reivindicacoes</a> · {{ t('Agenda de Reivindicações, 25 de junho de 2026') }} · {{ t('acesso em') }} 07/12/2026</p>
    </section>

    <p class="tr-go"><NuxtLink class="btn line" to="/caldeira">{{ t('A caldeira') }}</NuxtLink> <NuxtLink class="btn line" to="/agua-em-numeros">{{ t('Água em números') }}</NuxtLink> <NuxtLink class="btn line" to="/barragens">{{ t('Barragens') }}</NuxtLink></p>
  </main>
</template>

<script setup lang="ts">
// The rare earth section of the home, in a page of its own: the ANM panel, the three cases and the
// twelve demands, from the same sources the home uses.
import { DEMANDS12, DEMANDS_SRC } from '~/content/demands'
const { t, locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead({ title: 'Terras raras · Observatório do Vulcão' })
</script>

<style scoped>
.tr { max-width: 1150px; margin: 0 auto; padding: clamp(1.2rem, 3vw, 2.4rem) clamp(1rem, 3vw, 2rem) clamp(3rem, 6vw, 5rem) }
.tr-note { color: var(--mut); font-size: .66rem; line-height: 1.6; max-width: 74ch; margin: .8rem 0 0 }
.tr-s { margin-top: clamp(2rem, 4vw, 3.4rem) }
.tr-k { display: flex; align-items: center; gap: .6rem; color: var(--mut); font-size: .56rem; letter-spacing: .18em; text-transform: uppercase; margin: 0 }
.tr-k b { color: var(--acc); font-size: .64rem; border: 1px solid var(--acc); border-radius: 99px; padding: .26rem .48rem; line-height: 1 }
.tr-k i { width: 22px; height: 1px; background: var(--hair); display: inline-block }
.tr-s h2 { font-size: clamp(1.9rem, 3.6vw, 3rem); line-height: .98; margin: .7rem 0 0; letter-spacing: -.015em }
.tr-dem { list-style: none; margin: 1.2rem 0 0; padding: 0; border-top: 1px solid var(--hair) }
.tr-dem li { border-bottom: 1px solid var(--hair) }
.tr-dem summary { display: grid; grid-template-columns: 2.4rem minmax(0, 1fr); gap: .8rem; align-items: baseline; padding: .9rem 0; cursor: pointer; list-style: none }
.tr-dem summary::-webkit-details-marker { display: none }
.tr-dem summary span { color: var(--acc); font-size: .62rem }
.tr-dem summary b { font-family: var(--serif); font-weight: 400; font-size: clamp(1.05rem, 1.6vw, 1.35rem); line-height: 1.2 }
.tr-dem details[open] summary b { color: var(--acc-t, var(--acc)) }
.tr-dem details p { margin: 0 0 1rem 3.2rem; max-width: 62ch; font-size: .96rem; line-height: 1.5; color: var(--mut) }
.tr-go { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 2rem }
@media (max-width: 700px) { .tr-dem details p { margin-left: 0 } }
</style>
