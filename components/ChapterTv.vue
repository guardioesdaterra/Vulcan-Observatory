<template>
  <div class="ctv">
    <div class="ctv-case">
      <div class="ctv-top"><span>Prata Ativa</span><b>{{ sceneLabel }}</b></div>

      <button v-if="playable" type="button" class="ctv-scr" :aria-label="playing ? t('Pausar o trecho do documentário') : t('Assistir o trecho do documentário')" @click="toggle">
        <video ref="vid" class="ctv-v" :src="clipUrl" muted playsinline preload="none" :poster="posterSrc" @error="onError" @timeupdate="onTime" @ended="restart" />
        <span class="ctv-scan" aria-hidden="true" /><span class="ctv-vig" aria-hidden="true" />
        <span class="ctv-badge"><i />{{ playing ? t('tocando agora') : t('no fundo da página') }}</span>
        <span v-if="line" class="ctv-cc">{{ line }}</span>
      </button>

      <NuxtLink v-else class="ctv-scr" to="/videos/prata-ativa/" :aria-label="t('Abrir o filme')">
        <img class="ctv-v" :src="posterSrc" alt="" loading="lazy" decoding="async" />
        <span class="ctv-scan" aria-hidden="true" /><span class="ctv-vig" aria-hidden="true" />
        <span class="ctv-badge"><i />{{ t('quadro do filme') }}</span>
        <span v-if="line" class="ctv-cc">{{ line }}</span>
      </NuxtLink>

      <div class="ctv-ctl">
        <button v-if="playable" type="button" class="ctv-btn" :aria-label="playing ? t('Pausar') : t('Assistir')" @click="toggle"><svg v-if="!playing" class="ctv-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg><svg v-else class="ctv-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg></button>
        <NuxtLink v-else class="ctv-btn" to="/videos/prata-ativa/" :aria-label="t('Abrir o filme')"><svg class="ctv-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg></NuxtLink>
        <span class="ctv-time">{{ clock }} / {{ limitClock }}</span>
        <span class="ctv-bar"><i :style="{ width: pct + '%' }" /></span>
        <NuxtLink class="ctv-more" to="/videos/prata-ativa/">{{ t('filme') }} <svg class="ctv-ico ctv-ico-sm" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></NuxtLink>
      </div>
    </div>
    <p class="ctv-cap">{{ t('assista o trecho deste capítulo') }}</p>
  </div>
</template>

<script setup lang="ts">
// A small television in the section: plays the documentary scene that belongs to this chapter.
// The clip is the same file the section background uses; if the file is missing (the /media/doc route
// is not serving it right now) the screen keeps the film frame and the button opens the film page.
const props = withDefaults(defineProps<{ clip: string; bg: string; poster?: string; limit?: number }>(), { limit: 45 })
const { t } = useLocale()
const img = useImg()
const sceneLabel = computed(() => props.clip.replace('scene-', 'cena '))
const posterSrc = computed(() => img(props.poster || 'sc-' + props.clip.replace('scene-', '')))
// The scene belongs to one of the 44 published Prata Ativa cuts (scene-01 -> cut 01).
const cut = computed(() => Number(props.clip.replace('scene-', '')) || 0)
const { urlFor } = usePrataCuts()
const clipUrl = computed(() => urlFor(cut.value))

const vid = ref<HTMLVideoElement | null>(null)
const failed = ref(false)
const playable = computed(() => !!clipUrl.value && !failed.value)
const playing = ref(false)
const pos = ref(0)
const limitClock = computed(() => '00:' + String(props.limit).padStart(2, '0'))
const clock = computed(() => '00:' + String(Math.min(props.limit, Math.floor(pos.value))).padStart(2, '0'))
const pct = computed(() => Math.min(100, (pos.value / props.limit) * 100))

// Subtitles: the same captions the page background uses, from the published file.
const { load, at, first } = useFilmCaptions()
const line = computed(() => (playing.value ? at(props.bg, pos.value) || first(props.bg) : first(props.bg)))
onMounted(load)

// The television plays on its own once it is on screen: muted, so the browser allows it, and it
// pauses again when it leaves. Reduced-motion visitors keep the still frame and press play.
let io: IntersectionObserver | null = null
onMounted(() => {
  const v = vid.value
  if (!v || !playable.value) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting && v.paused && !failed.value) v.play().then(() => (playing.value = true)).catch(() => {})
      else if (!e.isIntersecting && !v.paused) { v.pause(); playing.value = false }
    }
  }, { threshold: 0.6 })
  io.observe(v)
})
onBeforeUnmount(() => { io?.disconnect(); io = null })

function onError() { failed.value = true; playing.value = false }
function onTime() {
  const v = vid.value
  if (!v) return
  if (v.currentTime >= props.limit) { v.currentTime = 0; pos.value = 0; return }
  pos.value = v.currentTime
}
function restart() { const v = vid.value; if (v) { v.currentTime = 0; v.play().catch(() => {}) } }
function toggle() {
  const v = vid.value
  if (!v) return
  if (v.paused) v.play().then(() => (playing.value = true)).catch(() => (playing.value = false))
  else { v.pause(); playing.value = false }
}
</script>

<style scoped>
.ctv { position:relative; z-index:5; width:min(300px,26vw); margin:0; pointer-events:auto }
.ctv-case { border-radius:16px; padding:8px 8px 0; background:linear-gradient(160deg,#161110,#070505 62%); border:1px solid var(--hair); box-shadow:0 24px 56px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.07) }
.ctv-top { display:flex; align-items:center; justify-content:space-between; padding:2px 4px 7px; font:700 .5rem/1 var(--sans); letter-spacing:.2em; text-transform:uppercase; color:var(--mut) }
.ctv-top b { color:var(--acc-t, var(--acc)); font-weight:700 }
.ctv-scr { position:relative; display:block; width:100%; aspect-ratio:16/10; padding:0; border-radius:10px; overflow:hidden; background:#000; border:1px solid #2a1d19; cursor:pointer }
.ctv-v { display:block; width:100%; height:100%; object-fit:cover; filter:saturate(.92) contrast(1.06) }
.ctv-scan { position:absolute; inset:0; background:repeating-linear-gradient(0deg,rgba(0,0,0,.3) 0 1px,transparent 1px 3px); opacity:.45; pointer-events:none }
.ctv-vig { position:absolute; inset:0; box-shadow:inset 0 0 60px rgba(0,0,0,.72); pointer-events:none }
.ctv-badge { position:absolute; left:7px; top:7px; display:inline-flex; align-items:center; gap:5px; padding:4px 7px; border-radius:99px; background:rgba(0,0,0,.68); border:1px solid rgba(255,75,31,.5); font:700 .46rem/1 var(--sans); letter-spacing:.13em; text-transform:uppercase; color:#ffb59c }
.ctv-badge i { width:4px; height:4px; border-radius:99px; background:var(--acc) }
.ctv-cc { position:absolute; left:50%; transform:translateX(-50%); bottom:7px; margin:0; display:block; width:max-content; max-width:88%; font:600 .58rem/1.32 var(--sans); color:#fff; background:rgba(0,0,0,.74); padding:5px 7px; border-radius:6px; text-align:center; text-wrap:balance }
.ctv-ctl { display:flex; align-items:center; gap:8px; padding:8px 4px 9px }
.ctv-btn { width:26px; height:26px; flex:0 0 auto; display:grid; place-items:center; border-radius:99px; border:0; background:var(--acc); color:#1a0a04; font:700 .6rem/1 var(--sans); cursor:pointer }
.ctv-time { font:600 .52rem/1 var(--sans); letter-spacing:.07em; color:var(--mut); flex:0 0 auto }
.ctv-bar { flex:1 1 auto; height:3px; border-radius:99px; background:#2a1d19; overflow:hidden }
.ctv-bar i { display:block; height:100%; background:var(--acc) }
.ctv-ico { display:block }
.ctv-more { display:inline-flex; align-items:center; gap:4px; font:700 .5rem/1 var(--sans); letter-spacing:.12em; text-transform:uppercase; color:#ffb59c; text-decoration:none; flex:0 0 auto }
.ctv-more:hover { text-decoration:underline }
.ctv-cap { margin:7px 0 0; font:600 .5rem/1.3 var(--sans); letter-spacing:.13em; text-transform:uppercase; color:var(--mut); text-align:right }
@media (max-width:900px) { .ctv { width:100%; margin:0 0 20px } .ctv-cap { text-align:left } }
</style>
