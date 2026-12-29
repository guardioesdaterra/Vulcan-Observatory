<template>
  <ToolFrame v-if="src" :src="src" :title="L('Pintura', 'Paint')" />
</template>

<script setup lang="ts">
// Pintura: o Photopea embutido pela API oficial dele (configuracao no hash do iframe).
// Roda em photopea.com, nao no nosso dominio: o SiteHeader e o dock sao os nossos e o
// quadro fica entre eles. O Photopea e gratuito e proprietario, mostra anuncios e a
// marca dele; nada aqui esconde, cobre ou recorta essa parte.
definePageMeta({ dedicatedContribution: true })
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({
  title: L('Pintura · Photopea · Observatório do Vulcão', 'Paint · Photopea · Vulcao Observatory'),
  meta: [{ name: 'description', content: L('Pintura e retoque com camadas no navegador, com o Photopea embutido', 'Painting and layer retouching in the browser, with Photopea embedded') }],
}))
const src = ref('')
onMounted(() => {
  // No telefone os paineis do Photopea comem a tela toda: entram recolhidos.
  const telefone = window.innerWidth < 720
  const cfg = { environment: { theme: 5, vmode: telefone ? 1 : 0, lang: locale.value === 'en' ? 'en' : 'pt' } }
  src.value = 'https://www.photopea.com#' + encodeURIComponent(JSON.stringify(cfg))
})
</script>
