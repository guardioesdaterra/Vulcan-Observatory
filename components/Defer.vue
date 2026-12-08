<script setup lang="ts">
// On client-side navigations, render below-fold blocks only when they approach the
// viewport, splitting the route's mount work into smaller tasks. SSR and initial
// hydration render the slot immediately, so markup, SEO and anchors are unchanged.
const el = ref<HTMLElement>()
const show = ref(!import.meta.client || useNuxtApp().isHydrating)
onMounted(() => {
  if (show.value || window.location.hash) { show.value = true; return }
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { show.value = true; io.disconnect() } }, { rootMargin: '150% 0px' })
  io.observe(el.value!)
  setTimeout(() => { show.value = true; io.disconnect() }, 4000)
})
</script>

<template>
  <div ref="el" class="defer" :class="{ on: show }"><slot v-if="show" /></div>
</template>

<style scoped>
.defer { display: block; min-height: 40vh }
.defer.on { display: contents; min-height: 0 }
</style>
