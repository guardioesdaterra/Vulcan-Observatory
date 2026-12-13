<template>
  <main>
    <PageHead kicker="FOCOUS FEDIVERSO" :title="L('Agora mora na sua conta', 'It lives in your account now')" :lede="L('Identidade, feed, índice de npubs e notificações entraram para dentro do app, junto do login Google e do boletim.', 'Identity, feed, npub index and notifications moved inside the app, next to Google sign-in and the bulletin.')" />
    <p><NuxtLink to="/conta#fediverso" class="btn lava">{{ L('Abrir minha conta', 'Open my account') }}</NuxtLink></p>
  </main>
</template>
<script setup lang="ts">
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: 'FOCOUS FEDIVERSO · Vulcan Observatory' }))
onMounted(() => { navigateTo('/conta#fediverso', { replace: true }) })
</script>
