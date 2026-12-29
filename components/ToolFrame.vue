<template>
  <div class="tf" :style="{ '--tf-top': top + 'px' }">
    <iframe :src="src" :title="title" allow="clipboard-write; fullscreen" loading="eager" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
// Ferramenta hospedada em /ferramentas/<nome>/app/ dentro da página do site:
// o SiteHeader e o dock são os de verdade, e a ferramenta fica abaixo deles.
// A altura vem medida do topo real (muda no telefone e quando ele encolhe).
defineProps<{ src: string; title: string }>()

const top = ref(68)
let ro: ResizeObserver | null = null
let hdr: HTMLElement | null = null

const medir = () => {
  const h = Math.round(hdr?.getBoundingClientRect().height || 0)
  if (h > 24) top.value = h
}

onMounted(() => {
  hdr = document.querySelector<HTMLElement>('header.vh')
  medir()
  if (hdr) {
    ro = new ResizeObserver(medir)
    ro.observe(hdr)
  }
  window.addEventListener('resize', medir)
})

onMounted(() => document.documentElement.classList.add('tool-page'))

onBeforeUnmount(() => {
  document.documentElement.classList.remove('tool-page')
  ro?.disconnect()
  window.removeEventListener('resize', medir)
})
</script>

<style scoped>
.tf {
  position: fixed;
  inset: var(--tf-top, 68px) 0 var(--dock-h, 0px);
  background: #000;
  z-index: 1;
}
.tf iframe { display: block; width: 100%; height: 100%; border: 0; }
</style>

<style>
/* Páginas de ferramenta: cabeçalho e rodapé no mesmo preto do quadro da ferramenta. */
html.tool-page .vh-bar { background:#000 !important; border-color:rgba(255,255,255,.10) !important; -webkit-backdrop-filter:none !important; backdrop-filter:none !important; box-shadow:0 1px 0 rgba(255,255,255,.06) !important }
html.tool-page footer.foot { background:#000 !important; border-color:rgba(255,255,255,.10) !important }
html.tool-page body, html.tool-page { background:#000 }
</style>
