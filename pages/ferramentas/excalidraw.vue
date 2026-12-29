<template>
  <ToolFrame src="/ferramentas/excalidraw/app/" title="Excalidraw" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Excalidraw', 'Excalidraw')
useHead({ meta: [{ name: 'description', content: 'Quadro branco livre' }] })
</script>
