<template>
  <div v-if="cfg" class="bg-topo" aria-hidden="true">
    <Topography v-bind="cfg" />
  </div>
</template>

<script setup lang="ts">
// Low-opacity animated terrain behind selected moments of the app (not utility pages):
// home (embers of the volcano), explorar (the data landscape, reference args), sobre and
// soberania (manifesto moments), radio (broadcast waves). Reading/dense pages stay clean.
const route = useRoute()
const coarse = ref(false)
onMounted(() => { coarse.value = window.matchMedia('(pointer: coarse)').matches })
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
  const forcedFps = (import.meta.dev && import.meta.client) ? Number((window as any).__topoFps) || 0 : 0
  return { ...base, ...hit[1], dpr: coarse.value ? 1.25 : 1.5, fps: forcedFps || (coarse.value ? 30 : 40) }
})
</script>

<style>
.bg-topo { position: fixed; inset: 0; z-index: -1; pointer-events: none; opacity: .16 }
html.light .bg-topo { opacity: .1 }
</style>
