<template>
  <div v-if="show" ref="el" class="pre" aria-hidden="true">
    <svg class="ring" viewBox="0 0 200 200" width="70%" style="position:absolute;max-width:640px;opacity:.9"><circle ref="c" cx="100" cy="100" r="92" fill="none" stroke="#ff3b1d" stroke-width="1.2" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" /></svg>
    <div class="pre-n"><span ref="n">0</span></div>
    <div class="pre-t mono">{{ t(`Observatório Vulcão · Planalto Alcalino · alt. 1300 m`) }}</div>
  </div>
</template>

<script setup lang="ts">
// Shown on the first visit of a session only. Counts with GSAP while the caldera ring draws, then lifts away.
const { t } = useLocale()
const show = ref(true)
const el = ref<HTMLElement>(), c = ref<SVGCircleElement>(), n = ref<HTMLElement>()
onMounted(() => {
  if (sessionStorage.getItem('vo-pre')) { show.value = false; return }
  sessionStorage.setItem('vo-pre', '1')
  const { $gsap: gsap } = useNuxtApp() as any
  const o = { v: 0 }
  const tl = gsap.timeline({ onComplete: () => { show.value = false; useNuxtApp().$ScrollTrigger?.refresh(); document.dispatchEvent(new Event('vo:ready')) } })
  tl.to(o, { v: 100, duration: 0.8, ease: 'power2.inOut', onUpdate: () => { if (n.value) n.value.textContent = String(Math.round(o.v)) } }, 0)
    .to(c.value, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, 0)
    .to(el.value, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '+=0.1')
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) tl.progress(1)
})
</script>
