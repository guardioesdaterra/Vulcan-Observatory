<template><LegalDoc :set="TERMS" :other="{ to: '/privacidade', l: { pt: 'Política de privacidade', en: 'Privacy policy' } }" /></template>
<script setup lang="ts">
import { TERMS } from '~/content/legal'
usePageTitle('Termos de serviço', 'Terms of service')
</script>
