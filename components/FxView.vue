<template>
  <div ref="el" class="fxv"><slot v-if="on" /></div>
</template>

<script setup lang="ts">
// Mounts its WebGL child only while near the viewport (and when effects are allowed), so at most a few GL contexts exist at once.
const el = ref<HTMLElement>()
const fx = useFxEnabled()
const near = ref(false)
if (import.meta.client) useIntersectionObserver(el, ([e]) => { near.value = !!e?.isIntersecting }, { rootMargin: '25% 0px' })
const on = computed(() => fx.value && near.value)
</script>

<style scoped>
.fxv { position:absolute; inset:0 }
</style>
