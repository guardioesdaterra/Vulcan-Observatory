<template>
  <footer class="foot">
    <div class="fs-row fs-l fs-foot"><FaunaSil id="lobo" big /></div>
    <div class="big">{{ t('A gente vive') }}<br />{{ t('de água,') }} <i>{{ t('não') }}</i><br />{{ t('de minério') }}</div>
    <div class="mono" style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-top:8vh">
      <span>{{ t('Dados públicos, com fonte e data em cada item. Sem Facebook, Instagram ou Google Maps.') }}</span>
      <span><NuxtLink to="/fontes">{{ t('Fontes') }}</NuxtLink> · <a href="https://guardioesdaterra.github.io/EG-Maps/vulcan-observatory/">EG-Maps</a> · <a href="https://github.com/guardioesdaterra/Vulcan-Observatory">GitHub</a> · <a :href="legacy">{{ t('Página original') }}</a></span>
    </div>
  </footer>
  <NuxtLink v-if="useRoute().name !== 'index'" to="/contribuir" class="fab" data-cursor="">+ {{ t('Contribuir') }}</NuxtLink>
</template>

<script setup lang="ts">
const { t } = useLocale()
const legacy = useRuntimeConfig().app.baseURL + 'legacy/'
</script>
