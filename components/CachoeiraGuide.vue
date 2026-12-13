<template>
  <Teleport to="body">
    <div v-if="open" class="cg" @click.self="hide">
      <div ref="box" class="cg-box" role="dialog" aria-modal="true" aria-labelledby="cg-t" tabindex="-1" @keydown="onKey">
        <header class="cg-h">
          <p class="mono cg-k">{{ t('Água do planalto') }}</p>
          <h2 id="cg-t" class="display">{{ t('Cachoeiras da região') }}</h2>
          <button ref="closeBtn" type="button" class="cm-x" :aria-label="t('Fechar')" @click="hide">×</button>
        </header>
        <p class="cg-sub">{{ t('Só cachoeiras com nome e fonte pública, agrupadas por cidade. A lista pode estar incompleta: quem conhece uma que falta pode sugeri-la no mapa.') }}</p>
        <p class="cg-note mono">{{ t('Ainda não há fotos com licença verificada para estas cachoeiras; cada ficha usa a arte do Observatório. Quando houver foto livre com crédito, ela entra aqui.') }}</p>
        <p class="cg-note mono">{{ t('Fichas com o selo laranja foram verificadas pelo editor. A origem e a data de cada dado ficam nos registros do Observatório. As fichas não trazem informação de acesso, trilha ou condição de visita: quando uma fonte pública trouxer esses detalhes, eles entram aqui.') }}</p>
        <div class="cg-cols">
          <section v-for="c in cities" :key="c.slug" class="cg-city">
            <h3 class="mono">{{ c.city }}</h3>
            <ul>
              <li v-for="f in c.falls" :key="f.name">
                <img :src="icon" alt="" width="30" height="30" class="cg-ico" loading="lazy">
                <div class="cg-f">
                  <span class="cg-n">{{ f.name }}</span>
                  <span class="cg-meta">
                    <i v-if="f.vf" class="cg-chip ok">{{ t('Verificada pelo editor') }}<template v-if="f.vf !== 'editor'"> · {{ f.vf }}</template></i>
                    <a v-if="f.url" :href="f.url" target="_blank" rel="noopener noreferrer" class="cg-m mono">{{ t('Ver no mapa') }}</a>
                  </span>
                </div>
              </li>
            </ul>
          </section>
        </div>
        <p class="cg-src mono">{{ t('Fontes: as páginas das cidades deste site, cada cachoeira com o link do lugar.') }} <NuxtLink to="/mapa" class="cg-link" @click="hide">{{ t('Sugerir uma cachoeira') }}</NuxtLink></p>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
// Guia de cachoeiras aberto pelas cachoeiras dos cantos (EdgeOrnaments).
// Dados: public/data/cachoeiras-guia.json, agregado dos blocos "falls" das
// páginas de cidade (só entradas com nome e fonte já publicadas no site).
type Fall = { name: string; url?: string; src?: string; dt?: string; vf?: string }
const dma = (d: string) => { const m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : d }
type City = { slug: string; city: string; falls: Fall[] }
const { t } = useLocale()
const open = useState<boolean>('vo-casc-guide', () => false)
const cities = ref<City[]>([])
const base = String(useRuntimeConfig().app.baseURL || '/')
const icon = computed(() => base + 'ornaments/user/cachoeira-1.svg')
const hide = () => { open.value = false }
const box = ref<HTMLElement>(), closeBtn = ref<HTMLElement>()
let opener: HTMLElement | null = null
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),select:not([disabled]),textarea:not([disabled]),iframe,[tabindex]:not([tabindex="-1"])'
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') { e.stopPropagation(); hide(); return }
  if (e.key !== 'Tab' || !box.value) return
  const els = [...box.value.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement)
  if (!els.length) return
  const first = els[0], last = els[els.length - 1]
  if (e.shiftKey && (document.activeElement === first || document.activeElement === box.value)) { e.preventDefault(); last.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
}
const applyOpen = async (v: boolean) => {
  if (!import.meta.client) return
  const { $lenis: lenis } = useNuxtApp() as any
  if (v) {
    opener = document.activeElement as HTMLElement
    document.documentElement.classList.add('cm-lock'); lenis?.stop?.()
    if (!cities.value.length) {
      try {
        const d = await $fetch<{ cities: City[] }>(base + 'data/cachoeiras-guia.json')
        cities.value = Array.isArray(d?.cities) ? d.cities : []
      } catch { cities.value = [] }
    }
    await nextTick(); closeBtn.value?.focus()
  } else {
    document.documentElement.classList.remove('cm-lock'); lenis?.start?.()
    opener?.focus?.(); opener = null
  }
}
// The guide mounts already open (render gate in app.vue), so the open effects run on mount too.
onMounted(() => { if (open.value) void applyOpen(true) })
watch(open, (v) => void applyOpen(v))
onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.documentElement.classList.remove('cm-lock')
  ;(useNuxtApp() as any).$lenis?.start?.()
  opener?.focus?.(); opener = null
})
</script>

<style>
.cg { position:fixed; inset:0; z-index:1000; background:rgba(8,7,6,.72); display:flex; align-items:center; justify-content:center; padding:1rem; overscroll-behavior:contain }
.cg-box { width:min(100%,860px); max-height:calc(100dvh - 2rem); overflow-y:auto; overscroll-behavior:contain; background:rgba(255,255,255,.62); color:#171210; border:1px solid rgba(255,255,255,.7); border-radius:22px; -webkit-backdrop-filter:blur(22px) saturate(1.3); backdrop-filter:blur(22px) saturate(1.3); box-shadow:0 24px 70px rgba(20,10,5,.3); padding:1.2rem 1.2rem 1.4rem; outline:none }
html.dark .cg-box { background:rgba(0,0,0,.58); color:#f5efe8; border-color:rgba(255,255,255,.14); box-shadow:0 24px 70px rgba(0,0,0,.65) }
html.dark .cg-city li { border-bottom-color:rgba(245,239,232,.12) }
.cg-city li { border-bottom-color:rgba(23,18,16,.09) }
.cg-h { display:grid; grid-template-columns:1fr auto; align-items:start; gap:0 1rem }
.cg-k { grid-column:1; margin:0 0 .2rem; font-size:.7rem; letter-spacing:.14em; text-transform:uppercase; color:var(--acc-t) }
.cg-h h2 { grid-column:1; margin:0; font-size:clamp(1.6rem,5vw,2.4rem); font-weight:400; line-height:1.05 }
.cg-h .cm-x { grid-column:2; grid-row:1 / span 2 }
.cg-sub { margin:.7rem 0 0; max-width:62ch; font-size:.98rem; line-height:1.5 }
.cg-note { margin:.7rem 0 0; max-width:62ch; font-size:.72rem; letter-spacing:.04em; line-height:1.55; opacity:.72 }
.cg-cols { margin-top:1.1rem; display:grid; grid-template-columns:1fr 1fr; gap:1rem 1.6rem }
.cg-city h3 { margin:0 0 .4rem; font-size:.7rem; letter-spacing:.16em; text-transform:uppercase; color:var(--acc-t); border-top:2px solid var(--acc); padding-top:.45rem }
.cg-city ul { list-style:none; margin:0; padding:0; display:flex; flex-direction:column }
.cg-city li { display:flex; align-items:flex-start; gap:.6rem; min-height:44px; padding:.4rem 0; border-bottom:1px solid var(--hair) }
.cg-city li:last-child { border-bottom:0 }
.cg-ico { flex:none; image-rendering:pixelated; margin-top:2px }
.cg-f { flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; padding:2px 0 }
.cg-meta { display:flex; flex-wrap:wrap; gap:5px 8px; align-items:center }
.cg-chip { font-style:normal; font-size:.6rem; letter-spacing:.09em; text-transform:uppercase; opacity:.72; border:1px solid currentColor; border-radius:99px; padding:3px 8px; white-space:nowrap }
.cg-chip.ok { color:var(--acc-t); opacity:1 }
.cg-n { font-size:.95rem; line-height:1.25 }
.cg-m { flex:none; font-size:.66rem; letter-spacing:.12em; text-transform:uppercase; color:var(--acc-t); text-decoration:underline; text-underline-offset:3px; min-height:32px; display:inline-flex; align-items:center; padding:0 2px }
.cg-m:focus-visible, .cg-link:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.cg-src { margin:1.1rem 0 0; font-size:.7rem; letter-spacing:.04em; line-height:1.6; opacity:.75 }
.cg-link { color:inherit; text-decoration:underline; text-underline-offset:3px }
@media (max-width:640px) { .cg-cols { grid-template-columns:1fr } }
</style>
