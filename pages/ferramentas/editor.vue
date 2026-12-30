<template>
  <ToolFrame :src="src" title="Vulcão Editor" />
</template>

<script setup lang="ts">
definePageMeta({ dedicatedContribution: true })
const route = useRoute()
// O app das abas roda numa moldura: o hash da página (/ferramentas/editor/#audio)
// precisa entrar no endereço da moldura, senão a aba pedida na URL é ignorada.
const src = computed(() => `/ferramentas/editor/app/?embed=1${route.hash || ''}`)
usePageTitle('Vulcão Editor', 'Vulcao Editor')
useHead({ meta: [{ name: 'description', content: 'Vídeo, conversão e áudio num lugar só' }] })
</script>
