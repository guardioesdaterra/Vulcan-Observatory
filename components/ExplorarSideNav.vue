<template>
  <div class="sn-wrap" :class="{ show }">
    <nav class="sn mono" :aria-label="t('Seções')">
      <div v-for="(g, gi) in XP_NAV" :key="g.g" class="sn-g">
        <p class="sn-gh">{{ t(g.g) }}</p>
        <NuxtLink v-for="it in g.items" :key="it.id" :to="{ hash: '#' + it.id }" class="sn-i" :class="{ on: active === it.id, sub: it.sub }" :aria-current="active === it.id ? 'location' : undefined" @click="go($event, it.id)">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="it.icon" /></svg>
          <span>{{ t(it.l) }}</span>
        </NuxtLink>
        <i v-if="gi < XP_NAV.length - 1" class="sn-sp" aria-hidden="true" />
      </div>
    </nav>
    <div class="sn-dock"><button type="button" class="sn-top" :class="{ off: !show || open }" :tabindex="show && !open ? 0 : -1" :aria-label="t('Voltar ao topo')" @click="toTop"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg></button>
    <button type="button" class="sn-fab mono" :aria-expanded="open" aria-controls="sn-sheet" :aria-label="t('Seções') + ': ' + t(cur.l)" @click="open = !open">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="cur.icon" /></svg>
      <span>{{ t(cur.l) }}</span><b aria-hidden="true">{{ open ? '×' : '≡' }}</b>
    </button></div>
    <div v-if="open" class="sn-bd" @click="open = false" />
    <div v-if="open" id="sn-sheet" ref="sheet" class="sn-sheet" role="dialog" aria-modal="true" :aria-label="t('Seções')">
      <div v-for="g in XP_NAV" :key="g.g" class="sn-g">
        <p class="sn-gh mono">{{ t(g.g) }}</p>
        <NuxtLink v-for="it in g.items" :key="it.id" :to="{ hash: '#' + it.id }" class="sn-i mono" :class="{ on: active === it.id, sub: it.sub }" :aria-current="active === it.id ? 'location' : undefined" @click="go($event, it.id)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="it.icon" /></svg>
          <span>{{ t(it.l) }}</span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { XP_NAV, XP_NAV_FLAT } from '~/content/explorar-nav'
const { t } = useLocale()
const active = ref(''), show = ref(false), open = ref(false), sheet = ref<HTMLElement | null>(null)
const nuxt = useNuxtApp() as any
const smooth = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
function scrollToY(y: number) {
  const l = nuxt.$lenis
  if (!smooth()) { l?.scrollTo(y, { immediate: true, force: true }); scrollTo(0, y); return }
  if (l) l.scrollTo(y, { duration: 0.9, force: true }); else scrollTo({ top: y, behavior: 'smooth' })
}
// In-page jump with smooth scrolling. The hash is updated without a router navigation, so the anchors plugin does not jump instantly.
function go(e: Event, id: string) {
  const el = document.getElementById(id); if (!el) return
  e.preventDefault()
  const off = ((document.querySelector('.vh-bar') as HTMLElement | null)?.offsetHeight ?? 56) + 24
  scrollToY(Math.max(0, Math.round(el.getBoundingClientRect().top + scrollY - off - 16)))
  history.replaceState(history.state, '', '#' + id)
  open.value = false
}
const toTop = () => scrollToY(0)
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') open.value = false }
watch(open, (v) => {
  document.documentElement.style.overflow = v ? 'hidden' : ''
  if (v) nextTick(() => sheet.value?.querySelector('.on')?.scrollIntoView({ block: 'center' }))
})
const cur = computed(() => XP_NAV_FLAT.find((i) => i.id === active.value) ?? XP_NAV_FLAT[0]!)
let raf = 0
function measure() {
  raf = 0
  const ft = document.querySelector('footer')
  show.value = open.value || (scrollY > 420 && !(ft && ft.getBoundingClientRect().top < innerHeight - 40))
  const line = innerHeight * 0.3
  let id = ''
  for (const it of XP_NAV_FLAT) { const el = document.getElementById(it.id); if (el && el.getBoundingClientRect().top <= line) id = it.id }
  active.value = id
}
const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure) }
onMounted(() => { measure(); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); addEventListener('keydown', onKey) })
onBeforeUnmount(() => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); removeEventListener('keydown', onKey); document.documentElement.style.overflow = ''; if (raf) cancelAnimationFrame(raf) })
watch(() => useRoute().hash, () => (open.value = false))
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
.sn-i:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.sn-dock { position:fixed; z-index:68; right:20px; bottom:calc(84px + var(--dock-h)); max-width:calc(100vw - 40px); display:flex; align-items:center; gap:8px; transform:translateY(calc(100% + 110px)); transition:transform .3s } .show .sn-dock { transform:none }
.sn-fab { min-width:0; display:flex; align-items:center; gap:.5rem; min-height:48px; padding:0 1.1rem; border:1px solid var(--hair); border-radius:99px; background:var(--surface); color:var(--ink); font-size:.72rem; letter-spacing:.06em; text-transform:uppercase; cursor:pointer; box-shadow:0 8px 24px var(--shadow); transition:transform .3s; touch-action:manipulation }
.sn-fab span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap } .sn-fab b { font-size:1.2rem; line-height:1 }
.sn-top { flex:none; transition:opacity .2s; width:48px; height:48px; display:grid; place-items:center; border:1px solid var(--hair); border-radius:50%; background:var(--surface); color:var(--ink); cursor:pointer; box-shadow:0 8px 24px var(--shadow); touch-action:manipulation }
.sn-top.off { opacity:0; pointer-events:none }
.sn-bd { position:fixed; z-index:66; inset:0; background:color-mix(in srgb, var(--bg) 70%, transparent); backdrop-filter:blur(4px) }
.sn-sheet { scroll-padding:3rem 0; position:fixed; z-index:67; left:12px; right:12px; bottom:calc(148px + var(--dock-h)); max-height:calc(100dvh - 148px - 110px - var(--dock-h)); overflow:auto; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; padding:.4rem .7rem 1rem; background:var(--surface); border:1px solid var(--hair); border-radius:20px; box-shadow:0 16px 48px var(--shadow); display:flex; flex-direction:column; max-width:34rem; margin-left:auto }
.sn-sheet .sn-i { min-height:48px; font-size:.82rem; color:var(--ink); padding:.35rem .8rem }
.sn-sheet .sn-gh { position:sticky; top:0; margin:.5rem 0 .2rem; padding:.4rem .8rem; background:var(--surface); z-index:1 }
@media (min-width:1280px) {
  .sn { display:flex; flex-direction:column; position:fixed; z-index:30; top:110px; width:215px; max-height:calc(100vh - 130px); overflow:auto; left:calc(max(0px, (100vw - 1440px) / 2) + var(--pad)); opacity:0; pointer-events:none; transform:translateX(-12px); transition:opacity .3s, transform .3s; scrollbar-width:none }
  .show .sn { opacity:1; pointer-events:auto; transform:none }
  .sn-sp { display:none }
  .sn-fab, .sn-sheet, .sn-top, .sn-top.off { opacity:0; pointer-events:none }
.sn-bd { display:none }
}
@media (prefers-reduced-motion: reduce) { .sn, .sn-dock { transition:none } }
</style>
