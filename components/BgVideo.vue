<template>
  <div ref="box" class="bgv" aria-hidden="true">
    <img class="bgv-p" :src="poster" alt="" loading="lazy" decoding="async" />
    <video v-if="enabled" ref="vid" class="bgv-v" :class="{ on: ready }" muted loop playsinline preload="none" :poster="poster" @playing="ready = true" @error="enabled = false" @timeupdate="clamp" />
    <div class="bgv-scrim" />
    <button v-if="ready" type="button" class="bgv-snd mono" :aria-pressed="!muted" :aria-label="muted ? t('Ativar som') : t('Silenciar')" @click="toggle">{{ muted ? '🔇 ' + t('Som') : '🔊 ' + t('Som') }}</button>
  </div>
</template>

<script setup lang="ts">
// Full-bleed background clip behind a section. Muted, looped over its first `limit` seconds so the download stays bounded,
// started only when the section is near the viewport and paused when it leaves. Poster only for reduced motion / data saver / errors.
const props = withDefaults(defineProps<{ clip: string; bg: string; poster?: string; limit?: number }>(), { limit: 45 })
const { t } = useLocale()
const img = useImg()
const poster = computed(() => img(props.poster || 'sc-' + props.clip.replace('scene-', '')))
const box = ref<HTMLElement>(), vid = ref<HTMLVideoElement>()
const enabled = ref(false), ready = ref(false), muted = ref(true)
const clamp = () => { const v = vid.value; if (v && v.currentTime > props.limit) v.currentTime = 0 }
const toggle = () => { const v = vid.value; if (!v) return; muted.value = !muted.value; v.muted = muted.value; if (!muted.value) v.play().catch(() => { muted.value = true; v.muted = true }) }
let io: IntersectionObserver | undefined
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = (navigator as any).connection
  if (c?.saveData) return
  io = new IntersectionObserver(async (es) => {
    const on = es[0]?.isIntersecting
    if (on && !enabled.value && !vid.value) { enabled.value = true; await nextTick(); if (vid.value) { vid.value.src = `/media/doc/${props.bg}.mp4`; vid.value.muted = true } }
    const v = vid.value
    if (!v) return
    if (on) v.play().catch(() => {}); else { v.pause(); if (!muted.value) { muted.value = true; v.muted = true } }
  }, { rootMargin: '25% 0px' })
  io.observe(box.value!)
})
onBeforeUnmount(() => { io?.disconnect(); vid.value?.pause() })
</script>

<style scoped>
.bgv { position:absolute; inset:0; z-index:0; overflow:hidden; background:#000; pointer-events:none }
.bgv-p, .bgv-v { position:absolute; inset:0; width:100%; height:100%; object-fit:cover }
.bgv-v { opacity:0; transition:opacity 1s } .bgv-v.on { opacity:1 }
.bgv-scrim { position:absolute; inset:0; background:linear-gradient(rgba(239,234,226,.88), rgba(239,234,226,.8) 50%, rgba(239,234,226,.9)) }
:global(html.dark) .bgv-scrim, :global(.sec.dark) .bgv-scrim, :global(.dam) .bgv-scrim { background:linear-gradient(rgba(8,7,5,.62), rgba(8,7,5,.5) 50%, rgba(8,7,5,.72)) }
.bgv-snd { position:absolute; right:var(--pad); top:84px; z-index:3; pointer-events:auto; background:rgba(0,0,0,.45); color:#fff; border:1px solid rgba(255,255,255,.6); border-radius:99px; padding:8px 14px; cursor:pointer; font-size:11px }
.bgv-snd:hover { background:var(--acc); border-color:var(--acc) }
</style>
