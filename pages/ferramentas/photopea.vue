<template>
  <ToolFrame v-if="src" :src="src" title="Photopea" />
</template>

<script setup lang="ts">
// Photopea embutido pela API oficial dele (configuracao no hash do iframe).
// Roda em photopea.com, nao no nosso dominio: o SiteHeader e o dock sao os nossos e o
// quadro fica entre eles. O Photopea e gratuito, proprietario e sustentado por anuncios;
// nada aqui esconde, cobre ou recorta a interface dele.
definePageMeta({ dedicatedContribution: true })
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({
  title: L('Photopea · Observatório do Vulcão', 'Photopea · Vulcao Observatory'),
  meta: [{ name: 'description', content: L('Edição de imagem com camadas no Photopea, embutido no Observatório', 'Layer-based image editing in Photopea, embedded in the Observatory') }],
}))
const src = ref('')
onMounted(() => {
  const telefone = window.innerWidth < 720
  const cfg = { environment: { theme: 5, vmode: telefone ? 1 : 0, lang: locale.value === 'en' ? 'en' : 'pt' } }
  src.value = 'https://www.photopea.com#' + encodeURIComponent(JSON.stringify(cfg))
})
</script>
