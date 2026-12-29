<template><LegalDoc :set="PRIVACY" :other="{ to: '/termos', l: { pt: 'Termos de serviço', en: 'Terms of service' } }" /></template>
<script setup lang="ts">
import { PRIVACY } from '~/content/legal'
usePageTitle('Política de privacidade', 'Privacy policy')
</script>
