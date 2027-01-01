<template>
  <main class="mapa">
    <EgMapFrame eager bare locate />
    <nav class="mapa-bar mono" :aria-label="t('Mapa')">
      <NuxtLink class="mapa-open" to="/" :aria-label="t('Observatório do Vulcão')"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="vertical-align:-2px"><path d="M20 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg> {{ t('Observatório do Vulcão') }}</NuxtLink>
      <a class="mapa-open mapa-open--ext" :href="EG_MAP_URL" target="_blank" rel="noopener">{{ t('Abrir o mapa em outra aba') }}</a>
    </nav>
  </main>
</template>

<script setup lang="ts">
import { EG_MAP_URL } from '~/content/home'
const { t } = useLocale()
usePageTitle(() => t('Mapa'), () => t('Mapa'))
useHead({ htmlAttrs: { class: 'mapa-pg' } })
</script>

<style scoped>
/* Edge to edge, with navigation floating over the map instead of reserving strips. */
.mapa { position: fixed; inset: 0; z-index: 100; overflow: hidden; background: #07110d }
.mapa > :first-child { position: absolute; inset: 0 }
.mapa-bar { position: absolute; bottom: max(3rem, calc(env(safe-area-inset-bottom) + 2.6rem)); left: 50%; transform: translateX(-50%); justify-content: center; width: max-content; max-width: calc(100% - 2rem); z-index: 2; display: flex; gap: .25rem; flex-wrap: wrap; pointer-events: none }
/* P35: alvos de toque. O atalho do mapa tinha 36 px de altura. */
.mapa-open { pointer-events: auto; display: inline-flex; align-items: center; min-height: 44px; background: var(--bg); color: var(--ink); border: 1px solid var(--hair); border-radius: .35rem; padding: .4rem .6rem; font-size: .69rem; text-decoration: none }
.mapa-open:hover, .mapa-open:focus-visible { color: var(--acc-t) }
/* No celular o mapa ja e a pagina inteira: o atalho para "outra aba" so empilha
   um segundo botao gigante embaixo do voltar, entao ele sai de cena. */
@media (max-width: 600px) { .mapa-open--ext { display: none } }
</style>

<style>
html.mapa-pg body { overflow: hidden }
html.mapa-pg :is(.vh,.orn,.dock,.vdock,.fab,.foot,.sn-wrap) { display: none }
</style>
