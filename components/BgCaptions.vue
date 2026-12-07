<template>
  <div v-if="line" class="bcap" role="status" aria-live="off">
    <p class="bcap-t">{{ line }}</p>
    <p class="bcap-s mono">{{ id === 'bg-11' ? t(`Legenda corrigida a partir da automática do documentário. Pode conter erros.`) : t(`Legenda corrigida a partir da automática do documentário PRATA ATIVA (2024). Pode conter erros.`) }}</p>
  </div>
</template>

<script setup lang="ts">
// Subtitles for the background clips, from the documentary's YouTube auto-captions, corrected against the audio (scripts/build-captions.py). They follow the clip that owns most of the sound.
const { t } = useLocale()
const { on, cc, active, videos, target, ratios } = useBgAudio()
const base = useRuntimeConfig().app.baseURL
type Chunk = [number, number, string]
const data = ref<Record<string, Chunk[]>>({})
const line = ref(''), id = ref('')
let timer: ReturnType<typeof setInterval> | undefined
const chunk = (rows: [number, number, string][]): Chunk[] => rows.flatMap(([a, b, x]) => {
  const w = x.split(/\s+/), n = Math.ceil(w.length / 9), per = Math.ceil(w.length / n), len = (b - a) / w.length
  return Array.from({ length: n }, (_, i) => [a + i * per * len, a + Math.min(w.length, (i + 1) * per) * len, w.slice(i * per, (i + 1) * per).join(' ')] as Chunk)
})
const load = async () => {
  if (Object.keys(data.value).length) return
  const raw = await fetch(base + 'data/captions.json').then((r) => r.json()).catch(() => ({}))
  data.value = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, chunk(v as any)]))
}
const tick = () => {
  let best = '', bv = 0.05
  for (const k in ratios.value) { const g = target(k); if (g > bv) { bv = g; best = k } }
  const v = best ? videos.get(best) : undefined
  const rows = best ? data.value[best] : undefined
  if (!v || !rows) { line.value = ''; return }
  const ct = v.currentTime
  const c = rows.find((r) => ct >= r[0] && ct < r[1])
  id.value = best
  line.value = c ? c[2] : ''
}
const run = () => {
  const want = on.value && cc.value
  if (want && !timer) { load(); timer = setInterval(tick, 200) }
  if (!want && timer) { clearInterval(timer); timer = undefined; line.value = '' }
}
watch([on, cc], run)
onMounted(run)
onBeforeUnmount(() => timer && clearInterval(timer))
</script>

<style scoped>
.bcap { position:fixed; left:50%; bottom:calc(20px + var(--dock-h)); transform:translateX(-50%); z-index:65; width:max-content; max-width:min(760px, calc(100vw - 340px)); text-align:center; pointer-events:none; padding:.55rem 1rem .5rem; background:rgba(8,7,5,.82); border-radius:12px; -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px) }
.bcap-t { margin:0; color:#fff; font:500 clamp(15px,1.5vw,19px)/1.35 var(--sans); text-wrap:balance }
.bcap-s { margin:.3rem 0 0; font-size:0.7812rem; letter-spacing:.05em; color:rgba(255,255,255,.72) }
@media (max-width:800px) { .bcap { bottom:72px; max-width:calc(100vw - 24px) } .bcap-t { font-size:0.9375rem } }
</style>
