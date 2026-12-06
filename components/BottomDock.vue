<template>
  <nav v-if="show" class="dock" :aria-label="t('Navegação principal')">
    <NuxtLink v-for="d in DOCK" :key="d.to" :to="d.to" class="dk" :class="{ on: isOn(d.to) }" :aria-current="isOn(d.to) ? 'page' : undefined">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="d.i" />
      <span>{{ t(d.l) }}</span>
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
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
const show = computed(() => narrow.value && !clean(route.path).startsWith('/admin'))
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
.dk { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; min-width:0; border-radius:21px; text-decoration:none; color:inherit; font:500 9.5px/1 var(--sans); letter-spacing:.06em; text-transform:uppercase; opacity:.74; transition:background .25s, color .25s, opacity .25s; -webkit-tap-highlight-color:transparent }
.dk span { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.dk:active { background:color-mix(in srgb, currentColor 12%, transparent) }
.dk.on { opacity:1; color:var(--acc-t); background:color-mix(in srgb, var(--acc) 18%, transparent) }
.dk:focus-visible { outline:2px solid var(--acc); outline-offset:-2px }
html.menu-open .dock, html.cm-lock .dock { display:none }
@media (min-width:801px) { .dock { display:none } }
</style>
