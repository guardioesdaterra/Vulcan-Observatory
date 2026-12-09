<template>
  <div v-if="show" class="orn" aria-hidden="true">
    <i class="orn-cloud oc1" :style="cloudStyle" />
    <i class="orn-cloud oc2" :style="cloudStyle" />
    <i class="orn-cloud oc3" :style="cloudStyle" />
    <div class="orn-fall left"><i :style="fallStyle" /></div>
    <div class="orn-fall right"><i :style="fallStyle" /></div>
    <div class="orn-forest" :style="forestStyle" />
  </div>
</template>

<script setup lang="ts">
// Ornamentos fixos em pixel art nas bordas da viewport: nuvens em cima,
// cachoeiras nas laterais, floresta embaixo. Tudo decorativo: pointer-events
// none, só transform nas animações, escondido no mapa e reduzido no mobile.
const route = useRoute()
const show = computed(() => !route.path.startsWith('/mapa'))
const base = useRuntimeConfig().app.baseURL.replace(/\/$/, '')
const px = 'image-rendering:pixelated;'
const cloudStyle = `background-image:url(${base}/ornaments/cloud.png);${px}`
const fallStyle = `background-image:url(${base}/ornaments/waterfall.png);${px}`
const forestStyle = `background-image:url(${base}/ornaments/pine.png);${px}`
</script>

<style>
.orn { position:fixed; inset:0; z-index:40; pointer-events:none; overflow:hidden }
.orn i { display:block }
.orn-cloud { position:absolute; left:0; top:12px; width:88px; height:36px; background-size:100% 100%; background-repeat:no-repeat; opacity:.75; transform:translateX(-120px); animation:ornDrift linear infinite }
.orn-cloud.oc1 { animation-duration:96s }
.orn-cloud.oc2 { top:56px; width:66px; height:27px; opacity:.55; animation-duration:130s; animation-delay:-48s }
.orn-cloud.oc3 { top:100px; width:52px; height:21px; opacity:.4; animation-duration:170s; animation-delay:-110s }
@keyframes ornDrift { from { transform:translateX(-120px) } to { transform:translateX(100vw) } }
.orn-fall { position:absolute; top:96px; bottom:calc(84px + var(--dock-h)); width:40px; overflow:hidden; opacity:.5 }
.orn-fall.left { left:0 }
.orn-fall.right { right:0 }
.orn-fall i { position:absolute; left:0; right:0; top:-96px; bottom:0; background-repeat:repeat-y; background-size:40px 96px; animation:ornFlow 2.8s linear infinite }
.orn-fall.right i { animation-duration:3.4s }
@keyframes ornFlow { to { transform:translateY(96px) } }
.orn-forest { position:absolute; left:0; right:0; bottom:var(--dock-h); height:56px; background-repeat:repeat-x; background-position:bottom left; background-size:44px 58px; opacity:.85 }
html.dark .orn-cloud { opacity:.55 }
html.dark .orn-fall { opacity:.4 }
html.dark .orn-forest { opacity:.7 }
@media (max-width:767px) {
  .orn-fall, .orn-forest, .orn-cloud.oc2, .orn-cloud.oc3 { display:none }
  .orn-cloud.oc1 { width:64px; height:26px; opacity:.5; animation-duration:120s }
}
@media (prefers-reduced-motion:reduce) { .orn-cloud, .orn-fall i { animation:none } .orn-cloud { transform:none; left:12px } }
</style>
