<template>
  <div v-if="show" class="vf" :class="'vf-' + style" :style="vars" aria-hidden="true">
    <i class="vf-t" /><i class="vf-b" /><i class="vf-l" /><i class="vf-r" />
  </div>
</template>

<script setup lang="ts">
// Moldura de padrões gráficos ao redor da área visível (grafismos web: xadrez, listras, meio-tom) nas cores da identidade.
// Fina, fixa, pointer-events none, nunca sobre o conteúdo (fica na borda extrema); admin liga/desliga e ajusta intensidade e estilo.
const route = useRoute()
const site = useSiteConfig()
const fr = computed<any>(() => (site.value.ornaments as any)?.frame || {})
const show = computed(() => fr.value.on !== false && !route.path.includes('/mapa'))
const style = computed(() => ['mix', 'stripes', 'dots', 'checker'].includes(fr.value.style) ? fr.value.style : 'mix')
const k = computed(() => Math.min(4, Math.max(0.25, Number(fr.value.intensity) || 1)))
const vars = computed(() => ({ '--vf-w': Math.min(40, Math.max(4, Math.round(10 * k.value))) + 'px', '--vf-o': String(Math.min(1, 0.45 + 0.25 * k.value)) }))
</script>

<style>
.vf { position:fixed; inset:0; z-index:2; pointer-events:none; opacity:var(--vf-o,.7); --c1:#ff4b1f; --c2:#e0559a; --c3:#7a2f9a; --c4:#3f7a45; --c5:#b5653a }
.vf i { position:absolute; display:block }
.vf-t, .vf-b { left:0; right:0; height:var(--vf-w,10px) } .vf-t { top:0 } .vf-b { bottom:0 }
.vf-l, .vf-r { top:0; bottom:0; width:var(--vf-w,10px) } .vf-l { left:0 } .vf-r { right:0 }
/* mix: xadrez colorido em cima e embaixo, listras diagonais nas laterais */
.vf-mix .vf-t, .vf-mix .vf-b { background:repeating-conic-gradient(var(--c1) 0 25%, var(--c2) 0 50%, var(--c3) 0 75%, var(--c5) 0 100%) 0 0 / calc(var(--vf-w,10px) * 2) calc(var(--vf-w,10px) * 2) }
.vf-mix .vf-l, .vf-mix .vf-r { background:repeating-linear-gradient(45deg, var(--c1) 0 6px, var(--c3) 6px 12px, var(--c4) 12px 18px, var(--c2) 18px 24px) }
.vf-stripes i { background:repeating-linear-gradient(45deg, var(--c1) 0 6px, var(--c2) 6px 12px, var(--c3) 12px 18px, var(--c4) 18px 24px, var(--c5) 24px 30px) }
.vf-dots i { background:radial-gradient(circle at 50% 50%, var(--c1) 0 28%, transparent 30%) 0 0 / 8px 8px, radial-gradient(circle at 50% 50%, var(--c2) 0 22%, transparent 24%) 4px 4px / 8px 8px, var(--c3) }
.vf-checker i { background:repeating-conic-gradient(var(--c1) 0 25%, var(--c3) 0 50%) 0 0 / calc(var(--vf-w,10px) * 2) calc(var(--vf-w,10px) * 2) }
html.dark .vf { --c3:#a24bc0 }
</style>
