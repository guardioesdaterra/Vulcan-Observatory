<template>
  <div class="app">
    <div ref="curtain" class="curtain" />
    <Cursor />
    <SiteHeader />
    <div class="page-wrap"><NuxtPage :key="locale" :transition="quiet ? false : transition" /></div>
    <SoundToggle />
    <BgCaptions />
    <ContributeModal />
    <SiteFooter v-show="!swapping" />
  </div>
</template>

<script setup lang="ts">
const { locale, setLocale, t } = useLocale()
// Detect the language once Nuxt is ready (the static HTML is Portuguese). A saved choice wins over the browser language.
onNuxtReady(() => { const l = detectLocale(); if (l !== locale.value) setLocale(l); else document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR' })
useHead(() => ({ title: t('Observatório do Vulcão · Planalto Alcalino') }))
const curtain = ref<HTMLElement>()
const quiet = ref(false) // a language switch remounts the page without the curtain
watch(locale, () => { quiet.value = true; setTimeout(() => { quiet.value = false }, 200) }, { flush: 'sync' })
const swapping = ref(false) // footer hidden while the route is swapped, so it never jumps to the top
// Page transition: the lava curtain rises, the route swaps behind it, the curtain leaves.
// The curtain is visibility:hidden at rest and only gets .on during a transition, so a
// stuck or interrupted tween can never leave it covering the page. Animation uses
// yPercent only (never y), and every exit path runs cleanupCurtain.
const cleanupCurtain = () => {
  const c = curtain.value
  if (!c) return
  const { $gsap: gsap } = useNuxtApp() as any
  gsap.killTweensOf(c)
  c.classList.remove('on')
  gsap.set(c, { yPercent: 100 })
}
onMounted(cleanupCurtain)
const transition = {
  name: 'vo', mode: 'out-in' as const, css: false,
  onBeforeLeave() { swapping.value = true },
  onAfterEnter() { swapping.value = false; cleanupCurtain() },
  onLeave(_el: Element, done: () => void) {
    const { $gsap: gsap } = useNuxtApp() as any
    const c = curtain.value!
    c.classList.add('on')
    gsap.fromTo(c, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'power4.inOut', onComplete: done })
  },
  onEnter(_el: Element, done: () => void) {
    const { $gsap: gsap, $lenis: lenis } = useNuxtApp() as any
    lenis?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0)
    gsap.to(curtain.value, { yPercent: -100, duration: 0.6, ease: 'power4.inOut', delay: 0.05, onComplete: () => { cleanupCurtain(); done() } })
  },
  onLeaveCancelled() { cleanupCurtain() },
  onEnterCancelled() { cleanupCurtain() },
}
</script>

<style>
.page-wrap { min-height: 100vh }
</style>
