<script setup lang="ts">
// Placeholder slot for a PRATA ATIVA scene clip. Once the video lands on R2,
// this swaps the dither poster for an actual <video> with the scene range.
const props = defineProps<{ n: string; title: string; start: number; end: number }>()
const { t } = useLocale()
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
</script>

<template>
  <figure class="clip" :data-scene="n">
    <div class="clip-frame">
      <div class="clip-poster" aria-hidden="true"><span class="clip-play">▶</span></div>
      <figcaption class="clip-cap mono">
        <span class="clip-n">{{ n }}</span>
        <span class="clip-t">{{ t(title) }}</span>
        <span class="clip-ts">{{ fmt(start) }}–{{ fmt(end) }}</span>
      </figcaption>
    </div>
  </figure>
</template>

<style scoped>
.clip { margin:0 }
.clip-frame { border:2px solid var(--edge); box-shadow:calc(var(--px)*2) calc(var(--px)*2) 0 var(--shadow); background:var(--surface) }
.clip-poster { aspect-ratio:16/9; display:grid; place-items:center; background-image:var(--dither); background-size:calc(var(--px)*2) calc(var(--px)*2); image-rendering:pixelated }
.clip-play { font-family:var(--mono); font-size:24px; color:var(--ink); background:var(--bg); border:2px solid var(--edge); padding:calc(var(--px)*2) calc(var(--px)*3) }
.clip-cap { display:flex; gap:calc(var(--px)*3); align-items:baseline; padding:calc(var(--px)*2) calc(var(--px)*3); font-size:12px; border-top:2px solid var(--edge) }
.clip-n { color:var(--accent-2) }
.clip-t { flex:1; text-transform:uppercase; letter-spacing:.06em }
.clip-ts { color:var(--mut) }
</style>
