<template>
  <div v-if="show" class="orn" :class="[cloudPos === 'top' ? 'cl-top' : 'cl-bot', flowerPos === 'bottom' ? 'fl-bot' : 'fl-top', { nowolf: !wolfOn, nosway: !swayOn, noclouds: !cloudsOn }]" :style="orn_vars" aria-hidden="true">
    <i class="orn-cloud oc1" :style="nuvem" />
    <i class="orn-cloud oc2" :style="cloud2Style" />
    <i class="orn-cloud oc3" :style="nuvem" />
    <i class="orn-cloud oc4" :style="nuvem" />
    <i v-if="sp.casc_a" class="orn-peg casc a" :style="casc1" />
    <i v-if="sp.grove_a" class="orn-peg grove a" :style="grove2" />
    <i v-if="sp.casc_b" class="orn-peg casc b" :style="casc2" />
    <i v-if="sp.grove_b" class="orn-peg grove b" :style="grove1" />
    <template v-if="sp.ipe"><i v-for="(f, n) in FLOWERS" :key="n" class="orn-flw" :style="flowerStyle(f)" /></template>
    <i v-if="wolfOn" class="orn-peg lobo" :style="loboS" />
    <i v-if="sp.serra" class="orn-peg serra" :style="serraS" />
  </div>
</template>

<script setup lang="ts">
// Ornamentos fixos em pixel art: sprites desenhados pelo usuário (8-bit, grade de
// pixels) pendurados nas margens laterais de 48px — fundos transparentes (sem caixas),
// bosques balançando suave, nuvens em deriva no topo e o lobo-guará cruzando a base
// da tela de tempos em tempos. Só transform/opacity, pointer-events none, fora do
// mapa, reduzido no mobile.
const route = useRoute()
const site = useSiteConfig()
const oc = computed(() => site.value.ornaments || {})
const show = computed(() => !route.path.startsWith('/mapa') && oc.value.enabled !== false)
const sp = computed(() => ({ casc_a: true, casc_b: true, grove_a: true, grove_b: true, ipe: true, serra: true, ...(oc.value.sprites || {}) }))
const cloudPos = computed(() => oc.value.place?.clouds || 'bottom')
const flowerPos = computed(() => oc.value.place?.flowers || 'bottom')
const wolfOn = computed(() => oc.value.wolf?.on !== false)
const swayOn = computed(() => oc.value.sway?.on !== false)
const cloudsOn = computed(() => oc.value.clouds?.on !== false)
const orn_vars = computed(() => {
  const o: any = oc.value, v: Record<string, string> = {}
  if (o.wolf?.speed_s) v['--wolf-s'] = o.wolf.speed_s + 's'
  v['--peg'] = Math.round(72 * (o.size?.peg || 1)) + 'px'
  v['--casc'] = Math.round(200 * (o.size?.casc || 1)) + 'px'
  v['--casc-bleed'] = Math.round(18 * (o.size?.casc_bleed ?? 1)) + '%'
  v['--wolf-w'] = Math.round(84 * (o.size?.wolf || 1)) + 'px'
  return v
})
const base = useRuntimeConfig().app.baseURL.replace(/\/$/, '')
const px = 'image-rendering:pixelated;'
const u = (n: string) => `background-image:url(${base}/ornaments/user/${n}.svg);${px}`
const nuvem = u('nuvem')
const cloud2Style = `background-image:url(${base}/ornaments/cloud2.png);${px}`
const fr = (a: string, b: string) => `--f1:url(${base}/ornaments/user/${a}.svg);--f2:url(${base}/ornaments/user/${b}.svg);background-image:var(--f1);${px}`
const casc1 = fr('cachoeira-1', 'cachoeira-1-b')
const casc2 = fr('cachoeira-2', 'cachoeira-2-b')
const grove1 = u('bosque-1')
const grove2 = u('bosque-2')
const loboS = u('lobo')
// Flores variadas: espécie (arquivo), posição horizontal %, altura do topo px, tamanho relativo e giro; sem repetir o mesmo desenho em sequência.
const FLOWERS = [
  { f: 'flor-3', x: 6, t: 12, k: .5, w: 16, h: 16, r: -8 }, { f: 'flor-1', x: 11, t: 34, k: .26, w: 15, h: 15, r: 12 }, { f: 'flor-7', x: 17, t: 10, k: .34, w: 11, h: 16, r: 6 },
  { f: 'flor-2', x: 24, t: 26, k: .3, w: 15, h: 15, r: 0 }, { f: 'flor-8', x: 31, t: 8, k: .55, w: 16, h: 16, r: 4 }, { f: 'flor-5', x: 39, t: 30, k: .36, w: 17, h: 17, r: 20 },
  { f: 'flor-4', x: 46, t: 12, k: .44, w: 16, h: 16, r: -6 }, { f: 'flor-9', x: 53, t: 38, k: .24, w: 15, h: 15, r: 15 }, { f: 'flor-6', x: 60, t: 10, k: .36, w: 11, h: 16, r: -10 },
  { f: 'flor-10', x: 68, t: 28, k: .5, w: 16, h: 16, r: 7 }, { f: 'flor-2', x: 75, t: 12, k: .22, w: 15, h: 15, r: 25 }, { f: 'flor-1', x: 81, t: 36, k: .42, w: 15, h: 15, r: -14 },
  { f: 'flor-7', x: 87, t: 9, k: .4, w: 11, h: 16, r: -4 }, { f: 'flor-3', x: 93, t: 30, k: .3, w: 16, h: 16, r: 10 },
]
const flowerStyle = (f: any) => `left:${f.x}%;--ft:${f.t}px;width:calc(var(--peg,72px) * ${f.k});height:calc(var(--peg,72px) * ${(f.k * f.h / f.w).toFixed(3)});transform:rotate(${f.r}deg);background-image:url(${base}/ornaments/user/${f.f}.svg);${px}`
const ipeS = u('ipe')
const serraS = u('serra')
</script>

<style>
.orn { position:fixed; inset:0; z-index:0; pointer-events:none; overflow:hidden }
.orn i { display:block; background-repeat:no-repeat; background-size:100% 100% }
.orn-cloud { position:absolute; left:0; top:12px; width:88px; height:44px; opacity:.75; transform:translateX(-120px); animation:ornDrift linear infinite }
.orn-cloud.oc1 { animation-duration:96s }
.orn-cloud.oc2 { top:56px; width:72px; height:28px; opacity:.55; animation-duration:130s; animation-delay:-48s }
.orn-cloud.oc3 { top:100px; width:52px; height:26px; opacity:.4; animation-duration:170s; animation-delay:-110s }
@keyframes ornDrift { from { transform:translateX(-120px) } to { transform:translateX(100vw) } }
/* vinhetas nas margens de 48px: nunca tocam o conteúdo (padding do site >= 51px) */
.orn-peg { position:absolute; width:var(--peg,72px); height:var(--peg,72px); opacity:.88 }
.orn-peg.casc { top:auto; bottom:0; width:var(--casc,200px); height:var(--casc,200px) }
.orn-peg.casc.a { left:calc(var(--casc,200px) * var(--casc-bleed,18%) / -100%); right:auto }
.orn-peg.grove.a { right:calc(var(--casc,200px) * .72); top:auto; bottom:0 }
.orn-peg.casc.b { right:calc(var(--casc,200px) * var(--casc-bleed,18%) / -100%); left:auto }
.orn-peg.grove.b { left:calc(var(--casc,200px) * .72); top:auto; bottom:0 }
/* flor de ipê: pequena, ao pé da araucária, lendo como flor do bosque */
.orn-flw { position:absolute; top:var(--ft,14px); opacity:.92; background-size:100% 100%; background-repeat:no-repeat; animation:flwSway 6s ease-in-out infinite alternate; transform-origin:50% 100% }
@keyframes flwSway { from { translate:0 0 } to { translate:0 2px } }
.orn.fl-bot .orn-flw { top:auto; bottom:calc(var(--ft,14px) * .35 - 2px); transform-origin:50% 100% }
@media (max-width:1150px) { .orn.fl-bot .orn-flw { bottom:calc(var(--ft,14px) * .12) } }
.orn-peg.casc { animation:cascFlow .8s steps(1) infinite }
@keyframes cascFlow { 0% { background-image:var(--f1) } 50% { background-image:var(--f2) } }
@media (prefers-reduced-motion: reduce) { .orn-peg.casc, .orn-flw { animation:none } }
.orn.cl-bot .orn-cloud { top:auto; bottom:90px }
.orn.cl-bot .orn-cloud.oc2 { bottom:132px }
.orn.cl-bot .orn-cloud.oc3 { bottom:176px }
.orn.cl-bot .orn-cloud.oc4 { bottom:60px }
.orn-cloud.oc4 { width:64px; height:32px; opacity:.5; animation-duration:150s; animation-delay:-80s }
/* lobo-guará: atravessa a base da tela a cada minuto, em transform puro */
.orn-peg.lobo { left:0; top:auto; bottom:10px; width:var(--wolf-w,84px); height:calc(var(--wolf-w,84px) * .93); transform:translateX(-20vw); animation:loboRun var(--wolf-s,64s) linear infinite }
@keyframes loboRun {
  0% { transform:translate(-20vw,0) }
  24% { transform:translate(18vw,-4px) }
  48% { transform:translate(52vw,0) }
  74% { transform:translate(84vw,-4px) }
  100% { transform:translate(120vw,0) }
}
/* bosques: balanço quase imperceptível, como vento */
.orn.nosway .orn-peg.grove { animation:none }
.orn.noclouds .orn-cloud { display:none }
.orn-peg.grove { transform-origin:50% 100%; animation:groveSway 8s ease-in-out infinite alternate }
.orn-peg.grove.b { animation-duration:10.5s; animation-delay:-4s }
@keyframes groveSway { from { transform:rotate(-1.1deg) } to { transform:rotate(1.1deg) } }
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
@media (prefers-reduced-motion:reduce) {
  .orn-cloud { animation:none; transform:none; left:12px }
  .orn-peg.lobo, .orn-peg.grove { animation:none; transform:none }
  .orn-peg.lobo { left:0; bottom:10px }
}
</style>
