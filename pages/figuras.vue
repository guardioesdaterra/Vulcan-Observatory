<template>
  <main class="fg">
    <PageHead
      :kicker="L('Ciência', 'Science')"
      :title="L('O chão tem memória', 'The ground remembers')"
      :lede="L('As figuras que explicam a caldeira: geologia, isóbasas, relevo em 3D, os processos minerários e os gráficos do observatório.', 'The figures that explain the caldera: geology, isobase maps, 3D relief, the mining claims and the observatory charts.')"
    />

    <p class="mono fg-note">{{ t('Todas as figuras são feitas a partir de dados públicos, com a fonte indicada em cada uma.') }}</p>

    <div class="fg-grid">
      <figure v-for="f in figs" :key="f">
        <img :src="img(f)" :alt="'Figura científica: ' + f" loading="lazy" decoding="async" width="780" height="520" />
        <figcaption class="mono">{{ t(LABEL[f] || f) }}</figcaption>
      </figure>
    </div>

    <p class="fg-go"><NuxtLink class="btn line" to="/fontes">{{ t('Fontes e dados') }}</NuxtLink> <NuxtLink class="btn line" to="/caldeira">{{ t('A caldeira') }}</NuxtLink></p>
  </main>
</template>

<script setup lang="ts">
// The science figures that used to live only inside the home. The rail on the home pointed at
// /fontes, which is the data-source health page, so the figures now have their own page.
const { t, locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const img = useImg()
const figs = ['fig-geology', 'fig-isobase-3d', 'fig-radial', 'fig-charts', 'fig-processos-map', 'fig-dem-3d']
const LABEL: Record<string, string> = {
  'fig-geology': 'Geologia do maciço alcalino',
  'fig-isobase-3d': 'Isóbasas em 3D',
  'fig-radial': 'Processos da ANM no raio de 300 km',
  'fig-charts': 'Gráficos do observatório',
  'fig-processos-map': 'Processos minerários sobre o maciço',
  'fig-dem-3d': 'Relevo SRTM em 3D',
}
useHead({ title: 'Figuras · Observatório do Vulcão' })
</script>

<style scoped>
.fg { max-width: 1200px; margin: 0 auto; padding: clamp(1.2rem, 3vw, 2.4rem) clamp(1rem, 3vw, 2rem) clamp(3rem, 6vw, 5rem) }
.fg-note { color: var(--mut); font-size: .66rem; line-height: 1.6; max-width: 70ch; margin: 1rem 0 0 }
.fg-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: clamp(1rem, 2vw, 1.6rem); margin-top: clamp(1.4rem, 3vw, 2.2rem) }
.fg-grid figure { margin: 0 }
.fg-grid img { display: block; width: 100%; height: auto; border-radius: 14px; border: 1px solid var(--hair); background: #000 }
.fg-grid figcaption { margin-top: .6rem; color: var(--mut); font-size: .6rem; letter-spacing: .1em; text-transform: uppercase }
.fg-go { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1.6rem }
</style>
