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
let release: (() => void) | undefined
onBeforeUnmount(() => release?.())
useGsapScope(root, ({ gsap, ScrollTrigger }) => {
  const w = () => track.value!.scrollWidth / 2
  const tw = gsap.to(track.value!, { paused: !onScreen.value, x: () => (props.reverse ? 0 : -w()), duration: () => w() / props.speed, ease: 'none', repeat: -1, startAt: { x: () => (props.reverse ? -w() : 0) } })
  const stop = watch(onScreen, (v) => tw.paused(!v))
  let speedUp: ReturnType<typeof gsap.to> | undefined, settle: ReturnType<typeof gsap.to> | undefined
  const setSpeed = (s: any) => {
    if (!onScreen.value) return
    const v = Math.min(6, 1 + Math.abs(s.getVelocity()) / 400), direction = s.direction === -1 ? -1 : 1
    speedUp?.kill(); settle?.kill()
    speedUp = gsap.to(tw, { timeScale: v * direction, duration: 0.3 })
    settle = gsap.to(tw, { timeScale: direction, delay: 0.4, duration: 1 })
  }
  const trigger = ScrollTrigger.create({ trigger: root.value, start: 'top bottom', end: 'bottom top', onUpdate: setSpeed })
  release = () => { stop(); trigger.kill(); speedUp?.kill(); settle?.kill() }
})
</script>

<style scoped>
.mq { overflow:hidden; white-space:nowrap } .mq-t { display:inline-flex; will-change:transform } .mq-i { display:inline-flex; align-items:center; gap:2rem; padding-right:2rem }
</style>
