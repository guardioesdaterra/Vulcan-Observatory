<template>
  <span ref="root" class="fs" :class="[{ open, below, big, frog }]" :style="{ '--hd': hopDelay }" @pointerenter="hover($event, true)" @pointerleave="hover($event, false)" @keydown.esc="close">
    <button type="button" class="fs-b" :aria-label="label" :aria-expanded="open" :aria-controls="uid" @click.stop="toggle" @focus="show">
      <span class="fs-i" :style="mask" aria-hidden="true" />
    </button>
    <span v-if="a" :id="uid" ref="card" class="fs-c" role="group" :aria-label="label" :style="{ '--sx': shift + 'px', '--fz': fz + 'px' }">
      <FaunaSize />
      <span v-if="mascot" class="fs-k mono">{{ t('Mascote do Vulcão') }}</span>
      <b class="fs-n display">{{ en ? a.nameEn : a.namePt }}</b>
      <i class="fs-s">{{ a.sci }}</i>
      <span class="fs-t"><u>{{ t('Onde') }}</u> {{ en ? a.whereEn : a.wherePt }}</span>
      <span v-if="a.statusPt" class="fs-t">{{ en ? a.statusEn : a.statusPt }}</span>
      <span class="fs-t fs-m">{{ en ? (a.artEn || '') : (a.artPt || '') }}</span>
      <span v-if="a.more" class="fs-t fs-m">{{ t('Outras fontes') }}: <template v-for="(m, i) in a.more" :key="m.url"><a :href="m.url" target="_blank" rel="noopener">{{ m.label }}</a><template v-if="i < a.more.length - 1"> · </template></template></span>
      <span class="fs-t fs-m"><a :href="'https://doi.org/' + a.doi" target="_blank" rel="noopener">{{ a.cite }}</a> · {{ t('Silhueta') }}: {{ a.artist }}, {{ a.license }}, <a href="https://www.phylopic.org" target="_blank" rel="noopener">PhyloPic</a></span>
    </span>
  </span>
</template>

<script setup lang="ts">
import { FAUNA } from '~/content/fauna'
const props = defineProps<{ id: string; big?: boolean }>()
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const a = computed(() => FAUNA[props.id])
const { fz } = useFaunaSize()
watch(fz, () => { if (open.value) place() })
const mascot = computed(() => props.id === 'lobo')
const frog = props.id === 'perereca' || props.id === 'scinax'
// Stagger: each frog silhouette gets its own start offset and period, from its id and its place on the page.
const hopDelay = (-((props.id.length * 1.7 + (useId().length % 7) * 0.9) % 5)).toFixed(2) + 's'
const base = useRuntimeConfig().app.baseURL
const uid = 'fs-' + props.id + '-' + useId()
const mask = computed(() => { const u = `url(${base}fauna/${a.value?.file})`; return { maskImage: u, WebkitMaskImage: u } })
const label = computed(() => a.value ? (en.value ? a.value.nameEn : a.value.namePt) + ', ' + a.value.sci : '')
const open = ref(false), below = ref(false), shift = ref(0)
const root = ref<HTMLElement>(), card = ref<HTMLElement>()
let pinned = false
function place() {
  nextTick(() => {
    const c = card.value, r = root.value
    if (!c || !r) return
    const rr = r.getBoundingClientRect(), w = c.offsetWidth, h = c.offsetHeight
    below.value = rr.top < h + 90
    const cx = rr.left + rr.width / 2, vw = document.documentElement.clientWidth, m = 12
    shift.value = Math.round(Math.max(m - (cx - w / 2), 0) - Math.max(cx + w / 2 - (vw - m), 0))
  })
}
function show() { open.value = true; place() }
function close() { open.value = false; pinned = false }
function toggle() { if (open.value && pinned) close(); else { pinned = true; show(); setTimeout(() => card.value?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60) } }
function hover(e: PointerEvent, on: boolean) { if (e.pointerType !== 'mouse') return; if (on) show(); else if (!pinned) open.value = false }
function outside(e: Event) { if (open.value && !root.value?.contains(e.target as Node)) close() }
function focusout(e: FocusEvent) { if (!root.value?.contains(e.relatedTarget as Node) && !pinned) open.value = false }
onMounted(() => { document.addEventListener('click', outside); root.value?.addEventListener('focusout', focusout) })
onBeforeUnmount(() => document.removeEventListener('click', outside))
</script>

<style scoped>
.fs { position:relative; display:inline-block; line-height:0; color:inherit }
.fs-b { all:unset; box-sizing:border-box; cursor:pointer; display:block; width:clamp(64px,7vw,96px); aspect-ratio:1.25; padding:6px; border-radius:12px }
.fs.big .fs-b { width:clamp(96px,11vw,150px) }
.fs-b:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.fs-i { display:block; width:100%; height:100%; background:currentColor; opacity:.5; mask-repeat:no-repeat; mask-position:center; mask-size:contain; -webkit-mask-repeat:no-repeat; -webkit-mask-position:center; -webkit-mask-size:contain; transition:opacity .25s, transform .25s, background-color .25s }
.fs.open .fs-i, .fs-b:hover .fs-i { opacity:1; background:var(--acc); transform:translateY(-2px) }
.fs-c { position:absolute; z-index:40; left:50%; bottom:calc(100% + 8px); width:min(calc(var(--fz, 17px) * 21),calc(100vw - 24px)); max-height:calc(100vh - 24px); overflow:auto; overscroll-behavior:contain; transform:translateX(calc(-50% + var(--sx))); display:none; flex-direction:column; gap:.35rem; padding:14px 16px; border:1px solid var(--hair); border-radius:14px; background:var(--surface); color:var(--ink); line-height:1.5; font-size:var(--fz, 17px); text-align:left; text-transform:none; letter-spacing:0; box-shadow:0 10px 30px var(--shadow) }
.fs.below .fs-c { bottom:auto; top:calc(100% + 8px) }
.fs.open .fs-c { display:flex }
.fs-k { font-size:calc(var(--fz, 17px) * .75); letter-spacing:.14em; text-transform:uppercase; color:var(--acc-t) }
.fs-n { font-size:calc(var(--fz, 17px) * 1.7); line-height:1.1; font-weight:400 }
.fs-s { font-size:calc(var(--fz, 17px) * .95); color:var(--mut) }
.fs-t { display:block } .fs-t u { text-decoration:none; font-weight:600; margin-right:.3rem }
.fs-m { font-size:calc(var(--fz, 17px) * .82); color:var(--mut) } .fs-m a { color:inherit; text-decoration:underline }
/* Frogs hop in place: crouch, spring up stretched, land squashed, settle, then rest. Transform only, always back to the same spot. */
.fs.frog .fs-i { transform-origin:50% 100%; animation:fs-hop 5s cubic-bezier(.3,.1,.3,1) var(--hd, 0s) infinite; will-change:transform }
.fs.frog.open .fs-i, .fs.frog .fs-b:hover .fs-i { animation:none; transform:none }
@keyframes fs-hop {
  0%, 62%, 100% { transform:translateY(0) scale(1, 1) }
  66% { transform:translateY(0) scale(1.14, .8) }
  72% { transform:translateY(-22px) scale(.88, 1.2) }
  78% { transform:translateY(-30px) scale(.92, 1.08) }
  84% { transform:translateY(0) scale(1.16, .78) }
  88% { transform:translateY(-7px) scale(.96, 1.06) }
  92% { transform:translateY(0) scale(1.05, .94) }
  96% { transform:translateY(0) scale(.99, 1.01) }
}
@media (prefers-reduced-motion: reduce) { .fs.frog .fs-i { animation:none } .fs-i { transition:none } .fs.open .fs-i, .fs-b:hover .fs-i { transform:none } }
</style>
