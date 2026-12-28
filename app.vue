<template>
  <div class="app">
    <SiteLoading />
    <Cursor />
    <SiteHeader />
    <EdgeOrnaments />
    <BgTopo />
    <div class="page-wrap"><NuxtPage :key="locale" :transition="false" /></div>
    <SectionsNav />
    <BottomDock />
    <VolcanoDock v-if="dockMode === 'vulcao' && !toolPage" />
    <Onboarding />
    <LazyCommandSearch v-if="paletteOn" />
    <SoundToggle />
    <LazyBgCaptions v-if="captionsOn" />
    <LazyContributeModal v-if="contribOpen" />
    <LazyCachoeiraGuide v-if="cascOpen" />
    <SiteFooter />
    <PageSections />
  </div>
</template>

<script setup lang="ts">
// Overlays and dialogs mount only when first asked for (real render gates, not just lazy
// imports): their code stays out of the entry and they can never hold the boot reveal.
// Every trigger lives outside the gated component: the Cmd/Ctrl+K listener and the
// ?contribuir deep link are here, the waterfall button is in EdgeOrnaments, and the
// caption gate follows the shared bg-audio state.
const { locale, setLocale, t } = useLocale()
// As paginas /ferramentas/<nome> hospedam um app que ocupa a tela: sem o dock vulcao
// flutuando por cima dele.
const toolPage = computed(() => /^\/ferramentas\/[^/]+\/?$/.test(useRoute().path))
const { mode: dockMode } = useDockMode()
const { openReq, toggleReq, requestToggle } = useCommandSearch()
const paletteOn = computed(() => openReq.value > 0 || toggleReq.value > 0)
const { open: contribOpen } = useContributeModal()
const cascOpen = useState<boolean>('vo-casc-guide', () => false)
const { on: bgOn, cc } = useBgAudio()
const captionsOn = computed(() => bgOn.value && cc.value)
onMounted(() => document.documentElement.classList.add('has-dock'))
onBeforeUnmount(() => document.documentElement.classList.remove('has-dock'))
onMounted(() => {
  const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); requestToggle() } }
  addEventListener('keydown', onKey)
  onBeforeUnmount(() => removeEventListener('keydown', onKey))
})
// ?contribuir=1&tipo=foto&especie=... on any page opens the overlay with those args
onNuxtReady(() => {
  const q = useRoute().query
  if (q.contribuir !== undefined) { const p: Record<string, string> = {}; for (const [k, v] of Object.entries(q)) if (k !== 'contribuir' && typeof v === 'string') p[k] = v; useContributeModal().show(p) }
})
// Detect the language once Nuxt is ready (the static HTML is Portuguese). A saved choice wins over the browser language.
onNuxtReady(() => { const l = detectLocale(); if (l !== locale.value) setLocale(l); else document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR' })
useHead(() => ({ title: t('Observatório do Vulcão · Planalto Alcalino') }))
</script>

<style>
.page-wrap { min-height: 100vh }
</style>
