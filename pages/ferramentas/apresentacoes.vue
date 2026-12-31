<template>
  <ToolFrame src="/ferramentas/vulcan-docs/app/?tool=apresentacoes&embed=1" title="Apresentações" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Apresentações', 'Slides')
useHead({ meta: [{ name: 'description', content: 'Slides no navegador, com exportação para PowerPoint' }] })
</script>
