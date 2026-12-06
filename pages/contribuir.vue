<template>
  <main class="ctb">
    <PageHead :kicker="t('Contribuir')" :title="photo ? t('Enviar uma foto de espécie') : t('Sugerir um lugar, coletivo ou ponto')" :lede="t('Qualquer pessoa pode enviar. Um administrador revisa antes de aparecer no site e no mapa.')" />
    <div class="fs-row fs-pg fs-r"><FaunaSil id="graxaim" /></div>
    <ContributeForm :preset="route.query" class="ctb-f" />
  </main>
    <div class="fs-row fs-pg fs-r"><FaunaSil id="scinax" /></div>
</template>

<script setup lang="ts">
const { t } = useLocale()
const route = useRoute()
const photo = computed(() => route.query.tipo === 'foto' && !!route.query.especie)
useHead({ title: 'Contribuir · Observatório do Vulcão' })
</script>

<style scoped>
.ctb { max-width: 760px }
.ctb-f { margin-bottom: calc(var(--px)*8) }
</style>
