<template>
  <div class="app">
    <Cursor />
    <SiteHeader />
    <div class="page-wrap"><NuxtPage :key="locale" :transition="false" /></div>
    <SectionsNav />
    <!-- neste branch de teste o dock vira o vulcão do protótipo do usuário -->
    <VolcanoDock />
    <EdgeOrnaments />
    <CommandSearch />
    <SoundToggle />
    <BgCaptions />
    <ContributeModal />
    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
const { locale, setLocale, t } = useLocale()
// Detect the language once Nuxt is ready (the static HTML is Portuguese). A saved choice wins over the browser language.
onNuxtReady(() => { const l = detectLocale(); if (l !== locale.value) setLocale(l); else document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR' })
useHead(() => ({ title: t('Observatório do Vulcão · Planalto Alcalino') }))
</script>

<style>
.page-wrap { min-height: 100vh }
</style>
