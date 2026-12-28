<template>
  <main class="gallery session-gallery">
    <PageHead kicker="ACERVO / CÂMARA" title="Sessão de 10/12" lede="Terras raras em Poços de Caldas. Encontre os cortes por grupo, assista e baixe os vídeos que quiser guardar." />
    <nav class="crumb" aria-label="Acervo"><NuxtLink to="/videos/"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="vertical-align:-2px"><path d="M20 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg> Todos os eventos</NuxtLink><span class="mono">10 DEZ 2026</span></nav>
    <SessionGallery :manifest="data" :status="status" @retry="refresh()" />
    <p class="gallery-footer"><NuxtLink to="/contribuir/">Contribuir com o Observatório</NuxtLink></p>
  </main>
</template>

<script setup lang="ts">
import { manifestUrl } from '~/utils/sessionGallery'
definePageMeta({ dedicatedContribution:true })
useHead({ title: 'Sessão de 10/12 · Galeria de vídeos do Observatório' })
const { data, status, refresh } = await useFetch<unknown>(manifestUrl, { server:false, getCachedData: () => undefined })
</script>

<style scoped>
.gallery { max-width:76rem; margin:auto; padding-bottom:calc(6rem + var(--dock-h, 0px)) !important }
.crumb { display:flex; justify-content:space-between; align-items:center; gap:.65rem; flex-wrap:wrap; margin:-.4rem 0 1.2rem; font-size:.82rem }
.crumb a { color:inherit }
.gallery-footer { margin:1.5rem 0 0 }
.gallery-footer a { color:inherit }
@media (max-width:767px) { :global(.app:has(.session-gallery) > .orn), :global(.app:has(.session-gallery) > .casc-mini), :global(.app:has(.session-gallery) > .casc-hint) { display:none } }
</style>
