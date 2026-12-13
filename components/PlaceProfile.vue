<template>
  <main class="lg" :class="{ agent: isAgent }">
    <nav class="lg-nav"><NuxtLink to="/explorar" class="mono">{{ t('Explorar') }}</NuxtLink><NuxtLink v-if="cityLink" :to="cityLink" class="mono">{{ detail?.place.city }}</NuxtLink></nav>
    <p v-if="state === 'loading'" class="mono mut" role="status">{{ t('Carregando…') }}</p>
    <p v-else-if="state === 'missing'" class="mono mut" role="status">{{ t('Esta página não existe ou ainda não foi publicada.') }}</p>
    <p v-else-if="state === 'error'" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>

    <template v-else-if="detail">
      <PlaceView :place="detail.place" :geo="detail.geo" :layout="detail.layout?.doc || null" :editorial-agent="isAgent">
        <template #actions>
          <button type="button" class="pen" :title="t('Sugerir edição')" :aria-label="t('Sugerir edição desta página')" @click="openSuggest('fields')">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></svg>
          </button>
          <ShareButton class="pen" :title="detail.place.name" />
        </template>
        <AxesBlock :axes="(detail as any).axes" :place-id="detail.place.id" />
        <ProjectsList owner-type="place" :owner-id="detail.place.id" />
        <section v-if="nearby.length" class="lg-near">
          <h2 class="mono near-h">{{ t('Perto daqui, na mesma cidade') }}</h2>
          <ul><li v-for="n in nearby" :key="n.id"><NuxtLink :to="placeProfileLink(n.id)"><b>{{ n.name }}</b><span class="mono">{{ t(KIND_LABEL[n.kind] || 'Lugar') }}</span></NuxtLink></li></ul>
        </section>
      </PlaceView>

      <EntityComment target-type="place" :target-id="detail.place.id" :name="detail.place.name" />

      <!-- suggestion dialog: nothing is applied from here -->
      <div v-if="dlg && !editor" class="dlg" role="dialog" aria-modal="true" :aria-label="t('Sugerir edição')" @click.self="closeDlg" @keydown.escape="closeDlg">
        <div class="dlg-b" ref="dlgEl" tabindex="-1" data-lenis-prevent>
          <header class="dlg-h">
            <div>
              <p class="mono kick">{{ t('Sugestão de edição') }}</p>
              <h2 class="display">{{ detail.place.name }}</h2>
            </div>
            <button type="button" class="x" :aria-label="t('Fechar')" @click="closeDlg">×</button>
          </header>
          <div class="seg" role="tablist"><button type="button" role="tab" :aria-selected="dlg === 'fields'" :class="{ on: dlg === 'fields' }" @click="dlg = 'fields'">{{ t('Informações') }}</button><button type="button" role="tab" :aria-selected="dlg === 'layout'" :class="{ on: dlg === 'layout' }" @click="openSuggest('layout')">{{ t('Página no editor visual') }}</button></div>
          <PlaceEditForm v-if="dlg === 'fields'" :place="detail.place" />
          <div v-else-if="dlg === 'layout'" class="lay-intro">
            <p>{{ t('Monte a página como no editor do site: textos, imagens, formas, SVG e blocos HTML/JS isolados. Você só sugere, nada muda no site até um administrador aprovar.') }}</p>
            <button type="button" class="btn lava" @click="editor = true">{{ t('Abrir o editor visual') }}</button>
          </div>
        </div>
      </div>

      <!-- visual editor, suggestion mode -->
      <div v-if="editor" class="ed" role="dialog" data-lenis-prevent aria-modal="true" :aria-label="t('Editor visual (sugestão)')">
        <div class="ed-bar"><b class="display">{{ detail.place.name }}</b><button type="button" class="btn sm line" @click="editor = false">{{ t('Voltar') }}</button></div>
        <div class="ed-body">
          <LayoutEditor :scope="'page:lugar:' + detail.place.id" :ctx="edCtx" mode="suggest" :base-doc="detail.layout?.doc || null" @submit="onEditorSubmit" />
        </div>
      </div>
      <div v-if="sendDoc" class="dlg" role="dialog" aria-modal="true" :aria-label="t('Enviar sugestão')" @click.self="sendDoc = null">
        <div class="dlg-b" data-lenis-prevent><header class="dlg-h"><div><p class="mono kick">{{ t('Enviar sugestão') }}</p><h2 class="display">{{ t('Página montada no editor') }}</h2></div><button type="button" class="x" :aria-label="t('Fechar')" @click="sendDoc = null">×</button></header>
          <SuggestSend :body="layoutBody" @sent="afterLayoutSent"><template #done><button type="button" class="btn line" @click="sendDoc = null; editor = false; dlg = null">{{ t('Fechar') }}</button></template></SuggestSend></div>
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
import { KIND_LABEL, type PlaceDetail } from '~/composables/placePage'
import { agentId, agentPath, placeProfileLink } from '~/composables/culturalAgentRoutes'
import type { LayoutDoc } from '~/composables/layoutDoc'
import { cleanDoc } from '~/composables/layoutDoc'
const LayoutEditor = defineAsyncComponent(() => import('~/components/layout/LayoutEditor.vue'))
const { t } = useLocale()
const nuxtApp = useNuxtApp()
const props = defineProps<{ agentRoute?: boolean }>()
const route = useRoute()
const router = useRouter()
const api = useApiBase()
const { places } = usePlaces()
const state = ref<'loading' | 'ok' | 'missing' | 'error'>('loading')
const detail = shallowRef<PlaceDetail | null>(null)
const isAgent = computed(() => detail.value?.place.kind === 'agente_cultural')
const dlg = ref<null | 'fields' | 'layout'>(null), editor = ref(false), sendDoc = ref<LayoutDoc | null>(null), dlgEl = ref<HTMLElement>()
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const id = computed(() => props.agentRoute ? agentId(route.params.slug) : typeof route.query.id === 'string' && UUID.test(route.query.id) ? route.query.id : '')
const canonical = computed(() => {
  if (props.agentRoute && typeof route.params.slug === 'string' && agentId(route.params.slug)) return canonicalOrigin + '/Vulcan-Observatory/agente/' + route.params.slug
  return isAgent.value && detail.value && agentPath(detail.value.place.id) ? canonicalOrigin + '/Vulcan-Observatory' + agentPath(detail.value.place.id) : ''
})
const canonicalOrigin = 'https://guardioesdaterra.github.io'
useHead(() => ({ title: detail.value ? `${detail.value.place.name} · Observatório do Vulcão` : `${props.agentRoute ? 'Agente cultural' : 'Lugar'} · Observatório do Vulcão`, link: canonical.value ? [{ rel: 'canonical', href: canonical.value }] : [], meta: [{ name: 'robots', content: detail.value && (props.agentRoute || !canonical.value) ? 'index,follow' : 'noindex' }, ...(detail.value?.place.description ? [{ name: 'description', content: detail.value.place.description.slice(0, 160) }] : [])] }))

let pending: AbortController | undefined
async function load() {
  pending?.abort(); detail.value = null
  const current = id.value
  if (!current) { state.value = 'missing'; return }
  const controller = new AbortController(); pending = controller
  state.value = 'loading'
  try {
    const d = await $fetch<PlaceDetail>(`${api}/api/place`, { query: { id: current }, signal: controller.signal, timeout: 12000 })
    if (controller.signal.aborted) return
    if (props.agentRoute && d.place.kind !== 'agente_cultural') { state.value = 'missing'; return }
    const lay = d.layout ? cleanDoc(d.layout.doc).doc : null
    detail.value = { ...d, layout: lay && d.layout ? { doc: lay, version: d.layout.version } : null }
    state.value = 'ok'
    const path = d.place.kind === 'agente_cultural' ? agentPath(current) : ''
    if (!props.agentRoute && path) {
      const { id: _id, ...query } = route.query
      await router.replace({ path, query, hash: route.hash })
    }
  } catch (e: any) { if (!controller.signal.aborted) state.value = e?.response?.status === 404 || e?.response?.status === 400 ? 'missing' : 'error' }
}
onMounted(load)
watch(id, load)
onBeforeUnmount(() => pending?.abort())

const CITY_SLUG: Record<string, string> = { 'Caldas': 'caldas', 'Poços de Caldas': 'pocos-de-caldas', 'Águas da Prata': 'aguas-da-prata', 'Andradas': 'andradas', 'Santa Rita de Caldas': 'santa-rita-de-caldas', 'São João da Boa Vista': 'sao-joao-da-boa-vista', 'Ibitiura de Minas': 'ibitiura-de-minas', 'Bandeira do Sul': 'bandeira-do-sul', 'Divinolândia': 'divinolandia', 'Santo Antônio do Jardim': 'santo-antonio-do-jardim', 'Botelhos': 'botelhos', 'São Sebastião da Grama': 'sao-sebastiao-da-grama', 'Vargem Grande do Sul': 'vargem-grande-do-sul' }
const cityLink = computed(() => { const s = CITY_SLUG[detail.value?.place.city || '']; return s ? '/municipio/' + s : '' })
const nearby = computed(() => {
  const p = detail.value?.place; if (!p?.city) return []
  return places.value.filter((x) => x.id !== p.id && x.city === p.city && x.kind === p.kind).slice(0, 6)
})

function openSuggest(tab: 'fields' | 'layout') { dlg.value = tab; nextTick(() => dlgEl.value?.focus()) }
function closeDlg() { dlg.value = null }
// The suggestion overlays scroll natively; Lenis owns the page wheel, so stop it and lock the body while one is open.
const overlayOpen = computed(() => !!(dlg.value || editor.value || sendDoc.value))
watch(overlayOpen, (v) => {
  if (!import.meta.client) return
  const lenis = (nuxtApp as any).$lenis
  document.documentElement.classList.toggle('pp-lock', v)
  if (v) lenis?.stop?.(); else lenis?.start?.()
})
onBeforeUnmount(() => { if (import.meta.client) { document.documentElement.classList.remove('pp-lock'); (nuxtApp as any).$lenis?.start?.() } })
const edCtx = computed(() => ({ isShell: false, blank: true, label: detail.value?.place.name || '', img: '', kicker: '', title: '', text: '', cta: '' }))
function onEditorSubmit(doc: LayoutDoc) { sendDoc.value = doc }
const layoutBody = () => ({ place_id: detail.value!.place.id, kind: 'layout', doc: sendDoc.value })
function afterLayoutSent() { /* the dialog stays open with the thank-you message */ }
</script>

<style scoped>
main.lg.agent { max-width: 1100px }
main.lg { max-width:1080px; margin:0 auto; padding:clamp(7rem,14vw,9rem) var(--pad) calc(clamp(6rem,10vw,7rem) + var(--dock-h, 0px) + 1.5rem) }
.lg-nav { display:flex; gap:1.4rem; margin-bottom:1.6rem; font-size:0.8125rem; text-transform:uppercase; letter-spacing:.1em } .lg-nav a { color:var(--mut); text-decoration:none } .lg-nav a:hover { color:var(--acc-t) }
.mut { color:var(--mut) }
.pen { flex:none; width:52px; height:52px; border-radius:50%; border:1.5px solid var(--ink); background:var(--surface); color:var(--ink); cursor:pointer; display:grid; place-items:center; transition:background .2s var(--ease), color .2s var(--ease), transform .2s var(--ease) }
.pen:hover, .pen:focus-visible { background:var(--acc); color:#fff; border-color:var(--acc); transform:rotate(-8deg); outline:0 }
.lg-near ul { list-style:none; margin:.8rem 0 0; padding:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr)); gap:.6rem } .near-h { margin:0; font-size:0.8125rem; letter-spacing:.14em; text-transform:uppercase; color:var(--mut) }
.lg-near a { display:grid; gap:.2rem; padding:.8rem 1rem; border:1px solid var(--hair); border-radius:18px; background:var(--surface); text-decoration:none; color:var(--ink) } .lg-near a:hover { border-color:var(--acc) } .lg-near a span { font-size:0.8125rem; color:var(--mut); text-transform:uppercase; letter-spacing:.08em }
.dlg { position:fixed; inset:0; z-index:400; display:grid; place-items:center; background:rgba(0,0,0,.55); padding:1rem; overflow:auto }
.dlg-b { background:var(--bg); color:var(--ink); border:1px solid var(--hair); border-radius:28px; padding:clamp(1.2rem,3vw,2rem); width:min(680px,100%); max-height:92svh; overflow:auto; outline:0; display:grid; gap:1.2rem }
.dlg-h { display:flex; justify-content:space-between; gap:1rem; align-items:flex-start } .dlg-h h2 { margin:.2rem 0 0; font-size:clamp(1.6rem,4vw,2.2rem); line-height:1 } .kick { margin:0; font-size:0.8125rem; letter-spacing:.14em; text-transform:uppercase; color:var(--acc-t) }
.x { flex:none; width:40px; height:40px; border-radius:50%; border:1px solid var(--hair); background:var(--surface); color:var(--ink); font-size:1.375rem; line-height:1; cursor:pointer }
.seg { display:inline-flex; padding:3px; gap:2px; background:color-mix(in srgb,var(--ink) 7%,transparent); border-radius:99px; justify-self:start; flex-wrap:wrap } .seg button { font:500 0.8125rem/1 var(--sans); letter-spacing:.08em; text-transform:uppercase; border:0; background:none; color:var(--ink); padding:10px 14px; border-radius:99px; cursor:pointer } .seg button.on { background:var(--ink); color:var(--bg) }
.lay-intro { display:grid; gap:1rem; justify-items:start } .lay-intro p { margin:0; line-height:1.6 }
.ed { position:fixed; inset:0; z-index:350; background:var(--bg); overflow:auto; display:flex; flex-direction:column }
.ed-bar { display:flex; justify-content:space-between; align-items:center; gap:1rem; padding:.8rem var(--pad); border-bottom:1px solid var(--hair); background:var(--surface); position:sticky; top:0; z-index:5 } .ed-bar b { font-size:1.4rem; font-weight:400 }
.ed-body { padding:1rem var(--pad) 3rem; max-width:1500px; width:100%; margin:0 auto; box-sizing:border-box }
.btn.sm { padding:9px 15px; font-size:0.8125rem }
</style>

<style>
.pp-lock, .pp-lock body { overflow: hidden }
</style>
