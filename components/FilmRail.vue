<template>
  <section class="frail" aria-label="Prata Ativa, o documentário em fundo contínuo">
    <span class="f-live"><i aria-hidden="true" /> Prata Ativa · 2024</span>
    <span class="f-ttl">{{ t('documentário em fundo contínuo') }}</span>
    <p class="f-cap">{{ caption || t('Uma história pode ser contada de muitas formas,') }}</p>
    <div class="f-ctl">
      <button type="button" class="f-b" :class="{ on: on }" :aria-pressed="on" @click="on = !on">{{ on ? t('som ligado') : t('som desligado') }}</button>
      <button type="button" class="f-b" :class="{ on: cc }" :aria-pressed="cc" @click="cc = !cc">{{ t('legendas PT') }}</button>
      <NuxtLink class="f-b" to="/videos/prata-ativa/">{{ t('abrir o filme') }} <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
// The rail right under the hero: says out loud that the documentary keeps playing behind the whole page,
// shows the line that is on screen now and gives the sound and subtitle switches in one place.
const { t } = useLocale()
const { on, cc, active, videos } = useBgAudio()
const { load, at, first } = useFilmCaptions()
const secs = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
const caption = computed(() => (active.value ? at(active.value, secs.value) || first(active.value) : ''))
onMounted(() => {
  load()
  timer = setInterval(() => {
    const v = active.value ? videos.get(active.value) : undefined
    secs.value = v && !v.paused ? v.currentTime : 0
  }, 200)
})
onBeforeUnmount(() => timer && clearInterval(timer))
</script>

<style scoped>
.frail { display:flex; align-items:center; gap:14px; padding:13px var(--pad); background:#070504; border-top:1px solid var(--hair); border-bottom:1px solid var(--hair); position:relative; z-index:4 }
.f-live { display:inline-flex; align-items:center; gap:7px; font:700 .56rem/1 var(--sans); letter-spacing:.16em; text-transform:uppercase; color:#ffb59c; flex:0 0 auto }
.f-live i { width:6px; height:6px; border-radius:99px; background:var(--acc); box-shadow:0 0 0 3px rgba(255,75,31,.2) }
.f-ttl { font:600 .56rem/1.2 var(--sans); letter-spacing:.14em; text-transform:uppercase; color:var(--ink); flex:0 0 auto; border-right:1px solid var(--hair); padding-right:14px }
.f-cap { flex:1 1 auto; min-width:0; margin:0; font-family:var(--serif); font-style:italic; font-size:clamp(15px,1.2vw,20px); color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
.f-ctl { display:flex; gap:6px; flex:0 0 auto }
.f-b { padding:7px 11px; border-radius:99px; border:1px solid var(--hair); background:transparent; font:700 .54rem/1 var(--sans); letter-spacing:.12em; text-transform:uppercase; color:var(--ink); text-decoration:none; cursor:pointer }
.f-b.on { background:var(--acc); border-color:var(--acc); color:#1a0a04 }
.f-b:focus-visible { outline:2px solid #fff; outline-offset:2px }
/* The manifesto section pulls itself up 44px to tuck its wave under the previous block.
   The rail sits in that gap, so the pull-up is cancelled here: the wave lands on the rail's
   bottom edge (the section cut) instead of crossing the rail text. */
:global(.frail + .manifesto) { margin-top: 0 }
@media (max-width:800px) {
  .frail { flex-wrap:wrap; gap:8px 10px; padding:11px 14px }
  .f-ttl { border:0; padding:0; flex:1 1 auto; min-width:0 }
  .f-cap { flex:1 1 100%; order:3; white-space:normal; font-size:15px }
  .f-ctl { flex:1 1 100%; order:2; flex-wrap:wrap; gap:6px }
  .f-b { padding:6px 9px; font-size:.5rem; letter-spacing:.1em }
}
@media (max-width:420px) {
  .frail { padding:10px 12px }
  .f-live { font-size:.5rem; letter-spacing:.12em }
  .f-ttl { font-size:.5rem; letter-spacing:.1em }
  .f-b { padding:5px 8px; font-size:.46rem }
  .f-cap { font-size:14px }
}
</style>
