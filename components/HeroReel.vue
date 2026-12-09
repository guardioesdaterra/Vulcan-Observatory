<template>
  <figure class="reel" :class="{ on: active }" :aria-hidden="!active">
    <img class="reel-p" :src="poster" alt="" decoding="async" @error="($event.target as HTMLImageElement).src = fallback || poster" />
    <video v-if="load" ref="vid" class="reel-v" :class="{ ok: playing }" :src="src" :poster="poster" playsinline loop :muted="muted" preload="auto" :aria-label="label" @playing="playing = true" @pause="playing = false" @canplay="sync" @error="onErr" />
    <div class="reel-ctl">
      <button type="button" class="reel-b" :aria-label="playing ? t('Pausar vídeo') : t('Tocar vídeo')" :aria-pressed="playing" :tabindex="active ? 0 : -1" @click="toggle">
        <svg v-if="playing" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4h3.5v16H7zM13.500 4H17v16h-3.500z" fill="currentColor" /></svg>
        <svg v-else viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor" /></svg>
      </button>
      <button type="button" class="reel-b" :aria-label="muted ? t('Ligar o som') : t('Desligar o som')" :aria-pressed="!muted" :tabindex="active ? 0 : -1" @click="soundOn = !soundOn">
        <svg v-if="muted" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM17 9l4 6M21 9l-4 6" /></svg>
        <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12" /></svg>
      </button>
    </div>
  </figure>
</template>

<script setup lang="ts">
// Vertical 9:16 clip inside the hero. Muted autoplay only when the slide is the current one, the hero is on screen, the tab is visible and the user has not asked for reduced motion.
// With reduced motion, data saver or an error it stays a poster and the play button starts it on request.
// Sound is one shared control: the mute button here toggles the global bg-audio state (useBgAudio), the same switch the
// fixed speaker button and the section background clips follow, so one tap silences or unmutes every clip on the home.
// On phones the clip goes full-bleed behind the hero and its controls park just under the measured header height (--hh), clear of the title and the highlights card.
const props = defineProps<{ src: string; poster: string; fallback?: string; active: boolean; label?: string }>()
const { t } = useLocale()
const vid = ref<HTMLVideoElement | null>(null), load = ref(false), playing = ref(false), muted = ref(true)
const { on: soundOn } = useBgAudio()
const reduce = ref(false), inView = ref(true), hidden = ref(false), userPaused = ref(false), askedPlay = ref(false)
const want = computed(() => props.active && inView.value && !hidden.value && !userPaused.value && (!reduce.value || askedPlay.value))
// A play() promise that gets pause()d while still pending rejects with AbortError and
// leaves the clip stuck on the poster; track the pending promise so pause waits for it,
// and retry on canplay/activation so a stalled first attempt recovers on its own.
let pending: Promise<void> | null = null
const sync = () => {
  const v = vid.value; if (!v) return
  if (want.value) {
    if (!v.paused || pending) return
    const p = v.play()
    if (p) { pending = p; p.catch(() => {}).finally(() => { pending = null; if (!want.value) vid.value?.pause() }) }
  } else if (!pending) v.pause()
}
let errs = 0
const onErr = () => { errs++; if (errs >= 3) load.value = false }
watch(() => props.active, (a) => { if (a && !load.value && errs < 3) load.value = true; if (a) nextTick(sync) })
const toggle = async () => {
  if (!load.value) { load.value = true; await nextTick() }
  if (playing.value) { userPaused.value = true; vid.value?.pause() } else { userPaused.value = false; askedPlay.value = true; await nextTick(); sync() }
}
watch(want, sync)
watch(soundOn, (s) => { muted.value = !s })
watch(muted, (m) => { if (vid.value) vid.value.muted = m })
watch(() => props.active, (a) => { muted.value = a ? !soundOn.value : true })
const root = ref<HTMLElement | null>(null)
onMounted(() => {
  reduce.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  const c = (navigator as any).connection
  if (!reduce.value && !c?.saveData) load.value = true
  const vis = () => { hidden.value = document.hidden }
  document.addEventListener('visibilitychange', vis)
  const el = vid.value?.closest('.reel') ?? null
  const io = el ? new IntersectionObserver((es) => { inView.value = !!es[0]?.isIntersecting }, { threshold: 0.2 }) : null
  if (el) io?.observe(el)
  watch(load, async (l) => { if (l) { await nextTick(); const v = vid.value; if (v) { v.muted = muted.value; sync() } } }, { immediate: true })
  onBeforeUnmount(() => { document.removeEventListener('visibilitychange', vis); io?.disconnect() })
})
</script>

<style scoped>
.reel { position:absolute; z-index:3; margin:0; aspect-ratio:9/16; height:min(76svh, 780px); right:calc(max(0px, (100vw - 1440px) / 2) + var(--pad)); bottom:clamp(1.5rem,4vw,3rem); transform:translateY(8px) scale(.97); opacity:0; pointer-events:none; border-radius:26px; overflow:hidden; background:#000; border:1px solid rgba(239,234,226,.3); box-shadow:0 30px 80px rgba(0,0,0,.55), 0 0 0 7px rgba(255,255,255,.06); transition:opacity .6s, transform .6s }
.reel.on { opacity:1; transform:none; pointer-events:auto }
.reel-p, .reel-v { position:absolute; inset:0; width:100%; height:100%; object-fit:cover }
.reel-v { opacity:0; transition:opacity .5s } .reel-v.ok { opacity:1 }
.reel-ctl { position:absolute; left:10px; bottom:10px; display:flex; gap:8px }
.reel-b { width:40px; height:40px; display:grid; place-items:center; border-radius:50%; border:1px solid rgba(255,255,255,.3); background:rgba(10,9,7,.55); color:#fff; cursor:pointer; -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px) }
.reel-b:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
@media (max-width:1100px) and (min-width:801px) { .reel { height:min(34svh, 300px); bottom:auto; top:96px } }
@media (max-width:800px) { .reel { inset:0; width:100%; height:100%; aspect-ratio:auto; z-index:1; border:0; border-radius:0; box-shadow:none; transform:none } .reel::after { content:''; position:absolute; inset:0; pointer-events:none; background:linear-gradient(rgba(0,0,0,.6), rgba(0,0,0,.12) 26%, rgba(0,0,0,.05) 45%, rgba(0,0,0,.72) 100%) } .reel-ctl { z-index:2; flex-direction:column; left:auto; right:10px; bottom:auto; top:calc(var(--hh, 76px) + 8px); gap:8px } .reel-b { width:42px; height:42px } }
@media (prefers-reduced-motion:reduce) { .reel { transition:none } }
</style>
