<template>
  <ToolFrame src="/ferramentas/planilhas/app/?embed=1" title="Planilhas" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Planilhas', 'Spreadsheets')
useHead({ meta: [{ name: 'description', content: 'Planilhas no navegador, salvas no aparelho' }] })
</script>
