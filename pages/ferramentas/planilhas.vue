<template>
  <ToolFrame src="/ferramentas/vulcan-docs/app/?tool=planilhas&embed=1" title="Planilhas" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Planilhas', 'Spreadsheets')
useHead({ meta: [{ name: 'description', content: 'Planilhas no navegador, salvas no aparelho' }] })
</script>
