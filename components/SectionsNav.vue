<template>
  <div v-if="groups.length" class="sn-wrap" :class="{ show, rail: isRail, compact: !labels }">
    <nav v-if="isRail" ref="rail" class="sn mono" :aria-label="t('Seções')">
      <button type="button" class="sn-tg" :aria-pressed="labels" :title="labels ? t('Ocultar texto') : t('Mostrar texto')" @click="labels = !labels">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h16" /></svg>
        <span>{{ labels ? t('Ocultar texto') : t('Mostrar texto') }}</span>
      </button>
      <div v-for="g in groups" :key="g.g" class="sn-g">
        <p class="sn-gh">{{ t(g.g) }}</p>
        <NuxtLink v-for="it in g.items" :key="it.id" :to="{ hash: '#' + it.id }" class="sn-i" :class="{ on: active === it.id, sub: it.sub }" :title="t(it.l)" :aria-label="t(it.l)" :aria-current="active === it.id ? 'location' : undefined" @click="go($event, it.id)">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="it.icon" /></svg>
          <span>{{ t(it.l) }}</span>
        </NuxtLink>
      </div>
    </nav>
    <div class="sn-dock"><button type="button" class="sn-top" :class="{ off: !show || open }" :tabindex="show && !open ? 0 : -1" :aria-label="t('Voltar ao topo')" @click="toTop"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg></button>
    <button type="button" class="sn-fab mono" :aria-expanded="open" aria-controls="sn-sheet" :aria-label="t('Seções') + ': ' + t(cur.l)" @click="open = !open">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="cur.icon" /></svg>
      <span>{{ t(cur.l) }}</span><b aria-hidden="true">{{ open ? '×' : '≡' }}</b>
    </button></div>
    <div v-if="open" class="sn-bd" @click="open = false" />
    <div v-if="open" id="sn-sheet" ref="sheet" class="sn-sheet" :class="{ compact: !labels }" role="dialog" aria-modal="true" :aria-label="t('Seções')">
      <div class="sn-sh">
        <b class="mono">{{ t('Seções') }}</b>
        <button type="button" class="sn-tg" :aria-pressed="labels" :title="labels ? t('Ocultar texto') : t('Mostrar texto')" @click="labels = !labels">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h16" /></svg>
          <span>{{ labels ? t('Ocultar texto') : t('Mostrar texto') }}</span>
        </button>
      </div>
      <div v-for="g in groups" :key="g.g" class="sn-g">
        <button type="button" class="sn-gh sn-gb mono" :aria-expanded="isOpen(g)" @click="forced.set(g.g, !isOpen(g))">{{ t(g.g) }}<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg></button>
        <div v-show="isOpen(g)" class="sn-gi">
          <NuxtLink v-for="it in g.items" :key="it.id" :to="{ hash: '#' + it.id }" class="sn-i mono" :class="{ on: active === it.id, sub: it.sub }" :title="t(it.l)" :aria-label="t(it.l)" :aria-current="active === it.id ? 'location' : undefined" @click="go($event, it.id)">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="it.icon" /></svg>
            <span>{{ t(it.l) }}</span>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { navFor } from '~/content/page-nav'
const { t } = useLocale()
const route = useRoute()
const active = ref(''), show = ref(false), open = ref(false), sheet = ref<HTMLElement | null>(null), rail = ref<HTMLElement | null>(null)
const labels = ref(true), wide = ref(false), present = ref<Set<string> | null>(null)
const isExplorar = computed(() => route.path.replace(/\/+$/, '') === '/explorar')
const isRail = computed(() => isExplorar.value && wide.value)
// pages whose sections depend on data only list the anchors that exist
const groups = computed(() => {
  const all = navFor(route.path)
  if (isExplorar.value || !present.value) return all
  const p = present.value
  return all.map((g) => ({ ...g, items: g.items.filter((i) => p.has(i.id)) })).filter((g) => g.items.length)
})
const forced = reactive(new Map<string, boolean>())
const isOpen = (g: { g: string; items: { id: string }[] }) => (forced.has(g.g) ? !!forced.get(g.g) : g.items.some((i) => i.id === active.value) || (!active.value && groups.value[0] === g))
const flat = computed(() => groups.value.flatMap((g) => g.items))
const cur = computed(() => flat.value.find((i) => i.id === active.value) ?? flat.value[0] ?? { id: '', l: 'Seções', icon: 'M4 7h16M4 12h10M4 17h16' })
const nuxt = useNuxtApp() as any
const smooth = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
function scrollToY(y: number) {
  const l = nuxt.$lenis
  if (!smooth()) { l?.scrollTo(y, { immediate: true, force: true }); scrollTo(0, y); return }
  if (l) l.scrollTo(y, { duration: 0.9, force: true }); else scrollTo({ top: y, behavior: 'smooth' })
}
function go(e: Event, id: string) {
  const el = document.getElementById(id); if (!el) return
  e.preventDefault()
  const off = ((document.querySelector('.vh-bar') as HTMLElement | null)?.offsetHeight ?? 56) + 24
  active.value = id
  scrollToY(Math.max(0, Math.round(el.getBoundingClientRect().top + scrollY - off - 16)))
  history.replaceState(history.state, '', '#' + id)
  open.value = false
}
const toTop = () => scrollToY(0)
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') open.value = false }
watch(open, (v) => {
  document.documentElement.classList.toggle('cm-lock-sn', v)
  document.documentElement.style.overflow = v ? 'hidden' : ''
  if (v) { scan(); nextTick(() => sheet.value?.querySelector('.on')?.scrollIntoView({ block: 'center' })) }
})
watch(labels, (v) => { try { localStorage.setItem('vo-sn-labels', v ? '1' : '0') } catch {} })
function scan() { present.value = new Set(navFor(route.path).flatMap((g) => g.items).filter((i) => document.getElementById(i.id)).map((i) => i.id)); nextTick(spy) }
let io: IntersectionObserver | null = null
function spy() {
  io?.disconnect()
  io = new IntersectionObserver((es) => {
    const hit = es.filter((e) => e.isIntersecting).sort((a, b) => b.boundingClientRect.top - a.boundingClientRect.top)[0]
    if (hit) active.value = hit.target.id
  }, { rootMargin: '-140px 0px -55% 0px' })
  for (const it of flat.value) { const el = document.getElementById(it.id); if (el) io.observe(el) }
}
watch(active, (id) => {
  if (!id || !isRail.value) return
  nextTick(() => {
    const r = rail.value, a = r?.querySelector<HTMLElement>('.sn-i.on')
    if (r && a) r.scrollTo({ top: a.offsetTop - r.clientHeight / 2 + a.clientHeight / 2, behavior: smooth() ? 'smooth' : 'auto' })
  })
})
let raf = 0
function measure() {
  raf = 0
  const ft = document.querySelector('footer')
  show.value = open.value || (scrollY > 420 && !(ft && ft.getBoundingClientRect().top < innerHeight - 40))
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 8 && flat.value.length) active.value = flat.value[flat.value.length - 1].id
}
const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure) }
let mq: MediaQueryList | null = null
const onMq = () => { wide.value = !!mq?.matches }
onMounted(() => {
  try { labels.value = localStorage.getItem('vo-sn-labels') !== '0' } catch {}
  mq = matchMedia('(min-width: 1280px)'); onMq(); mq.addEventListener('change', onMq)
  measure(); spy(); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); addEventListener('keydown', onKey)
})
onBeforeUnmount(() => { mq?.removeEventListener('change', onMq); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); removeEventListener('keydown', onKey); io?.disconnect(); document.documentElement.style.overflow = ''; if (raf) cancelAnimationFrame(raf) })
watch(() => route.fullPath, () => { open.value = false; present.value = null; setTimeout(() => { scan(); measure() }, 1500); setTimeout(() => { scan(); measure() }, 4000) })
onMounted(() => { setTimeout(() => { scan(); measure() }, 1500); setTimeout(() => { scan(); measure() }, 4000) })
</script>

<style scoped>
.sn { display:none }
.sn-g { display:flex; flex-direction:column }
.sn-gh { margin:.9rem 0 .3rem; font-size:.62rem; letter-spacing:.16em; text-transform:uppercase; color:var(--mut) }
.sn-i { display:flex; align-items:center; gap:.65rem; min-height:36px; padding:.25rem .6rem; border-radius:10px; border:1px solid transparent; text-decoration:none; color:var(--mut); font-size:.74rem; line-height:1.25; transition:color .2s, background-color .2s, border-color .2s }
.sn-i svg { flex:none }
.sn-i.sub { margin-left:1.1rem }
.sn-i:hover { color:var(--ink) }
.sn-i.on { color:var(--ink); background:color-mix(in srgb, var(--acc) 12%, transparent); border-color:var(--acc) }
.sn-i.on svg { color:var(--acc-t) }
.sn-i:focus-visible, .sn-tg:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.sn-tg { display:inline-flex; align-items:center; gap:.5rem; min-height:34px; padding:0 .8rem; border:1px solid var(--hair); border-radius:99px; background:transparent; color:var(--mut); font:500 .64rem/1 var(--mono, monospace); letter-spacing:.1em; text-transform:uppercase; cursor:pointer }
.sn-tg:hover { color:var(--ink); border-color:var(--ink) }
.sn-dock { position:fixed; z-index:68; right:20px; bottom:calc(84px + var(--dock-h)); max-width:calc(100vw - 40px); display:flex; align-items:center; gap:8px; transform:translateY(calc(100% + 110px)); transition:transform .3s } .show .sn-dock { transform:none }
.sn-fab { min-width:0; display:flex; align-items:center; gap:.5rem; min-height:48px; padding:0 1.1rem; border:1px solid var(--g-br); border-radius:99px; background:var(--g-bg); -webkit-backdrop-filter:blur(18px) saturate(1.6); backdrop-filter:blur(18px) saturate(1.6); color:var(--g-ink); font-size:.72rem; letter-spacing:.06em; text-transform:uppercase; cursor:pointer; box-shadow:var(--g-sh) }
.sn-fab span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:46vw } .sn-fab b { font-size:1.2rem; line-height:1 }
.sn-top { flex:none; transition:opacity .2s; width:48px; height:48px; display:grid; place-items:center; border:1px solid var(--g-br); border-radius:50%; background:var(--g-bg); -webkit-backdrop-filter:blur(18px) saturate(1.6); backdrop-filter:blur(18px) saturate(1.6); color:var(--g-ink); cursor:pointer; box-shadow:var(--g-sh); touch-action:manipulation }
.sn-top.off { opacity:0; pointer-events:none }
.sn-bd { position:fixed; z-index:66; inset:0; background:color-mix(in srgb, var(--bg) 60%, transparent); backdrop-filter:blur(4px) }
.sn-sheet { scroll-padding:3rem 0; position:fixed; z-index:67; right:12px; width:min(420px, calc(100vw - 24px)); bottom:calc(148px + var(--dock-h)); max-height:calc(100dvh - 148px - 110px - var(--dock-h)); overflow:auto; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; padding:.4rem .7rem 1rem; background:var(--g-bg); -webkit-backdrop-filter:blur(24px) saturate(1.6); backdrop-filter:blur(24px) saturate(1.6); border:1px solid var(--g-br); border-radius:22px; box-shadow:var(--g-sh); color:var(--g-ink) }
.sn-sh { position:sticky; top:0; z-index:2; display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:.55rem .4rem .5rem .8rem; margin:0 -.7rem; background:color-mix(in srgb, var(--bg) 70%, transparent); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px) }
.sn-sh b { font-size:.66rem; letter-spacing:.16em; text-transform:uppercase; font-weight:500 }
.sn-sheet .sn-i { min-height:46px; font-size:.82rem; color:var(--g-ink); padding:.35rem .8rem }
.sn-sheet .sn-gh { margin:.2rem 0; padding:0 .8rem }
.sn-gb { display:flex; align-items:center; justify-content:space-between; width:100%; min-height:46px; background:none; border:0; border-bottom:1px solid var(--g-br, var(--hair)); color:inherit; font-family:inherit; cursor:pointer; text-align:left } .sn-gb svg { transition:transform .25s } .sn-gb[aria-expanded=true] svg { transform:rotate(180deg) } .sn-gb:focus-visible { outline:2px solid var(--acc); outline-offset:-2px }
.sn-sheet.compact .sn-gi { display:grid; grid-template-columns:repeat(auto-fill, minmax(56px, 1fr)); gap:6px; padding:.2rem .4rem }
.sn-sheet.compact .sn-i { justify-content:center; padding:0; min-height:52px; border-color:var(--g-br) }
.sn-sheet.compact .sn-i span { display:none }
.sn-sheet.compact .sn-tg span { display:none } .sn-sheet.compact .sn-tg { padding:0 .7rem }
@media (min-width:1280px) {
  .rail .sn { display:flex; flex-direction:column; position:fixed; z-index:30; top:110px; width:215px; max-height:calc(100vh - 130px); overflow:auto; left:calc(max(0px, (100vw - 1440px) / 2) + var(--pad)); opacity:0; pointer-events:none; transform:translateX(-12px); transition:opacity .3s, transform .3s, width .25s; scrollbar-width:none }
  .rail.show .sn { opacity:1; pointer-events:auto; transform:none }
  .rail.compact .sn { width:52px }
  .rail.compact .sn-i span, .rail.compact .sn-gh, .rail.compact .sn-tg span { display:none }
  .rail.compact .sn-i, .rail.compact .sn-tg { justify-content:center; padding-inline:0 }
  .rail.compact .sn-tg { width:40px; height:40px; padding:0; margin-left:6px }
  .rail .sn-tg { margin:0 0 .4rem }
  .rail .sn-dock { display:none }
}
@media (prefers-reduced-motion: reduce) { .sn, .sn-dock { transition:none } }
@media (max-width:800px) { .sn-dock { bottom:calc(var(--dock-h) + 2px) } .sn-sheet { bottom:calc(var(--dock-h) + 62px); max-height:calc(100dvh - var(--dock-h) - 62px - 90px) } }
/* Where the floating Contribute button is present it owns the bottom row; arrow and pill stack above it, never over it */
@media (max-width:800px) { html:has(.fab) .sn-dock { bottom:calc(var(--dock-h) + 66px) } html:has(.fab) .sn-sheet { bottom:calc(var(--dock-h) + 126px); max-height:calc(100dvh - var(--dock-h) - 126px - 90px) } }
@media (max-width:640px) { .sn-fab span { display:none } .sn-fab { padding:0 1rem } }
</style>
