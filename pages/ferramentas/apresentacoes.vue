<template>
  <ToolFrame src="/ferramentas/apresentacoes/app/?embed=1" title="Apresentações" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Apresentações', 'Apresentacoes')
useHead({ meta: [{ name: 'description', content: 'Apresentações no navegador: slides 16:9, imagens, PDF e PowerPoint' }] })
</script>
