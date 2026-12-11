<template>
  <nav v-if="show" class="dock" :class="{ away }" :aria-label="t('Navegação principal')">
    <NuxtLink v-for="d in DOCK" :key="d.to" :to="d.to" class="dk" :class="{ on: isOn(d.to), has: !!subs(d.to).length, held: sub === d.to }" :aria-current="isOn(d.to) ? 'page' : undefined" :aria-haspopup="subs(d.to).length ? 'menu' : undefined" :aria-expanded="subs(d.to).length ? sub === d.to : undefined" @pointerdown="down($event, d.to)" @pointerup="cancel" @pointercancel="cancel" @pointerenter="hoverIn($event, d.to)" @pointerleave="leave" @pointermove="move" @contextmenu.prevent="openSub(d.to)" @click="click($event)" @keydown="key($event, d.to)">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="d.i" />
      <span>{{ t(d.l) }}</span>
    </NuxtLink>
  </nav>
  <template v-if="show && sub">
    <div class="dk-bd" @pointerdown="sub = ''" />
    <div class="dk-sub" role="menu" :aria-label="t(DOCK.find((d) => d.to === sub)?.l ?? '')" @pointerenter="subEnter" @pointerleave="subLeave">
      <p class="dk-sh mono">{{ t(DOCK.find((d) => d.to === sub)?.l ?? '') }}</p>
      <div class="dk-sl">
        <template v-for="g in subs(sub)" :key="g.g">
          <p class="dk-gh mono">{{ t(g.g) }}</p>
          <NuxtLink v-for="it in g.items" :key="it.id" :to="{ path: sub, hash: '#' + it.id }" class="dk-si" role="menuitem" @click="sub = ''">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="it.icon" /></svg>
            <span>{{ t(it.l) }}</span>
          </NuxtLink>
        </template>
      </div>
    </div>
  </template>
</template>

<script setup lang="ts">
import { navFor } from '~/content/page-nav'
const { t } = useLocale()
const route = useRoute()
const DOCK = [
  { to: '/', l: 'Início', i: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5.5h4V20"/>' },
  { to: '/mapa', l: 'Mapa', i: '<path d="m9 4-5.5 2v14L9 18l6 2 5.5-2V4L15 6 9 4Z"/><path d="M9 4v14M15 6v14"/>' },
  { to: '/explorar', l: 'Explorar', i: '<circle cx="12" cy="12" r="8.5"/><path d="m15.6 8.4-2 5.2-5.2 2 2-5.2 5.2-2Z"/>' },
  { to: '/fontes', l: 'Fontes', i: '<path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3V4.5Z"/><path d="M5 17a3 3 0 0 1 3-3h10.5M9.5 8.5h5"/>' },
  { to: '/sobre', l: 'Sobre', i: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.8v.2"/>' },
]
const clean = (p: string) => p.replace(/\/+$/, '') || '/'
const isOn = (to: string) => clean(route.path) === clean(to)
const narrow = ref(false)
const sub = ref('')
const subs = (to: string) => navFor(to)
let timer = 0, held = false, sx = 0, sy = 0
const openSub = (to: string) => { if (!subs(to).length) return; held = true; sub.value = to; try { navigator.vibrate?.(12) } catch {} }
const down = (e: PointerEvent, to: string) => { held = false; sx = e.clientX; sy = e.clientY; clearTimeout(timer); if (subs(to).length) timer = window.setTimeout(() => openSub(to), 420) }
const cancel = () => clearTimeout(timer)
// Desktop: o mouse abre o submenu ao pairar sobre um item com subpáginas; toque e teclado seguem pelo toque longo e por ArrowUp
let hoverT = 0, closeT = 0
const hoverIn = (e: PointerEvent, to: string) => { if (e.pointerType !== 'mouse' || !subs(to).length) return; clearTimeout(closeT); clearTimeout(hoverT); hoverT = window.setTimeout(() => { sub.value = to }, 260) }
const leave = (e: PointerEvent) => { cancel(); if (e.pointerType !== 'mouse') return; clearTimeout(hoverT); closeT = window.setTimeout(() => { sub.value = '' }, 340) }
const subEnter = () => clearTimeout(closeT)
const subLeave = () => { closeT = window.setTimeout(() => { sub.value = '' }, 340) }
const move = (e: PointerEvent) => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearTimeout(timer) }
const click = (e: Event) => { if (held) { e.preventDefault(); held = false } else sub.value = '' }
const key = (e: KeyboardEvent, to: string) => { if (e.key === 'ArrowUp' || (e.key === 'F10' && e.shiftKey)) { e.preventDefault(); openSub(to) } else if (e.key === 'Escape') sub.value = '' }
watch(() => route.fullPath, () => (sub.value = ''))
const { mode: dockMode, load: loadDockMode } = useDockMode()
const show = computed(() => dockMode.value === 'dock' || (dockMode.value === '' && narrow.value))
// Auto-hide: slides away while scrolling down, returns on scroll up, near the page bottom, or when the pointer reaches the bottom edge
const away = ref(false)
let lastY = 0
const onScroll = () => {
  const y = scrollY, nearEnd = y + innerHeight >= document.documentElement.scrollHeight - 120
  if (sub.value) { away.value = false } else if (nearEnd || y < 80 || y < lastY - 4) away.value = false
  else if (y > lastY + 10) away.value = true
  lastY = y
}
const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse' && e.clientY > innerHeight - 90) away.value = false }
onMounted(() => {
  loadDockMode()
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('pointermove', onMove, { passive: true })
  onBeforeUnmount(() => { removeEventListener('scroll', onScroll); removeEventListener('pointermove', onMove) })
})
onMounted(() => {
  const mq = matchMedia('(max-width: 800px)')
  const f = () => { narrow.value = mq.matches }
  f(); mq.addEventListener('change', f)
  onBeforeUnmount(() => mq.removeEventListener('change', f))
})
// html.has-dock reserves the space (body padding) and lifts the floating buttons above the dock
watch(show, (v) => { if (import.meta.client) document.documentElement.classList.toggle('has-dock', v) }, { immediate: true })
onBeforeUnmount(() => { if (import.meta.client) document.documentElement.classList.remove('has-dock') })
</script>

<style>
.dock { position:fixed; z-index:90; left:12px; right:12px; bottom:calc(10px + env(safe-area-inset-bottom)); max-width:520px; margin-inline:auto; height:62px; display:grid; grid-template-columns:repeat(5,1fr); gap:2px; padding:5px; border-radius:26px; color:var(--g-ink); background:var(--g-bg); border:1px solid var(--g-br); -webkit-backdrop-filter:blur(22px) saturate(1.7); backdrop-filter:blur(22px) saturate(1.7); box-shadow:var(--g-sh), inset 0 1px 0 rgba(255,255,255,.22) }
.dk { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; min-width:0; border-radius:21px; text-decoration:none; color:inherit; font:500 12.5px/1 var(--sans); letter-spacing:.06em; text-transform:uppercase; opacity:.74; transition:background .25s, color .25s, opacity .25s; -webkit-tap-highlight-color:transparent }
.dk span { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.dk:active { background:color-mix(in srgb, currentColor 12%, transparent) }
.dk.on { opacity:1; color:var(--acc-t); background:color-mix(in srgb, var(--acc) 18%, transparent) }
.dk:focus-visible { outline:2px solid var(--acc); outline-offset:-2px }
html.menu-open .dock, html.cm-lock .dock, html.menu-open .dk-sub, html.cm-lock .dk-sub { display:none }
.dk { -webkit-touch-callout:none; -webkit-user-select:none; user-select:none; position:relative }
.dk.has::after { content:''; position:absolute; top:7px; right:calc(50% - 15px); width:4px; height:4px; border-radius:50%; background:currentColor; opacity:.45 }
.dk.held { background:color-mix(in srgb, var(--acc) 22%, transparent); transform:scale(.96) }
.dk-bd { position:fixed; inset:0; z-index:88; background:color-mix(in srgb, var(--bg) 45%, transparent); -webkit-backdrop-filter:blur(3px); backdrop-filter:blur(3px) }
.dk-sub { position:fixed; z-index:91; left:12px; right:12px; max-width:380px; margin-inline:auto; bottom:calc(84px + env(safe-area-inset-bottom)); max-height:min(60dvh, 460px); overflow:auto; overscroll-behavior:contain; padding:.3rem .5rem .7rem; border-radius:22px; color:var(--g-ink); background:var(--g-bg); border:1px solid var(--g-br); -webkit-backdrop-filter:blur(24px) saturate(1.7); backdrop-filter:blur(24px) saturate(1.7); box-shadow:var(--g-sh); animation:dkIn .22s var(--ease, ease-out) }
@keyframes dkIn { from { opacity:0; transform:translateY(10px) scale(.98) } }
.dk-sh, .dk-gh { margin:0; font-size:.62rem; letter-spacing:.16em; text-transform:uppercase; opacity:.65 }
.dk-sh { position:sticky; top:0; z-index:1; padding:.7rem .7rem .4rem; background:color-mix(in srgb, var(--bg) 60%, transparent); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px) }
.dk-gh { padding:.7rem .7rem .15rem }
.dk-si { display:flex; align-items:center; gap:.75rem; min-height:46px; padding:.3rem .7rem; border-radius:12px; text-decoration:none; color:inherit; font:500 .84rem/1.2 var(--sans) }
.dk-si:active, .dk-si:focus-visible { background:color-mix(in srgb, var(--acc) 16%, transparent); outline:none }
.dk-si svg { flex:none; opacity:.8 }
@media (prefers-reduced-motion:reduce) { .dk-sub { animation:none } }
.dock { transition:transform .35s var(--ease,ease), opacity .3s }
.dock.away { transform:translateY(calc(100% + 24px)); opacity:0 }
@media (prefers-reduced-motion:reduce) { .dock { transition:none } }
@media (min-width:801px) { .dock { bottom:18px; width:min(520px,70vw) } }
</style>
