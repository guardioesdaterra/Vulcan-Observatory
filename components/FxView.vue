<template>
  <div ref="el" class="fxv"><slot v-if="on" /></div>
</template>

<script setup lang="ts">
// Mounts its WebGL child only while near the viewport (and when effects are allowed), so at most a few GL contexts exist at once.
// Mount is deferred to idle time so GL init and shader compile never block first paint / LCP.
const el = ref<HTMLElement>()
const fx = useFxEnabled()
const near = ref(false)
const idle = ref(false)
if (import.meta.client) {
  useIntersectionObserver(el, ([e]) => { near.value = !!e?.isIntersecting }, { rootMargin: '25% 0px' })
  onMounted(() => {
    const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void, o?: { timeout: number }) => number)
    if (ric) ric(() => { idle.value = true }, { timeout: 1800 })
    else setTimeout(() => { idle.value = true }, 700)
  })
}
const on = computed(() => fx.value && near.value && idle.value)
</script>

<style scoped>
.fxv { position:absolute; inset:0 }
</style>
