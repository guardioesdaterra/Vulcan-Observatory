<template>
  <section ref="heroStage" class="tupa-contour" :data-entry="atEntry ? 'on' : undefined" :data-f="level" :data-h="highlight ?? undefined" aria-labelledby="contour-title">
    <div class="ct-bar">
      <div class="ct-brand"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="#fff" stroke-opacity=".35"/><circle cx="16" cy="16" r="9" fill="none" stroke="#fff"/><circle cx="16" cy="16" r="4" fill="#ff5b00"/></svg><span>{{ L('Observatório','Vulcao') }} <i>{{ L('do Vulcão','Observatory') }}</i></span></div>
      <button ref="citiesTrigger" type="button" class="ct-cbtn" @click="openCities" :aria-expanded="citiesOpen" aria-controls="contour-city-sheet">{{ L('Cidades','Cities') }}<b>{{ contourCities.length }}</b></button>
    </div>
    <div class="ct-box">
      <div class="ct-meta ct-mono"><span>{{ L('Atlas · 3 anéis','Atlas · 3 rings') }}</span><span>MG · SP</span></div>
      <div class="ct-copy"><h1 id="contour-title" :lang="locale === 'en' ? 'en' : 'pt-BR'"><template v-if="locale === 'en'">Alkaline<em>Plateau</em></template><template v-else>Planalto<em>Alcalino</em></template></h1><p class="ct-sub">{{ L('Toque no mapa ou abra a lista de cidades.', 'Select a map pin or open the city list.') }}</p></div>
      <div class="ct-stage" @click.self="clearCity">
        <svg :viewBox="small ? '-10 40 1020 920' : '-80 -20 1160 1040'" role="group" :aria-label="L('Diagrama: três anéis e treze cidades', 'Diagram: three rings and thirteen cities')" @click.self="clearCity" @mouseleave="hover = null">
          <path v-for="line in contourLines" :key="line.k" :class="['ct-line',`ct-l${line.layer}`]" :style="{'--k':line.k}" :d="line.d" aria-hidden="true"/>
          <template v-for="ring in contourRings" :key="ring.index">
            <path :class="['ct-rg',`ct-r${ring.index}`,{active:highlight===ring.index}]" :d="ring.d" aria-hidden="true" />
            <path :class="['ct-hit',`ct-r${ring.index}`]" :d="ring.d" aria-hidden="true" @pointerenter="ringHover($event,ring.index)" @pointerleave="hover=null" @click.stop="setLevel(ring.index)" />
            <text :class="['ct-rl',`ct-r${ring.index}`]" x="508" :y="500-ring.radius-9" aria-hidden="true">{{ ringLabel(ring.index).toUpperCase() }} · {{ ring.count }}</text>
          </template>
          <path class="ct-ax" d="M500 470V530M470 500H530" aria-hidden="true"/>
          <g v-for="c in contourCities" :key="c.name" :class="['ct-pt',`ct-g${c.group}`,{active:active===c.index}]" :style="{'--i':c.index}" :transform="`translate(${c.x} ${c.y})`" :tabindex="level==='all'||level===c.group?0:-1" :aria-hidden="level!=='all'&&level!==c.group ? true : undefined" role="button" :aria-pressed="active===c.index" :aria-label="`${c.name}, ${c.uf}`" @click.stop="choose(c.index)" @pointerenter="cityHover($event,c.index)" @pointerleave="hover=null" @keydown.enter.prevent="choose(c.index)" @keydown.space.prevent="choose(c.index)">
            <circle class="ct-target"/><circle class="ct-dot"/><text :x="labelToRight(c.x) ? 18 : -18" :y="c.x >= 850 ? 18 : 7" :text-anchor="labelToRight(c.x) ? 'start' : 'end'" aria-hidden="true">{{ c.name }}</text>
          </g>
        </svg>
      </div>
      <div class="ct-dock">
        <div class="ct-ro"><strong class="ct-reading" :class="{state: selectedCity}"><span>{{ readout.value }}</span><small>{{ readout.unit }}</small></strong><div class="ct-rt"><div class="ct-status" aria-live="polite"><span class="ct-rk ct-mono">{{ readout.kicker }}</span><span class="ct-rn">{{ readout.name }}</span></div><a v-if="selectedCity" class="ct-city-link" :href="cityBase + selectedCity.slug + '/'" :aria-label="L('Ver perfil de ' + selectedCity.name, 'View profile for ' + selectedCity.name)">{{ L('Ver perfil','View profile') }} <svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12H19M13.2 5.8 19.4 12l-6.2 6.2"/></svg></a></div><div class="ct-nav"><button type="button" :aria-label="L('Cidade anterior','Previous city')" @click="step(-1)"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12H5M10.8 5.8 4.6 12l6.2 6.2"/></svg></button><button type="button" :aria-label="L('Próxima cidade','Next city')" @click="step(1)"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12H19M13.2 5.8 19.4 12l-6.2 6.2"/></svg></button></div></div>
        <nav class="ct-seg" :style="{'--n':level==='all'?0:level+1}" :aria-label="L('Filtrar por anel','Filter by ring')">
          <button type="button" :class="{a:level==='all'}" :aria-pressed="level==='all'" @click="setLevel('all')">{{ L('Todos','All') }}<b>{{ contourCities.length }}</b></button>
          <button v-for="ring in contourRings" :key="ring.index" type="button" :class="{a:level===ring.index}" :aria-pressed="level===ring.index" @click="setLevel(ring.index)">{{ ringShort(ring.index) }}<b>{{ ring.count }}</b></button>
        </nav>
        <div class="ct-bottom"><small>{{ L('Anéis sem escala.','Rings not to scale.') }} <a :href="seatDocs" target="_blank" rel="noopener noreferrer">{{ L('Sedes: IBGE 2022','Seats: IBGE 2022') }}</a></small><a href="#home-second">{{ L('Ver destaques','See highlights') }} <svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5v14.5M5.8 13.2 12 19.4l6.2-6.2"/></svg></a></div>
      </div>
    </div>
    <dialog id="contour-city-sheet" ref="cityDialog" class="ct-panel" :aria-label="L('Todas as cidades','All cities')" data-lenis-prevent @close="citiesClosed" @click.self="clickOutside">
      <div class="ct-ph"><span class="ct-mono">{{ L('13 cidades · por anel','13 cities · by ring') }}</span><button type="button" class="ct-mono" @click="closeCities">{{ L('Fechar','Close') }}</button></div>
      <template v-for="ring in contourRings" :key="ring.index"><p class="ct-gh ct-mono">{{ ringLabel(ring.index) }} · {{ ring.count }}</p><button v-for="c in citiesFor(ring.index)" :key="c.name" type="button" class="ct-row" @click="selectFromSheet(c.index)"><i :class="`ct-g${c.group}`" aria-hidden="true"/>{{ c.name }}<b>{{ c.uf }}</b></button></template>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import { checkSeats, contourModel, contourLines, seatDocs } from '~/utils/homeContour'
import rawSeats from '~/public/data/municipios/sedes-ibge.json?raw'
const seatSnapshot = checkSeats(JSON.parse(rawSeats))
const seats = shallowRef(seatSnapshot)
const model = computed(() => contourModel(seats.value))
const contourCities = computed(() => model.value.cities)
const contourRings = computed(() => model.value.rings)
// Keep the eastern edge labels inside the diagram instead of clipping long names.
const labelToRight = (x: number) => x > 500 && x < 850
const siteBase = useRuntimeConfig().app.baseURL
const seatsPath = siteBase + 'data/municipios/sedes-ibge.json'
const cityBase = siteBase + 'municipio/'
let seatRequest: AbortController | undefined
onMounted(() => {
  const request = new AbortController(); seatRequest = request
  fetch(seatsPath, { signal: request.signal, cache: 'no-cache' }).then(res => { if (!res.ok) throw new Error('Seat source unavailable'); return res.json() }).then(data => { if (!request.signal.aborted) { const next=checkSeats(data, seatSnapshot); if (!data.cities.every((c: {slug: string; lat: number; lon: number})=>seats.value.cities.some(p=>p.slug===c.slug && p.lat===c.lat && p.lon===c.lon))) clearCity(); seats.value=next } }).catch(() => { /* Retain the verified 2022 edition, no different source. */ })
})
onBeforeUnmount(() => seatRequest?.abort())
const { locale } = useLocale()
const L = (pt: string, en: string) => locale.value === 'en' ? en : pt
const ringLabel = (index: number) => L(contourRings.value[index]!.pt, contourRings.value[index]!.en)
const ringShort = (index: number) => L(['Interno','Médio','Externo'][index]!, ['Inner','Middle','Outer'][index]!)
const citiesFor = (v: number | 'all') => contourCities.value.filter(x => v === 'all' || x.group === v).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
const level = ref<number | 'all'>('all'), active = ref<number | null>(null)
const hover = ref<{ ring: number; city?: number } | null>(null)
const small = ref(false), atEntry = ref(true), heroStage = ref<HTMLElement | null>(null)
let mq: MediaQueryList | undefined
const resize = () => { small.value = mq?.matches ?? false }
const entryPosition = () => { atEntry.value = (heroStage.value?.getBoundingClientRect().bottom ?? 0) > window.innerHeight * .62 }
onMounted(() => { mq = matchMedia('(max-width:899px)'); resize(); mq.addEventListener('change', resize); entryPosition(); addEventListener('scroll', entryPosition, { passive: true }); addEventListener('resize', entryPosition) })
onBeforeUnmount(() => { mq?.removeEventListener('change', resize); removeEventListener('scroll', entryPosition); removeEventListener('resize', entryPosition) })
const highlight = computed(() => active.value == null ? (hover.value?.ring ?? null) : contourCities.value[active.value]!.group)
const selectedCity = computed(() => active.value == null ? undefined : contourCities.value[active.value])
const readout = computed(() => {
  const c = selectedCity.value
  if (c) return { kicker: ringLabel(c.group), value: c.uf, unit: L('estado','state'), name: c.name }
  const ring = level.value
  if (ring !== 'all') { const r = contourRings.value[ring]!; return { kicker: ringLabel(ring), value: r.count, unit: L('cidades','cities'), name: L('Escolha uma cidade','Choose a city') } }
  return { kicker: L('Planalto Alcalino','Alkaline Plateau'), value: contourCities.value.length, unit: L('cidades','cities'), name: L('Escolha uma cidade','Choose a city') }
})
const clearCity = () => { active.value = null; hover.value = null }
const choose = (i: number) => { hover.value = null; active.value = i }
const step = (n: number) => { const list = citiesFor(level.value); const i = list.findIndex(c => c.index === active.value); choose(list[i < 0 ? (n > 0 ? 0 : list.length - 1) : (i + n + list.length) % list.length]!.index) }
const setLevel = (v: number | 'all') => { level.value = v; clearCity() }
// Clicar num anel seleciona aquele anel; voltar para "Todos" é só pelo botão.
const ringHover = (e: PointerEvent, ring: number) => { if (e.pointerType === 'mouse') hover.value = { ring } }
const cityHover = (e: PointerEvent, i: number) => { if (e.pointerType === 'mouse') hover.value = { ring: contourCities.value[i]!.group, city: i } }
const cityDialog = ref<HTMLDialogElement | null>(null), citiesTrigger = ref<HTMLButtonElement | null>(null), citiesOpen = ref(false)
const openCities = () => { cityDialog.value?.showModal(); citiesOpen.value = !!cityDialog.value?.open }
const closeCities = () => { cityDialog.value?.close() }
const citiesClosed = () => { citiesOpen.value = false; citiesTrigger.value?.focus({ preventScroll: true }) }
const selectFromSheet = (i: number) => { if (level.value !== 'all' && level.value !== contourCities.value[i]!.group) setLevel('all'); choose(i); closeCities() }
const clickOutside = (e: MouseEvent) => { const r = cityDialog.value?.getBoundingClientRect(); if (r && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) closeCities() }
</script>

<style scoped>
.ct-mono{font:500 11px/1.5 var(--mono);letter-spacing:.14em;text-transform:uppercase}
.tupa-contour{--pad:22px;min-height:100svh;display:flex;flex-direction:column;gap:10px;padding:8px 10px 10px}
.ct-bar{position:sticky;top:8px;z-index:30;display:flex;align-items:center;justify-content:space-between;height:58px;padding:0 9px 0 18px;border:1px solid #fff2;border-radius:99px;background:rgba(12,12,12,.62);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4)}
.ct-brand{display:flex;align-items:center;gap:10px;font:400 22px/1 var(--serif);letter-spacing:-.01em;white-space:nowrap}
.ct-brand span{min-width:0}.ct-brand svg{width:26px;height:26px;flex:none}.ct-brand i{color:#fff9}
.ct-cbtn{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:8px;height:40px;padding:0 16px;border-radius:99px;background:#fff;color:#000;font:500 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;transition:background .2s}
.ct-cbtn b{font-weight:600;color:#b13900}.ct-cbtn:hover,.ct-cbtn:active{background:var(--o)}.ct-cbtn:hover b,.ct-cbtn:active b{color:#000}
.ct-box{position:relative;flex:1;display:flex;flex-direction:column;border:1px solid #fff2;border-radius:30px;background:rgba(255,255,255,.025);overflow:hidden;padding:var(--pad) var(--pad) 0}
.ct-box::before{content:"";position:absolute;inset:8px;border:1px solid #ffffff12;border-radius:23px;pointer-events:none}
.ct-meta{display:flex;justify-content:space-between;gap:12px;color:#fffa;position:relative}
.ct-meta span:first-child{color:var(--o);display:flex;align-items:center;gap:8px}
.ct-meta span:first-child::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--o);animation:ct-pulse 2s ease-in-out infinite}
@keyframes ct-pulse{50%{opacity:.25}}
.ct-copy{padding-top:24px;position:relative;z-index:2;pointer-events:none}.ct-copy p{margin:0}.ct-sub{display:block;color:#fffb;font-size:13px;margin-top:10px!important;max-width:34ch}
.ct-copy h1{margin:0;font:400 clamp(54px,15.5vw,120px)/.86 var(--serif);letter-spacing:-.03em}
.ct-copy h1 em{display:block;color:var(--o);font-style:italic}
.ct-stage{flex:1;display:flex;align-items:center;margin:0 calc(var(--pad)*-1 + 6px)}
.ct-stage svg{display:block;width:100%;height:auto;overflow:visible;touch-action:manipulation}
.ct-line{fill:none;stroke:#fff;stroke-opacity:.2;stroke-width:1;vector-effect:non-scaling-stroke;stroke-linejoin:round;transform-box:fill-box;transform-origin:center;animation:ct-grow 1.2s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--k)*35ms)}
@keyframes ct-grow{from{stroke-opacity:0;transform:scale(.4)}}
.ct-rg{fill:none;stroke:var(--o);stroke-width:1.8;vector-effect:non-scaling-stroke;stroke-linejoin:round;transition:stroke-opacity .45s,stroke-width .2s;animation:none}
@keyframes ct-fade{from{stroke-opacity:0;opacity:0}}
.ct-rg.active{stroke-width:3.4}
.ct-hit{fill:none;stroke:transparent;stroke-width:52;vector-effect:non-scaling-stroke;pointer-events:stroke;cursor:pointer}
.ct-ax{stroke:#fff;stroke-opacity:.55;stroke-width:1;vector-effect:non-scaling-stroke}
.ct-rl{display:none;font:600 19px var(--mono);fill:var(--o);letter-spacing:.12em}
.ct-rl,.ct-line,.ct-pt{transition:opacity .45s}
.ct-pt{cursor:pointer;animation:none}
.ct-pt .ct-target{r:46;fill:transparent;stroke:transparent;stroke-width:1.5;vector-effect:non-scaling-stroke;transition:r .25s,fill .25s,stroke .25s}
.ct-pt .ct-dot{r:12;fill:#000;stroke:#fff;stroke-width:3.5;transition:r .2s}
.ct-pt.ct-g0 .ct-dot{fill:var(--o);stroke:var(--o)}.ct-pt.ct-g1 .ct-dot{fill:#fff}
.ct-pt text{display:none;font:500 19px var(--mono);fill:#fff;paint-order:stroke;stroke:#000;stroke-width:7px;stroke-linejoin:round;pointer-events:none}
.ct-pt.active .ct-dot{r:16;fill:var(--o);stroke:#fff;stroke-width:3.5}.ct-pt.active text{fill:var(--o)}
.ct-pt.active .ct-target{fill:#ff5b0030;stroke:var(--o);stroke-width:2}
[data-f="0"] .ct-l1,[data-f="0"] .ct-l2,[data-f="1"] .ct-l2{opacity:0}
[data-f="0"] .ct-rg:not(.ct-r0),[data-f="0"] .ct-rl:not(.ct-r0),[data-f="1"] .ct-rg:not(.ct-r1),[data-f="1"] .ct-rl:not(.ct-r1),[data-f="2"] .ct-rg:not(.ct-r2),[data-f="2"] .ct-rl:not(.ct-r2){opacity:0}
[data-f="0"] .ct-hit:not(.ct-r0),[data-f="1"] .ct-hit:not(.ct-r1),[data-f="2"] .ct-hit:not(.ct-r2){pointer-events:none}
[data-f="0"] .ct-pt:not(.ct-g0),[data-f="1"] .ct-pt:not(.ct-g1),[data-f="2"] .ct-pt:not(.ct-g2){opacity:0;pointer-events:none}
[data-f="all"][data-h="0"] .ct-pt:not(.ct-g0,.active),[data-f="all"][data-h="1"] .ct-pt:not(.ct-g1,.active),[data-f="all"][data-h="2"] .ct-pt:not(.ct-g2,.active){opacity:.18}
[data-f="all"][data-h="0"] .ct-rl:not(.ct-r0),[data-f="all"][data-h="1"] .ct-rl:not(.ct-r1),[data-f="all"][data-h="2"] .ct-rl:not(.ct-r2){opacity:.25}
[data-f="all"][data-h="0"] .ct-rg:not(.ct-r0),[data-f="all"][data-h="1"] .ct-rg:not(.ct-r1),[data-f="all"][data-h="2"] .ct-rg:not(.ct-r2){stroke-opacity:.3}
.ct-dock{position:relative;display:grid;gap:14px;margin:0 calc(var(--pad)*-1);padding:18px var(--pad) calc(var(--pad) - 2px);border-top:1px solid #fff2;background:rgba(0,0,0,.4)}
.ct-ro{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center}
.ct-reading{font:400 52px/.9 var(--serif);letter-spacing:-.02em;color:var(--o);font-variant-numeric:tabular-nums;min-width:2.3ch}
.ct-reading small{font:500 10px var(--mono);color:#fff;letter-spacing:.1em;margin-left:5px}
.ct-rt,.ct-status{display:grid;gap:2px;min-width:0}.ct-city-link{color:#ffad80;font:500 10px/1.25 var(--mono);text-decoration:underline;text-underline-offset:3px;display:flex;align-items:center;min-height:44px;width:fit-content}.ct-reading.state{font:500 clamp(19px,4vw,34px)/1 var(--mono);letter-spacing:0}.ct-rk{color:#fffa;white-space:normal;overflow-wrap:break-word}
.ct-rn{font:italic 400 23px/1.1 var(--serif)}
.ct-nav{display:flex;gap:6px}
.ct-nav button svg{width:20px;height:20px;display:block}
.ct-city-link svg,.ct-bottom a svg{width:.92em;height:.92em;vertical-align:-.1em;margin-left:.32em}
.ct-nav button{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;border:1px solid #fff4;border-radius:50%;font:500 18px var(--mono);transition:background .2s,border-color .2s}
.ct-nav button:active,.ct-nav button:hover{background:var(--o);border-color:var(--o);color:#000}
.ct-seg{position:relative;display:grid;grid-template-columns:repeat(4,1fr);padding:3px;background:#ffffff14;border-radius:99px}
.ct-seg::before{content:"";position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)/4);border-radius:99px;background:var(--o);transform:translateX(calc(var(--n,0)*100%));transition:transform .35s cubic-bezier(.3,.9,.3,1)}
.ct-seg button{all:unset;position:relative;cursor:pointer;text-align:center;padding:13px 0;font:500 11px var(--mono);letter-spacing:.06em;text-transform:uppercase;transition:color .25s}
.ct-seg button b{font-weight:600;color:var(--o);margin-left:4px;transition:color .25s}
.ct-seg button.a,.ct-seg button.a b{color:#000}
.ct-unused-sheet{position:fixed;inset:0;z-index:40;visibility:hidden;opacity:0;transition:opacity .25s,visibility .25s}
.ct-unused-sheet.open{visibility:visible;opacity:1}
.ct-unused-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.ct-panel{position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));max-height:74svh;overflow:auto;background:#0b0b0b;border:1px solid #fff2;border-radius:26px;padding:6px 8px 12px;transform:translateY(28px);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ct-unused-sheet.open .ct-panel{transform:none}
.ct-ph{display:flex;justify-content:space-between;align-items:center;padding:14px 12px 4px}
.ct-ph button{all:unset;cursor:pointer;color:#fffa;padding:8px}
.ct-gh{padding:16px 12px 6px;color:var(--o)}
.ct-row{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:12px;padding:14px 12px;border-radius:14px;cursor:pointer;font:400 17px/1.2 var(--sans)}
.ct-row:hover,.ct-row:active{background:#ffffff14}
.ct-row i{width:10px;height:10px;border-radius:50%;border:2px solid #fff;flex:none}.ct-row i.ct-g0{background:var(--o);border-color:var(--o)}.ct-row i.ct-g1{background:#fff}
.ct-row b{margin-left:auto;font:500 12px var(--mono);color:#fffa}
@media(min-width:900px){
.tupa-contour{--pad:clamp(32px,3.4vw,52px);padding:12px 16px 16px;gap:14px}
.ct-box{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);grid-template-rows:auto 1fr auto;grid-template-areas:"meta meta" "copy stage" "dock stage";column-gap:clamp(24px,4vw,72px);padding:var(--pad)}
.ct-meta{grid-area:meta}.ct-copy{grid-area:copy;align-self:end;padding-top:0;pointer-events:auto}.ct-stage{grid-area:stage;margin:0}
.ct-dock{grid-area:dock;margin:32px 0 0;padding:22px 0 0;background:none;max-width:540px}
.ct-copy h1{font-size:clamp(80px,9vw,150px)}.ct-sub{display:block;max-width:32ch;color:#fffb;margin:18px 0 0;font-size:18px}
.ct-reading{font-size:clamp(70px,6vw,96px)}.ct-rn{font-size:28px}
.ct-rl,.ct-pt text{display:block}.ct-pt .ct-dot{r:7;stroke-width:2.2}.ct-pt .ct-target{r:22}.ct-pt.active .ct-dot{r:11}.ct-pt.active .ct-target{r:22}
.ct-seg button{padding:15px 0}
.ct-unused-backdrop{background:rgba(0,0,0,.35)}.ct-panel{left:auto;right:16px;top:84px;bottom:auto;width:380px;max-height:calc(100svh - 108px)}}
/* On phones the SVG is scaled down to ~35%, so the r:22 target rendered about 24px.
   r:68 brings the tap area to roughly 36px without making neighbouring cities overlap. */
@media(max-width:600px){.ct-pt .ct-target{r:68}}
@media(prefers-reduced-motion:reduce){.tupa-contour *,.tupa-contour *::before,.tupa-contour *::after{animation:none!important;transition:none!important}}

.tupa-contour{--o:#ff5b00;--serif:"Instrument Serif",Georgia,serif;--mono:ui-monospace,Menlo,monospace;--sans:"Inter Tight Variable",system-ui,sans-serif;position:relative;background:#000;background-image:repeating-linear-gradient(90deg,#fff1 0 1px,transparent 1px 160px),repeating-linear-gradient(0deg,#fff1 0 1px,transparent 1px 160px);color:white;color-scheme:dark;padding-top:82px;touch-action:pan-y;overflow:clip;box-sizing:border-box;min-width:0}
.tupa-contour *,.tupa-contour *::before,.tupa-contour *::after{box-sizing:border-box}
.tupa-contour .ct-bar{position:relative;flex:none;top:auto;height:48px;z-index:2;margin:0;width:100%;gap:8px}
.tupa-contour .ct-box{min-width:0}
.tupa-contour .ct-dock{padding-bottom:12px}
.ct-stage{min-height:0;min-width:0}.ct-rt{overflow-wrap:anywhere}.ct-stage svg{touch-action:pan-y pinch-zoom}
.tupa-contour :is(button,a,[role=button]):focus-visible{outline:2px solid #ffb077;outline-offset:3px}.ct-stage [role=button]:focus-visible .ct-target{stroke:#ffb077;fill:#ff5b003b}
.tupa-contour .ct-panel{margin:0;color:#fff;max-width:calc(100% - 16px);overscroll-behavior:contain;position:fixed;top:auto;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));transform:none;scrollbar-color:#777 #0b0b0b}
.tupa-contour .ct-panel::backdrop{background:#0009;backdrop-filter:blur(5px)}
.ct-ph button,.tupa-contour .ct-cbtn{min-height:44px}.tupa-contour .ct-cbtn{flex:none}.tupa-contour .ct-seg button{box-sizing:border-box;min-height:44px;padding:0 3px}.ct-gh{margin:0}
.ct-bottom{display:flex;justify-content:space-between;align-items:center;font:500 11px var(--mono);color:#ddd;gap:6px}
.ct-bottom small a{display:inline;min-height:0;white-space:nowrap}.ct-bottom>a{white-space:nowrap}.ct-bottom a{color:#fff;text-decoration:underline;text-underline-offset:3px;min-height:44px;display:inline-flex;align-items:center}
.tupa-contour .ct-reading{line-height:.91;white-space:nowrap}.ct-reading span{display:block}.ct-reading small{display:block;margin-left:0;margin-top:10px}
@media(min-width:900px){.tupa-contour{padding-top:82px;padding-bottom:88px}.tupa-contour .ct-panel{left:auto;right:16px;top:84px;bottom:auto;width:380px}.ct-stage svg{max-height:64svh}.tupa-contour .ct-copy h1{font-size:clamp(70px,8.7vw,132px)}.ct-stage text{pointer-events:none}}
@media(max-width:899px){.tupa-contour{--pad:18px;padding-bottom:calc(var(--dock-h,80px) + 12px)}.ct-stage svg{max-height:30svh}.ct-copy{padding-top:12px}.ct-seg button{font-size:10px}.ct-reading{font-size:44px}.ct-nav{gap:4px}.ct-rn{font-size:20px}.ct-dock{gap:8px}.ct-sub{margin-top:8px!important}.ct-stage svg{max-height:28svh}}
@media(max-width:355px){.tupa-contour{--pad:13px}.tupa-contour .ct-brand{font-size:17px;gap:6px}.ct-brand i{display:block}.tupa-contour .ct-bar{padding-left:12px}.tupa-contour .ct-cbtn{padding:0 12px}.ct-brand svg{width:21px}.ct-meta{font-size:9px}.ct-reading{font-size:34px}.ct-ro{gap:6px}.ct-nav button{font-size:14px}.ct-rn{font-size:16px}.ct-rk{font-size:9px;letter-spacing:.07em;white-space:normal}.ct-mono.ct-meta{gap:3px}.ct-nav button{width:44px;height:44px}.ct-seg button b{margin-left:3px}.tupa-contour .ct-copy h1{font-size:clamp(42px,15vw,56px)}}
</style>

<style>
.app:has(.tupa-contour[data-entry="on"]) > :is(.orn,.snd,.sn-wrap,.vdock){visibility:hidden;pointer-events:none}
.app:has(.tupa-contour[data-entry="on"]) > .dock{visibility:visible;z-index:130}
/* a dica das cachoeiras encostava no Dock na entrada do hero */
.app:has(.tupa-contour[data-entry="on"]) .casc-tip,.app:has(.tupa-contour[data-entry="on"]) .casc-mini{visibility:hidden;pointer-events:none}
</style>
