<template>
  <div v-if="cfg && started" v-show="!videoVisible" class="bg-topo" aria-hidden="true">
    <LazyTopography v-bind="cfg" :paused="videoVisible" />
  </div>
</template>

<script setup lang="ts">
// Low-opacity animated terrain behind selected moments of the app (not utility pages):
// home (embers of the volcano), explorar (the data landscape, reference args), sobre and
// soberania (manifesto moments), radio (broadcast waves). Reading/dense pages stay clean.
const route = useRoute()
const coarse = useMediaQuery('(pointer: coarse), (max-width: 800px)')
const revealed = ref(false)
const started = ref(false)
const videoSurfaces = useDocumentarySurfaces()
const videoVisible = computed(() => videoSurfaces.value > 0)
onMounted(() => {
  const reveal = () => { revealed.value = true }
  window.addEventListener('vo:boot-revealed', reveal, { once: true })
  if (!document.documentElement.classList.contains('vo-boot-loading')) reveal()
  onBeforeUnmount(() => window.removeEventListener('vo:boot-revealed', reveal))
})
const base = {
  lineWidth: 1.2, foreground: 0.2, direction: 'forward' as const, majorLines: true,
  scale: 1, detail: 0.35, morph: 0.2, brightness: 1, markers: 'none' as const, glitch: 0,
  opacity: 1, mouseInteraction: true, hoverEffect: 'lift' as const, clickEffect: 'pulse' as const,
  mouseRadius: 1, mouseStrength: 0.6, trail: 0.3, parallax: 0.5, intro: false, lightMode: false,
  glow: 0.6, depthOfField: 0.4, fog: 0.35, tilt: 32,
}
const PRESETS: [RegExp, Record<string, unknown>][] = [
  [/^\/$/, { color: '#ff6a3d', lineCount: 18, elevation: 1.1, speed: 0.2, tilt: 34, fog: 0.4 }],
  [/^\/explorar/, { color: '#4f7cff', lineCount: 22, elevation: 1, speed: 0.25 }],
  [/^\/sobre/, { color: '#ffb54d', lineCount: 16, elevation: 0.8, speed: 0.16 }],
  [/^\/soberania/, { color: '#ff8a63', lineCount: 16, elevation: 0.9, speed: 0.16 }],
  [/^\/radio/, { color: '#b78cff', lineCount: 20, elevation: 0.7, speed: 0.28 }],
]
const cfg = computed(() => {
  const hit = PRESETS.find(([re]) => re.test(route.path))
  if (!hit) return null
  return { ...base, ...hit[1], dpr: coarse.value ? 0.85 : 1, fps: coarse.value ? 18 : 24, glow: coarse.value ? 0 : base.glow, mouseInteraction: !coarse.value }
})
watch([revealed, cfg, videoVisible], ([ready, preset, video]) => {
  if (!preset) started.value = false
  else if (ready && !video) started.value = true
}, { immediate: true })
</script>

<style>
.bg-topo { position: fixed; inset: 0; z-index: -1; pointer-events: none; opacity: .16 }
html.light .bg-topo { opacity: .1 }
</style>
