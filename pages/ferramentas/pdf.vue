<template>
  <main class="pf">
    <header class="pf-head">
      <p class="mono pf-kick">{{ L('Leitor aberto', 'Open reader') }}</p>
      <h1 class="display pf-h1">{{ L('Ler PDF', 'Read PDF') }}</h1>
      <p class="pf-lede">{{ L('Abre um PDF do seu aparelho com o PDF.js, o leitor do Firefox. O arquivo é lido na memória do navegador: nada é enviado para servidor nenhum.', 'Opens a PDF from your device with PDF.js, Firefox\'s reader. The file is read in the browser\'s memory: nothing is uploaded anywhere.') }}</p>
    </header>

    <div class="pf-bar">
      <label class="pf-file">
        <input type="file" accept="application/pdf,.pdf" @change="onFile" />
        <span class="btn lava">{{ L('Escolher PDF', 'Choose PDF') }}</span>
      </label>
      <span v-if="nome" class="mono pf-nome">{{ nome }}</span>
      <span class="pf-sp" />
      <button type="button" class="pf-b" :disabled="!doc || page <= 1" :aria-label="L('Página anterior', 'Previous page')" @click="go(page - 1)">←</button>
      <span class="mono pf-pag">{{ doc ? `${page} / ${total}` : '– / –' }}</span>
      <button type="button" class="pf-b" :disabled="!doc || page >= total" :aria-label="L('Próxima página', 'Next page')" @click="go(page + 1)">→</button>
      <button type="button" class="pf-b" :disabled="!doc" :aria-label="L('Diminuir zoom', 'Zoom out')" @click="setZoom(zoom - 0.2)">−</button>
      <span class="mono pf-z">{{ Math.round(zoom * 100) }}%</span>
      <button type="button" class="pf-b" :disabled="!doc" :aria-label="L('Aumentar zoom', 'Zoom in')" @click="setZoom(zoom + 0.2)">+</button>
      <button type="button" class="pf-b" :disabled="!doc" :aria-label="L('Girar', 'Rotate')" @click="girar">⟳</button>
      <a v-if="doc && href" :href="href" :download="nome || 'documento.pdf'" class="pf-b" :aria-label="L('Baixar', 'Download')">↓</a>
    </div>

    <div class="pf-stage" :class="{ empty: !doc }">
      <p v-if="erro" class="pf-erro" role="alert">{{ erro }}</p>
      <div v-if="!doc && !erro" class="pf-drop" @dragover.prevent @drop.prevent="onDrop">
        <span class="pf-drop-ic mono" aria-hidden="true">PDF</span>
        <p class="display pf-drop-t">{{ L('Arraste um PDF aqui', 'Drop a PDF here') }}</p>
        <p class="mut">{{ L('ou use o botão acima. O arquivo não sai do seu aparelho.', 'or use the button above. The file does not leave your device.') }}</p>
        <label class="pf-file pf-drop-cta">
          <input type="file" accept="application/pdf,.pdf" @change="onFile" />
          <span class="btn lava">{{ L('Escolher PDF', 'Choose PDF') }}</span>
        </label>
        <p class="mono pf-drop-f">{{ L('PDF · várias páginas · zoom e giro', 'PDF · many pages · zoom and rotate') }}</p>
      </div>
      <canvas ref="cv" class="pf-cv" :hidden="!doc" />
      <p v-if="carregando" class="mono pf-load" role="status">{{ L('Abrindo…', 'Opening…') }}</p>
    </div>

    <p class="mono pf-foot">
      {{ L('Leitor feito com', 'Reader built with') }}
      <a href="https://github.com/VulcanObservatory/pdf.js" target="_blank" rel="noopener noreferrer">pdf.js</a>
      · Apache-2.0 ·
      <NuxtLink to="/ferramentas"> {{ L('todas as ferramentas', 'all tools') }}</NuxtLink>
      <span v-if="origem" class="pf-orig"> · {{ L('pedido', 'requested') }}: {{ origem }}</span>
    </p>
  </main>
</template>

<script setup lang="ts">
useHead({ script: [{ src: '/agent/vulcao-agent.js' }, { src: '/agent/adapters/pdf.js' }] })

const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const base = useRuntimeConfig().app.baseURL
usePageTitle('Ler PDF', 'Read PDF')

const cv = ref<HTMLCanvasElement | null>(null)
const doc = shallowRef<any>(null)
const total = ref(0)
const page = ref(1)
const zoom = ref(1.1)
const rot = ref(0)
const nome = ref('')
const href = ref('')
const erro = ref('')
const origem = ref('')
const carregando = ref(false)
let pdfjs: any = null
let tarefa: any = null

async function motor() {
  if (pdfjs) return pdfjs
  pdfjs = await import(/* @vite-ignore */ `${location.origin}${base}ferramentas/pdf/pdf.min.mjs`)
  pdfjs.GlobalWorkerOptions.workerSrc = `${base}ferramentas/pdf/pdf.worker.min.mjs`
  return pdfjs
}

async function abrir(dados: ArrayBuffer | { url: string }) {
  erro.value = ''
  carregando.value = true
  try {
    const lib = await motor()
    if (doc.value) { try { await doc.value.destroy() } catch {} }
    doc.value = await lib.getDocument('url' in dados ? { url: dados.url } : { data: dados }).promise
    total.value = doc.value.numPages
    page.value = 1
    await render()
  } catch (e: any) {
    erro.value = L('Não consegui abrir este arquivo. Confira se é um PDF válido.', 'I could not open this file. Check that it is a valid PDF.')
    doc.value = null
    total.value = 0
  } finally {
    carregando.value = false
  }
}

async function render() {
  if (!doc.value || !cv.value) return
  const p = await doc.value.getPage(page.value)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const vp = p.getViewport({ scale: zoom.value * dpr, rotation: rot.value })
  const el = cv.value
  el.width = Math.floor(vp.width)
  el.height = Math.floor(vp.height)
  el.style.width = `${Math.floor(vp.width / dpr)}px`
  el.style.height = `${Math.floor(vp.height / dpr)}px`
  const ctx = el.getContext('2d')
  if (!ctx) return
  tarefa?.cancel()
  tarefa = p.render({ canvasContext: ctx, viewport: vp })
  try { await tarefa.promise } catch {}
}

function go(n: number) { if (n >= 1 && n <= total.value) { page.value = n; void render() } }
function setZoom(z: number) { zoom.value = Math.min(4, Math.max(0.4, Number(z.toFixed(2)))); void render() }
function girar() { rot.value = (rot.value + 90) % 360; void render() }

async function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  nome.value = f.name
  href.value = URL.createObjectURL(f)
  await abrir(await f.arrayBuffer())
}

async function onDrop(e: DragEvent) {
  const f = e.dataTransfer?.files?.[0]
  if (!f) return
  nome.value = f.name
  href.value = URL.createObjectURL(f)
  await abrir(await f.arrayBuffer())
}

function teclas(e: KeyboardEvent) {
  if (e.key === 'ArrowRight' || e.key === 'PageDown') go(page.value + 1)
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(page.value - 1)
}

let iniciado = false
async function iniciar(alvo?: string) {
  if (iniciado) return
  const h = location.hash.startsWith('#u=') ? decodeURIComponent(location.hash.slice(3)) : ''
  const u = alvo || h || new URLSearchParams(location.search).get('u') || ''
  if (!u) return
  iniciado = true
  origem.value = u
  nome.value = u.split('/').pop() || 'documento.pdf'
  href.value = u
  try {
    const res = await fetch(u, { credentials: 'same-origin' })
    if (!res.ok) throw new Error(String(res.status))
    await abrir(await res.arrayBuffer())
  } catch {
    erro.value = L('Não consegui baixar esse PDF. Tente escolher o arquivo no seu aparelho.', 'I could not download this PDF. Try choosing the file on your device.')
    carregando.value = false
  }
}
const rota = useRoute()
watch(() => rota.query.u, (v) => { if (v) void iniciar(String(v)) }, { immediate: true })
onMounted(() => { window.addEventListener('keydown', teclas); void iniciar() })
onNuxtReady(() => { void iniciar() })
onBeforeUnmount(() => window.removeEventListener('keydown', teclas))
</script>

<style scoped>
.pf-head { padding-top: clamp(4.2rem, 8vw, 6rem); margin-bottom: 1.2rem }
.pf-kick { color: var(--acc-t); margin: 0 0 .4rem }
.pf-h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); margin: 0 0 .5rem }
.pf-lede { margin: 0; max-width: 62ch; color: var(--mut) }
.pf { padding-bottom: calc(var(--dock-h, 0px) + clamp(5rem, 12vw, 9rem)) }
.pf-bar { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem .8rem; margin: 0 0 1.2rem; border-top: 1px solid var(--ink); border-bottom: 1px solid var(--hair); padding: .8rem 0 }
.pf-file { position: relative; display: inline-flex }
.pf-file input { position: absolute; inset: 0; opacity: 0; cursor: pointer }
.pf-nome { max-width: 18rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--mut) }
.pf-sp { flex: 1 }
.pf-b { min-width: 40px; min-height: 40px; display: inline-grid; place-items: center; border: 1px solid var(--hair); background: transparent; color: var(--ink); border-radius: 99px; font: 500 1rem/1 var(--sans); cursor: pointer; text-decoration: none }
.pf-b:disabled { opacity: .35; cursor: default }
.pf-b:hover:not(:disabled) { border-color: var(--ink) }
.pf-pag, .pf-z { color: var(--mut); min-width: 3.6rem; text-align: center }
.pf-stage { position: relative; display: grid; place-items: center; min-height: 40vh; background: var(--surface); border: 1px solid var(--hair); border-radius: var(--r); padding: clamp(10px, 2vw, 24px); overflow: auto }
.pf-cv { max-width: 100%; height: auto; background: #fff; box-shadow: 0 6px 30px rgba(0,0,0,.25) }
.pf-drop { text-align: center; padding: clamp(2rem, 8vw, 5rem) 1rem }
/* P61: o vazio do leitor era um retangulo de 560 px com uma linha no meio. Vira painel de
   soltar: largura maxima, borda tracejada (diz que aceita arrastar), sigla PDF, o botao
   tambem aqui dentro (na janela larga a barra fica longe) e uma linha do que ele faz.
   O minmax(0,1fr) e necessario: sem ele a coluna do grid cresce para o max-content do
   titulo e o painel estourava a area em 390 (412 px dentro de 350). */
.pf-stage { grid-template-columns: minmax(0, 1fr) }
.pf-drop { box-sizing: border-box; width: min(680px, 100%); border: 1px dashed var(--hair); border-radius: var(--r); background: radial-gradient(120% 130% at 50% 0%, rgba(255, 74, 28, .07), transparent 62%) }
.pf-drop-ic { display: grid; place-items: center; width: 56px; height: 56px; margin: 0 auto 1.1rem; border: 1px solid var(--hair); border-radius: 16px; color: var(--acc-t); font-weight: 700; font-size: .72rem; letter-spacing: .12em }
.pf-drop-cta { display: inline-flex; margin-top: 1.4rem; cursor: pointer }
.pf-drop-f { margin: 1.1rem 0 0; color: var(--mut); font-size: .72rem; letter-spacing: .08em; text-transform: uppercase }
.pf-drop-t { font-size: clamp(1.8rem, 4vw, 2.8rem); margin: 0 0 .6rem }
.pf-erro { color: var(--acc-t); margin: 0 0 1rem }
.pf-load { color: var(--mut); margin: .8rem 0 0 }
.pf-foot { margin-top: 1.4rem; color: var(--mut) }
.pf-foot a { text-underline-offset: 3px }
.pf-orig { opacity: .8; word-break: break-all }
@media (max-width: 800px) {
  .pf-nome { max-width: 100%; order: 9; width: 100% }
  .pf-sp { display: none }
  .pf-bar { gap: .4rem }
  .pf-b { min-width: 44px; min-height: 44px }
}
</style>
