<template>
  <ToolFrame src="/ferramentas/minipaint/app/v-855e2c85/" title="miniPaint" headerless />
</template>

<script setup lang="ts">
// noSiteHeader: o app traz o proprio cabecalho e some com a propria barra quando
// encontra o header do site no DOM. Aqui o header do site nem e montado.
definePageMeta({ dedicatedContribution: true, noSiteHeader: true })
useHead({ title: 'miniPaint · Observatório do Vulcão', meta: [{ name: 'description', content: 'Editor de imagem' }] })
</script>
