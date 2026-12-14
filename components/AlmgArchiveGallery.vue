<template>
  <section class="almg-gallery" aria-label="ALMG">
    <div class="heading"><p class="mono">ALMG · 18.11.2025</p><h2 class="display">{{ l('Cortes da audiência', 'Hearing clips') }}</h2></div>
    <p v-if="status === 'pending' || status === 'idle'" role="status">{{ l('Carregando os cortes…','Loading clips…') }}</p>
    <p v-else-if="!clips.length" role="status">{{ l('Não foi possível carregar a lista.', 'Could not load the list.') }} <button class="btn line" @click="emit('retry')">{{ l('Tentar de novo','Try again') }}</button></p>
    <ol v-else class="clip-grid">
      <li v-for="clip in clips" :key="clip.id" class="clip" :data-clip="clip.id">
        <button v-if="canPlay(clip)" type="button" class="watch" @click="open(clip, $event)">
          <span class="watch-frame" aria-hidden="true"><img v-if="clip.poster && !missing.has(clip.id)" :src="clip.poster" alt="" loading="lazy" decoding="async" @error="missing.add(clip.id)" /><span class="play">▶</span></span>
          <span class="title"><span class="display">{{ clip.title }}</span><small>{{ l('Assistir','Watch') }}</small></span>
        </button>
        <div v-else class="held"><span class="index mono" aria-hidden="true">{{ clip.id.slice(-2) }}</span><span class="title"><span class="display">{{ clip.title }}</span><small>{{ l('Arquivo indisponível','File unavailable') }}</small></span></div>
        <a v-if="canPlay(clip) && clip.download" class="btn line download" :href="clip.download" target="_blank" rel="noopener noreferrer">{{ l('Baixar MP4','Download MP4') }}</a>
      </li>
    </ol>
    <dialog ref="dialog" class="reader" aria-labelledby="almg-reader-title" @close="closed">
      <template v-if="active"><header><h3 id="almg-reader-title" class="display">{{ active.title }}</h3><button type="button" autofocus class="btn line" @click="dialog?.close()">{{ l('Fechar','Close') }}</button></header>
        <AlmgArchivePlayer :key="active.url" :src="active.url" :label="active.title" :poster="active.poster" preload="none" @error="mediaError" />
        <a v-if="active.download" class="btn line download" :href="active.download" target="_blank" rel="noopener noreferrer">{{ l('Baixar MP4','Download MP4') }}</a>
      </template>
    </dialog>
    <p v-if="error" class="error" role="status">{{ l('Não foi possível reproduzir este corte. As ações foram desativadas.', 'This clip could not be played. Its actions were turned off.') }}</p>
  </section>
</template>
<script setup lang="ts">
type Cut = { id: string; title: string; url: string; download?: string; poster?: string }
const props = defineProps<{ clips: Cut[]; status: string }>()
const emit = defineEmits<{ retry: [] }>()
const { locale } = useLocale()
const l = (pt: string, en: string) => locale.value === 'en' ? en : pt
const dialog = ref<HTMLDialogElement | null>(null)
const active = ref<Cut | null>(null)
const missing = reactive(new Set<string>())
const failed = reactive(new Set<string>())
const error = ref(false)
let opener: HTMLElement | null = null
const canPlay = (clip: Cut) => !!clip.url && !failed.has(clip.id)
async function open(clip: Cut, event: MouseEvent) {
  if (!canPlay(clip)) return
  opener = event.currentTarget as HTMLElement
  error.value = false
  active.value = clip
  await nextTick()
  if (active.value === clip && !dialog.value?.open) dialog.value?.showModal()
}
function closed() { active.value = null; opener?.focus(); opener = null }
function mediaError() {
  if (!active.value) return
  failed.add(active.value.id)
  error.value = true
  dialog.value?.close()
}
watch(() => props.clips, rows => {
  if (active.value && !rows.some(row => row.id === active.value?.id && !!row.url && row.url === active.value?.url)) dialog.value?.close()
})
</script>
<style scoped>
.almg-gallery{min-width:0;margin:1.25rem 0 2rem}.heading{border-top:1px solid var(--hair);padding-top:1rem}.heading p{margin:0;color:var(--mut)}.heading h2{margin:.2rem 0 1rem;font-size:clamp(1.8rem,4vw,3rem);line-height:1.08;overflow-wrap:anywhere}.clip-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:.75rem}.clip{min-width:0;border:1px solid var(--hair);border-radius:var(--r);padding:.75rem;background:var(--surface)}.held,.watch{width:100%;display:grid;grid-template-columns:3.25rem minmax(0,1fr);align-items:center;gap:.8rem;text-align:start}.watch{border:0;background:transparent;color:inherit;font:inherit;padding:0;cursor:pointer}.index,.watch-frame{display:grid;place-items:center;aspect-ratio:9/13;border-radius:.35rem;background:#09090b;border:1px solid var(--hair);color:var(--acc);overflow:hidden;position:relative}.watch-frame img{width:100%;height:100%;object-fit:cover}.play{position:absolute;bottom:.25rem;right:.25rem;color:white;text-shadow:0 1px 4px black}.title{display:grid;gap:.22rem;overflow-wrap:anywhere}.title .display{font-size:clamp(1rem,1.25vw,1.32rem);line-height:1.1}.title small{color:var(--mut)}.download{display:inline-flex;align-items:center;min-height:44px;margin-top:.65rem}.reader{color:var(--ink);background:var(--surface,#101012);border:1px solid var(--hair);border-radius:var(--r);width:min(41rem,calc(100% - 1rem));max-height:calc(100% - 1rem);overflow:auto}.reader::backdrop{background:#000c}.reader header{display:flex;justify-content:space-between;align-items:start;gap:.6rem;margin-bottom:.65rem}.reader h3{margin:.25rem 0;font-size:1.18rem}.reader button{min-height:44px}.error{padding:.6rem;border:1px solid var(--hair);border-radius:.4rem}
</style>
