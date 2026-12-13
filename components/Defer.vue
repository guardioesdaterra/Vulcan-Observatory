<script setup lang="ts">
// Keep full server output for SEO and direct anchor links. On in-site navigation,
// mount far-away blocks near the viewport, with a bounded fallback for find-in-page.
const el = ref<HTMLElement>()
const show = ref(!import.meta.client || useNuxtApp().isHydrating)
let io: IntersectionObserver | undefined
let timer: ReturnType<typeof setTimeout> | undefined
function stop() { clearTimeout(timer); io?.disconnect(); io = undefined }
function reveal() { stop(); show.value = true }
onMounted(() => {
  if (show.value) return
  if (window.location.hash || !el.value || !('IntersectionObserver' in window)) { reveal(); return }
  io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) reveal() }, { rootMargin: '150% 0px' })
  io.observe(el.value)
  timer = setTimeout(reveal, 4000)
})
onBeforeUnmount(stop)
</script>

<template>
  <div ref="el" class="defer" :class="{ on: show }"><slot v-if="show" /></div>
</template>

<style scoped>
.defer { display: block; min-height: 40vh }
.defer.on { display: contents; min-height: 0 }
</style>
