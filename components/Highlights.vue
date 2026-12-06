<template>
  <section id="destaques" class="hl">
    <header class="hl-head">
      <div class="chap mono"><b>00</b><i /><span>{{ t('Destaques') }}</span></div>
      <h2 class="display hl-h">{{ t('O que está') }}<br /><span class="o">{{ t('em jogo') }}</span></h2>
      <div class="hl-ctl">
        <span class="mono hl-count"><b>{{ String(idx + 1).padStart(2, '0') }}</b> / {{ String(HIGHLIGHTS.length).padStart(2, '0') }}</span>
        <button class="hl-btn" :aria-label="t('Anterior')" :disabled="idx === 0" @click="go(idx - 1)">←</button>
        <button class="hl-btn" :aria-label="t('Próximo')" :disabled="idx === HIGHLIGHTS.length - 1" @click="go(idx + 1)">→</button>
      </div>
    </header>

    <div ref="big" class="hl-big" tabindex="0" role="region" :aria-label="t('Destaques')" @keydown.left.prevent="go(idx - 1)" @keydown.right.prevent="go(idx + 1)">
      <article v-for="(h, i) in HIGHLIGHTS" :key="h.n + h.y" class="hl-slide" :class="{ on: i === idx }">
        <div class="hl-body">
          <span class="badge ok">{{ t(h.y) }}</span>
          <div class="display hl-n">{{ h.n }}<small>{{ t(h.u) }}</small></div>
          <p class="hl-t">{{ t(h.t) }}</p>
          <a :href="href(h.to)" class="btn lava" @click.prevent="open(h.to)">{{ t(h.cta) }} <span>→</span></a>
        </div>
        <figure class="hl-media"><img :src="img(h.img)" alt="" width="1200" height="800" :loading="i < 1 ? 'eager' : 'lazy'" decoding="async" draggable="false" /></figure>
      </article>
    </div>
    <div class="hl-bar" aria-hidden="true"><i :style="{ width: ((idx + 1) / HIGHLIGHTS.length) * 100 + '%' }" /></div>

    <div class="hl-more">
      <div class="mono hl-more-k"><span>{{ t('Mais do território') }}</span><span class="mut">{{ t('arraste →') }}</span></div>
      <div ref="strip" class="hl-strip">
        <a v-for="c in MORE" :key="c.k" class="hl-card" :href="href(c.to)" draggable="false" @click.prevent="open(c.to)">
          <figure><img :src="img(c.img)" alt="" width="600" height="800" loading="lazy" decoding="async" draggable="false" /></figure>
          <span class="mono hl-ck">{{ t(c.k) }}</span>
          <span class="display hl-cn">{{ t(c.name) }}</span>
        </a>
      </div>
      <div ref="line" class="hl-line" aria-hidden="true"><i ref="thumb" /></div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { HIGHLIGHTS, LAYERS, CITY_ORDER, CITY_IMG } from '~/content/home'
const { t } = useLocale()
const img = useImg()
const router = useRouter()
const big = ref<HTMLElement>(), strip = ref<HTMLElement>(), line = ref<HTMLElement>(), thumb = ref<HTMLElement>()
const idx = ref(0)
const MORE = [
  ...LAYERS.map((l) => ({ k: 'Camada ' + l.n, name: l.y, img: l.img === 'agua-nao-de-minerio' ? 'rara-e-a-nossa' : l.img, to: l.to })),
  ...CITY_ORDER.map((c) => ({ k: 'Cidade', name: c, img: CITY_IMG[c], to: '#diretorio' })),
]
const href = (to: string) => (to.startsWith('#') ? to : router.resolve(to).href)
const open = (to: string) => { if (to.startsWith('#')) document.querySelector(to)?.scrollIntoView({ behavior: 'smooth' }); else router.push(to) }
const go = (i: number) => {
  const n = Math.max(0, Math.min(HIGHLIGHTS.length - 1, i))
  const el = big.value; if (!el) return
  el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' })
}
// Mouse drag for a native scroll-snap row (touch and trackpad already scroll natively). Inertia is the browser's snap.
function dragScroll(el: HTMLElement, snap: boolean) {
  let down = false, x0 = 0, s0 = 0, moved = 0
  el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; x0 = e.clientX; s0 = el.scrollLeft; moved = 0; el.classList.add('drag') })
  window.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); el.scrollLeft = s0 - dx })
  window.addEventListener('pointerup', () => {
    if (!down) return; down = false; el.classList.remove('drag')
    if (snap) { const w = el.clientWidth; el.scrollTo({ left: Math.round(el.scrollLeft / w) * w, behavior: 'smooth' }) }
  })
  el.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation() } }, true)
}
onMounted(() => {
  const b = big.value!, s = strip.value!, l = line.value!, th = thumb.value!
  dragScroll(b, true); dragScroll(s, false)
  b.addEventListener('scroll', () => { idx.value = Math.round(b.scrollLeft / b.clientWidth) }, { passive: true })
  const sync = () => { const max = s.scrollWidth - s.clientWidth, p = max > 0 ? s.scrollLeft / max : 0; const w = Math.max(0.15, s.clientWidth / s.scrollWidth); th.style.width = w * 100 + '%'; th.style.transform = `translateX(${p * (1 / w - 1) * 100}%)` }
  s.addEventListener('scroll', sync, { passive: true }); sync(); addEventListener('resize', sync)
  // The thumb of the line drags the strip.
  let td = false
  th.addEventListener('pointerdown', (e) => { td = true; th.setPointerCapture(e.pointerId) })
  th.addEventListener('pointermove', (e) => { if (!td) return; const r = l.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (e.clientX - r.left - th.offsetWidth / 2) / (r.width - th.offsetWidth))); s.scrollLeft = p * (s.scrollWidth - s.clientWidth) })
  th.addEventListener('pointerup', () => { td = false })
})
</script>

<style scoped>
.hl { padding: clamp(4rem, 9vw, 8rem) clamp(1rem, 3vw, 2.5rem) clamp(3rem, 6vw, 5rem); position: relative; z-index: 2 }
.hl-head { display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 1rem 2rem; margin-bottom: 1.6rem }
.hl-head .chap { grid-column: 1 / -1; margin: 0 }
.hl-h { font-size: clamp(2.4rem, 6vw, 5.2rem); line-height: .92; margin: 0 }
.hl-h .o { color: transparent; -webkit-text-stroke: 2px var(--edge) }
.hl-ctl { display: flex; align-items: center; gap: .6rem }
.hl-count { margin-right: .8rem } .hl-count b { color: var(--accent-2); font-weight: 500 }
.hl-btn { width: calc(var(--px)*10); height: calc(var(--px)*10); border: 2px solid var(--edge); background: var(--surface); color: var(--ink); font-family: var(--mono); font-size: 1.1rem; cursor: pointer; box-shadow: var(--px) var(--px) 0 var(--shadow); transition: transform .15s steps(2,end), box-shadow .15s steps(2,end), opacity .2s }
.hl-btn:hover:not(:disabled) { transform: translate(calc(var(--px)*-1), calc(var(--px)*-1)); box-shadow: calc(var(--px)*2) calc(var(--px)*2) 0 var(--shadow) } .hl-btn:disabled { opacity: .3; cursor: default }
.hl-big, .hl-strip { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain; cursor: grab }
.hl-big::-webkit-scrollbar, .hl-strip::-webkit-scrollbar { display: none }
.hl-big.drag, .hl-strip.drag { cursor: grabbing; scroll-snap-type: none; user-select: none }
.hl-big:focus-visible { outline: 2px solid var(--accent-2); outline-offset: 4px }
.hl-slide { flex: 0 0 100%; scroll-snap-align: start; display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--px)*8); align-items: center; background: var(--surface); border: 2px solid var(--edge); box-shadow: calc(var(--px)*3) calc(var(--px)*3) 0 var(--shadow); padding: calc(var(--px)*8) }
.hl-body { display: grid; gap: calc(var(--px)*4); justify-items: start; color: var(--ink) }
.hl-n { font-size: clamp(4rem, 9vw, 8.5rem); line-height: .85; display: flex; align-items: flex-end; gap: .9rem; flex-wrap: wrap; color: var(--ink) }
.hl-n small { font-family: var(--mono); font-size: clamp(.9rem, 1.6vw, 1.3rem); font-weight: 400; letter-spacing: .08em; text-transform: uppercase; padding: 0 0 1.1rem .8rem; border-left: 2px solid var(--accent-2); max-width: 14ch; line-height: 1.2; color: var(--mut) }
.hl-t { margin: 0; line-height: 1.5; color: var(--mut) }
.hl-media { margin: 0; border: 2px solid var(--edge); box-shadow: calc(var(--px)*2) calc(var(--px)*2) 0 var(--shadow); overflow: hidden; aspect-ratio: 4/3; background: var(--bg) }
.hl-media img { width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated }
.hl-bar { height: calc(var(--px)*3); background: var(--surface); border: 2px solid var(--edge); margin-top: calc(var(--px)*5); overflow: hidden } .hl-bar i { display: block; height: 100%; background: var(--accent-2); transition: width .5s steps(8,end) }
.hl-more { margin-top: clamp(2.5rem, 5vw, 4rem) }
.hl-more-k { display: flex; justify-content: space-between; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: .08em }
.hl-strip { gap: calc(var(--px)*4); scroll-snap-type: x proximity; padding-bottom: calc(var(--px)*3) }
.hl-card { flex: 0 0 clamp(11rem, 20vw, 17rem); scroll-snap-align: start; color: var(--ink); text-decoration: none; display: grid; gap: calc(var(--px)*2); align-content: start; border: 2px solid var(--edge); background: var(--surface); padding: calc(var(--px)*3); box-shadow: var(--px) var(--px) 0 var(--shadow); transition: transform .15s steps(2,end), box-shadow .15s steps(2,end) }
.hl-card:hover { transform: translate(calc(var(--px)*-1), calc(var(--px)*-1)); box-shadow: calc(var(--px)*2) calc(var(--px)*2) 0 var(--shadow) }
.hl-card figure { margin: 0; aspect-ratio: 3 / 4; overflow: hidden; background: var(--bg); border: 2px solid var(--edge) }
.hl-card img { width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated }
.hl-ck { display: inline-block; width: fit-content; font-family: var(--mono); font-size: 12px; text-transform: uppercase; letter-spacing: .06em; padding: calc(var(--px)/2) calc(var(--px)*2); border: 2px solid var(--accent); color: var(--accent); background: var(--surface) }
.hl-cn { font-size: clamp(1.5rem, 2.4vw, 2.1rem); line-height: 1 }
.hl-line { position: relative; height: calc(var(--px)*3); background: var(--surface); border: 2px solid var(--edge); margin-top: calc(var(--px)*5) }
.hl-line i { position: absolute; left: 0; top: -2px; bottom: -2px; background: var(--accent-2); cursor: grab; touch-action: none; min-width: 3rem }
@media (max-width: 700px) { .hl-head { grid-template-columns: 1fr } .hl-slide { grid-template-columns: 1fr; gap: calc(var(--px)*5); padding: calc(var(--px)*5) } .hl-media { aspect-ratio: 16/10 } .hl-n small { padding-bottom: .6rem } }
</style>
