<template>
  <ToolFrame src="/ferramentas/audio/app/?embed=1" title="Editor de áudio" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
useHead({ title: 'Editor de áudio · Observatório do Vulcão', meta: [{ name: 'description', content: 'Editar áudio com forma de onda no navegador' }] })
</script>
