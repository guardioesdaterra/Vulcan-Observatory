<template>
  <component :is="to ? 'a' : 'span'" :href="to" class="lst mono" :aria-label="`${shown} ${label}`">
    <i class="lst-dot" :class="{ off: stale }" aria-hidden="true" />
    <b class="lst-n">{{ shown }}</b>
    <span class="lst-l">{{ label }}</span>
  </component>
</template>

<script setup lang="ts">
// Inline live counter chip: tweens to the latest value when the data changes (first time when it scrolls into view).
const props = defineProps<{ value: number; label: string; to?: string; stale?: boolean }>()
const shown = ref(0), seen = ref(false)
const reduce = import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches
let raf = 0
function tween(to: number) {
  const from = shown.value
  if (reduce || from === to) { shown.value = to; return }
  const t0 = performance.now(), d = from === 0 ? 1400 : 700
  const step = (n: number) => { const p = Math.min(1, (n - t0) / d); shown.value = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(step) }
  cancelAnimationFrame(raf); raf = requestAnimationFrame(step)
}
watch(() => props.value, (v) => { if (seen.value) tween(v) })
onMounted(() => {
  const root = getCurrentInstance()?.proxy?.$el as HTMLElement
  if (!root || !('IntersectionObserver' in window)) { seen.value = true; tween(props.value); return }
  const io = new IntersectionObserver((es) => { if (es[0]?.isIntersecting) { seen.value = true; tween(props.value); io.disconnect() } }, { threshold: 0.4 })
  io.observe(root)
  onBeforeUnmount(() => { io.disconnect(); cancelAnimationFrame(raf) })
})
</script>

<style scoped>
.lst { display:inline-flex; align-items:center; gap:.5rem; min-height:36px; padding:0 .9rem; border:1px solid color-mix(in srgb, currentColor 28%, transparent); border-radius:99px; color:inherit; text-decoration:none; font-size:0.8125rem; letter-spacing:.08em; text-transform:uppercase; background:color-mix(in srgb, currentColor 5%, transparent); max-width:100% }
a.lst:hover { border-color:var(--acc); color:var(--acc) }
.lst-n { font:400 1.35rem/1 var(--serif); letter-spacing:0; font-variant-numeric:tabular-nums; color:var(--acc-t, var(--acc)) }
.lst-l { min-width:0 }
.lst-dot { flex:none; width:7px; height:7px; border-radius:50%; background:#2fbf6b; animation:lsp 2s ease-out infinite } .lst-dot.off { background:currentColor; opacity:.4; animation:none }
@keyframes lsp { 0% { box-shadow:0 0 0 0 rgba(47,191,107,.5) } 70%, 100% { box-shadow:0 0 0 7px rgba(47,191,107,0) } }
@media (prefers-reduced-motion:reduce) { .lst-dot { animation:none } }
</style>
