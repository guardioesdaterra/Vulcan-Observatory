<template>
  <main class="mapa">
    <EgMapFrame eager bare />
    <div class="mapa-bar mono">
      <a class="mapa-open" :href="EG_MAP_URL" target="_blank" rel="noopener">{{ t('Abrir o mapa em outra aba') }}</a>
    </div>
  </main>
</template>

<script setup lang="ts">
import { EG_MAP_URL } from '~/content/home'
const { t } = useLocale()
useHead({ title: () => t('Mapa') + ' · Vulcan Observatory' })
// While /mapa is up, the page chrome (dock, Contribute button, open-in-new-tab link)
// gets its own reserved strip below the map frame, so nothing overlaps the map UI.
onMounted(() => document.documentElement.classList.add('mapa-pg'))
onBeforeUnmount(() => document.documentElement.classList.remove('mapa-pg'))
</script>

<style scoped>
.mapa { position: fixed; inset: 0; z-index: 5; background: var(--bg); background-image: var(--geo); background-size: 340px 340px; display: flex; flex-direction: column; padding-top: 4.2rem; padding-bottom: calc(var(--dock-h) + env(safe-area-inset-bottom, 0px)) }
.mapa > :first-child { flex: 1; min-height: 0; height: auto }
.mapa-bar { flex: 0 0 3.4rem; display: flex; align-items: center; justify-content: center; padding: 0 1rem }
.mapa-open { color: var(--mut); font-size: 0.7812rem; letter-spacing: .1em; text-transform: uppercase; text-decoration: none }
.mapa-open:hover { color: var(--ink) }
</style>
