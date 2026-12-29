<template>
  <main>
    <PageHead :kicker="L('REDE', 'NETWORK')" :title="L('Esta página mudou de lugar', 'This page moved')" :lede="L('A identidade e o perfil agora vivem na Rede.', 'Identity and profile now live in the Rede.')" />
    <p><NuxtLink to="/rede">{{ L('Ir para a Rede', 'Go to the Rede') }}</NuxtLink></p>
  </main>
</template>
<script setup lang="ts">
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('Rede · Vulcao Observatory', 'Rede · Vulcao Observatory') }))
onMounted(() => { navigateTo('/rede', { replace: true }) })
</script>
