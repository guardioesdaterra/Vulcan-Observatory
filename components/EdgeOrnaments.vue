<template>
  <div v-if="show" class="orn" aria-hidden="true">
    <i class="orn-cloud oc1" :style="cloudStyle" />
    <i class="orn-cloud oc2" :style="cloud2Style" />
    <i class="orn-cloud oc3" :style="cloudStyle" />
    <i class="orn-peg cascade a" :style="cascAStyle" />
    <i class="orn-peg grove a" :style="groveAStyle" />
    <i class="orn-peg cascade b" :style="cascBStyle" />
    <i class="orn-peg grove b" :style="groveBStyle" />
  </div>
</template>

<script setup lang="ts">
// Ornamentos fixos em pixel art: vinhetas compostas à mão (cachoeira curta com
// rochas, samambaias, poço e flores; bosques esparsos variados) nas margens
// laterais de 48px, nuvens no topo. Só sprites pré-renderizados, animação só de
// transform nas nuvens, pointer-events none, fora do mapa, reduzido no mobile.
const route = useRoute()
const show = computed(() => !route.path.startsWith('/mapa'))
const base = useRuntimeConfig().app.baseURL.replace(/\/$/, '')
const px = 'image-rendering:pixelated;'
const cloudStyle = `background-image:url(${base}/ornaments/cloud.png);${px}`
const cloud2Style = `background-image:url(${base}/ornaments/cloud2.png);${px}`
const cascAStyle = `background-image:url(${base}/ornaments/cascade-a.png);${px}`
const cascBStyle = `background-image:url(${base}/ornaments/cascade-b.png);${px}`
const groveAStyle = `background-image:url(${base}/ornaments/grove-a.png);${px}`
const groveBStyle = `background-image:url(${base}/ornaments/grove-b.png);${px}`
</script>

<style>
.orn { position:fixed; inset:0; z-index:40; pointer-events:none; overflow:hidden }
.orn i { display:block; background-repeat:no-repeat; background-size:100% 100% }
.orn-cloud { position:absolute; left:0; top:12px; width:88px; height:36px; opacity:.75; transform:translateX(-120px); animation:ornDrift linear infinite }
.orn-cloud.oc1 { animation-duration:96s }
.orn-cloud.oc2 { top:56px; width:72px; height:28px; opacity:.55; animation-duration:130s; animation-delay:-48s }
.orn-cloud.oc3 { top:100px; width:52px; height:21px; opacity:.4; animation-duration:170s; animation-delay:-110s }
@keyframes ornDrift { from { transform:translateX(-120px) } to { transform:translateX(100vw) } }
/* vinhetas nas margens de 48px: nunca tocam o conteúdo (padding do site >= 51px) */
.orn-peg { position:absolute; width:48px; opacity:.85 }
.orn-peg.cascade { height:126px }
.orn-peg.grove { height:40px; width:52px }
.orn-peg.cascade.a { left:0; top:22% }
.orn-peg.grove.a { right:0; top:16% }
.orn-peg.cascade.b { right:0; top:58% }
.orn-peg.grove.b { left:0; top:66% }
html.dark .orn-peg { opacity:.6 }
html.dark .orn-cloud { opacity:.55 }
@media (max-width:1150px) { .orn .orn-peg { display:none } }
@media (max-width:767px) {
  .orn-cloud.oc2, .orn-cloud.oc3 { display:none }
  .orn-cloud.oc1 { width:64px; height:26px; opacity:.5; animation-duration:120s }
}
@media (prefers-reduced-motion:reduce) { .orn-cloud { animation:none; transform:none; left:12px } }
</style>
