<template>
  <div class="app">
    <SiteLoading />
    <Cursor />
    <SiteHeader />
    <EdgeOrnaments />
    <div class="page-wrap"><NuxtPage :key="locale" :transition="false" /></div>
    <SectionsNav />
    <BottomDock />
    <VolcanoDock v-if="dockMode === 'vulcao'" />
    <Onboarding />
    <CommandSearch />
    <SoundToggle />
    <BgCaptions />
    <ContributeModal />
    <CachoeiraGuide />
    <SiteFooter />
    <PageSections />
  </div>
</template>

<script setup lang="ts">
const { locale, setLocale, t } = useLocale()
const { mode: dockMode } = useDockMode()
onMounted(() => document.documentElement.classList.add('has-dock'))
onBeforeUnmount(() => document.documentElement.classList.remove('has-dock'))
// Detect the language once Nuxt is ready (the static HTML is Portuguese). A saved choice wins over the browser language.
onNuxtReady(() => { const l = detectLocale(); if (l !== locale.value) setLocale(l); else document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR' })
useHead(() => ({ title: t('Observatório do Vulcão · Planalto Alcalino') }))
</script>

<style>
.page-wrap { min-height: 100vh }
</style>
