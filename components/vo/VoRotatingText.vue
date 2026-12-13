<template>
  <span class="vr" :style="{ '--vr-w': w }">
    <span class="vr-sr">{{ words.join(', ') }}</span>
    <span class="vr-win" aria-hidden="true"><span v-for="(wd, k) in words" :key="'s' + k" class="vr-sz">{{ wd }}{{ suffix }}</span><span ref="cur" :key="i" class="vr-w" :class="{ anim }">{{ words[i] }}{{ suffix }}</span></span>
  </span>
</template>

<script setup lang="ts">
// Lean rotating word: CSS slide, one timer, paused offscreen, static under reduced motion.
const props = withDefaults(defineProps<{ words: string[]; interval?: number; suffix?: string }>(), { interval: 2800, suffix: '' })
const i = ref(0), anim = ref(false), w = ref('auto')
const root = ref<HTMLElement | null>(null)
let timer: ReturnType<typeof setInterval> | null = null, io: IntersectionObserver | null = null
const widest = () => `${Math.max(...props.words.map((s) => s.length))}ch`
const start = () => { if (timer || props.words.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return; timer = setInterval(() => { anim.value = true; i.value = (i.value + 1) % props.words.length }, props.interval) }
const stop = () => { if (timer) { clearInterval(timer); timer = null } }
const cur = ref<HTMLElement | null>(null)
onMounted(() => {
  w.value = widest()
  const el = cur.value?.closest('.vr') as HTMLElement | null
  if (el && 'IntersectionObserver' in window) { io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())); io.observe(el) } else start()
})
onBeforeUnmount(() => { stop(); io?.disconnect() })
</script>

<style scoped>
.vr { display:inline-block; vertical-align:bottom }
.vr-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap }
.vr-win { display:inline-grid; overflow:hidden; vertical-align:bottom; line-height:1.1; padding-bottom:.08em }
.vr-sz { grid-area:1/1; visibility:hidden; white-space:nowrap; height:0 } .vr-w { grid-area:1/1; display:inline-block; white-space:nowrap }
.vr-w.anim { animation:vrIn .5s cubic-bezier(.22,1,.36,1) }
@keyframes vrIn { from { transform:translateY(100%); opacity:0 } to { transform:none; opacity:1 } }
@media (prefers-reduced-motion: reduce) { .vr-w.anim { animation:none } }
</style>
