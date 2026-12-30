<template>
  <ToolFrame src="/ferramentas/excalidraw/app/?lng=pt-BR" title="Excalidraw" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Excalidraw', 'Excalidraw')
useHead({ meta: [{ name: 'description', content: 'Quadro branco livre' }] })
</script>
