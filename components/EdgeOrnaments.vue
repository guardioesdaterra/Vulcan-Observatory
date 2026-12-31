<template>
  <div v-if="show" class="orn" :data-quiet-library="route.meta.quietLibraryOrnaments || undefined" :class="[cloudPos === 'top' ? 'cl-top' : 'cl-bot', { nowolf: !wolfOn, nosway: !swayOn, noclouds: !cloudsOn, 'orn-off': off }]" :style="orn_vars">
    <i class="orn-cloud oc1" :style="nuvem" aria-hidden="true" />
    <i class="orn-cloud oc2" :style="cloud2Style" aria-hidden="true" />
    <i class="orn-cloud oc3" :style="nuvem" aria-hidden="true" />
    <i class="orn-cloud oc4" :style="nuvem" aria-hidden="true" />
    <button v-if="sp.casc_a" type="button" class="orn-peg-hit a" :aria-label="t('Abrir o guia de cachoeiras da região')" @click="abrirGuia()" @focus="hint = 'a'; fimDaDica()" @blur="hint = ''" @mouseenter="hint = 'a'; fimDaDica()" @mouseleave="hint = ''" />
    <i v-if="sp.casc_a" class="orn-peg casc a deco" :style="casc1" aria-hidden="true" />
    <i v-if="sp.grove_a" class="orn-peg grove a" :style="grove2" aria-hidden="true" />
    <button v-if="sp.casc_b" type="button" class="orn-peg-hit b" :aria-label="t('Abrir o guia de cachoeiras da região')" @click="abrirGuia()" @focus="hint = 'b'; fimDaDica()" @blur="hint = ''" @mouseenter="hint = 'b'; fimDaDica()" @mouseleave="hint = ''" />
    <i v-if="sp.casc_b" class="orn-peg casc b deco" :style="casc2" aria-hidden="true" />
    <i v-if="sp.grove_b" class="orn-peg grove b" :style="grove1" aria-hidden="true" />
    <i v-if="wolfOn" class="orn-peg lobo" :style="loboS" aria-hidden="true" />
    <i v-if="sp.serra" class="orn-peg serra" :style="serraS" aria-hidden="true" />
  </div>
  <button v-if="show && !isVideos && !route.meta.quietLibraryOrnaments" type="button" class="casc-mini" :class="{ on: off }" :aria-label="t('Abrir o guia de cachoeiras da região')" @click="guide = true"><i class="casc-mini-ico" aria-hidden="true" /><span class="casc-mini-txt">{{ t('Cachoeiras') }}</span></button>
  <span v-if="hint && show && !route.meta.quietLibraryOrnaments" class="casc-hint" :class="hint" aria-hidden="true">{{ t('Ver as cachoeiras da região') }}</span>
  <button v-if="tipOn && show && !off && !isVideos && !route.meta.quietLibraryOrnaments" type="button" class="casc-tip" :class="tipLado" :aria-label="t('Abrir o guia de cachoeiras da região')" @click="abrirGuia()"><span :key="tipIdx" class="casc-tip-txt">{{ t(tips[tipIdx]) }}</span></button>
</template>

<script setup lang="ts">
// Ornamentos fixos em pixel art: sprites desenhados pelo usuário (8-bit, grade de
// pixels) pendurados nas margens laterais de 48px — fundos transparentes (sem caixas),
// bosques balançando suave, nuvens em deriva no topo e o lobo-guará cruzando a base
// da tela de tempos em tempos. Só transform/opacity, pointer-events none, fora do
// mapa, reduzido no mobile.
const route = useRoute()
const { t } = useLocale()
const guide = useState<boolean>('vo-casc-guide', () => false)
const hint = ref('')
// Dicas rotativas ao redor das cachoeiras: aparecem sozinhas depois do carregamento,
// alternam lado e texto a cada ~5s, e somem de vez na primeira interação (toque,
// clique, foco ou hover nas cachoeiras, ou abrir o guia). A marca fica no
// localStorage para não voltar na próxima visita.
const tips = [
  'Toque na cachoeira abre o guia',
  'Estas quedas levam ao guia da região',
  'O guia lista cachoeiras cidade por cidade',
]
const TIP_KEY = 'vo-casc-tip'
const tipOn = ref(false)
const tipIdx = ref(0)
const tipLado = ref<'a' | 'b'>('a')
let tipTimer: ReturnType<typeof setInterval> | null = null
let tipEntra: ReturnType<typeof setTimeout> | null = null
function fimDaDica() {
  if (tipTimer) { clearInterval(tipTimer); tipTimer = null }
  tipOn.value = false
  try { localStorage.setItem(TIP_KEY, '1') } catch {}
}
const abrirGuia = () => { guide.value = true; fimDaDica() }
// No mobile (<=767px) a página é full-bleed: rolado além do hero, o sprite fixo
// cobriria texto e botões. As cachoeiras saem de cena suavemente e voltam ao
// topo; o guia abre pelo toque nelas quando visíveis.
const off = ref(false)
const onScroll = () => { off.value = window.scrollY > window.innerHeight * 0.72 }
onMounted(() => {
  onScroll()
  addEventListener('scroll', onScroll, { passive: true })
  let jaViu = false
  try { jaViu = localStorage.getItem(TIP_KEY) === '1' } catch {}
  if (jaViu) return
  const reduz = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  tipEntra = setTimeout(() => {
    tipOn.value = true
    if (!reduz) tipTimer = setInterval(() => {
      tipIdx.value = (tipIdx.value + 1) % tips.length
      tipLado.value = tipLado.value === 'a' ? 'b' : 'a'
    }, 5200)
  }, 2800)
})
onBeforeUnmount(() => {
  removeEventListener('scroll', onScroll)
  if (tipEntra) { clearTimeout(tipEntra); tipEntra = null }
  if (tipTimer) { clearInterval(tipTimer); tipTimer = null }
})
watch(guide, (v) => { if (v) fimDaDica() })
const site = useSiteConfig()
const oc = computed(() => site.value.ornaments || {})
const show = computed(() => !/^\/(?:mapa|pessoa|curriculo)(?:\/|$)/.test(route.path) && oc.value.enabled !== false)
// Nas páginas de vídeos o player inline fica no canto inferior esquerdo em telas
// estreitas; o atalho flutuante do guia cobriria os controles.
const isVideos = computed(() => /^\/videos(?:\/|$)/.test(route.path))
const sp = computed(() => ({ casc_a: true, casc_b: true, grove_a: true, grove_b: true, serra: true, ...(oc.value.sprites || {}) }))
const cloudPos = computed(() => oc.value.place?.clouds || 'bottom')
const wolfOn = computed(() => oc.value.wolf?.on !== false)
const swayOn = computed(() => oc.value.sway?.on !== false)
const cloudsOn = computed(() => oc.value.clouds?.on !== false)
const orn_vars = computed(() => {
  const o: any = oc.value, v: Record<string, string> = {}
  if (o.wolf?.speed_s) v['--wolf-s'] = o.wolf.speed_s + 's'
  v['--peg'] = Math.round(72 * (o.size?.peg || 1)) + 'px'
  v['--casc'] = Math.round(110 * (o.size?.casc || 1)) + 'px'
  v['--casc-bleed'] = Math.round(39 * (o.size?.casc_bleed ?? 1)) + '%'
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
.orn-peg.casc { top:auto; bottom:0; width:var(--casc,110px); height:var(--casc,110px) }
.orn-peg.grove { top:auto; bottom:2px; width:40px; height:40px }
.orn-peg.casc.a { left:calc(var(--casc,110px) * var(--casc-bleed,39%) / -100%); right:auto }
/* O sprite da cachoeira e um quadrado: sem mascara a arte termina em linha reta no
   meio da agua e no alto do rochedo. A mascara dissolve a borda de dentro e o topo,
   entao a agua sai do canto de baixo curvando para dentro, sem corte reto. */
.orn-peg.casc.a { -webkit-mask-image:radial-gradient(ellipse 82% 96% at 39% 100%, #000 34%, rgba(0,0,0,.9) 58%, transparent 94%); mask-image:radial-gradient(ellipse 82% 96% at 39% 100%, #000 34%, rgba(0,0,0,.9) 58%, transparent 94%) }
.orn-peg.grove.a { right:6px }
.orn-peg.casc.b { right:calc(var(--casc,110px) * var(--casc-bleed,39%) / -100%); left:auto }
.orn-peg.casc.b { -webkit-mask-image:radial-gradient(ellipse 82% 96% at 61% 100%, #000 34%, rgba(0,0,0,.9) 58%, transparent 94%); mask-image:radial-gradient(ellipse 82% 96% at 61% 100%, #000 34%, rgba(0,0,0,.9) 58%, transparent 94%) }
.orn-peg.grove.b { left:6px }
.orn-peg.casc { animation:cascFlow .8s steps(1) infinite }
/* as cachoeiras abrem o guia: clicáveis, crescem no hover/foco e mostram o convite */
/* cachoeira: arte (.deco, atrás do conteúdo) separada do botão de toque
   (.orn-peg-hit, transparente, só sobre a faixa visível do sprite) */
.orn-peg.casc { transition:transform .35s var(--ease, ease), opacity .3s ease; pointer-events:none }
.orn-peg.casc.a { transform-origin:65% 100% }
.orn-peg.casc.b { transform-origin:35% 100% }
.orn-peg-hit { position:absolute; top:auto; bottom:0; padding:0; border:0; background:none; cursor:pointer; pointer-events:auto; width:calc(var(--casc,110px) * (100% - var(--casc-bleed,39%)) / 100%); height:var(--casc,110px) }
.orn-peg-hit.a { left:0 } .orn-peg-hit.b { right:0 }
.orn-peg-hit:focus-visible { outline:2px solid transparent }
.orn-peg-hit:hover + .orn-peg.casc, .orn-peg-hit:focus-visible + .orn-peg.casc { transform:scale(1.55) }
.orn-peg-hit:focus-visible + .orn-peg.casc { filter:drop-shadow(0 0 4px var(--acc, #ff4b1f)) drop-shadow(0 0 1px var(--acc, #ff4b1f)) }
.casc-mini { position:fixed; z-index:80; left:12px; bottom:calc(84px + env(safe-area-inset-bottom,0px)); display:inline-flex; align-items:center; padding:9px 15px; border-radius:99px; background:rgba(255,255,255,.62); color:#171210; border:1px solid rgba(255,255,255,.7); -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px); box-shadow:0 8px 26px rgba(0,0,0,.28); font:500 .68rem/1 var(--sans); letter-spacing:.12em; text-transform:uppercase; cursor:pointer; opacity:0; visibility:hidden; transform:translateY(6px); transition:opacity .3s ease, transform .3s ease, visibility 0s linear .3s }
.casc-mini.on { opacity:1; visibility:visible; transform:none; transition:opacity .3s ease .12s, transform .3s ease .12s }
.casc-mini:focus-visible { outline:2px solid var(--acc, #ff4b1f); outline-offset:2px }
html.dark .casc-mini { background:rgba(0,0,0,.58); color:#f5efe8; border-color:rgba(255,255,255,.16) }
@media (min-width:768px) { .casc-mini { display:none } }
.casc-mini-ico { display:none }
/* No celular o atalho das cachoeiras vira botao redondo so com icone: deixa de cobrir texto */
@media (max-width:767px) {
  .casc-mini { width:46px; height:46px; padding:0; border-radius:50%; justify-content:center; left:12px }
  .casc-mini-txt { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap }
  .casc-mini-ico { display:block; width:22px; height:22px; background:currentColor; -webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 2.2c3.7 4.5 6.7 8.2 6.7 11.6a6.7 6.7 0 0 1-13.4 0C5.3 10.4 8.3 6.7 12 2.2Z'/></svg>") center/contain no-repeat; mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 2.2c3.7 4.5 6.7 8.2 6.7 11.6a6.7 6.7 0 0 1-13.4 0C5.3 10.4 8.3 6.7 12 2.2Z'/></svg>") center/contain no-repeat }
}
.casc-hint { position:fixed; z-index:80; bottom:14px; white-space:nowrap; pointer-events:none; padding:9px 15px; border-radius:99px; background:rgba(255,255,255,.62); color:#171210; border:1px solid rgba(255,255,255,.7); -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px); box-shadow:0 8px 26px rgba(0,0,0,.28); font:500 .68rem/1 var(--sans); letter-spacing:.12em; text-transform:uppercase; animation:cascHint .3s var(--ease, ease) }
.casc-hint.a { left:calc(var(--casc,110px) + 30px) }
.casc-hint.b { right:calc(var(--casc,110px) + 30px) }
@keyframes cascHint { from { opacity:0; transform:translateY(6px) } }
html.dark .casc-hint { background:rgba(0,0,0,.58); color:#f5efe8; border-color:rgba(255,255,255,.16) }
/* dicas rotativas: mesmo traço do convite do hover, mas clicáveis e com troca de
   texto; aparecem depois do carregamento e param na primeira interação */
.casc-tip { position:fixed; z-index:81; bottom:14px; pointer-events:auto; cursor:pointer; padding:9px 15px; border-radius:99px; background:rgba(255,255,255,.62); color:#171210; border:1px solid rgba(255,255,255,.7); -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px); box-shadow:0 8px 26px rgba(0,0,0,.28); font:500 .68rem/1 var(--sans); letter-spacing:.12em; text-transform:uppercase; animation:cascHint .4s var(--ease, ease) }
.casc-tip.a { left:calc(var(--casc,110px) + 30px) }
.casc-tip.b { right:calc(var(--casc,110px) + 30px) }
.casc-tip-txt { display:inline-block; animation:cascTipIn .45s var(--ease, ease) }
.casc-tip:hover { background:rgba(255,255,255,.78) }
.casc-tip:focus-visible { outline:2px solid var(--acc, #ff4b1f); outline-offset:2px }
html.dark .casc-tip { background:rgba(0,0,0,.58); color:#f5efe8; border-color:rgba(255,255,255,.16) }
html.dark .casc-tip:hover { background:rgba(0,0,0,.72) }
@keyframes cascTipIn { from { opacity:0; transform:translateY(4px) } }
@media (max-width:800px) { /* no celular a faixa livre fica entre o cartao do hero e a barra inferior: a pilula ocupa essa linha, inteira, em vez de subir por cima do cartao */ .casc-tip { bottom:calc(var(--dock-h, 0px) + 12px + env(safe-area-inset-bottom, 0px)); left:18px; right:18px; text-align:center } .casc-tip.a, .casc-tip.b { left:18px; right:18px } }
@media (prefers-reduced-motion: reduce) { .casc-tip, .casc-tip-txt { animation:none } }
@media (max-width:800px) { .casc-hint { bottom:calc(var(--dock-h, 0px) + var(--casc,110px) + 10px + env(safe-area-inset-bottom, 0px)) } .casc-hint.a { left:18px } .casc-hint.b { right:18px } }
@keyframes cascFlow { 0% { background-image:var(--f1) } 50% { background-image:var(--f2) } }
@media (prefers-reduced-motion: reduce) { .orn-peg.casc { animation:none } }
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
@media (max-width:1150px) { .orn .orn-peg.grove, .orn .orn-peg.lobo, .orn .orn-peg.serra { display:none } }
@media (max-width:767px) {
  .orn-off .orn-peg.casc { opacity:0; visibility:hidden }
  .orn-off .orn-peg-hit { pointer-events:none; visibility:hidden }
  /* no celular o cartão do hero cobre o centro do sprite: o toque fica em L —
     faixa da borda + faixa abaixo do cartão, nunca por cima dos controles */
  .orn .orn-peg-hit { height:calc(var(--casc,110px) + 6px) }
  .orn-peg-hit.a { clip-path:polygon(0 0, 21% 0, 21% 77%, 100% 77%, 100% 100%, 0 100%) }
  .orn-peg-hit.b { clip-path:polygon(79% 0, 100% 0, 100% 100%, 0 100%, 0 77%, 79% 77%) }
  .orn-cloud.oc2, .orn-cloud.oc3 { display:none }
  .orn-cloud.oc1 { width:64px; height:32px; opacity:.5; animation-duration:120s }
}
@media (prefers-reduced-motion:reduce) {
  .orn-cloud { animation:none; transform:none; left:12px }
  .orn-peg.lobo, .orn-peg.grove { animation:none; transform:none }
  .orn-peg.lobo { left:0; bottom:10px }
}
@media (max-width: 800px) {
  .orn[data-quiet-library] :is(.orn-peg.casc,.orn-peg-hit) { display:none }
}
</style>
