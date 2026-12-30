<template>
  <ToolFrame src="/ferramentas/minipaint/app/" title="miniPaint" headerless />
</template>

<script setup lang="ts">
// noSiteHeader: o app traz o proprio cabecalho e some com a propria barra quando
// encontra o header do site no DOM. Aqui o header do site nem e montado.
definePageMeta({ dedicatedContribution: true, noSiteHeader: true })
usePageTitle('miniPaint', 'miniPaint')
useHead({ meta: [{ name: 'description', content: 'Editor de imagem' }] })

// no celular o dock do site cobre a barra de baixo do editor: esconde so nesta pagina
onMounted(() => document.documentElement.classList.add('tool-dock-off'))
onUnmounted(() => document.documentElement.classList.remove('tool-dock-off'))
</script>

<style>
@media (max-width: 800px) {
  html.tool-dock-off nav.dock { display: none !important; }
}
</style>
