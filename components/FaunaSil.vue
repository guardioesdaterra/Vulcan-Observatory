<template>
  <span ref="root" class="fs" :class="[{ open, big, frog, vis }]" :style="{ '--hd': hopDelay, '--o': off + 'vw', '--sz': sz }">
    <button ref="btn" type="button" class="fs-b" :aria-label="label" :aria-expanded="open" :aria-controls="uid" aria-haspopup="dialog" @click.stop="toggle" @mouseenter="tipShow" @mouseleave="tipHide" @focus="tipShow" @blur="tipHide">
      <span class="fs-i" :style="mask" aria-hidden="true" />
    </button>
    <Teleport to="body">
      <div v-if="open && a" :id="uid" ref="card" class="fs-c" role="dialog" :aria-label="label" :style="[pos, { '--fz': fz + 'px' }]" @click.stop @keydown.esc="close(true)">
        <div class="fs-side">
          <span class="fs-pic" :style="mask" aria-hidden="true" />
          <span v-if="mascot" class="fs-k mono">{{ t('Mascote do Vulcão') }}</span>
          <b class="fs-n display">{{ en ? a.nameEn : a.namePt }}</b>
          <i class="fs-s">{{ a.sci }}</i>
          <FaunaSize />
        </div>
        <div class="fs-body">
          <span class="fs-t"><u>{{ t('Onde') }}</u> {{ en ? a.whereEn : a.wherePt }}</span>
          <span v-if="a.statusPt" class="fs-t">{{ en ? a.statusEn : a.statusPt }}</span>
          <span class="fs-t fs-m">{{ en ? (a.artEn || '') : (a.artPt || '') }}</span>
          <span v-if="a.more" class="fs-t fs-m">{{ t('Outras fontes') }}: <template v-for="(m, i) in a.more" :key="m.url"><a :href="m.url" target="_blank" rel="noopener">{{ m.label }}</a><template v-if="i < a.more.length - 1"> · </template></template></span>
          <span class="fs-t fs-m"><a :href="'https://doi.org/' + a.doi" target="_blank" rel="noopener">{{ a.cite }}</a> · {{ t('Silhueta') }}: {{ a.artist }}, {{ a.license }}, <a href="https://www.phylopic.org" target="_blank" rel="noopener">PhyloPic</a></span>
          <button type="button" class="fs-x mono" @click="close(true)">{{ en ? 'Close' : 'Fechar' }}</button>
        </div>
      </div>
    </Teleport>
    <Teleport to="body">
      <p v-if="tip && a && !open" class="fs-tip" role="tooltip" :style="tipPos"><b>{{ a.namePt }} / {{ a.nameEn }}</b><i>{{ a.sci }}</i></p>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
import { FAUNA } from '~/content/fauna'
const props = defineProps<{ id: string; big?: boolean }>()
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const a = computed(() => FAUNA[props.id])
const mascot = computed(() => props.id === 'lobo')
const frog = props.id === 'perereca' || props.id === 'scinax'
// Stagger: each frog silhouette gets its own start offset and period, from its id and its place on the page.
const hopDelay = (-((props.id.length * 1.7 + (useId().length % 7) * 0.9) % 5)).toFixed(2) + 's'
const hv = [...(props.id + useId())].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, 7)
const off = [0, 0, 8, 18, 30, 44][hv % 6]
const sz = [0.85, 1, 1.15, 1.3][(hv >> 3) % 4]
const base = useRuntimeConfig().app.baseURL
const uid = 'fs-' + props.id + '-' + useId()
const mask = computed(() => { const u = `url(${base}fauna/${a.value?.file})`; return { maskImage: u, WebkitMaskImage: u } })
const label = computed(() => a.value ? (en.value ? a.value.nameEn : a.value.namePt) + ', ' + a.value.sci : '')
const { fz } = useFaunaSize()
const open = ref(false)
const root = ref<HTMLElement>(), btn = ref<HTMLElement>(), card = ref<HTMLElement>()
const pos = ref<Record<string, string>>({ left: '0px', top: '0px', visibility: 'hidden' })
// Card is teleported to body and fixed: it sits above every section and is clamped inside the viewport.
function place() {
  const c = card.value, b = btn.value
  if (!c || !b) return
  const m = 12, vw = document.documentElement.clientWidth, vh = window.innerHeight
  const r = b.getBoundingClientRect()
  const w = Math.min(vw - 2 * m, Math.round(fz.value * 44))
  c.style.width = w + 'px'; c.style.maxHeight = vh - 2 * m + 'px'
  const h = Math.min(c.offsetHeight, vh - 2 * m)
  const cx = r.left + r.width / 2
  const left = Math.round(Math.min(Math.max(cx - w / 2, m), vw - w - m))
  const below = vh - r.bottom - m - 8, above = r.top - m - 8
  let top: number
  if (h <= below) top = r.bottom + 8
  else if (h <= above) top = r.top - 8 - h
  else top = Math.round(Math.min(Math.max(below >= above ? r.bottom + 8 : r.top - 8 - h, m), vh - h - m))
  pos.value = { left: left + 'px', top: Math.round(top) + 'px', width: w + 'px', maxHeight: vh - 2 * m + 'px', visibility: 'visible' }
}
const tip = ref(false)
const tipPos = ref<Record<string, string>>({ left: '0px', top: '0px', visibility: 'hidden' })
function tipPlace() {
  const b = btn.value, el = document.querySelector('.fs-tip') as HTMLElement | null
  if (!b || !el) return
  const m = 10, vw = document.documentElement.clientWidth, vh = window.innerHeight
  const r = b.getBoundingClientRect()
  const h = el.offsetHeight
  const w = Math.min(el.offsetWidth, vw - 2 * m)
  const left = Math.round(Math.min(Math.max(r.left + r.width / 2 - w / 2, m), vw - w - m))
  const above = r.top - h - 9, below = r.bottom + 9
  const fitsAbove = above >= m, fitsBelow = below + h <= vh - m
  // big (hero wolf) prefers below: the hero tagline sits right above the silhouette
  let top: number
  if (props.big) top = fitsBelow ? below : fitsAbove ? above : Math.max(m, Math.min(below, vh - h - m))
  else top = fitsAbove ? above : fitsBelow ? below : Math.max(m, Math.min(above, vh - h - m))
  tipPos.value = { left: left + 'px', top: Math.round(top) + 'px', visibility: 'visible' }
}
function tipShow() { if (open.value) return; tip.value = true; tipPos.value = { ...tipPos.value, visibility: 'hidden' }; nextTick(() => { tipPlace(); requestAnimationFrame(tipPlace) }) }
function tipHide() { tip.value = false }
function show() { tip.value = false; open.value = true; pos.value = { ...pos.value, visibility: 'hidden' }; nextTick(() => { place(); requestAnimationFrame(place) }) }
function close(refocus = false) { open.value = false; if (refocus) btn.value?.focus() }
function toggle() { if (open.value) close(); else show() }
function outside(e: Event) { if (open.value && !card.value?.contains(e.target as Node) && !root.value?.contains(e.target as Node)) close() }
function key(e: KeyboardEvent) { if (open.value && e.key === 'Escape') close(true) }
function re() { if (open.value) place() }
watch(fz, () => nextTick(re))
watch(locale, () => nextTick(re))
// Global listeners exist only while the card is open (31 silhouettes used to keep 4 each on window/document at all times).
const vis = useOnScreen(root)
const on = computed(() => open.value)
const ev = (t: string, f: any, o?: any) => watch(on, (v, _p, clean) => { if (!v) return; document.addEventListener(t, f, o); clean(() => document.removeEventListener(t, f, o)) })
ev('click', outside); ev('keydown', key)
watch(on, (v, _p, clean) => { if (!v) return; window.addEventListener('scroll', re, { passive: true, capture: true }); window.addEventListener('resize', re, { passive: true }); clean(() => { window.removeEventListener('scroll', re, { capture: true } as any); window.removeEventListener('resize', re) }) })
</script>

<style scoped>
.fs { position:relative; display:inline-block; line-height:0; color:inherit }
.fs-b { all:unset; box-sizing:border-box; cursor:pointer; display:block; width:calc(clamp(64px,7vw,96px) * var(--sz, 1)); aspect-ratio:1.25; padding:6px; border-radius:12px }
.fs.big .fs-b { width:clamp(96px,11vw,150px) }
.fs-b:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.fs-i { display:block; width:100%; height:100%; background:currentColor; opacity:.5; mask-repeat:no-repeat; mask-position:center; mask-size:contain; -webkit-mask-repeat:no-repeat; -webkit-mask-position:center; -webkit-mask-size:contain; transition:opacity .25s, transform .25s, background-color .25s }
.fs.open .fs-i, .fs-b:hover .fs-i { opacity:1; background:var(--acc); transform:translateY(-2px) }
.fs-tip { position:fixed; z-index:2147483000; box-sizing:border-box; margin:0; padding:6px 12px; max-width:min(72vw, 300px); background:#0e0e0c; color:#f6f2ea; border:1.5px solid rgba(255,255,255,.85); border-radius:10px; font-size:13px; line-height:1.3; text-align:center; pointer-events:none }
.fs-tip b { display:block; font-weight:600 }
.fs-tip i { display:block; font-size:12px; opacity:.8 }
.fs-c { position:fixed; z-index:2147483000; box-sizing:border-box; overflow:auto; overscroll-behavior:contain; display:grid; grid-template-columns:minmax(0,.7fr) minmax(0,1.5fr); gap:1.2rem 1.6rem; padding:16px 20px; border:1px solid var(--hair); border-radius:14px; background:var(--surface); color:var(--ink); line-height:1.5; font-size:var(--fz, 17px); text-align:left; text-transform:none; letter-spacing:0; box-shadow:0 14px 40px var(--shadow) }
.fs-side, .fs-body { display:flex; flex-direction:column; gap:.4rem; min-width:0 }
.fs-pic { display:block; width:clamp(64px,30%,110px); aspect-ratio:1.25; background:var(--acc); mask-repeat:no-repeat; mask-position:left center; mask-size:contain; -webkit-mask-repeat:no-repeat; -webkit-mask-position:left center; -webkit-mask-size:contain }
.fs-k { font-size:calc(var(--fz) * .75); letter-spacing:.14em; text-transform:uppercase; color:var(--acc-t) }
.fs-n { font-size:calc(var(--fz) * 1.5); line-height:1.1; font-weight:400 }
.fs-s { font-size:calc(var(--fz) * .95); color:var(--mut) }
.fs-t { display:block } .fs-t u { text-decoration:none; font-weight:600; margin-right:.3rem }
.fs-m { font-size:calc(var(--fz) * .82); color:var(--mut) } .fs-m a { color:inherit; text-decoration:underline }
.fs-x { all:unset; cursor:pointer; align-self:flex-start; box-sizing:border-box; min-height:36px; padding:0 14px; display:inline-flex; align-items:center; border:1px solid var(--hair); border-radius:999px; font-size:0.8125rem; letter-spacing:.08em; text-transform:uppercase }
.fs-x:hover, .fs-x:focus-visible { background:var(--acc); color:#0e0e0c; outline:none }
@media (max-width:640px) { .fs-c { grid-template-columns:1fr; gap:.7rem; padding:14px 16px } .fs-side { display:grid; grid-template-columns:auto 1fr; column-gap:.8rem; align-items:center } .fs-side > * { grid-column:2 } .fs-pic { grid-column:1; grid-row:1 / span 3; width:64px } .fs-side :deep(.fz) { grid-column:1 / -1 } }
/* Frogs hop in place: crouch, spring up stretched, land squashed, settle, then rest. Transform only, always back to the same spot. */
.fs.frog .fs-i { transform-origin:50% 100%; animation:fs-hop 5s cubic-bezier(.3,.1,.3,1) var(--hd, 0s) infinite; animation-play-state:paused }
.fs.frog.vis .fs-i { animation-play-state:running; will-change:transform }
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
