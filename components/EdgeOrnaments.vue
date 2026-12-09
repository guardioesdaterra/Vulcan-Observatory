<template>
  <div v-if="show" class="orn" aria-hidden="true">
    <i class="orn-cloud oc1" :style="nuvem" />
    <i class="orn-cloud oc2" :style="cloud2Style" />
    <i class="orn-cloud oc3" :style="nuvem" />
    <i class="orn-peg casc a" :style="casc1" />
    <i class="orn-peg grove a" :style="grove2" />
    <i class="orn-peg casc b" :style="casc2" />
    <i class="orn-peg grove b" :style="grove1" />
    <i class="orn-peg ipe" :style="ipeS" />
    <i class="orn-peg lobo" :style="loboS" />
    <i class="orn-peg serra" :style="serraS" />
  </div>
</template>

<script setup lang="ts">
// Ornamentos fixos em pixel art: sprites desenhados pelo usuário (8-bit, grade de
// pixels, 12 cores) pendurados nas margens laterais de 48px — cachoeiras curtas,
// bosques variados (pinheiro, araucária), um lobo-guará raro junto ao bosque e a
// serra ao longe; nuvens em deriva no topo. Só sprites pré-renderizados, animação
// só de transform nas nuvens, pointer-events none, fora do mapa, reduzido no mobile.
const route = useRoute()
const show = computed(() => !route.path.startsWith('/mapa'))
const base = useRuntimeConfig().app.baseURL.replace(/\/$/, '')
const px = 'image-rendering:pixelated;'
const u = (n: string) => `background-image:url(${base}/ornaments/user/${n}.svg);${px}`
const nuvem = u('nuvem')
const cloud2Style = `background-image:url(${base}/ornaments/cloud2.png);${px}`
const casc1 = u('cachoeira-1')
const casc2 = u('cachoeira-2')
const grove1 = u('bosque-1')
const grove2 = u('bosque-2')
const loboS = u('lobo')
const ipeS = u('ipe')
const serraS = u('serra')
</script>

<style>
.orn { position:fixed; inset:0; z-index:50; pointer-events:none; overflow:hidden }
.orn i { display:block; background-repeat:no-repeat; background-size:100% 100% }
.orn-cloud { position:absolute; left:0; top:12px; width:88px; height:44px; opacity:.75; transform:translateX(-120px); animation:ornDrift linear infinite }
.orn-cloud.oc1 { animation-duration:96s }
.orn-cloud.oc2 { top:56px; width:72px; height:28px; opacity:.55; animation-duration:130s; animation-delay:-48s }
.orn-cloud.oc3 { top:100px; width:52px; height:26px; opacity:.4; animation-duration:170s; animation-delay:-110s }
@keyframes ornDrift { from { transform:translateX(-120px) } to { transform:translateX(100vw) } }
/* vinhetas nas margens de 48px: nunca tocam o conteúdo (padding do site >= 51px) */
.orn-peg { position:absolute; width:48px; height:48px; opacity:.85 }
.orn-peg.casc.a { left:0; top:20% }
.orn-peg.grove.a { right:0; top:15% }
.orn-peg.casc.b { right:0; top:38% }
.orn-peg.grove.b { left:0; top:62% }
/* flor de ipê: pequena, ao pé da araucária, lendo como flor do bosque */
.orn-peg.ipe { right:0; top:calc(15% + 56px); width:28px; height:28px }
/* lobo-guará: aparição rara ao pé do bosque esquerdo */
.orn-peg.lobo { left:0; top:calc(62% + 58px); height:44px }
/* serra distante: discreta, tom baixo, na margem esquerda entre cascata e bosque */
.orn-peg.serra { left:0; top:40%; width:48px; height:16px; opacity:.45 }
html.dark .orn-peg { opacity:.6 }
html.dark .orn-peg.serra { opacity:.35 }
html.dark .orn-cloud { opacity:.55 }
@media (max-width:1150px) { .orn .orn-peg { display:none } }
@media (max-width:767px) {
  .orn-cloud.oc2, .orn-cloud.oc3 { display:none }
  .orn-cloud.oc1 { width:64px; height:32px; opacity:.5; animation-duration:120s }
}
@media (prefers-reduced-motion:reduce) { .orn-cloud { animation:none; transform:none; left:12px } }
</style>
