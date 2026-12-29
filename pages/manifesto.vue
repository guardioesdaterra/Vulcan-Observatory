<template>
  <main class="mf">
    <PageHead
      :kicker="L('Manifesto', 'Manifesto')"
      :title="L('Zona de sacrifício ou reserva federal?', 'Sacrifice zone or federal reserve?')"
      :lede="L('Nos 1.300 metros de altitude, um vulcão milenar colapsado de 33 km guarda águas medicinais e riquezas do futuro.', 'At 1,300 meters of altitude, an ancient volcano, collapsed, 33 km wide, keeps medicinal waters and the riches of the future.')"
    />

    <p class="mono mf-q">“Uma história pode ser contada de muitas formas, mas qualquer objeto ou evento observado só pode ser conhecido a partir da visão de um observador.” <span>Prata Ativa · abertura do filme</span></p>

    <ManifestoBeats />

    <p class="mf-go">
      <NuxtLink class="btn line" to="/explorar#xp-prata">{{ t('Fonte das medidas') }}</NuxtLink>
      <NuxtLink class="btn line" to="/videos/prata-ativa">{{ t('Abrir o filme') }}</NuxtLink>
      <NuxtLink class="btn line" to="/historia">{{ t('História das águas') }}</NuxtLink>
    </p>
  </main>
</template>

<script setup lang="ts">
// The manifesto that used to live only inside the home. Same beats, same component as the home.
const { t, locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead({ title: 'Manifesto · Observatório do Vulcão' })
</script>

<style scoped>
.mf { max-width: 1000px; margin: 0 auto; padding: clamp(1.2rem, 3vw, 2.4rem) clamp(1rem, 3vw, 2rem) clamp(3rem, 6vw, 5rem) }
.mf-q { max-width: 60ch; font-family: var(--serif); font-size: clamp(1.05rem, 1.5vw, 1.25rem); line-height: 1.5; color: var(--mut); margin: clamp(1.4rem, 3vw, 2.2rem) 0 clamp(2rem, 4vw, 3rem); padding-left: 1rem; border-left: 2px solid var(--acc) }
.mf-q span { display: block; margin-top: .6rem; font-family: var(--sans); font-size: .54rem; letter-spacing: .18em; text-transform: uppercase }
.mf-go { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: clamp(2rem, 4vw, 3rem) }
</style>
