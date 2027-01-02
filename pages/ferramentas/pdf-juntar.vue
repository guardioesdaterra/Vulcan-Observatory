<template>
  <main class="pj">
    <header class="pj-head">
      <p class="mono pj-kick">{{ L('Documento aberto', 'Open document') }}</p>
      <h1 class="display pj-h1">{{ L('Juntar e dividir PDF', 'Merge and split PDF') }}</h1>
      <p class="pj-lede">{{ L('Junta vários PDFs num só ou tira páginas de um arquivo. Tudo no navegador, sem enviar nada.', 'Merges several PDFs into one or takes pages out of a file. All in the browser, nothing uploaded.') }}</p>
    </header>

    <p v-if="erro" class="pj-erro" role="alert">{{ erro }}</p>
    <p v-if="aviso" class="pj-ok" role="status">{{ aviso }}</p>

    <div class="pj-win">
    <div class="pj-tabs" role="tablist" :aria-label="L('Modo', 'Mode')">
      <button type="button" role="tab" :aria-selected="modo === 'juntar'" class="pj-tab" :class="{ on: modo === 'juntar' }" @click="modo = 'juntar'">{{ L('Juntar', 'Merge') }}</button>
      <button type="button" role="tab" :aria-selected="modo === 'dividir'" class="pj-tab" :class="{ on: modo === 'dividir' }" @click="modo = 'dividir'">{{ L('Dividir', 'Split') }}</button>
    </div>

    <section v-if="modo === 'juntar'" class="pj-pane" :class="{ 'pj-vazia': !arquivos.length }">
      <label class="pj-file">
        <input type="file" accept="application/pdf,.pdf" multiple @change="addFiles" />
        <span class="btn lava">{{ L('Escolher PDFs', 'Choose PDFs') }}</span>
      </label>
      <p class="pj-actions">
        <button type="button" class="btn lava" :disabled="arquivos.length < 2 || trabalhando" @click="juntar">
          {{ trabalhando ? L('Juntando…', 'Merging…') : L('Juntar e baixar', 'Merge and download') }}
        </button>
        <span class="mono pj-total">{{ totalPaginas }} {{ L('páginas no total', 'pages in total') }}</span>
      </p>
      <p v-if="!arquivos.length" class="mut pj-hint">{{ L('Escolha dois ou mais PDFs. A ordem da lista é a ordem das páginas no arquivo final.', 'Choose two or more PDFs. The list order is the page order in the final file.') }}</p>
      <ol v-else class="pj-list">
        <li v-for="(a, i) in arquivos" :key="a.id" class="pj-item">
          <span class="pj-n">{{ i + 1 }}</span>
          <span class="pj-name">{{ a.nome }}</span>
          <span class="mono pj-pags">{{ a.paginas }} {{ L('pág.', 'pp.') }}</span>
          <button type="button" class="pj-b" :disabled="i === 0" :aria-label="L('Subir', 'Move up')" @click="mover(i, -1)">↑</button>
          <button type="button" class="pj-b" :disabled="i === arquivos.length - 1" :aria-label="L('Descer', 'Move down')" @click="mover(i, 1)">↓</button>
          <button type="button" class="pj-b" :aria-label="L('Tirar da lista', 'Remove from list')" @click="arquivos.splice(i, 1)">×</button>
        </li>
      </ol>
    </section>

    <section v-else class="pj-pane" :class="{ 'pj-vazia': !unico }">
      <label class="pj-file">
        <input type="file" accept="application/pdf,.pdf" @change="setUnico" />
        <span class="btn lava">{{ L('Escolher PDF', 'Choose PDF') }}</span>
      </label>
      <p v-if="unico" class="mono pj-sel">{{ unico.nome }} · {{ unico.paginas }} {{ L('páginas', 'pages') }}</p>
      <label class="pj-range">
        <span class="mono">{{ L('Páginas', 'Pages') }}</span>
        <input v-model="faixa" type="text" :placeholder="L('ex.: 1-3, 7, 10-', 'e.g. 1-3, 7, 10-')" :aria-label="L('Páginas a extrair', 'Pages to extract')" />
      </label>
      <p class="mut pj-hint">{{ L('Use vírgula entre trechos e hífen para intervalos. "10-" vai até a última página.', 'Separate ranges with commas, use a hyphen for ranges. "10-" goes to the last page.') }}</p>
      <p class="pj-actions">
        <button type="button" class="btn lava" :disabled="!unico || !faixa.trim() || trabalhando" @click="dividir">
          {{ trabalhando ? L('Separando…', 'Splitting…') : L('Extrair e baixar', 'Extract and download') }}
        </button>
      </p>
    </section>


    <p class="mono pj-foot">
      {{ L('Ferramenta feita com', 'Tool built with') }}
      <a href="https://github.com/VulcanObservatory/pdf-lib" target="_blank" rel="noopener noreferrer">pdf-lib</a>
      · MIT ·
      <NuxtLink to="/ferramentas">{{ L('todas as ferramentas', 'all tools') }}</NuxtLink>
    </p>
    </div>
  </main>
</template>

<script setup lang="ts">
useHead({ script: [{ src: '/agent/vulcao-agent.js' }, { src: '/agent/adapters/pdf.js' }] })

const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
usePageTitle('Juntar e dividir PDF', 'Merge and split PDF')

type Item = { id: number; nome: string; paginas: number; bytes: ArrayBuffer }
const modo = ref<'juntar' | 'dividir'>('juntar')
const arquivos = ref<Item[]>([])
const unico = ref<Item | null>(null)
const faixa = ref('')
const trabalhando = ref(false)
const erro = ref('')
const aviso = ref('')
let seq = 0

const totalPaginas = computed(() => arquivos.value.reduce((n, a) => n + a.paginas, 0))

async function ler(f: File): Promise<Item> {
  const { PDFDocument } = await import('pdf-lib')
  const bytes = await f.arrayBuffer()
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true })
  return { id: ++seq, nome: f.name, paginas: doc.getPageCount(), bytes }
}

async function addFiles(e: Event) {
  const input = e.target as HTMLInputElement
  erro.value = ''
  aviso.value = ''
  const files = Array.from(input.files || [])
  if (!files.length) return
  trabalhando.value = true
  try {
    for (const f of files) arquivos.value.push(await ler(f))
  } catch {
    erro.value = L('Algum arquivo não abriu. Pode ser um PDF protegido por senha.', 'One file did not open. It may be a password-protected PDF.')
  } finally {
    trabalhando.value = false
    input.value = ''
  }
}

async function setUnico(e: Event) {
  const input = e.target as HTMLInputElement
  erro.value = ''
  aviso.value = ''
  const f = input.files?.[0]
  if (!f) return
  trabalhando.value = true
  try {
    unico.value = await ler(f)
    faixa.value = `1-${unico.value.paginas}`
  } catch {
    erro.value = L('Não consegui abrir este PDF.', 'I could not open this PDF.')
    unico.value = null
  } finally {
    trabalhando.value = false
    input.value = ''
  }
}

function mover(i: number, d: number) {
  const j = i + d
  if (j < 0 || j >= arquivos.value.length) return
  const [x] = arquivos.value.splice(i, 1)
  arquivos.value.splice(j, 0, x)
}

function baixar(bytes: Uint8Array, nome: string) {
  const blob = new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

async function juntar() {
  erro.value = ''
  aviso.value = ''
  trabalhando.value = true
  try {
    const { PDFDocument } = await import('pdf-lib')
    const out = await PDFDocument.create()
    for (const a of arquivos.value) {
      const src = await PDFDocument.load(a.bytes, { ignoreEncryption: true })
      const paginas = await out.copyPages(src, src.getPageIndices())
      for (const p of paginas) out.addPage(p)
    }
    baixar(await out.save(), 'vulcao-junto.pdf')
    aviso.value = L(`${arquivos.value.length} arquivos juntos em ${out.getPageCount()} páginas.`, `${arquivos.value.length} files merged into ${out.getPageCount()} pages.`)
  } catch {
    erro.value = L('Não consegui juntar. Algum arquivo pode estar protegido por senha.', 'I could not merge. One file may be password-protected.')
  } finally {
    trabalhando.value = false
  }
}

function indices(texto: string, total: number): number[] {
  const out: number[] = []
  for (const parte of texto.split(',')) {
    const t = parte.trim()
    if (!t) continue
    const m = /^(\d+)\s*-\s*(\d*)$/.exec(t)
    if (m) {
      const de = Math.max(1, Number(m[1]))
      const ate = m[2] ? Math.min(total, Number(m[2])) : total
      for (let i = de; i <= ate; i++) out.push(i - 1)
    } else if (/^\d+$/.test(t)) {
      const n = Number(t)
      if (n >= 1 && n <= total) out.push(n - 1)
    }
  }
  return [...new Set(out)]
}

async function dividir() {
  erro.value = ''
  aviso.value = ''
  if (!unico.value) return
  const alvo = indices(faixa.value, unico.value.paginas)
  if (!alvo.length) {
    erro.value = L('Nenhuma página válida nessa faixa.', 'No valid page in that range.')
    return
  }
  trabalhando.value = true
  try {
    const { PDFDocument } = await import('pdf-lib')
    const src = await PDFDocument.load(unico.value.bytes, { ignoreEncryption: true })
    const out = await PDFDocument.create()
    const paginas = await out.copyPages(src, alvo)
    for (const p of paginas) out.addPage(p)
    baixar(await out.save(), 'vulcao-paginas.pdf')
    aviso.value = L(`${alvo.length} páginas extraídas de ${unico.value.nome}.`, `${alvo.length} pages extracted from ${unico.value.nome}.`)
  } catch {
    erro.value = L('Não consegui dividir este PDF.', 'I could not split this PDF.')
  } finally {
    trabalhando.value = false
  }
}
</script>

<style scoped>
.pj { padding-bottom: calc(var(--dock-h, 0px) + clamp(5rem, 12vw, 9rem)) }
.pj-head { padding-top: clamp(4.2rem, 8vw, 6rem); margin-bottom: 1.2rem }
.pj-kick { color: var(--acc-t); margin: 0 0 .4rem }
.pj-h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); margin: 0 0 .5rem }
.pj-lede { margin: 0; max-width: 62ch; color: var(--mut) }
.pj-tabs { display: flex; gap: .5rem; border-top: 1px solid var(--ink); border-bottom: 1px solid var(--hair); padding: .8rem 0; margin-bottom: 1.2rem }
.pj-tab { display: inline-flex; align-items: center; min-height: 44px; border: 1px solid var(--hair); background: transparent; color: var(--ink); border-radius: 99px; padding: 10px 18px; font: 500 .8rem/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; cursor: pointer }
.pj-tab.on { background: #d03608; border-color: #d03608; color: #fff }
.pj-pane { display: flex; flex-direction: column; gap: .9rem }
.pj-file { position: relative; display: inline-flex; align-self: flex-start }
.pj-file input { position: absolute; inset: 0; opacity: 0; cursor: pointer }
.pj-hint { margin: 0; font-size: .95rem }
.pj-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: .4rem }
.pj-item { display: flex; align-items: center; gap: .6rem; border: 1px solid var(--hair); border-radius: 99px; padding: .35rem .5rem .35rem 1rem; background: var(--surface) }
.pj-n { color: var(--mut); min-width: 1.2rem }
.pj-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
.pj-pags { color: var(--mut) }
.pj-b { min-width: 40px; min-height: 40px; border: 1px solid var(--hair); background: transparent; color: var(--ink); border-radius: 99px; cursor: pointer; font: 500 1rem/1 var(--sans) }
.pj-b:disabled { opacity: .3; cursor: default }
.pj-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; margin: .4rem 0 0 }
.pj-total, .pj-sel { color: var(--mut) }
.pj-range { display: flex; align-items: center; gap: .8rem }
.pj-range input { background: transparent; border: 0; border-bottom: 1px solid var(--ink); color: var(--ink); padding: 8px 0; font: 400 1rem var(--sans); min-width: 12rem }
.pj-erro { color: var(--acc-t) }
.pj-ok { color: var(--accent-2) }
.pj-foot { margin-top: 1.6rem; color: var(--mut) }
.pj-foot a { text-underline-offset: 3px }
@media (max-width: 800px) {
  .pj-item { flex-wrap: wrap; border-radius: 18px; padding: .5rem .6rem }
  .pj-name { flex: 1 1 100%; order: -1; white-space: normal; word-break: break-all }
  .pj-range input { min-width: 100%; width: 100% }
  .pj-range { flex-direction: column; align-items: flex-start; gap: .2rem }
  .pj-b { min-width: 44px; min-height: 44px }
}

/* P65: em janela larga o /ferramentas/pdf-juntar/ era uma coluna de controles no
   canto de cima, com 260 px de vazio embaixo e sem a moldura de app que as outras
   ferramentas ganharam no P59. Agora o miolo (abas, area de trabalho, rodape) vive
   numa janela: cartao preto, borda de 1 px, raio 16, sombra, ocupando a altura que
   sobra da tela. No estado vazio a area de escolher arquivo e um painel tracejado
   de largura cheia, com o botao no centro. */
@media (min-width: 900px) {
  .pj { display: flex; flex-direction: column; min-height: 100dvh; padding-bottom: 20px }
  .pj-win {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    width: min(1328px, calc(100% - 48px));
    margin: 0 auto;
    background: #000;
    border: 1px solid rgba(255, 255, 255, .10);
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 18px 48px rgba(0, 0, 0, .55);
  }
  .pj-tabs { padding: 6px 26px 12px; margin-bottom: 0; border-top: 0 }
  .pj-pane { flex: 1 1 auto; padding: 18px 26px 22px; gap: 1rem }
  .pj-vazia .pj-file {
    align-self: stretch;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 190px;
    border: 1px dashed rgba(255, 255, 255, .22);
    border-radius: 14px;
    background: radial-gradient(120% 140% at 50% 0%, rgba(255, 74, 28, .07), transparent 72%);
  }
  .pj-vazia .pj-hint { text-align: center; max-width: 46ch; margin: 0 auto }
  .pj-vazia .pj-actions { justify-content: center }
  .pj-foot { margin: 0; padding: 13px 26px 15px; border-top: 1px solid var(--hair) }
  .pj-b { min-width: 44px; min-height: 44px }
}
</style>
