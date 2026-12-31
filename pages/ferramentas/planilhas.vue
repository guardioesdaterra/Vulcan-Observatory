<template>
  <ToolFrame src="/ferramentas/planilhas/app/?embed=1" title="Planilhas" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Planilhas', 'Planilhas')
useHead({ meta: [{ name: 'description', content: 'Planilha no navegador: fórmulas, formatação e exportação .xlsx' }] })
</script>
