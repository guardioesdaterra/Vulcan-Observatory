<template>
  <ToolFrame src="/ferramentas/editor/app/?embed=1&modo=foto" title="Vulcão Editor" />
</template>

<script setup lang="ts">
// Pintura: abre o Vulcão Editor no modo foto, que é o miniPaint com a camada Vulcanic
// (camadas, máscaras, PSD, recorte por IA e ampliação), rodando no nosso domínio.
// Antes esta página embutia o Photopea, de terceiros, com anúncios e marca própria.
definePageMeta({ dedicatedContribution: true })
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({
  title: L('Pintura · Vulcão Editor · Observatório do Vulcão', 'Paint · Vulcao Editor · Vulcao Observatory'),
  meta: [{ name: 'description', content: L('Pintura e retoque com camadas no navegador, no editor do Observatório', 'Painting and layer retouching in the browser, with the Observatory editor') }],
}))
</script>
