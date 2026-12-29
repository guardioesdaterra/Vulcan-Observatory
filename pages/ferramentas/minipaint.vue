<template>
  <ToolFrame src="/ferramentas/minipaint/app/" title="miniPaint" headerless />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
useHead({ title: 'miniPaint · Observatório do Vulcão', meta: [{ name: 'description', content: 'Editor de imagem' }] })
</script>
