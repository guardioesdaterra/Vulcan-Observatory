<template>
  <div v-if="editing" class="page-sections-panel" role="dialog" aria-label="Editar seções desta página">
    <header class="ps-h">
      <b>Editar página</b><span class="mono ps-r">{{ pageKey }}</span>
      <button type="button" class="ps-x" aria-label="Sair do modo de edição" @click="leave">Sair</button>
    </header>
    <p class="ps-p mono">Arraste as linhas para reordenar. Largura e espaço mudam ao vivo. A alça na borda direita da seção também redimensiona.</p>
    <ol class="ps-l">
      <li v-for="(r, i) in rows" :key="r.id" :class="{ off: r.hidden, on: active === r.id, over: overIdx === i }" draggable="true"
        @dragstart="dragIdx = i" @dragover.prevent="overIdx = i" @dragleave="overIdx = -1" @drop.prevent="drop(i)" @dragend="dragIdx = -1; overIdx = -1" @mouseenter="active = r.id">
        <span class="ps-g" aria-hidden="true"><svg viewBox="0 0 10 16" width="10" height="16" fill="currentColor"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></svg></span>
        <button type="button" class="ps-n" @click="go(r.id)">{{ r.id }}</button>
        <label class="ps-ck"><input v-model="r.hidden" type="checkbox" @change="apply" /> Ocultar</label>
        <label class="ps-s">Largura {{ r.width }}%<input v-model.number="r.width" type="range" min="40" max="100" step="1" @input="apply" /></label>
        <label class="ps-s">Espaço extra {{ r.pad }}px<input v-model.number="r.pad" type="range" min="0" max="200" step="5" @input="apply" /></label>
      </li>
    </ol>
    <footer class="ps-f">
      <button type="button" class="ps-b lava" :disabled="busy" @click="save">Salvar</button>
      <button type="button" class="ps-b" :disabled="busy" @click="resetPage">Restaurar página</button>
    </footer>
    <p v-if="msg" class="ps-m mono" role="status">{{ msg }}</p>
  </div>
  <div v-if="editing && handle" class="ps-hd" :style="handle.style" title="Arraste para redimensionar" @pointerdown.prevent="startResize" />
</template>

<script setup lang="ts">
// Admin-editable page structure for every page: order, visibility, width and vertical spacing of each top-level section of <main>.
// Public visitors only get the saved layout applied (no editor code runs). Admins open the editor with ?edit=1 on any page.
type Row = { id: string; hidden: boolean; order: number; width: number; pad: number }
import { fetchVulcanMe, vulcanApi } from '~/composables/useVulcanAuth'
const cfg = useSiteConfig()
const route = useRoute()
const editing = ref(false)
const rows = ref<Row[]>([])
const active = ref('')
const busy = ref(false)
const msg = ref('')
const dragIdx = ref(-1), overIdx = ref(-1)
const handle = ref<{ style: Record<string, string> } | null>(null)
const base = useRuntimeConfig().app.baseURL.replace(/\/$/, '')
const pageKey = computed(() => { let p = route.path.replace(/\/+$/, '') || '/'; if (base && p.startsWith(base)) p = p.slice(base.length) || '/'; return p })
const ROUTES = ['mapa', 'explorar', 'posts', 'fontes', 'soberania', 'jornal', 'sobre']
const cfgKey = computed(() => { const p = pageKey.value; if (p === '/') return 'home-sections'; const r = p.replace(/^\//, ''); return ROUTES.includes(r) ? 'page-sections:' + r : '' })

const mainEl = () => document.querySelector('.page-wrap main') as HTMLElement | null
const sectionEls = (): { key: string; el: HTMLElement }[] => {
  const m = mainEl()
  if (!m) return []
  const out: { key: string; el: HTMLElement }[] = []
  let n = 0
  for (const el of Array.from(m.children) as HTMLElement[]) {
    if (!el.matches('section, .sec, [id]')) continue
    const key = el.id || el.dataset.vsec || ('s' + n)
    if (!el.id) el.dataset.vsec = key
    out.push({ key, el }); n++
  }
  return out
}
const saved = (): Row[] => {
  const c: any = cfg.value
  const list = (cfgKey.value && c[cfgKey.value]?.sections) || []
  return list.map((s: any) => ({ id: String(s.id), hidden: s.hidden === true, order: Number(s.order) || 0, width: Number(s.width) || 100, pad: Number(s.pad) || 0 }))
}
const source = () => (editing.value ? rows.value : saved())

function apply() {
  const m = mainEl()
  if (!m) return
  const list = source()
  const els = sectionEls()
  const by = new Map(list.map((r, i) => [r.id, { r, i }]))
  m.classList.toggle('ps-flex', list.length > 0)
  for (const { key, el } of els) {
    const hit = by.get(key)
    el.style.order = hit ? String((editing.value ? hit.i : (hit.r.order || hit.i + 1)) + 1) : ''
    const r = hit?.r
    el.style.display = r?.hidden && !editing.value ? 'none' : ''
    el.style.opacity = r?.hidden && editing.value ? '.35' : ''
    el.style.maxWidth = r && r.width < 100 ? r.width + '%' : ''
    el.style.marginInline = r && r.width < 100 ? 'auto' : ''
    el.style.width = r && r.width < 100 ? '100%' : ''
    el.style.marginBlock = r && r.pad > 0 ? `${r.pad}px` : ''
    el.classList.toggle('ps-act', editing.value && active.value === key)
  }
  placeHandle()
}

let mo: MutationObserver | null = null, t: ReturnType<typeof setTimeout> | undefined
const schedule = () => { clearTimeout(t); t = setTimeout(() => { if (editing.value) syncRows(); apply() }, 120) }
function watchMain() {
  clearTimeout(t); mo?.disconnect()
  if (!cfgKey.value) return
  const m = mainEl()
  if (m) { mo = new MutationObserver(schedule); mo.observe(m, { childList: true }) }
}

// Editor rows = the sections that exist on the page now, in saved order; sections not yet configured follow in DOM order.
function syncRows() {
  const present = sectionEls().map((s) => s.key)
  const prev = rows.value.length ? rows.value : saved().sort((a, b) => a.order - b.order)
  const known = prev.filter((r) => present.includes(r.id))
  const rest = present.filter((k) => !known.some((r) => r.id === k)).map((id) => ({ id, hidden: false, order: 0, width: 100, pad: 0 }))
  rows.value = [...known, ...rest]
}
const drop = (i: number) => {
  if (dragIdx.value < 0 || dragIdx.value === i) return
  const a = [...rows.value]; const [x] = a.splice(dragIdx.value, 1); a.splice(i, 0, x); rows.value = a
  dragIdx.value = -1; overIdx.value = -1; apply()
}
const go = (id: string) => { active.value = id; sectionEls().find((s) => s.key === id)?.el.scrollIntoView({ behavior: 'smooth', block: 'start' }); apply() }

// Drag handle on the right edge of the active section.
function placeHandle() {
  if (!editing.value) { handle.value = null; return }
  const s = sectionEls().find((x) => x.key === active.value)
  if (!s) { handle.value = null; return }
  const r = s.el.getBoundingClientRect()
  if (r.bottom < 0 || r.top > innerHeight) { handle.value = null; return }
  handle.value = { style: { top: Math.max(r.top, 0) + 'px', left: r.right - 8 + 'px', height: Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) + 'px' } }
}
function startResize(ev: PointerEvent) {
  const row = rows.value.find((r) => r.id === active.value); const m = mainEl()
  if (!row || !m) return
  const mr = m.getBoundingClientRect(); const cx = mr.left + mr.width / 2
  const move = (e: PointerEvent) => { row.width = Math.round(Math.min(100, Math.max(40, (2 * (e.clientX - cx)) / mr.width * 100))); apply() }
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
  addEventListener('pointermove', move); addEventListener('pointerup', up)
}
const onScroll = () => { if (editing.value) placeHandle() }
const onOver = (e: Event) => {
  if (!editing.value) return
  const m = mainEl(); const el = (e.target as HTMLElement)?.closest?.('.page-wrap main > *') as HTMLElement | null
  if (m && el) { const k = el.id || el.dataset.vsec; if (k && k !== active.value) { active.value = k; apply() } }
}

async function put(sections: any[]) {
  const r: any = await vulcanApi('/admin/site-config/' + cfgKey.value, { method: 'PUT', body: JSON.stringify({ sections }) })
  cfg.value = { ...cfg.value, [cfgKey.value as any]: r?.doc || { sections } } as any
}
async function save() {
  busy.value = true; msg.value = ''
  try { await put(rows.value.map((r, i) => ({ id: r.id, hidden: !!r.hidden, order: i + 1, width: r.width, pad: r.pad }))); msg.value = 'Salvo. O site público atualiza em até 1 minuto.' }
  catch (e: any) { msg.value = 'Não salvou: ' + (e?.data?.error || e?.message || 'erro') }
  busy.value = false
}
async function resetPage() {
  busy.value = true; msg.value = ''
  try { await put([]); rows.value = []; syncRows(); msg.value = 'Página restaurada ao padrão.'; apply() }
  catch (e: any) { msg.value = 'Não restaurou: ' + (e?.data?.error || e?.message || 'erro') }
  busy.value = false
}
function leave() { editing.value = false; try { localStorage.removeItem('vo-edit') } catch {} rows.value = []; apply() }

async function enter() {
  const me = await fetchVulcanMe()
  if (!cfgKey.value || me.kind !== 'me' || !me.me.isAdmin) return
  editing.value = true; rows.value = []
  await nextTick(); syncRows(); apply()
}
onMounted(() => {
  watchMain(); apply()
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); document.addEventListener('mouseover', onOver)
  let want = false
  try { if (new URLSearchParams(location.search).get('edit') === '1') localStorage.setItem('vo-edit', '1'); want = localStorage.getItem('vo-edit') === '1' } catch {}
  if (want) enter()
})
onBeforeUnmount(() => { clearTimeout(t); mo?.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); document.removeEventListener('mouseover', onOver) })
const nuxt = useNuxtApp()
const stopPage = nuxt.hook('page:finish', () => {
  rows.value = []; active.value = ''; watchMain(); if (editing.value) syncRows(); apply()
})
onBeforeUnmount(stopPage)
watch(() => cfg.value[cfgKey.value]?.sections, () => { if (!editing.value && cfgKey.value) apply() }, { flush: 'post' })
</script>

<style>
.page-wrap main.ps-flex { display: flex; flex-direction: column }
.page-wrap main.ps-flex > * { flex: none; box-sizing: border-box }
.ps-act { outline: 2px dashed var(--acc); outline-offset: -2px }
.page-sections-panel { position: fixed; right: 12px; bottom: 12px; z-index: 400; width: min(380px, calc(100vw - 24px)); max-height: 70vh; display: flex; flex-direction: column; background: var(--bg); color: var(--ink); border: 1px solid var(--hair); border-radius: 16px; box-shadow: 0 14px 40px rgba(0,0,0,.3); font: 400 .85rem var(--sans) }
.ps-h { display: flex; align-items: center; gap: .6rem; padding: .7rem .9rem; border-bottom: 1px solid var(--hair) }
.ps-r { color: var(--mut); flex: 1; overflow: hidden; text-overflow: ellipsis }
.ps-x, .ps-b { border: 1px solid var(--hair); background: transparent; color: inherit; padding: 6px 12px; border-radius: 99px; cursor: pointer; font: 500 .78rem var(--sans) }
.ps-b.lava { background: var(--acc); border-color: var(--acc); color: #fff }
.ps-p { margin: 0; padding: .5rem .9rem; color: var(--mut); font-size: .7rem }
.ps-l { list-style: none; margin: 0; padding: 0 .5rem; overflow: auto; display: flex; flex-direction: column; gap: 2px }
.ps-l li { display: grid; grid-template-columns: 18px 1fr auto; gap: 2px 8px; align-items: center; padding: .45rem .4rem; border-radius: 10px; cursor: grab }
.ps-l li.on { background: color-mix(in srgb, var(--acc) 12%, transparent) }
.ps-l li.over { box-shadow: inset 0 2px 0 var(--acc) }
.ps-l li.off .ps-n { opacity: .45; text-decoration: line-through }
.ps-g { color: var(--mut) }
.ps-n { all: unset; cursor: pointer; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
.ps-ck { display: inline-flex; gap: 4px; align-items: center; font-size: .72rem }
.ps-s { grid-column: 2 / -1; display: flex; flex-direction: column; font-size: .68rem; color: var(--mut) }
.ps-f { display: flex; gap: .5rem; padding: .7rem .9rem; border-top: 1px solid var(--hair) }
.ps-m { margin: 0; padding: 0 .9rem .7rem; color: var(--mut) }
.ps-hd { position: fixed; z-index: 390; width: 16px; cursor: ew-resize; background: color-mix(in srgb, var(--acc) 55%, transparent); border-radius: 8px; touch-action: none }
</style>
