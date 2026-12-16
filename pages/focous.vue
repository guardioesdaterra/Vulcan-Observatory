<template>
  <main>
    <PageHead kicker="FOCOUS" :title="L('A rede da caldeira', 'The caldera network')" :lede="L('A rede social do Observatório: crie seu perfil, publique, comente e siga quem vive o planalto. Seu perfil é seu — não depende de nenhuma empresa.', 'The Observatory social network: create your profile, post, comment and follow the people of the plateau. Your profile is yours — it does not depend on any company.')" />
    <FocousPanel :me="me" />
  </main>
</template>
<script setup lang="ts">
import { fetchVulcanMe, type VulcanMe } from '~/composables/useVulcanAuth'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('A rede da caldeira · Vulcan Observatory', 'The caldera network · Vulcan Observatory') }))
const me = ref<VulcanMe | null>(null)
onMounted(async () => {
  const r = await fetchVulcanMe(true)
  me.value = r.kind === 'me' ? r.me : null
})
</script>
