<template>
  <div class="ls" role="list">
    <p class="ls-meta mono"><i class="ls-dot" :class="{ off: stale }" aria-hidden="true" /> {{ stale ? t('Dados em cache') : t('Ao vivo') }}<template v-if="when"> · {{ t('atualizado') }} {{ when }}</template></p>
    <component :is="s.to ? 'a' : 'div'" v-for="(s, i) in items" :key="s.key" :href="s.to" class="ls-c" :class="i % 2 ? 'r' : 'l'" role="listitem">
      <b class="display ls-n">{{ shown[i] }}</b>
      <span class="mono ls-l">{{ s.label }}</span>
      <span v-if="s.to" class="ls-go" aria-hidden="true">↗</span>
    </component>
  </div>
</template>

<script setup lang="ts">
// Live counters: each number tweens to its latest value whenever the data changes (first time when the block scrolls into view).
const props = defineProps<{ items: { key: string; value: number; label: string; to?: string }[]; updated?: string; stale?: boolean }>()
const { t, locale } = useLocale()
const shown = ref<number[]>(props.items.map(() => 0))
const seen = ref(false)
const el = ref<HTMLElement | null>(null)
const reduce = import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches
const raf: number[] = []
function tween(i: number, to: number) {
  const from = shown.value[i] ?? 0
  if (reduce || from === to) { shown.value[i] = to; return }
  const t0 = performance.now(), d = from === 0 ? 1600 : 700
  const step = (n: number) => { const p = Math.min(1, (n - t0) / d); shown.value[i] = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) raf[i] = requestAnimationFrame(step) }
  cancelAnimationFrame(raf[i] ?? 0); raf[i] = requestAnimationFrame(step)
}
const run = () => props.items.forEach((s, i) => tween(i, s.value))
watch(() => props.items.map((s) => s.value).join(','), () => { if (seen.value) run() })
onMounted(() => {
  const root = (getCurrentInstance()?.proxy?.$el as HTMLElement) || null
  if (!root || !('IntersectionObserver' in window)) { seen.value = true; run(); return }
  const io = new IntersectionObserver((es) => { if (es[0]?.isIntersecting) { seen.value = true; run(); io.disconnect() } }, { threshold: 0.25 })
  io.observe(root)
  onBeforeUnmount(() => { io.disconnect(); raf.forEach((r) => cancelAnimationFrame(r)) })
})
const when = computed(() => { if (!props.updated) return ''; const d = new Date(props.updated); return isNaN(+d) ? '' : d.toLocaleString(locale.value === 'en' ? 'en-GB' : 'pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) })
</script>

<style scoped>
.ls { display:grid; grid-template-columns:repeat(auto-fit,minmax(14rem,1fr)); gap:clamp(.8rem,2vw,1.4rem); padding-top:1rem }
.ls-meta { grid-column:1 / -1; margin:0 0 .2rem; display:flex; align-items:center; gap:.5rem; font-size:11px; letter-spacing:.1em; text-transform:uppercase; color:var(--mut) }
.ls-dot { width:8px; height:8px; border-radius:50%; background:#2fbf6b; box-shadow:0 0 0 0 rgba(47,191,107,.5); animation:lsp 2s ease-out infinite } .ls-dot.off { background:var(--mut); animation:none }
@keyframes lsp { 70% { box-shadow:0 0 0 8px rgba(47,191,107,0) } 100% { box-shadow:0 0 0 0 rgba(47,191,107,0) } }
.ls-c { position:relative; display:block; overflow:hidden; padding:clamp(1.2rem,2.4vw,2rem); border-radius:28px; border:1px solid color-mix(in srgb, var(--ink) 16%, transparent); background:color-mix(in srgb, var(--surface) 78%, transparent); color:inherit; text-decoration:none; transition:transform .3s, border-color .3s }
.ls-c::before { content:''; position:absolute; top:0; left:clamp(1.2rem,2.4vw,2rem); width:44px; height:4px; border-radius:0 0 4px 4px; background:var(--acc) }
a.ls-c:hover { transform:translateY(-3px); border-color:var(--acc) }
.ls-n { display:block; font-weight:400; font-size:clamp(3.6rem,7.5vw,6.6rem); line-height:.9; color:var(--acc); font-variant-numeric:tabular-nums; margin-top:.5rem }
.ls-l { display:block; margin-top:.8rem; max-width:20ch; font-size:11px; letter-spacing:.1em; text-transform:uppercase }
.ls-go { position:absolute; top:1rem; right:1.2rem; font-size:1.1rem; opacity:.5 }
@media (max-width:560px) {
  .ls { grid-template-columns:1fr; gap:.8rem }
  .ls-c { width:min(88%, 22rem); padding:1.1rem 1.3rem 1.2rem }
  .ls-c.r { margin-left:auto; text-align:right } .ls-c.r::before { left:auto; right:1.3rem } .ls-c.r .ls-l { margin-left:auto } .ls-c.r .ls-go { right:auto; left:1.2rem }
  .ls-n { font-size:clamp(3.2rem,17vw,4.6rem) }
}
@media (prefers-reduced-motion:reduce) { .ls-dot { animation:none } .ls-c { transition:none } }
</style>
