<template>
  <div class="sn-wrap" :class="{ show }">
    <nav class="sn mono" :aria-label="t('Seções')">
      <div v-for="(g, gi) in XP_NAV" :key="g.g" class="sn-g">
        <p class="sn-gh">{{ t(g.g) }}</p>
        <NuxtLink v-for="it in g.items" :key="it.id" :to="{ hash: '#' + it.id }" class="sn-i" :class="{ on: active === it.id, sub: it.sub }" :aria-current="active === it.id ? 'location' : undefined">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="it.icon" /></svg>
          <span>{{ t(it.l) }}</span>
        </NuxtLink>
        <i v-if="gi < XP_NAV.length - 1" class="sn-sp" aria-hidden="true" />
      </div>
    </nav>
    <button type="button" class="sn-fab mono" :aria-expanded="open" aria-controls="sn-sheet" @click="open = !open">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="cur.icon" /></svg>
      <span>{{ t(cur.l) }}</span><b aria-hidden="true">{{ open ? '×' : '≡' }}</b>
    </button>
    <div v-if="open" id="sn-sheet" class="sn-sheet" role="dialog" :aria-label="t('Seções')" @click="open = false">
      <div v-for="g in XP_NAV" :key="g.g" class="sn-g">
        <p class="sn-gh mono">{{ t(g.g) }}</p>
        <NuxtLink v-for="it in g.items" :key="it.id" :to="{ hash: '#' + it.id }" class="sn-i mono" :class="{ on: active === it.id, sub: it.sub }">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="it.icon" /></svg>
          <span>{{ t(it.l) }}</span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { XP_NAV, XP_NAV_FLAT } from '~/content/explorar-nav'
const { t } = useLocale()
const active = ref(''), show = ref(false), open = ref(false)
const cur = computed(() => XP_NAV_FLAT.find((i) => i.id === active.value) ?? XP_NAV_FLAT[0]!)
let raf = 0
function measure() {
  raf = 0
  const ft = document.querySelector('footer')
  show.value = scrollY > 420 && !(ft && ft.getBoundingClientRect().top < innerHeight - 40)
  const line = innerHeight * 0.3
  let id = ''
  for (const it of XP_NAV_FLAT) { const el = document.getElementById(it.id); if (el && el.getBoundingClientRect().top <= line) id = it.id }
  active.value = id
}
const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure) }
onMounted(() => { measure(); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll) })
onBeforeUnmount(() => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf) })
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
.sn-fab { position:fixed; z-index:66; right:20px; bottom:84px; transform:translateY(200%); display:flex; align-items:center; gap:.5rem; max-width:calc(100vw - 40px); min-height:44px; padding:0 1rem; border:1px solid var(--hair); border-radius:99px; background:var(--surface); color:var(--ink); font-size:.72rem; letter-spacing:.06em; text-transform:uppercase; cursor:pointer; box-shadow:0 8px 24px var(--shadow); transition:transform .3s }
.sn-fab span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap } .sn-fab b { font-size:1.1rem; line-height:1 }
.show .sn-fab { transform:none }
.sn-sheet { position:fixed; z-index:67; inset:0; background:color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter:blur(6px); overflow:auto; padding:5rem var(--pad) 6rem; display:flex; flex-direction:column }
.sn-sheet .sn-i { min-height:48px; font-size:.82rem; color:var(--ink) }
@media (min-width:1280px) {
  .sn { display:flex; flex-direction:column; position:fixed; z-index:30; top:110px; width:215px; max-height:calc(100vh - 130px); overflow:auto; left:calc(max(0px, (100vw - 1440px) / 2) + var(--pad)); opacity:0; pointer-events:none; transform:translateX(-12px); transition:opacity .3s, transform .3s; scrollbar-width:none }
  .show .sn { opacity:1; pointer-events:auto; transform:none }
  .sn-sp { display:none }
  .sn-fab, .sn-sheet { display:none }
}
@media (prefers-reduced-motion: reduce) { .sn, .sn-fab { transition:none } }
</style>
