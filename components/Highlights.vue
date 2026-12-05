<template>
  <section id="destaques" class="hl">
    <header class="hl-head">
      <div class="chap mono"><b>01</b><i /><span>{{ t('Destaques') }}</span></div>
      <h2 class="display hl-h">{{ t('O que está') }}<br /><span class="o">{{ t('em jogo') }}</span></h2>
      <div class="hl-ctl">
        <span class="mono hl-count"><b>{{ String(idx + 1).padStart(2, '0') }}</b> / {{ String(HIGHLIGHTS.length).padStart(2, '0') }}</span>
        <button class="hl-btn" :aria-label="t('Anterior')" :disabled="idx === 0" @click="go(idx - 1)">←</button>
        <button class="hl-btn" :aria-label="t('Próximo')" :disabled="idx === HIGHLIGHTS.length - 1" @click="go(idx + 1)">→</button>
      </div>
    </header>

    <div ref="big" class="hl-big" tabindex="0" role="region" :aria-label="t('Destaques')" @keydown.left.prevent="go(idx - 1)" @keydown.right.prevent="go(idx + 1)">
      <article v-for="(h, i) in HIGHLIGHTS" :key="h.n + h.y" class="hl-slide" :class="{ on: i === idx }">
        <img :src="img(h.img)" alt="" width="1200" height="800" :loading="i < 1 ? 'eager' : 'lazy'" decoding="async" draggable="false" />
        <div class="hl-shade" />
        <div class="hl-body">
          <div class="mono hl-y">{{ t(h.y) }}</div>
          <div class="display hl-n">{{ h.n }}<small>{{ t(h.u) }}</small></div>
          <p class="hl-t">{{ t(h.t) }}</p>
          <a :href="href(h.to)" class="btn lava" @click.prevent="open(h.to)">{{ t(h.cta) }} <span>→</span></a>
        </div>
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
.hl-h .o { color: transparent; -webkit-text-stroke: 2px var(--edge); text-shadow: 0 0 30px color-mix(in srgb, var(--edge) 45%, transparent) }
.hl-ctl { display: flex; align-items: center; gap: .6rem }
.hl-count { margin-right: .8rem } .hl-count b { color: var(--acid); font-weight: 500 }
.hl-btn { width: 3.2rem; height: 3.2rem; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--edge) 55%, transparent); background-color: color-mix(in srgb, var(--panel) 55%, transparent); background-image: var(--geo); background-size: 340px 340px; color: var(--ink); font-size: 1.2rem; cursor: pointer; backdrop-filter: blur(8px); transition: transform .25s cubic-bezier(.2,.7,.2,1), box-shadow .25s, border-color .25s, opacity .2s }
.hl-btn:hover:not(:disabled) { border-color: var(--cyan); transform: translateY(-2px); box-shadow: 0 8px 28px color-mix(in srgb, var(--cyan) 35%, transparent) } .hl-btn:disabled { opacity: .3; cursor: default }
.hl-big, .hl-strip { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain; cursor: grab }
.hl-big::-webkit-scrollbar, .hl-strip::-webkit-scrollbar { display: none }
.hl-big.drag, .hl-strip.drag { cursor: grabbing; scroll-snap-type: none; user-select: none }
.hl-big:focus-visible { outline: 2px solid var(--acid); outline-offset: 4px }
.hl-slide { position: relative; flex: 0 0 100%; scroll-snap-align: start; height: clamp(26rem, 74vh, 44rem); overflow: hidden; border-radius: 22px; border: 1px solid color-mix(in srgb, var(--edge) 35%, transparent); box-shadow: 0 24px 70px rgba(0, 0, 0, .45), 0 0 46px color-mix(in srgb, var(--edge) 12%, transparent); isolation: isolate }
.hl-slide img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.08); transition: transform 1.4s cubic-bezier(.2, .7, .2, 1); z-index: -2 }
.hl-slide.on img { transform: scale(1) }
.hl-shade { position: absolute; inset: 0; z-index: -1; background: linear-gradient(90deg, rgba(0, 0, 0, .88) 0%, rgba(0, 0, 0, .5) 45%, rgba(0, 0, 0, .08) 100%), linear-gradient(0deg, rgba(0, 0, 0, .62), transparent 40%) }
.hl-body { position: absolute; left: clamp(1.2rem, 4vw, 3.5rem); bottom: clamp(1.2rem, 4vw, 3.2rem); max-width: min(34rem, 86%); color: #f7f2ff; display: grid; gap: .9rem; justify-items: start; z-index: 2 }
.hl-y { display: inline-block; background-color: color-mix(in srgb, var(--acid) 92%, #fff); background-image: var(--geo); background-size: 340px 340px; color: #000; padding: .28em .7em; border-radius: 999px; letter-spacing: .1em; text-transform: uppercase }
.hl-n { font-size: clamp(5rem, 16vw, 13rem); line-height: .85; display: flex; align-items: flex-end; gap: .9rem; flex-wrap: wrap; text-shadow: 0 0 44px color-mix(in srgb, var(--edge2) 55%, transparent) }
.hl-n small { font-family: var(--mono); font-size: clamp(.9rem, 1.6vw, 1.3rem); font-weight: 400; letter-spacing: .08em; text-transform: uppercase; padding: 0 0 1.1rem .8rem; border-left: 2px solid var(--acid); max-width: 14ch; line-height: 1.2; text-shadow: none }
.hl-t { margin: 0; line-height: 1.5; opacity: .92 }
.hl-slide .btn.lava { margin-top: .4rem }
.hl-bar { height: 3px; background: color-mix(in srgb, var(--panel) 70%, transparent); border-radius: 99px; margin-top: 1.2rem; overflow: hidden } .hl-bar i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--cyan), var(--pink)); transition: width .5s cubic-bezier(.2,.7,.2,1) }
.hl-more { margin-top: clamp(2.5rem, 5vw, 4rem) }
.hl-more-k { display: flex; justify-content: space-between; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: .08em }
.hl-strip { gap: 1rem; scroll-snap-type: x proximity; padding-bottom: .4rem }
.hl-card { flex: 0 0 clamp(11rem, 20vw, 17rem); scroll-snap-align: start; color: var(--ink); text-decoration: none; display: grid; gap: .45rem; align-content: start; border: 1px solid color-mix(in srgb, var(--edge) 25%, transparent); background-color: color-mix(in srgb, var(--panel) 45%, transparent); background-image: var(--geo); background-size: 340px 340px; padding: .7rem; border-radius: 18px; transition: transform .3s cubic-bezier(.2,.7,.2,1), box-shadow .3s, border-color .3s }
.hl-card:hover { border-color: color-mix(in srgb, var(--edge) 70%, transparent); transform: translateY(-4px); box-shadow: 0 18px 44px rgba(0, 0, 0, .4), 0 0 34px color-mix(in srgb, var(--edge) 18%, transparent) }
.hl-card figure { margin: 0; aspect-ratio: 3 / 4; overflow: hidden; border-radius: 12px; background: var(--panel) }
.hl-card img { width: 100%; height: 100%; object-fit: cover; transition: transform .8s cubic-bezier(.2, .7, .2, 1) } .hl-card:hover img { transform: scale(1.06) }
.hl-ck { display: inline-block; width: fit-content; background-color: color-mix(in srgb, var(--edge2) 88%, #fff); background-image: var(--geo); background-size: 340px 340px; color: #000; padding: .18em .6em; border-radius: 999px; text-transform: uppercase; letter-spacing: .08em; font-size: .68rem }
.hl-cn { font-size: clamp(1.5rem, 2.4vw, 2.1rem); line-height: 1 }
.hl-line { position: relative; height: 3px; background: color-mix(in srgb, var(--panel) 70%, transparent); border-radius: 99px; margin-top: 1.4rem }
.hl-line i { position: absolute; left: 0; top: -7px; height: 16px; background: linear-gradient(90deg, var(--acid), var(--cyan)); border-radius: 99px; box-shadow: 0 0 18px color-mix(in srgb, var(--acid) 55%, transparent); cursor: grab; touch-action: none; min-width: 3rem }
@media (max-width: 700px) { .hl-head { grid-template-columns: 1fr } .hl-slide { height: min(32rem, 78vh) } .hl-n small { padding-bottom: .6rem } }
@media (prefers-reduced-motion: reduce) { .hl-slide img { transition: none; transform: none } }
</style>
