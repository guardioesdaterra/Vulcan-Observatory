<template>
  <ToolFrame src="/ferramentas/vulcan-docs/app/?tool=docs&embed=1" title="Vulcão Docs" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
usePageTitle('Vulcão Docs', 'Vulcao Docs')
useHead({ meta: [{ name: 'description', content: 'Diagramar livro em páginas e editar DOCX no navegador' }] })
</script>
