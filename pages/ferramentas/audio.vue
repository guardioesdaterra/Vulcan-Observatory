<template>
  <ToolFrame src="/ferramentas/audio/app/?embed=1" title="Editor de áudio" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Editor de áudio', 'Audio editor')
useHead({ meta: [{ name: 'description', content: 'Editar áudio com forma de onda no navegador' }] })
</script>
