<template>
  <main>
    <PageHead :kicker="t('Pessoas')" :title="t('Adicionar Pessoa')" :lede="t('Sugira o perfil de uma pessoa da cultura ou do ativismo do planalto. Nada vai ao ar sem a revisão de um administrador, e só com fontes públicas citadas.')" />
    <div class="wrap"><PersonForm :preset="preset" /></div>
  </main>
</template>

<script setup lang="ts">
const { t } = useLocale()
const route = useRoute()
const preset = computed(() => route.query as Record<string, any>)
useHead(() => ({ title: `${t('Adicionar Pessoa')} · Vulcan Observatory` }))
</script>

<style scoped>
.wrap { max-width: 640px; padding-bottom: 4rem }
</style>
