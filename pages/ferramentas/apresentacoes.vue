<template>
  <ToolFrame src="/ferramentas/apresentacoes/app/?embed=1" title="Apresentações" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Apresentações', 'Slides')
useHead({ meta: [{ name: 'description', content: 'Slides no navegador, com exportação para PowerPoint' }] })
</script>
