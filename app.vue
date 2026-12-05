<template>
  <div class="app">
    <Preloader />
    <div ref="curtain" class="curtain" />
    <Cursor />
    <SiteHeader />
    <NuxtPage :key="locale" :transition="transition" />
    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
const { locale, setLocale, t } = useLocale()
// Detect the language once Nuxt is ready (the static HTML is Portuguese). A saved choice wins over the browser language.
onNuxtReady(() => { const l = detectLocale(); if (l !== locale.value) setLocale(l); else document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR' })
useHead(() => ({ title: t('Observatório Vulcão · Planalto Alcalino') }))
const curtain = ref<HTMLElement>()
// Page transition: the lava curtain rises, the route swaps behind it, the curtain leaves.
const transition = {
  name: 'vo', mode: 'out-in' as const, css: false,
  onLeave(_el: Element, done: () => void) {
    const { $gsap: gsap } = useNuxtApp() as any
    gsap.fromTo(curtain.value, { yPercent: 0, y: 0 }, { y: 0, yPercent: -100, duration: 0.7, ease: 'power4.inOut', startAt: { yPercent: 0 }, onComplete: done })
  },
  onEnter(_el: Element, done: () => void) {
    const { $gsap: gsap, $lenis: lenis } = useNuxtApp() as any
    lenis?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0)
    gsap.to(curtain.value, { yPercent: -200, duration: 0.7, ease: 'power4.inOut', delay: 0.05, onComplete: () => { gsap.set(curtain.value, { yPercent: 0 }); done() } })
  },
}
</script>
