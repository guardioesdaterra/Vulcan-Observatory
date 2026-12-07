<template>
  <div ref="root" class="mq" aria-hidden="true">
    <div ref="track" class="mq-t"><span v-for="i in 4" :key="i" class="mq-i"><slot /></span></div>
  </div>
</template>

<script setup lang="ts">
// Endless marquee driven by GSAP; scroll velocity speeds it up and can flip its direction.
const props = withDefaults(defineProps<{ speed?: number; reverse?: boolean }>(), { speed: 40, reverse: false })
const root = ref<HTMLElement>(), track = ref<HTMLElement>()
const onScreen = useOnScreen(root, '50px 0px')
useGsapScope(root, ({ gsap, ScrollTrigger }) => {
  const w = () => track.value!.scrollWidth / 2
  const tw = gsap.to(track.value!, { x: () => (props.reverse ? 0 : -w()), duration: () => w() / props.speed, ease: 'none', repeat: -1, startAt: { x: () => (props.reverse ? -w() : 0) } })
  watch(onScreen, (v) => tw.paused(!v), { immediate: false })
  ScrollTrigger.create({ trigger: root.value, start: 'top bottom', end: 'bottom top', onUpdate: (s: any) => { const v = Math.min(6, 1 + Math.abs(s.getVelocity()) / 400); gsap.to(tw, { timeScale: v * (s.direction === -1 ? -1 : 1), duration: 0.3, overwrite: true }); gsap.to(tw, { timeScale: s.direction === -1 ? -1 : 1, delay: 0.4, duration: 1, overwrite: false }) } })
})
</script>

<style scoped>
.mq { overflow:hidden; white-space:nowrap } .mq-t { display:inline-flex; will-change:transform } .mq-i { display:inline-flex; align-items:center; gap:2rem; padding-right:2rem }
</style>
