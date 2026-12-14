<template>
  <section class="bulk">
    <button ref="trigger" type="button" class="bulk-trigger" aria-haspopup="dialog" @click="open">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>
      {{ l('Downloads em massa', 'Bulk downloads') }} <small>ZIP</small>
    </button>
    <dialog ref="dialog" class="bulk-dialog" aria-labelledby="bulk-download-title" @close="closed" @click.self="closeOutside">
      <div v-if="opened" class="bulk-panel">
        <header class="bulk-head">
          <div><p class="bulk-label">{{ l('Câmara municipal · sessão de 10/12', 'City Council · Dec 10 session') }}</p><h2 id="bulk-download-title" class="display">{{ l('Downloads em massa', 'Bulk downloads') }}</h2></div>
          <button type="button" autofocus :aria-label="l('Fechar', 'Close')" @click="dialog?.close()"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
        </header>
        <p v-if="!zipOrigin || !available.length" class="bulk-copy" role="status">{{ l('O ZIP está indisponível no momento. Confira a página da sessão para ver os arquivos e as fontes.', 'ZIP download is unavailable right now. Check the session page for files and sources.') }}</p>
        <template v-else>
          <p class="bulk-copy">{{ l('Baixe os cortes juntos em um ZIP de até 250 MiB. Para seleções maiores, divida em partes.', 'Download clips together in a ZIP of up to 250 MiB. Split larger selections into parts.') }}</p>
          <label class="bulk-search"><span>{{ l('Filtrar por título, pessoa ou entidade', 'Filter by title, speaker or organization') }}</span><input v-model="query" type="search" :disabled="!!job" /></label>
          <div class="bulk-tools">
            <button v-if="currentAvailable" type="button" :disabled="!!job || selected.has(currentId || '')" @click="add([currentAvailable])">{{ l('Selecionar corte atual', 'Select current clip') }}</button>
            <button type="button" :disabled="!!job || !visible.some(clip => !selected.has(clip.id))" @click="add(visible)">{{ l('Selecionar resultados', 'Select results') }} ({{ visible.length }})</button>
            <button type="button" :disabled="!!job || !selected.size" @click="clear">{{ l('Limpar', 'Clear') }}</button>
          </div>
          <footer class="bulk-footer">
            <p class="bulk-copy" aria-live="polite">{{ l(`${selected.size} de ${available.length} selecionados`, `${selected.size} of ${available.length} selected`) }}</p>
            <div class="bulk-tools">
              <button v-if="!job && !result" type="button" class="bulk-primary" :disabled="!selected.size" @click="prepare">{{ l('Preparar ZIP', 'Prepare ZIP') }}</button>
              <button v-if="job" type="button" @click="job.controller.abort()">{{ l('Cancelar preparo', 'Cancel preparation') }}</button>
              <a v-if="result" class="bulk-primary" :href="result.url" :download="result.name">{{ l('Salvar ZIP', 'Save ZIP') }}</a>
            </div>
            <p class="bulk-status" role="status">{{ job ? l(`Preparando: ${job.done} de ${job.total} vídeos`, `Preparing: ${job.done} of ${job.total} clips`) : message }}</p>
          </footer>
          <ul v-if="visible.length" class="bulk-list">
            <li v-for="clip in visible" :key="clip.id"><label><input type="checkbox" :checked="selected.has(clip.id)" :disabled="!!job" @change="toggle(clip.id)" /><span><strong>{{ clip.title }}</strong><small>{{ clip.person }} · {{ clip.entity }}</small></span></label></li>
          </ul>
          <p v-else class="bulk-copy">{{ l('Nenhum corte corresponde ao filtro.', 'No clips match your filter.') }}</p>
        </template>
        <NuxtLink class="bulk-session" to="/videos/10.12/">{{ l('Abrir sessão completa', 'Open full session') }}</NuxtLink>
      </div>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import type { Clip } from '~/utils/sessionGallery'
import { createSessionZip, zipName } from '~/utils/sessionZip'

const props = defineProps<{ clips: Clip[]; currentId?: string }>()
const { locale } = useLocale()
const l = (pt: string, en: string) => locale.value === 'en' ? en : pt
const zipOrigin = useRuntimeConfig().public.sessionZipOrigin.replace(/\/$/, '')
const available = computed(() => props.clips.filter(clip => clip.canonicalSave))
const currentAvailable = computed(() => available.value.find(clip => clip.id === props.currentId))
const norm = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const query = ref('')
const visible = computed(() => available.value.filter(clip => norm(`${clip.title} ${clip.person} ${clip.entity} ${clip.category}`).includes(norm(query.value))))
const selected = ref(new Set<string>())
const dialog = ref<HTMLDialogElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const opened = ref(false)
const message = ref('')
const job = ref<{ controller: AbortController; done: number; total: number } | null>(null)
const result = ref<{ url: string; name: string } | null>(null)

function resetResult() {
  if (result.value) URL.revokeObjectURL(result.value.url)
  result.value = null
  message.value = ''
}
function add(items: Clip[]) {
  resetResult()
  selected.value = new Set([...selected.value, ...items.map(clip => clip.id)])
}
function toggle(id: string) {
  resetResult()
  const next = new Set(selected.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  selected.value = next
}
function clear() { resetResult(); selected.value = new Set() }
async function open() {
  opened.value = true
  await nextTick()
  if (!dialog.value?.open) dialog.value?.showModal()
}
function closed() {
  opened.value = false
  job.value?.controller.abort()
  job.value = null
  resetResult()
  trigger.value?.focus({ preventScroll: true })
}
function closeOutside(event: MouseEvent) {
  const box = dialog.value?.getBoundingClientRect()
  if (box && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.value?.close()
}
watch(available, (items, previous) => {
  const next = new Map(items.map(clip => [clip.id, clip.url]))
  if (!previous.some(clip => selected.value.has(clip.id) && next.get(clip.id) !== clip.url)) return
  job.value?.controller.abort()
  clear()
  message.value = l('O acervo mudou. Selecione os cortes novamente.', 'The archive changed. Select the clips again.')
})
async function prepare() {
  const items = available.value.filter(clip => selected.value.has(clip.id))
  if (!zipOrigin || job.value || !items.length) return
  resetResult()
  const controller = new AbortController()
  job.value = { controller, done: 0, total: items.length }
  try {
    const inputs = items.map(clip => ({ ...clip, url: `${zipOrigin}/api/reels/camara-2026-12-10/download/${encodeURIComponent(clip.id)}` }))
    const zip = await createSessionZip(inputs, controller.signal, done => { if (job.value?.controller === controller) job.value.done = done })
    controller.signal.throwIfAborted()
    result.value = { url: URL.createObjectURL(zip), name: zipName('selecao') }
    message.value = l('ZIP pronto para salvar.', 'ZIP ready to save.')
  } catch (cause) {
    if (job.value?.controller !== controller) return
    message.value = controller.signal.aborted ? l('Preparo cancelado.', 'Preparation cancelled.')
      : cause instanceof Error && cause.message.includes('250 MiB') ? l('Limite de 250 MiB excedido. Selecione menos cortes.', 'The 250 MiB limit was exceeded. Select fewer clips.')
      : l('Não foi possível preparar todos os cortes. Nenhum ZIP foi gerado. Tente novamente ou selecione menos cortes.', 'Some clips could not be prepared. No ZIP was created. Try again or select fewer clips.')
  } finally { if (job.value?.controller === controller) job.value = null }
}
onBeforeUnmount(() => { job.value?.controller.abort(); job.value = null; resetResult() })
</script>

<style scoped>
.bulk-trigger,.bulk-tools button,.bulk-primary,.bulk-head button{min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:.45em;padding:.42em .8em;border:1px solid #795245;border-radius:9px;background:#23120d;color:#fff0e7;font:650 .73rem/1.13 var(--sans);text-align:center;overflow-wrap:anywhere;cursor:pointer}
.bulk-trigger{width:100%;justify-content:flex-start}.bulk-trigger svg{flex:none;color:#ff8967}.bulk-trigger small{margin-inline-start:auto;font-size:.68em;letter-spacing:.12em;color:#ffb299}.bulk-tools button:disabled{opacity:.48;cursor:default}.bulk-tools .bulk-primary{background:#ff8058;color:#180a05;border-color:#ff8058;text-decoration:none}
.bulk-dialog{padding:0;width:min(calc(100% - 24px), 42rem);max-height:calc(100dvh - 24px);border-radius:19px;border:1px solid #795245;background:#1a100d;color:#fff0e7;box-shadow:0 26px 78px #000b;overscroll-behavior:contain;font:400 .8rem/1.33 var(--sans)}.bulk-dialog::backdrop{background:#0b0705b8;backdrop-filter:blur(6px)}
.bulk-panel{display:grid;gap:10px;padding:clamp(12px,3vw,24px);min-width:0}.bulk-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.bulk-head div{min-width:0}.bulk-head button{flex:none;width:44px;padding:0}.bulk-head h2{font-size:clamp(1.5rem,5vw,2.4rem);line-height:1;margin:0;overflow-wrap:anywhere}.bulk-label{font-size:.67em;letter-spacing:.09em;text-transform:uppercase;color:#ffb299;margin:0 0 .22em}.bulk-copy,.bulk-status{font-size:.85em;margin:0;color:#f6dccc}.bulk-status:empty{display:none}.bulk-search{min-width:0;display:grid;gap:4px;font-size:.83em}.bulk-search input{box-sizing:border-box;width:100%;min-width:0;min-height:44px;padding:6px 10px;border:1px solid #795245;border-radius:9px;background:#0e0907;color:inherit;font:inherit}
.bulk-tools{display:flex;flex-wrap:wrap;gap:6px}.bulk-list strong{font-weight:650}.bulk-list{margin:0;padding:0;list-style:none;border-block:1px solid #795245;max-height:min(30dvh,17rem);overflow:auto;overscroll-behavior:contain}.bulk-list li+li{border-top:1px solid #50372d}.bulk-list label{display:flex;align-items:center;gap:9px;min-height:44px;padding:6px 8px;cursor:pointer;overflow-wrap:anywhere}.bulk-list input{flex:none;width:18px;height:18px;accent-color:#ff8058}.bulk-list small{display:block;color:#edc7b6;font-size:.78em}.bulk-footer{display:grid;gap:6px}.bulk-session{justify-self:start;color:#ffb299;min-height:44px;display:inline-flex;align-items:center}.bulk :focus-visible,.bulk-dialog :focus-visible{outline:2px solid #ffb299;outline-offset:1px}
@media(max-width:520px) {
  .bulk-panel{gap:8px}
  .bulk-tools button:not(.bulk-primary){font-size:.65rem;padding-inline:.5em}
  .bulk-list{max-height:clamp(102px,25dvh,14rem)}
}
</style>
