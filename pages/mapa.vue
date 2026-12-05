<template>
  <main class="mapa">
    <EgMapFrame eager />
  </main>
</template>

<script setup lang="ts">
const { t } = useLocale()
useHead({ title: () => t('Mapa') + ' · Vulcan Observatory' })
</script>

<style scoped>
.mapa { position: fixed; inset: 0; padding-top: 4.2rem; z-index: 5; background: var(--bg); background-image: var(--geo); background-size: 340px 340px }
.mapa > * { height: 100% }
</style>
