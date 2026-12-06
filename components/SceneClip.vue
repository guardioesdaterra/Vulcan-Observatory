<script setup lang="ts">
// PRATA ATIVA scene clip. The face stays the pixel dither frame; opening the
// modal plays the cut from the archive (same-origin /media/doc on the worker).
const props = defineProps<{ n: string; title: string; start: number; end: number; clip?: string }>()
const { t } = useLocale()
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const src = computed(() => `/media/doc/${props.clip || `scene-${props.n}`}.mp4`)
const poster = '/media/doc/poster.jpg'
const open = ref(false)
const failed = ref(false)
const closeBtn = ref<HTMLButtonElement | null>(null)
const vid = ref<HTMLVideoElement | null>(null)
watch(open, async (v) => {
  if (v) { failed.value = false; await nextTick(); closeBtn.value?.focus() }
  else vid.value?.pause()
})
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') open.value = false }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <figure class="clip" :data-scene="n">
    <button class="clip-frame" type="button" :aria-haspopup="'dialog'" @click="open = true">
      <div class="clip-poster" aria-hidden="true"><span class="clip-play">▶</span></div>
      <span class="clip-cap mono">
        <span class="clip-n">{{ n }}</span>
        <span class="clip-t">{{ t(title) }}</span>
        <span class="clip-ts">{{ fmt(start) }}–{{ fmt(end) }}</span>
      </span>
    </button>
    <Teleport to="body">
      <div v-if="open" class="clip-modal" role="dialog" aria-modal="true" :aria-label="`${n} · ${t(title)}`" @click.self="open = false">
        <div class="clip-box">
          <div class="clip-box-head mono">
            <span class="clip-n">{{ n }}</span><span class="clip-t">{{ t(title) }}</span>
            <button ref="closeBtn" class="clip-x" type="button" :aria-label="t('Fechar')" @click="open = false">✕</button>
          </div>
          <video v-if="!failed" ref="vid" class="clip-video" :src="src" :poster="poster" controls playsinline preload="metadata" @error="failed = true" />
          <div v-else class="clip-poster big" aria-hidden="true"><span class="clip-play">▶</span></div>
          <p class="clip-meta mono">{{ fmt(start) }}–{{ fmt(end) }} · PRATA ATIVA (2024)</p>
          <p v-if="failed" class="clip-note">{{ t('Clipe indisponível no momento.') }}</p>
        </div>
      </div>
    </Teleport>
  </figure>
</template>

<style scoped>
.clip { margin:0 }
.clip-frame { display:block; width:100%; text-align:left; padding:0; cursor:pointer; border:2px solid var(--edge); box-shadow:calc(var(--px)*2) calc(var(--px)*2) 0 var(--shadow); background:var(--surface); color:var(--ink); font:inherit; transition:transform .15s steps(2,end), box-shadow .15s steps(2,end) }
.clip-frame:hover { transform:translate(calc(var(--px)*-1),calc(var(--px)*-1)); box-shadow:calc(var(--px)*3) calc(var(--px)*3) 0 var(--shadow) }
.clip-poster { aspect-ratio:16/9; display:grid; place-items:center; background-image:var(--dither); background-size:calc(var(--px)*2) calc(var(--px)*2); image-rendering:pixelated }
.clip-poster.big { border:2px solid var(--edge) }
.clip-play { font-family:var(--mono); font-size:24px; color:var(--ink); background:var(--bg); border:2px solid var(--edge); padding:calc(var(--px)*2) calc(var(--px)*3) }
.clip-video { width:100%; aspect-ratio:16/9; background:#000; border:2px solid var(--edge) }
.clip-cap { display:flex; gap:calc(var(--px)*3); align-items:baseline; padding:calc(var(--px)*2) calc(var(--px)*3); font-size:12px; border-top:2px solid var(--edge) }
.clip-n { color:var(--accent-2) }
.clip-t { flex:1; text-transform:uppercase; letter-spacing:.06em }
.clip-ts { color:var(--mut) }
.clip-modal { position:fixed; inset:0; z-index:120; display:grid; place-items:center; padding:calc(var(--px)*4); background:color-mix(in srgb, var(--bg) 78%, transparent) }
.clip-box { width:min(40rem,100%); background:var(--surface); border:2px solid var(--edge); box-shadow:calc(var(--px)*3) calc(var(--px)*3) 0 var(--shadow); padding:calc(var(--px)*4); display:grid; gap:calc(var(--px)*3) }
.clip-box-head { display:flex; gap:calc(var(--px)*3); align-items:center; font-size:12px }
.clip-box-head .clip-t { flex:1 }
.clip-x { margin-left:auto; width:calc(var(--px)*8); height:calc(var(--px)*8); border:2px solid var(--edge); background:var(--bg); color:var(--ink); font-family:var(--mono); cursor:pointer; box-shadow:var(--px) var(--px) 0 var(--shadow) }
.clip-x:hover { background:var(--accent); border-color:var(--accent); color:var(--bg) }
.clip-meta { margin:0; font-size:12px; color:var(--mut) }
.clip-note { margin:0; color:var(--mut) }
@media (prefers-reduced-motion: no-preference) { .clip-modal { animation:clip-in .18s steps(3,end) } @keyframes clip-in { from { opacity:0 } } }
</style>
