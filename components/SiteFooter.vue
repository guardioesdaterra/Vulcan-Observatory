<template>
  <footer class="foot">
    <div class="mono mut" style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-top:3rem">
      <span>{{ t('Dados públicos, com fonte e data em cada item. Sem Facebook, Instagram ou Google Maps.') }}</span>
      <span><a href="https://guardioesdaterra.github.io/EG-Maps/vulcan-observatory/">EG-Maps</a> · <a href="https://github.com/guardioesdaterra/Vulcan-Observatory">GitHub</a> · <a :href="legacy">{{ t('Página original') }}</a></span>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { t } = useLocale()
const legacy = useRuntimeConfig().app.baseURL + 'legacy/'
</script>
