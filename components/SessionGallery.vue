<template>
  <section class="session-gallery-panel" aria-label="Galeria de vídeos da sessão de 10 de dezembro">
    <p v-if="status === 'pending' || status === 'idle'" role="status">Carregando os vídeos públicos…</p>
    <p v-else-if="!clips.length" role="status">Não foi possível carregar a sessão. <button type="button" @click="emit('retry')">Tentar de novo</button></p>
    <template v-else>
      <nav class="tabs" aria-label="Categorias de falas">
        <button v-for="tab in tabs" :key="tab" type="button" :aria-pressed="tab === category" @click="choose(tab)">{{ tab }} <span>{{ countFor(tab) }}</span></button>
      </nav>
      <p v-if="!zipOrigin" class="none" role="status">Downloads em ZIP ainda não estão habilitados nesta versão.</p>
      <div class="selection" aria-label="Seleção de vídeos">
        <div><strong aria-live="polite">{{ selected.size }} {{ selected.size === 1 ? 'selecionado' : 'selecionados' }}</strong><small class="hover-help">Com mouse: segure <kbd>Shift</kbd> e passe pelos cards para selecionar vários.</small><small class="touch-help">Marque as caixas para selecionar.</small></div>
        <div class="tools"><button type="button" :disabled="!selected.size || !!job" @click="selected = new Set()">Limpar</button><button type="button" class="primary" :disabled="!zipOrigin || !selected.size || !!job || clips.some(c => selected.has(c.id) && !c.canonicalSave)" @click="download(clips.filter(c => selected.has(c.id)), 'selecao')">↓ Baixar seleção</button></div>
        <div v-if="job || error || lastZip" class="job" role="status">
          <span v-if="job">Preparando ZIP: {{ job.done }} de {{ job.total }} vídeos.</span><span v-else-if="error">{{ error }}</span><a v-else-if="lastZip" :href="lastZip.url" :download="lastZip.name">ZIP pronto · salvar {{ lastZip.name }}</a>
          <button v-if="job" type="button" @click="job.controller.abort()">Cancelar</button>
        </div>
      </div>
      <p v-if="!entities.length" class="none">Nenhum corte público nesta categoria.</p>
      <section v-for="group in entities" :key="group.name" class="folder">
        <header class="folder-head"><div><p class="mono eyebrow">{{ category }} · {{ group.clips.length }} {{ group.clips.length === 1 ? 'vídeo' : 'vídeos' }}</p><h2 class="display">{{ group.name }}</h2></div><button type="button" :disabled="!zipOrigin || !!job || !group.clips.every(c => c.canonicalSave)" @click="download(group.clips, group.name)">↓ ZIP da entidade</button></header>
        <details v-for="(person, i) in group.people" :key="person.name" :open="i === 0">
          <summary><span>{{ person.name }}</span><small>{{ person.clips.length }} {{ person.clips.length === 1 ? 'vídeo' : 'vídeos' }}</small></summary>
          <div class="person-tools tools"><button type="button" :aria-pressed="person.clips.every(c => selected.has(c.id))" @click="togglePerson(person.clips)">{{ person.clips.every(c => selected.has(c.id)) ? 'Limpar seleção da pasta' : 'Selecionar pasta' }}</button><button type="button" :disabled="!zipOrigin || !!job || !person.clips.every(c => c.canonicalSave)" @click="download(person.clips, person.name)">↓ ZIP da pasta</button></div>
          <ul class="clip-grid">
            <li v-for="clip in person.clips" :key="clip.id" class="clip" :class="{ picked: selected.has(clip.id) }" @pointerenter="paint($event, clip.id)">
              <label class="select-tile"><input type="checkbox" :checked="selected.has(clip.id)" :aria-label="`Selecionar: ${clip.title}`" @change="toggle(clip.id)" /><span>{{ selected.has(clip.id) ? 'Selecionado' : 'Selecionar' }}</span></label>
              <button type="button" class="watch" :aria-label="`Assistir: ${clip.title}`" @click="openClip(clip)">
                <span class="watch-frame" aria-hidden="true"><img v-if="!missingFrames.has(clip.id)" :src="poster(clip)" alt="" loading="lazy" decoding="async" @error="missingFrames.add(clip.id)" /><span class="watch-play">▶</span></span>
                <span class="display">{{ clip.title }}</span>
              </button><small v-if="clip.note">{{ clip.note }}</small><small v-if="!clip.canonicalSave">Download indisponível para este corte.</small>
            </li>
          </ul>
        </details>
      </section>
    </template>
    <dialog ref="dialog" class="reader" @pointerdown="readerDown" @click="readerClick" @close="closeClip">
      <template v-if="opened"><header><div><p class="mono eyebrow">{{ opened.person }}</p><h2 class="display">{{ opened.title }}</h2></div><button type="button" autofocus aria-label="Fechar vídeo" @click="dialog?.close()">✕</button></header><VideoPlayer :key="opened.id" :src="opened.url" :label="opened.title" /><div class="reader-actions"><button v-if="!mp4Href" type="button" :disabled="mp4Busy || !opened.canonicalSave" @click="downloadMp4(opened)">{{ mp4Busy ? 'Preparando MP4…' : '↓ Baixar MP4' }}</button><a v-else :href="mp4Href" :download="mp4Name">↓ Salvar MP4</a><button type="button" :disabled="!zipOrigin || !!job || !opened.canonicalSave" @click="download([opened], opened.title); dialog?.close()">↓ Baixar em ZIP</button></div><p v-if="mp4Message" class="reader-note" role="status">{{ mp4Message }}</p></template>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import { categories, galleryClips, sessionId, type Clip } from '~/utils/sessionGallery'
import { createSessionZip, zipName } from '~/utils/sessionZip'
import { chamberDownloadUrl, fetchReelDownload } from '~/utils/reelDownload.mjs'

const props = withDefaults(defineProps<{ manifest: unknown; status?: string; initialAll?: boolean }>(), { status: 'success' })
const emit = defineEmits<{ retry: [] }>()
const clips = computed(() => galleryClips(props.manifest))
const appBase = useRuntimeConfig().app.baseURL
const missingFrames = reactive(new Set<string>())
const poster = (clip: Clip) => `${appBase}reels/thumbs/${encodeURIComponent(clip.id)}.webp`
const zipOrigin = useRuntimeConfig().public.sessionZipOrigin.replace(/\/$/, '')
const allTab = 'Todos'
type GalleryCategory = (typeof categories)[number]
type GalleryTab = GalleryCategory | typeof allTab
const tabs: GalleryTab[] = [allTab, ...categories]
const category = ref<GalleryTab>(props.initialAll ? allTab : categories[0])
const countFor = (tab: GalleryTab) => tab === allTab ? clips.value.length : clips.value.filter(c => c.category === tab).length
const groupBy = (set: Clip[], field: 'entity' | 'person') => [...new Set(set.map(c => c[field]))].sort((a,b) => a.localeCompare(b,'pt-BR')).map(name => ({ name, clips: set.filter(c => c[field] === name) }))
const entities = computed(() => {
  const visible = category.value === allTab ? clips.value : clips.value.filter(c => c.category === category.value)
  return groupBy(visible, 'entity').map(group => ({ ...group, people: groupBy(group.clips, 'person') }))
})
const choose = (tab: GalleryTab) => { category.value = tab; if (!job.value) error.value = '' }
const selected = ref(new Set<string>())
const add = (id: string) => { if (!selected.value.has(id)) selected.value = new Set([...selected.value, id]) }
const toggle = (id: string) => { const ids = new Set(selected.value); if (ids.has(id)) ids.delete(id); else ids.add(id); selected.value = ids }
const paint = (ev: PointerEvent, id: string) => { if (ev.shiftKey && ev.pointerType === 'mouse') add(id) }
const togglePerson = (group: Clip[]) => { const ids = new Set(selected.value); const clear = group.every(c => ids.has(c.id)); for (const c of group) { if (clear) ids.delete(c.id); else ids.add(c.id) }; selected.value = ids }
const dialog = ref<HTMLDialogElement | null>(null)
const opened = ref<Clip | null>(null)
let readerPointerOutside = false
function outsideReader(event: MouseEvent) {
  const reader = dialog.value
  if (!reader || event.target !== reader) return false
  const bounds = reader.getBoundingClientRect()
  return event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom
}
function readerDown(event: PointerEvent) { readerPointerOutside = outsideReader(event) }
function readerClick(event: MouseEvent) {
  const outside = readerPointerOutside && outsideReader(event)
  readerPointerOutside = false
  if (outside) dialog.value?.close()
}
async function openClip(clip: Clip) { readerPointerOutside = false; clearMp4(); opened.value = clip; await nextTick(); dialog.value?.showModal() }
const job = ref<{ controller: AbortController; done: number; total: number } | null>(null)
const error = ref('')
const lastZip = ref<{ url: string; name: string } | null>(null)
function dropZip() { if (lastZip.value) URL.revokeObjectURL(lastZip.value.url); lastZip.value = null }
async function download(items: Clip[], label: string) {
  if (!zipOrigin || job.value || !items.length || items.some(clip => !clip.canonicalSave)) return
  dropZip(); error.value = ''
  const controller = new AbortController()
  job.value = { controller, done: 0, total: items.length }
  try {
    const inputs = items.map(clip => ({ ...clip, url: `${zipOrigin}/api/reels/camara-2026-12-10/download/${encodeURIComponent(clip.id)}` }))
    const zip = await createSessionZip(inputs, controller.signal, done => { if (job.value) job.value.done = done })
    controller.signal.throwIfAborted()
    const name = zipName(label), url = URL.createObjectURL(zip)
    lastZip.value = { url, name }
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove()
  } catch (cause) { error.value = controller.signal.aborted ? 'Download cancelado.' : (cause instanceof Error ? cause.message : 'Não foi possível preparar o ZIP.') }
  finally { job.value = null }
}
const mp4Busy = ref(false)
const mp4Message = ref('')
const mp4Href = ref('')
const mp4Name = ref('')
let mp4Job: AbortController | undefined
function closeClip() { opened.value = null; clearMp4() }
function clearMp4() {
  mp4Job?.abort()
  mp4Job = undefined
  if (mp4Href.value) URL.revokeObjectURL(mp4Href.value)
  mp4Href.value = ''
  mp4Name.value = ''
  mp4Message.value = ''
  mp4Busy.value = false
}
async function downloadMp4(clip: Clip) {
  if (mp4Busy.value) return
  const url = chamberDownloadUrl(sessionId, clip.id, clip.canonicalSave, false)
  if (!url) { mp4Message.value = 'MP4 indisponível para este corte.'; return }
  clearMp4()
  const job = new AbortController()
  mp4Job = job
  mp4Busy.value = true
  mp4Message.value = ''
  const timeout = setTimeout(() => job.abort(), 90_000)
  try {
    const file = await fetchReelDownload(url, job.signal)
    if (mp4Job !== job || job.signal.aborted) return
    const safeTitle = clip.title.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 72) || 'video'
    mp4Name.value = `${clip.id}-${safeTitle}.mp4`
    mp4Href.value = URL.createObjectURL(file)
    mp4Message.value = 'Pronto. Toque em Salvar MP4.'
  } catch {
    if (mp4Job === job) mp4Message.value = 'Não foi possível preparar o MP4.'
  } finally {
    clearTimeout(timeout)
    if (mp4Job === job) { mp4Job = undefined; mp4Busy.value = false }
  }
}
onBeforeUnmount(() => { job.value?.controller.abort(); clearMp4(); dropZip() })
</script>

<style scoped>
.session-gallery-panel { color: var(--ink) }
.folder-head,.selection,.reader header { display:flex; justify-content:space-between; align-items:center; gap:.65rem; flex-wrap:wrap }
.tabs { display:flex; flex-wrap:wrap; gap:.45rem; margin:1.2rem 0 }
button { cursor:pointer; color:inherit; font:inherit; background:var(--paper,transparent); border:1px solid var(--hair); border-radius:.6rem; padding:.52rem .72rem }
button:disabled { opacity:.45; cursor:default }
button[aria-pressed=true],.primary { background:#fdaa59; color:#231306; border-color:#c87834 }
button:hover:not(:disabled) { border-color:#d6742b }
.tabs span { opacity:.72; margin-left:.25rem; font-size:.72rem }
.selection { background:var(--paper,#fcf7ea); border:1px solid var(--hair); border-radius:.75rem; padding:.65rem .8rem; margin:0 0 1.25rem }
.selection small { display:block; font-size:.8rem; margin-top:.15rem }
.tools { display:flex; gap:.45rem; flex-wrap:wrap }
.job { display:flex; justify-content:space-between; align-items:center; gap:.65rem; width:100%; padding-top:.5rem; border-top:1px solid var(--hair); overflow-wrap:anywhere }
.job a { color:inherit }
.folder { border:1px solid var(--hair); border-radius:1rem; margin-bottom:1rem; padding:clamp(.8rem,2vw,1.35rem); background:color-mix(in srgb,var(--paper) 72%,transparent) }
.folder-head h2,.reader h2 { margin:0; font-size:clamp(1.7rem,4vw,3.4rem); line-height:1; overflow-wrap:anywhere }
.eyebrow { font-size:.68rem; letter-spacing:.09em; margin:0 0 .35rem; text-transform:uppercase; opacity:.72 }
details { margin-top:.8rem; border:1px solid var(--hair); border-radius:.58rem }
summary { cursor:pointer; padding:.65rem .8rem; font-weight:650; overflow-wrap:anywhere }
summary small { opacity:.72; margin-left:.55rem; font-size:.72rem; font-weight:400 }
.person-tools { padding:0 .65rem; font-size:.8rem }
.clip-grid { list-style:none; margin:0; padding:.65rem; display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,13.1rem),1fr)); gap:.55rem }
.clip { padding:.58rem; border:1px solid var(--hair); border-radius:.6rem; min-width:0; background:linear-gradient(145deg,#fdaa5923,#fdaa590a 70%); min-height:6.4rem }
.clip.picked { border-color:#c87834; background:#fdaa5960 }
.select-tile { display:flex; align-items:center; gap:.28rem; font-size:.76rem; cursor:pointer; width:max-content; min-height:1.68rem; max-width:100% }
.select-tile input { accent-color:#b6581f; width:1.12rem; height:1.12rem; margin:0 }
.watch { display:grid; grid-template-columns:4.4rem minmax(0,1fr); align-items:center; text-align:left; gap:.65rem; margin-top:.3rem; border:none; background:transparent; padding:.25rem .1rem; width:100%; line-height:1.1; overflow-wrap:anywhere; cursor:pointer }
.watch-frame { position:relative; display:grid; place-items:center; width:100%; aspect-ratio:1; border-radius:.45rem; overflow:hidden; background:#19130f }
.watch-frame img { position:absolute; inset:0; display:block; width:100%; height:100%; object-fit:cover; object-position:50% 30% }
.watch-play { position:absolute; right:.24rem; bottom:.24rem; display:grid; place-items:center; width:1.7rem; height:1.7rem; border-radius:50%; background:#160e09e8; color:#fff7ed; font-size:.7rem }
.watch:focus-visible { outline:2px solid var(--acc-t); outline-offset:2px }
.watch .display { font-size:clamp(1.13rem,2vw,1.4rem) }
.clip small { display:block; opacity:.72; margin:.18rem .12rem }
.reader { background:var(--paper,#fcf7ea); color:var(--ink,#25100c); width:min(43rem,94vw); border:1px solid var(--hair); border-radius:.8rem; padding:.85rem; max-height:90dvh; overflow:auto }
.reader::backdrop { background:#100915d9 }
.reader header { margin-bottom:.75rem }
.reader-actions { display:flex; flex-wrap:wrap; gap:.5rem; margin-top:.75rem }
.reader-actions a { color:inherit; font:inherit; background:var(--paper,transparent); border:1px solid var(--hair); border-radius:.6rem; padding:.52rem .72rem; text-decoration:none }
.reader-note { margin:.5rem 0 0; font-size:.84rem }
.reader :deep(video) { max-height:59dvh }
.reader :deep(.vp:fullscreen) { max-width: none; max-height: none; margin: 0; border: 0; border-radius: 0; box-shadow: none; background: #000 }
.reader :deep(.vp.vp:fullscreen > .vp-video) { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; aspect-ratio: auto; object-fit: contain; object-position: center; background: #000 }
.reader :deep(.vp:fullscreen > .vp-ui) { padding-right: max(12px, env(safe-area-inset-right)); padding-bottom: max(8px, env(safe-area-inset-bottom)); padding-left: max(12px, env(safe-area-inset-left)) }
.selection .touch-help { display:none }
.hover-help kbd { display:inline-block; border:1px solid var(--hair); border-radius:.22rem; padding:0 .24rem; background:#fdaa5920; font-size:.74rem }
@media (max-width:650px) and (pointer:coarse) { .selection .hover-help { display:none } .selection .touch-help { display:block } }
@media (max-width:530px) { .clip-grid { grid-template-columns:1fr } .selection button,.folder-head button { font-size:.79rem } .folder-head { align-items:flex-end } }
@media (max-width:420px) { .watch { grid-template-columns:minmax(0,1fr); align-items:start; gap:.48rem } .watch-frame { aspect-ratio:3 / 2 } }
</style>
