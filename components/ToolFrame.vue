<template>
  <div class="tf" :style="{ '--tf-top': top + 'px' }">
    <!-- P50: as paginas de ferramenta nao tinham h1 (12 rotas). Este fica so para
         leitor de tela e buscador: nao muda nada na tela. -->
    <h1 class="tf-h1-sr">{{ title }}</h1>
    <iframe :src="src" :title="title" allow="clipboard-write; fullscreen" loading="eager" />
    <button v-if="!headerless" class="tf-dock-h" type="button" :aria-expanded="dockUp" :aria-label="L('Abrir a navegação do Vulcão', 'Open Vulcan navigation')" @click="toggleDock"><span aria-hidden="true">{{ dockUp ? '▾' : '▴' }}</span></button>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
// Ferramenta hospedada em /ferramentas/<nome>/ dentro da página do site: o SiteHeader
// e o dock são os de verdade, e a ferramenta fica abaixo deles.
// A altura vem medida do topo real (muda no telefone e quando ele encolhe).
//
// Na página de ferramenta o dock vulcão não fica ocupando faixa: a ferramenta usa a
// altura toda e o dock aparece por cima quando o ponteiro chega no pé da tela (ou no
// toque da alça). Sem ponteiro, a alça é o caminho.
// headerless: o app traz o proprio cabecalho (miniPaint Vulcanic) e o header do site
// sai de cena; a ferramenta comeca no topo da tela.
const props = defineProps<{ src: string; title: string; headerless?: boolean }>()
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)

const top = ref(props.headerless ? 0 : 68)
const dockUp = ref(false)
let ro: ResizeObserver | null = null
let hdr: HTMLElement | null = null
let hideT = 0

const medir = () => {
  if (props.headerless) { top.value = 0; return }
  const h = Math.round(hdr?.getBoundingClientRect().height || 0)
  if (h > 24) top.value = h
}

const setDock = (on: boolean) => {
  dockUp.value = on
  document.documentElement.classList.toggle('tool-dock-up', on)
}
const showDock = () => { clearTimeout(hideT); setDock(true) }
const hideDock = () => { clearTimeout(hideT); hideT = window.setTimeout(() => setDock(false), 120) }
const toggleDock = () => { clearTimeout(hideT); setDock(!dockUp.value) }
// Ponteiro perto do pé da tela abre o dock; longe, ele sai. Toque não passa por aqui.
const onMove = (e: PointerEvent) => {
  if (e.pointerType === 'touch') return
  if (e.clientY >= window.innerHeight - 84) showDock()
  else if (e.clientY < window.innerHeight - 140) hideDock()
}

onMounted(() => {
  hdr = document.querySelector<HTMLElement>('header.vh')
  medir()
  if (hdr) { ro = new ResizeObserver(medir); ro.observe(hdr) }
  window.addEventListener('resize', medir)
  window.addEventListener('pointermove', onMove, { passive: true })
})

onMounted(() => { document.documentElement.classList.add('tool-page'); if (props.headerless) document.documentElement.classList.add('tool-headerless') })

onBeforeUnmount(() => {
  clearTimeout(hideT)
  document.documentElement.classList.remove('tool-page', 'tool-dock-up', 'tool-headerless')
  ro?.disconnect()
  window.removeEventListener('resize', medir)
  window.removeEventListener('pointermove', onMove)
})
</script>

<style scoped>
.tf {
  position: fixed;
  inset: var(--tf-top, 68px) 0 0;
  background: #000;
  z-index: 1;
}
.tf iframe { display: block; width: 100%; height: 100%; border: 0 }
/* alça de toque: só onde não existe ponteiro (celular e tablet) */
.tf-dock-h { position: absolute; left: 50%; bottom: 6px; transform: translateX(-50%); z-index: 3; display: none; place-items: center; width: 64px; height: 26px; padding: 0; border: 1px solid rgba(255,255,255,.28); border-radius: 99px; background: rgba(12,10,9,.72); color: #f5efe8; font: 700 13px/1 var(--mono, monospace); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); cursor: pointer }
.tf-dock-h:focus-visible { outline: 2px solid var(--acc, #ff4b1f); outline-offset: 2px }
@media (hover: none) { .tf-dock-h { display: grid } }
/* No celular a alça ocupa uma faixa no pé: o iframe termina acima dela para não
   cobrir botão nenhum da ferramenta (ex.: "Converter arquivo" no Conversor). */
@media (hover: none) { .tf { inset: var(--tf-top, 68px) 0 34px } .tf-dock-h { bottom: -32px } }
/* P51: a alca do dock tem 26 px de altura. A area de toque cresce para cima
   (nao ha espaco embaixo, ela encosta no pe da tela); o desenho nao muda. */
.tf-dock-h::after{content:'';position:absolute;inset:-12px -8px}
.tf-h1-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
</style>

<style>
/* Páginas de ferramenta: cabeçalho e rodapé no mesmo preto do quadro da ferramenta. */
html.tool-page .vh-bar { background:#000 !important; border-color:rgba(255,255,255,.10) !important; -webkit-backdrop-filter:none !important; backdrop-filter:none !important; box-shadow:0 1px 0 rgba(255,255,255,.06) !important }
html.tool-page footer.foot { background:#000 !important; border-color:rgba(255,255,255,.10) !important }
html.tool-page body, html.tool-page { background:#000 }
/* A ferramenta usa a altura toda: nada de faixa reservada para o dock. */
html.tool-page { --dock-h: 0px !important }
/* a ferramenta e fixa e cobre a tela: a pagina do site nao precisa rolar atras dela */
html.tool-page, html.tool-page body { overflow: hidden !important; overscroll-behavior: none }
/* app com cabecalho proprio: o do site sai e a ferramenta comeca no topo */
html.tool-headerless header.vh { display: none !important }
/* P59: na janela larga a ferramenta comecava colada no cabecalho e ia ate as bordas,
   o que le como iframe solto e nao como app. Entra uma moldura de app: 12 px de margem,
   cantos de 16 px, fio de borda e sombra, sobre um fundo um tom acima do preto puro.
   A area util perde 24 px de largura e ganha 10 de altura. Medido em 1440 no conversor,
   no editor e no docs: nada de rolagem nova, nada de estouro horizontal. */
@media (min-width: 900px) {
  html.tool-page, html.tool-page body { background: #0b0a09 }
  html.tool-page .tf {
    inset: calc(var(--tf-top, 68px) + 10px) 12px 12px;
    background: #000;
    border: 1px solid rgba(255, 255, 255, .10);
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 18px 48px rgba(0, 0, 0, .55);
  }
}
/* O dock e as cachoeiras: as regras vivem em assets/css/main.css, porque precisam
   valer tambem nas paginas de ferramenta que nao usam ToolFrame. */
</style>
