<template>
  <span ref="el" class="vo-num">{{ text }}</span>
</template>

<script setup lang="ts">
// Count-up number. The SSR HTML always carries the final formatted value (no flash of 0, no CLS);
// on the client it animates once, only when scrolled into view, via the shared engine in useCountUp.
const props = withDefaults(defineProps<{ value?: number; locale?: string; duration?: number }>(), { value: 0, duration: 1.1 })
const { locale: siteLocale } = useLocale()
const fmt = computed(() => new Intl.NumberFormat(props.locale ?? (siteLocale.value === 'en' ? 'en-US' : 'pt-BR')))
const text = ref(fmt.value.format(props.value))
const el = ref<HTMLElement | null>(null)
const reduced = import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches
let started = false, displayed = props.value
function animate(to: number) {
  const from = displayed
  displayed = to
  if (reduced || from === to) { text.value = fmt.value.format(to); return }
  playCount({ from, to, dur: Math.max(0.2, props.duration) * (from === 0 ? 1 : 0.6) * 1000, set: (v) => { text.value = fmt.value.format(Math.round(v)) } })
}
onMounted(() => {
  const root = el.value
  if (!root) return
  if (reduced || !('IntersectionObserver' in window)) { started = true; return }
  observeOnce(root, () => { started = true; displayed = 0; animate(props.value) })
})
watch(() => props.value, (v) => { if (started) animate(v); else { displayed = v; text.value = fmt.value.format(v) } })
watch(fmt, () => { displayed = props.value; text.value = fmt.value.format(props.value) })
onBeforeUnmount(() => { if (el.value) unobserve(el.value) })
</script>

<style scoped>
.vo-num { font-variant-numeric: tabular-nums; white-space: nowrap }
</style>
