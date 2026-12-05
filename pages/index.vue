<template>
  <main ref="root" class="home">
    <!-- 01 HERO -->
    <section ref="hero" class="hero">
      
      <svg class="caldera" viewBox="0 0 800 800" aria-hidden="true">
        <g v-for="(l, i) in STRATA" :key="i" :class="`strata s${i}`">
          <path :d="l.d" :fill="l.fill" :fill-opacity="l.fo" :stroke="l.stroke" :stroke-opacity="l.so" :stroke-width="l.sw" stroke-linejoin="miter" shape-rendering="crispEdges" :stroke-dasharray="l.dash" />
        </g>
        <g class="faults" fill="none" stroke="#e8ff2a" stroke-opacity=".8" stroke-width="2.5" stroke-linejoin="miter">
          <path v-for="(f, i) in FAULTS" :key="i" :d="f" />
        </g>
      </svg>
      <svg class="hero-sprite" viewBox="0 0 30 20" aria-hidden="true" shape-rendering="crispEdges"><rect v-for="(c, i) in SPRITE" :key="i" :x="c.x" :y="c.y" width="1" height="1" :class="c.c" /></svg>
      <div class="hero-meta mono"><span>{{ t(`PLANALTO VULCÂNICO`) }}</span><span>21°47′S 46°33′O</span><span>{{ t(`ALT. 1300 M`) }}</span></div>
      <h1 class="display hero-h" aria-label="Vulcan Observatory">
        <span class="mask-line"><span class="hl">VULCAN</span></span>
        <span class="mask-line"><span class="hl o">OBSERVATORY</span></span>
      </h1>
      <div class="hero-halo" aria-hidden="true"><img :src="img(HERO_LOOP_IMGS[0])" alt="" width="1800" height="1200" decoding="async" /><canvas ref="cvHalo" /></div>
      <div ref="photo" class="hero-photo"><img :src="img(HERO_LOOP_IMGS[0])" :alt="t(`Fotos reais do território e das pessoas do Planalto`)" width="1800" height="1200" fetchpriority="high" /><canvas ref="cvPhoto" /></div>
      <div class="hero-foot">
        <p class="hero-p">{{ t(`Caldas, Poços de Caldas, Águas da Prata, Andradas, Santa Rita de Caldas, São João da Boa Vista e Ibitiura de Minas. Uma caldera, sete cidades e a água que sai dela.`) }}</p>
        <BitsClickSpark spark-color="#e8ff2a" :spark-count="10" shape="dot" :duration="450"><a href="#diretorio" class="btn lava" data-cursor="ver">{{ t(`Ver o diretório`) }} <span>↓</span></a></BitsClickSpark><BitsClickSpark spark-color="#00f0ff" :spark-count="10" shape="dot" :duration="450"><a :href="legacyUrl" class="btn line" data-cursor="html">{{ t(`Página original`) }} <span>↗</span></a></BitsClickSpark>
        <span class="mono scroll-cue">{{ t(`Role ↓`) }}</span>
      </div>
    </section>

    <Highlights />

    <Marquee class="band display" :speed="90"><span>{{ t(`Água é bem comum`) }}</span><i>✦</i><span>{{ t(`Evidência da comunidade`) }}</span><i>✦</i><span>{{ t(`Planalto Vulcânico`) }}</span><i>✦</i></Marquee>

    <!-- 02 MANIFESTO -->
    <section class="sec manifesto">
      <div class="chap mono"><b>01</b><i /><span>{{ t(`Manifesto`) }}</span></div>
      <p ref="manifesto" class="man-t">{{ t(`Sob 1.300 metros de altitude, uma caldera colapsada de 33 km guarda as nascentes de sete cidades. Em 2012, uma criança de sete anos entrou numa campanha contra uma mina de bauxita. Hoje a pergunta é outra e maior: terras raras. Este observatório junta o que é público, com fonte e data, para a água ser defendida com evidência.`) }}</p>
    </section>

    <!-- 03 DESCENT -->
    <section ref="descent" class="descent">
      <div class="fx"><img :src="img('fig-dem-3d')" :alt="t(`Relevo 3D do maciço de Poços de Caldas, visto do sul para o norte`)" class="d-bg" loading="lazy" decoding="async" /></div>
      <div class="chap mono d-chap"><b>02</b><i /><span>{{ t(`A caldera`) }}</span></div>
      <svg class="d-rings" viewBox="0 0 800 800" aria-hidden="true">
        <circle v-for="(r, i) in [360, 270, 180, 90]" :key="r" :class="'dr dr' + i" cx="400" cy="400" :r="r" fill="none" stroke="#ff3b1d" stroke-width="3" pathLength="1" />
      </svg>
      <div class="d-steps">
        <div v-for="(s, i) in CALDERA_STEPS" :key="s.n" :class="'d-step ds' + i">
          <div class="d-n display">{{ s.n }}<small>{{ s.u }}</small></div>
          <p>{{ t(s.t) }}</p>
        </div>
      </div>
      <div class="d-cap mono">{{ t(`Relevo SRTM em 3D, exagero vertical de 3,5×. Fonte: Grohmann, Riccomini e Alves, Computers & Geosciences 33 (2007)`) }}</div>
    </section>

    <!-- 04 LAYERS: a geological column, stepped like strata -->
    <section class="gcol">
      <div class="crew-head"><div class="chap mono"><b>03</b><i /><span>{{ t(`Camadas do vulcão`) }}</span></div><h2 class="display big">{{ t(`Um vulcão,`) }}<br /><span class="o">{{ t(`cinco camadas`) }}</span></h2></div>
      <div class="gcol-col">
        <NuxtLink v-for="(p, i) in LAYERS" :key="p.n" :to="p.to" class="stratum rv" :style="{ '--sa': STRATA_ACC[i % STRATA_ACC.length] }">
          <span class="st-n display">{{ p.n }}</span>
          <figure class="st-img"><img :src="img(p.img)" :alt="t(p.y)" loading="lazy" width="1200" height="800" /></figure>
          <span class="st-b"><span class="display st-h">{{ t(p.y) }}</span><span class="st-t">{{ t(p.t) }}</span><span class="mono st-go">{{ t(`Abrir camada`) }} →</span></span>
        </NuxtLink>
      </div>
      <div class="strata-end"><a href="#diretorio" class="display big end-t" data-cursor="ver">{{ t(`Tudo isso,`) }}<br />{{ t(`aqui embaixo ↓`) }}</a></div>
    </section>

    <!-- 05 RUSH -->
    <section class="sec rush">
      <div class="fx"><FxView><BitsPixelBurst :colors="['#ff4d1f', '#ff2bd6', '#7b3dff', '#e8ff2a']" :speed="0.8" :light-mode="!isDark" /></FxView></div>
      <div class="chap mono"><b>04</b><i /><span>{{ t(`A corrida das terras raras`) }}</span></div>
      <div class="rush-grid">
        <div class="rush-l">
          <div class="rush-num display"><span ref="cClaims">0</span></div>
          <div class="mono">{{ t(`processos minerários registrados na ANM no recorte do planalto. Um polígono é um direito ou pedido, não uma licença.`) }}</div>
          <div class="rush-mini mono"><div><b ref="cAgents">0</b>{{ t(`agentes culturais no mapa`) }}</div><div><b ref="cProt">0</b>{{ t(`áreas protegidas`) }}</div></div>
        </div>
        <div class="rush-r">
          <div class="r-blk rv"><div class="mono">{{ t(`Poços de Caldas · Viridis`) }}</div><h3 class="display">Colossus</h3><p>{{ t(`Licença prévia aprovada pelo Copam em 19 de dezembro de 2025, depois de duas votações adiadas. Preocupações: mineração na zona de recarga do Aquífero Alcalino e 93 nascentes na área do projeto, segundo o movimento (98 segundo o MPF).`) }}</p></div>
          <div class="r-blk rv"><div class="mono">{{ t(`Caldas · Meteoric`) }}</div><h3 class="display">Caldeira</h3><p>{{ t(`Licença prévia aprovada em 19 de dezembro de 2025. A menos de 2 km da unidade de descomissionamento da INB, que produziu urânio de 1982 a 1995.`) }}</p></div>
          <figure class="r-fig"><img :src="img('fig-rare-earth-map')" :alt="t(`Mapa de processos de terras raras ao redor do planalto, por titular`)" loading="lazy" width="1800" height="1300" /></figure>
        </div>
      </div>
      <h3 class="display demands-h big">{{ t(`12 demandas, `) }}<span class="o grad-anim">{{ t(`6 delas aqui`) }}</span></h3>
      <ol class="demands"><li v-for="(d, i) in DEMANDS" :key="i" class="rv"><span class="mono">{{ String(i + 1).padStart(2, '0') }}</span><p>{{ t(d) }}</p></li></ol>
      <p class="mono mut" style="margin-top:2rem">{{ t(`Resumo da Agenda de Reivindicações, Terra Viva / Água Rara, Poços de Caldas, 25 de junho de 2026.`) }}</p>
    </section>

    <!-- 06 LIVE MAP -->
    <section ref="mapSec" class="mapsec">
      <div class="chap mono ms-chap"><b>05</b><i /><span>{{ t(`Mapa vivo`) }}</span></div>
      <h2 class="display big ms-h">{{ t(`O território`) }}<br /><span class="o">{{ t(`em camadas`) }}</span></h2>
      <div class="ms-map"><EgMapFrame /></div>
      <NuxtLink to="/mapa" class="btn ms-cta" data-cursor="ver">{{ t(`Tela cheia →`) }}</NuxtLink>
    </section>

    <!-- DIRETORIO -->
    <section id="diretorio" class="dir">
      <div class="fx"><FxView><BitsPixelStars :light-mode="!isDark" /></FxView></div>
      <div class="chap mono"><b>06</b><i /><span>{{ t(`Diretório vivo`) }}</span></div>
      <h2 class="display big">{{ t(`Coletivos, espaços`) }}<br /><span class="o">{{ t(`e movimentos`) }}</span></h2>
      <div class="dir-bar">
        <input v-model="q" class="dir-q" type="search" :placeholder="t(`Buscar por nome`)" :aria-label="t(`Buscar no diretório`)" />
        <button v-for="k in kinds" :key="k.k" class="chip" :class="{ on: kind === k.k }" @click="kind = kind === k.k ? '' : k.k">{{ t(k.label) }} <i>{{ k.n }}</i></button>
      </div>
      <ul class="dir-list">
        <li v-for="a in shown" :key="a[4] + a[2]"><a :href="a[4]" target="_blank" rel="noopener"><span class="mono">{{ labelOf(a[5]) }}</span><span class="dir-n">{{ a[2] }}</span><span class="mono">{{ a[3] === 'f' ? 'Floresta Ativista' : 'Mapa Cultura Viva' }} ↗</span></a></li>
      </ul>
      <p class="mono dir-c">{{ filtered.length }} {{ t('de') }} {{ agents.length }} {{ t('registros públicos. Fonte: Mapa Cultura Viva e Floresta Ativista, atualizados pela coleta diária.') }}</p>
      <button v-if="filtered.length > limit" class="btn line" @click="limit += 40">{{ t(`Ver mais`) }}</button>
      <div v-if="hasIg" class="ig-sec">
        <h3 class="display ig-h">{{ t(`Posts de coletivos`) }}</h3>
        <p class="mono mut">{{ t(`Posts públicos do Instagram, incorporados pelo player oficial a partir de links curados. Sem raspagem.`) }}</p>
        <LazyInstagramGrid />
      </div>
    </section>

    <!-- CANAIS -->
    <section id="canais" class="dir canais">
      <div class="chap mono"><b>07</b><i /><span>{{ t(`Quem pode resolver`) }}</span></div>
      <h2 class="display big">{{ t(`Canais de`) }}<br /><span class="o">{{ t(`denúncia e acesso`) }}</span></h2>
      <div class="dir-bar"><button v-for="k2 in ['', 'ambiental', 'social', 'criminal', 'comunitario', 'camara', 'prefeitura']" :key="k2" class="chip" :class="{ on: ctipo === k2 }" @click="ctipo = k2">{{ t(CHIP[k2] || 'todos') }}</button></div>
      <ul class="dir-list">
        <li v-for="c in canaisShown" :key="c.url"><a :href="c.url" target="_blank" rel="noopener"><span class="mono">{{ t(c.tipo) }}<br />{{ c.ambito }}</span><span class="dir-n">{{ t(c.nome) }}<b v-if="c.tel" class="can-t mono">{{ c.tel }}</b><b v-if="c.app" class="can-t mono">APP</b><small class="can-q">{{ t(c.quem) }}</small></span><span class="mono">{{ t(c.status === 'ok' ? 'Site oficial ↗' : 'Site oficial ↗ (confirmar)') }}</span></a></li>
      </ul>
      <p class="mono dir-c">{{ t('Só canais institucionais públicos, sem telefones pessoais. Verificado em') }} {{ canais?.checked_at }}. {{ t('Números só quando publicados na página oficial.') }}</p>
    </section>

    <!-- 07 SCIENCE -->
    <section class="sec sci">
      <div class="chap mono"><b>06</b><i /><span>{{ t(`Ciência`) }}</span></div>
      <h2 class="display big">{{ t(`O chão tem memória`) }}</h2>
      <p class="sci-p">{{ t(`Falhas antigas ainda se movem sob o planalto. Cada furo, cava e pilha de rejeito está sobre um terreno que lembra, e vaza.`) }}</p>
      <Marquee class="figs" :speed="60"><figure v-for="f in figs" :key="f"><img :src="img(f)" :alt="'Figura científica ' + f" loading="lazy" height="520" /></figure></Marquee>
    </section>

    <!-- 08 CITIES -->
    <section id="cidades" ref="cities" class="sec cities">
      <div class="chap mono"><b>07</b><i /><span>{{ t(`Sete cidades`) }}</span></div>
      <ul class="c-list">
        <li v-for="(c, i) in CITY_ORDER" :key="c" :data-img="CITY_IMG[c]">
          <NuxtLink :to="{ path: '/explorar', query: { cidade: c } }" class="c-row" data-cursor="ver">
            <span class="mono">{{ String(i + 1).padStart(2, '0') }}</span><span class="display c-n">{{ c }}</span><span class="mono c-k">{{ cityCount[c] ?? 0 }} {{ t('itens') }}</span>
          </NuxtLink>
        </li>
      </ul>
      <div ref="hoverImg" class="c-hover"><img v-for="c in CITY_ORDER" :key="c" :src="img(CITY_IMG[c]!)" :data-c="c" alt="" /></div>
    </section>

    <!-- 09 NEWS -->
    <section class="sec news">
      <div class="chap mono"><b>08</b><i /><span>{{ t(`Agora na região`) }}</span></div>
      <ul class="n-list">
        <li v-for="n in news" :key="n.id" class="rv"><a :href="n.url" target="_blank" rel="noopener"><span class="mono">{{ n.published_at?.slice(0, 10) }}</span><span class="n-t">{{ n.title }}</span><span class="mono mut">{{ n.source.name }}</span></a></li>
      </ul>
      <p class="mono mut">{{ t(`Só título e link, com a fonte. Coleta diária.`) }}</p>
    </section>

    <!-- OUTRO -->
    <section ref="outro" class="outro">
      <div class="fx"><FxView><BitsLightRays v-if="isDark" rays-origin="bottom-center" rays-color="#ff2d6f" :ray-length="1.8" :light-mode="!isDark" :opacity="0.85" /></FxView></div>
      <p class="display o-t">
        <span class="mask-line"><span class="ol">{{ t(`A gente vive`) }}</span></span><span class="mask-line"><span class="ol">{{ t(`de água,`) }}</span></span><span class="mask-line"><span class="ol o">{{ t(`não de minério`) }}</span></span>
      </p>
      <div class="o-b"><a href="#diretorio" class="btn lava">{{ t(`Diretório`) }}</a><NuxtLink to="/mapa" class="btn line">{{ t(`Mapa em tela cheia`) }}</NuxtLink></div>
    </section>
  </main>
</template>

<script setup lang="ts">
const KIND_LABEL: Record<string, string> = { artist_group: 'Coletivo artístico', cultural_center: 'Espaço cultural', rural: 'Rural e agroecologia' }
const { t, locale } = useLocale()
const igData = await useInstagramPosts()
const hasIg = computed(() => (igData.value?.posts?.length ?? 0) > 0)
const legacyUrl = useRuntimeConfig().app.baseURL + 'legacy/'
const CHIP: Record<string, string> = { ambiental: 'ambiental', social: 'social', criminal: 'criminal', comunitario: 'comunitário', camara: 'câmara', prefeitura: 'prefeitura' }
const labelOf = (k: string) => KIND_LABEL[k] ?? k
const base0 = useRuntimeConfig().app.baseURL
const { data: agentsData } = await useFetch<any[]>(`${base0}data/eg-agents.json`, { server: false, default: () => [] })
const agents = computed(() => agentsData.value ?? [])
const { data: canais } = await useFetch<any>(`${base0}data/canais.json`, { server: false, default: () => ({ items: [] }) })
const ctipo = ref('')
const canaisShown = computed(() => (canais.value?.items ?? []).filter((c: any) => !ctipo.value || c.tipo === ctipo.value))
const q = ref(''); const kind = ref(''); const limit = ref(40)
const kinds = computed(() => { const m: Record<string, number> = {}; agents.value.forEach((a) => (m[a[5]] = (m[a[5]] || 0) + 1)); return Object.entries(m).map(([k, n]) => ({ k, n, label: labelOf(k) })).sort((a, b) => b.n - a.n) })
const filtered = computed(() => agents.value.filter((a) => (!kind.value || a[5] === kind.value) && (!q.value || a[2].toLowerCase().includes(q.value.toLowerCase()))))
const shown = computed(() => filtered.value.slice(0, limit.value))
import { HERO_IMG, HERO_LOOP_IMGS, HERO_LOOP_MS, HERO_CIRCLE_START, HERO_CIRCLE_MOBILE, CALDERA_STEPS, LAYERS, DEMANDS, CITY_ORDER, CITY_IMG } from '~/content/home'
const img = useImg()
const HERO_LOOP = HERO_LOOP_IMGS
// Geological crust: irregular concentric strata around the photo, deterministic so server and client match.
const blob = (r: number, amp: number, k: number, ph: number) => {
  const pts: string[] = []
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 2
    const w = Math.sin(a * k + ph) * amp + Math.sin(a * (k * 2 + 1) + ph * 2.3) * amp * 0.45 + Math.sin(a * 3 + ph * 0.7) * amp * 0.6
    pts.push(`${Math.round((400 + (r + w) * Math.cos(a)) / 10) * 10} ${Math.round((400 + (r + w) * Math.sin(a)) / 10) * 10}`)
  }
  return 'M' + pts.join('L') + 'Z'
}
// Pixel-art volcano: outline only (line art), lava in the crater, smoke and sparks that blink in steps.
const SPRITE = (() => {
  const out: { x: number; y: number; c: string }[] = []
  for (let y = 6; y < 19; y++) { const hw = 2 + Math.round((y - 6) * 1.05); out.push({ x: 15 - hw, y, c: 'sp-o' }, { x: 14 + hw, y, c: 'sp-o' }); if (y % 4 === 2 && y > 8) for (let x = 15 - hw + 1; x < 14 + hw; x += 2) out.push({ x, y, c: 'sp-s' }) }
  for (let x = 0; x < 30; x++) out.push({ x, y: 19, c: 'sp-o' })
  for (let x = 12; x <= 17; x++) out.push({ x, y: 6, c: x % 2 ? 'sp-y' : 'sp-r' }, { x, y: 7, c: 'sp-r' })
  ;[[14, 4, 'sp-r b1'], [16, 3, 'sp-y b2'], [12, 3, 'sp-y b3'], [15, 1, 'sp-r b2'], [13, 0, 'sp-m b1'], [17, 5, 'sp-r b3'], [11, 5, 'sp-r b2']].forEach(([x, y, c]) => out.push({ x: x as number, y: y as number, c: c as string }))
  return out
})()
const STRATA = [
  { r: 392, amp: 7, k: 5, ph: 0.4, fill: 'none', fo: 0, stroke: 'var(--edge)', so: 0.55, sw: 2, dash: '4 10' },
  { r: 352, amp: 9, k: 6, ph: 1.7, fill: 'none', fo: 0, stroke: '#7b3dff', so: 0.95, sw: 3, dash: '' },
  { r: 308, amp: 10, k: 4, ph: 2.9, fill: 'none', fo: 0, stroke: '#ff2bd6', so: 0.95, sw: 3, dash: '' },
  { r: 262, amp: 9, k: 7, ph: 4.1, fill: 'none', fo: 0, stroke: '#00f0ff', so: 0.95, sw: 3, dash: '18 8' },
  { r: 222, amp: 8, k: 5, ph: 5.3, fill: '#ff4d1f', fo: 0.12, stroke: '#e8ff2a', so: 0.95, sw: 3, dash: '' },
  { r: 188, amp: 7, k: 8, ph: 0.9, fill: '#ff4d1f', fo: 0.4, stroke: '#ff4d1f', so: 1, sw: 4, dash: '' },
  { r: 150, amp: 5, k: 6, ph: 2.2, fill: '#ff4d1f', fo: 0.9, stroke: '#e8ff2a', so: 1, sw: 3, dash: '' },
]
STRATA.forEach((l: any) => { l.d = blob(l.r, l.amp, l.k, l.ph) })
const FAULTS = Array.from({ length: 9 }, (_, j) => {
  const a0 = (j / 9) * Math.PI * 2 + 0.3, r0 = 225 + (j % 3) * 20, r1 = 392 - (j % 2) * 30
  let d = '', n = 5
  for (let i = 0; i <= n; i++) {
    const r = r0 + ((r1 - r0) * i) / n, a = a0 + Math.sin(i * 2.1 + j) * 0.05
    d += `${i ? 'L' : 'M'}${(400 + r * Math.cos(a)).toFixed(1)} ${(400 + r * Math.sin(a)).toFixed(1)}`
  }
  return d
})
// The hero loop is drawn on two canvases (centre photo untouched, halo filtered by CSS). Frames after the first are not <img> elements,
// so they do not become late LCP candidates. The first <img> stays for the first paint, for no-JS and for reduced motion.
const cvHalo = ref<HTMLCanvasElement>(), cvPhoto = ref<HTMLCanvasElement>()
let heroTimer: any
const heroStart = async () => {
  const frames = await Promise.all(HERO_LOOP_IMGS.map((n) => new Promise<HTMLImageElement>((ok) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = () => ok(im); im.src = img(n) })))
  const cvs = [cvHalo.value, cvPhoto.value].filter(Boolean) as HTMLCanvasElement[]
  const size = () => { const k = Math.min(devicePixelRatio || 1, 1.25); cvs.forEach((c) => { const px = c === cvHalo.value ? 1 / 12 : k; c.width = Math.max(8, Math.round(c.clientWidth * px)); c.height = Math.max(8, Math.round(c.clientHeight * px)) }) }
  const draw = (i: number) => {
    const im = frames[i]; if (!im?.naturalWidth) return
    cvs.forEach((c) => { const g = c.getContext('2d')!, r = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r; g.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h) })
  }
  size(); addEventListener('resize', () => { size(); draw(cur) })
  let cur = 0; draw(0)
  heroTimer = setInterval(() => { cur = (cur + 1) % frames.length; draw(cur) }, HERO_LOOP_MS)
}
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const go = () => setTimeout(heroStart, 300)
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true })
})
onBeforeUnmount(() => clearInterval(heroTimer))
const { isDark } = useTheme()
const entities = await useEntities()
const eg = await useEgSummary()
const cityCount = computed(() => entities.value.entities.reduce<Record<string, number>>((a, e) => ((a[e.city] = (a[e.city] ?? 0) + 1), a), {}))
const news = computed(() => entities.value.entities.filter((e) => e.type === 'noticia' && e.published_at).sort((a, b) => b.published_at!.localeCompare(a.published_at!)).slice(0, 8))
const figs = ['fig-geology', 'fig-isobase-3d', 'fig-radial', 'fig-charts', 'fig-processos-map', 'fig-dem-3d']

const root = ref<HTMLElement>(), hero = ref<HTMLElement>(), photo = ref<HTMLElement>(), manifesto = ref<HTMLElement>(), descent = ref<HTMLElement>()
const STRATA_ACC = ['#00f0ff', '#ff2bd6', '#e8ff2a', '#7b3dff', '#ff4d1f']
const mapSec = ref<HTMLElement>(), cities = ref<HTMLElement>(), hoverImg = ref<HTMLElement>(), outro = ref<HTMLElement>()
const cClaims = ref<HTMLElement>(), cAgents = ref<HTMLElement>(), cProt = ref<HTMLElement>()
let mapRef: any
const onMap = (m: any) => { mapRef = m }
const mapOn = ref(false)
if (import.meta.client) useIntersectionObserver(mapSec, ([e]) => { if (e?.isIntersecting) mapOn.value = true }, { rootMargin: '60% 0px' })

useGsapScope(root, ({ gsap, ScrollTrigger, SplitText, mm }) => {
  const reduce = '(prefers-reduced-motion: reduce)', ok = '(prefers-reduced-motion: no-preference)'

  mm.add(ok, () => {
    // Hero intro: big words rise out of masks, rings draw, photo circle appears.
    const intro = gsap.timeline({ delay: sessionStorage.getItem('vo-pre-done') ? 0.1 : 2.4 })
    intro.from('.hero .hl', { yPercent: 115, duration: 1.3, ease: 'power4.out', stagger: 0.12 })
      .from('.hero .strata', { scale: 0.5, opacity: 0, duration: 1.6, ease: 'expo.out', transformOrigin: '50% 50%', stagger: 0.12 }, 0)
      .from('.hero-photo', { scale: 0.6, opacity: 0, duration: 1.2 }, 0.3)
      .from('.hero-meta span, .hero-foot > *', { y: 24, opacity: 0, stagger: 0.08, duration: 0.8 }, 0.6)
    gsap.utils.toArray<SVGElement>('.hero .strata').forEach((g, i) => gsap.to(g, { rotation: (i % 2 ? -360 : 360), transformOrigin: '50% 50%', duration: 90 + i * 40, repeat: -1, ease: 'none' }))
    gsap.to('.hero .faults', { rotation: 360, transformOrigin: '50% 50%', duration: 240, repeat: -1, ease: 'none' })

    // Hero scroll: the photo circle opens until it fills the screen, the words drift apart.
    const mob = window.innerWidth < 700
    const heroTl = gsap.timeline({ scrollTrigger: { trigger: hero.value, start: 'top top', end: '+=140%', scrub: 0.6, pin: true, anticipatePin: 1 } })
    heroTl.to('.hero-halo', { opacity: 0, ease: 'none' }, 0)
    heroTl.fromTo(photo.value, { clipPath: `circle(${mob ? HERO_CIRCLE_MOBILE : HERO_CIRCLE_START}% at 50% ${mob ? 40 : 62}%)` }, { clipPath: 'circle(95% at 50% 56%)', ease: 'none' }, 0)
      .to('.hero .hl', { yPercent: (i: number) => (i === 1 ? -20 : 0), scale: 1.12, ease: 'none' }, 0)
      .to('.hero .caldera', { scale: 1.6, opacity: 0, ease: 'none' }, 0)
      .to('.hero-foot', { opacity: 0, y: 60, ease: 'none' }, 0)

    // Manifesto: each word lights up with the scroll.
    const sp = new SplitText(manifesto.value, { type: 'words' })
    gsap.fromTo(sp.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: manifesto.value, start: 'top 80%', end: 'bottom 45%', scrub: true } })

    // Descent: four rings draw one by one while the numerals swap.
    const dt = gsap.timeline({ scrollTrigger: { trigger: descent.value, start: 'top top', end: '+=320%', scrub: 0.5, pin: true } })
    dt.from('.d-bg', { scale: 1.25, ease: 'none', duration: 4 }, 0)
    CALDERA_STEPS.forEach((_, i) => {
      dt.fromTo('.dr' + i, { strokeDashoffset: 1, strokeDasharray: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 1 }, i)
      if (i) dt.to('.ds' + (i - 1), { yPercent: -60, opacity: 0, duration: 0.4 }, i - 0.1)
      dt.fromTo('.ds' + i, { yPercent: i ? 60 : 0, opacity: i ? 0 : 1 }, { yPercent: 0, opacity: 1, duration: 0.5 }, i ? i - 0.05 : 0)
    })

    // Counters
    const count = (el: HTMLElement | undefined, to: number) => { if (!el) return; const o = { v: 0 }; gsap.to(o, { v: to, duration: 2.2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true }, onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString('pt-BR')) }) }
    watch(() => eg.value?.claims, (n) => { if (n) { count(cClaims.value, n); count(cAgents.value, eg.value?.agents); count(cProt.value, eg.value?.protected_areas); nextTick(() => ScrollTrigger.refresh()) } }, { immediate: true })

    // Blocks that slide in
    gsap.utils.toArray<HTMLElement>('.rv').forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 0.9, startAt: { y: 50 }, scrollTrigger: { trigger: el, start: 'top 88%' } }))
    gsap.from('.r-fig', { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: { trigger: '.r-fig', start: 'top 80%' } })
    gsap.fromTo('.r-fig img', { yPercent: -10, scale: 1.15 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.r-fig', scrub: true } })

    // Live map: zoom follows the scroll.
    ScrollTrigger.create({ trigger: mapSec.value, start: 'top 80%', end: 'bottom 20%', scrub: true, onUpdate: (s: any) => { mapRef?.jumpTo({ zoom: 8.4 + s.progress * 1.5, center: [-46.55 + s.progress * 0.04, -21.95] }) } })
    gsap.from('.ms-h', { y: 80, opacity: 0, scrollTrigger: { trigger: mapSec.value, start: 'top 75%' } })

    // Cities: a photo follows the cursor over the list.
    const box = hoverImg.value!; const imgs = Array.from(box.querySelectorAll('img'))
    const mx = gsap.quickTo(box, 'x', { duration: 0.5 }), my = gsap.quickTo(box, 'y', { duration: 0.5 })
    gsap.set(box, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 })
    cities.value!.addEventListener('pointermove', (e) => { mx(e.clientX); my(e.clientY - cities.value!.getBoundingClientRect().top) })
    gsap.utils.toArray<HTMLElement>('.c-list li').forEach((li) => {
      li.addEventListener('pointerenter', () => { imgs.forEach((im) => (im.style.opacity = im.dataset.c === li.querySelector('.c-n')!.textContent ? '1' : '0')); gsap.to(box, { scale: 1, opacity: 1, duration: 0.4 }) })
      li.addEventListener('pointerleave', () => gsap.to(box, { scale: 0, opacity: 0, duration: 0.3 }))
      gsap.from(li, { yPercent: 40, opacity: 0, duration: 0.9, scrollTrigger: { trigger: li, start: 'top 92%' } })
    })

    // Outro words
    gsap.from('.ol', { yPercent: 115, duration: 1.2, ease: 'power4.out', stagger: 0.12, scrollTrigger: { trigger: outro.value, start: 'top 60%' } })
  })

  mm.add(reduce, () => { document.documentElement.classList.remove('gsap-ready') })
})
</script>

<style scoped>
.o { color:transparent; -webkit-text-stroke:2px var(--ink) } .big { font-size:clamp(3.2rem,11vw,10rem); margin:0 }
/* hero */
.hero { position:relative; height:100svh; min-height:640px; overflow:hidden; display:grid; place-items:center; isolation:isolate }
.caldera { position:absolute; width:min(130vh,112vw); left:50%; top:62%; translate:-50% -50%; color:var(--ink); z-index:0; opacity:.7 }
.hero-meta { position:absolute; top:5.2rem; left:clamp(1rem,3vw,2.5rem); right:clamp(1rem,3vw,2.5rem); display:flex; justify-content:space-between; z-index:3 }
.hero-h { position:relative; z-index:3; font-size:clamp(4rem,min(17vw,33vh),30rem); text-align:center; margin:0; color:var(--ink); pointer-events:none }
.hero-h .mask-line { padding:.06em .14em .14em .04em } .hero-h .hl { text-shadow:.045em .045em 0 var(--edge2) } .hero-h .o { -webkit-text-stroke:3px var(--edge); text-shadow:.04em .04em 0 var(--edge2) }
.hero-halo { position:absolute; inset:0; z-index:1; clip-path:circle(37% at 50% 62%); opacity:.85; pointer-events:none; background:#120620 } .hero-halo img, .hero-halo canvas { filter:grayscale(1) contrast(1.35) brightness(.9); image-rendering:pixelated } .hero-halo::after { content:''; position:absolute; inset:0; background:linear-gradient(135deg,#7b3dff 0%,#ff2bd6 45%,#ff4d1f 75%,#e8ff2a 100%); mix-blend-mode:color } html.light .hero-halo { opacity:.7 } html.light .hero-halo img, html.light .hero-halo canvas { filter:grayscale(1) contrast(1.1) brightness(1.1) }
.hero-sprite { position:absolute; z-index:4; right:clamp(1rem,4vw,4rem); bottom:clamp(7rem,18vh,11rem); width:clamp(110px,13vw,190px); height:auto; pointer-events:none } .sp-o { fill:var(--edge) } .sp-s { fill:var(--edge2); opacity:.7 } .sp-y { fill:#e8ff2a } .sp-r { fill:#ff4d1f } .sp-m { fill:var(--mut) } .b1 { animation:bl 1.2s steps(2) infinite } .b2 { animation:bl 1.6s steps(2) infinite .3s } .b3 { animation:bl 1s steps(2) infinite .6s } @keyframes bl { 50% { opacity:0 } } @media (max-width:700px) { .hero-sprite { display:none } } @media (prefers-reduced-motion:reduce) { .b1,.b2,.b3 { animation:none } }
.hero-halo img, .hero-halo canvas { position:absolute; inset:0; width:100%; height:100%; object-fit:cover }
.hero-photo { position:absolute; inset:0; z-index:2; clip-path:circle(21% at 50% 62%) } @media (max-width:700px) { .hero-photo { clip-path:circle(16% at 50% 40%) } .hero-halo { clip-path:circle(30% at 50% 40%) } .caldera { top:40% !important; width:150vw !important } } .hero-photo img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; filter:contrast(1.1) saturate(1.1) } .hero-photo canvas { position:absolute; inset:0; width:100%; height:100%; filter:contrast(1.1) saturate(1.1) }
.hero-foot { position:absolute; z-index:4; left:clamp(1rem,3vw,2.5rem); right:clamp(1rem,3vw,2.5rem); bottom:clamp(1rem,3vw,2.5rem); display:flex; align-items:flex-end; justify-content:space-between; gap:2rem; flex-wrap:wrap }
.hero-p { max-width:34ch; margin:0; font-weight:500; color:var(--ink); padding:.7rem .9rem; border-radius:12px; background:color-mix(in srgb,var(--bg) 80%,transparent); backdrop-filter:blur(6px) }
.scroll-cue { color:#fff; mix-blend-mode:difference }
.band { background:var(--lava); color:#000; font-size:clamp(2.5rem,7vw,6rem); padding:1rem 0 .7rem; border-block:2px solid #000 } .band i { font-style:normal }
/* manifesto */
.manifesto { padding-block:clamp(7rem,16vw,15rem) }
.man-t { font-size:clamp(1.8rem,5.2vw,5rem); line-height:1.08; font-weight:600; letter-spacing:-.025em; max-width:22em; margin:0 }
/* descent */
.descent { position:relative; height:100svh; overflow:hidden; display:grid; place-items:center; background:#000; color:#f4f1ea }
.descent .fx img { object-fit:cover; opacity:.5; filter:grayscale(1) contrast(1.4) } .d-chap { position:absolute; top:5.5rem; left:clamp(1rem,4vw,3.5rem); z-index:3; margin:0 }
.d-rings { position:absolute; height:min(92vh,92vw); aspect-ratio:1; z-index:1;  } .dr { stroke-dasharray:1; stroke-dashoffset:0 }
.d-steps { position:relative; z-index:2; width:min(90%,60rem); height:60vh } .d-step { position:absolute; inset:0; display:grid; align-content:center; justify-items:center; text-align:center; gap:1.5rem }
.d-step:not(:first-child) { opacity:0 } .d-n { font-size:clamp(7rem,28vw,28rem); display:flex; align-items:baseline; gap:.1em; color:#ff3b1d; text-shadow:0 0 60px rgba(255,59,29,.55) } .d-n small { font-size:.28em; color:#f4f1ea; text-shadow:none }
.d-step p { max-width:30ch; font-size:clamp(1.1rem,2.2vw,1.8rem); margin:0; font-weight:500; backdrop-filter:blur(10px); padding:.4rem .8rem; background:rgba(0,0,0,.35) }
.d-cap { position:absolute; bottom:1.4rem; left:clamp(1rem,4vw,3.5rem); z-index:3; opacity:.7 }
/* layers: geological column */
.crew-head { padding:0 clamp(1rem,4vw,3.5rem); margin-bottom:1rem } .crew-head .big { font-size:clamp(2.6rem,7vw,6.5rem) }
.gcol { position:relative; padding:clamp(4rem,9vw,8rem) 0 }
.gcol-col { display:grid; gap:clamp(1rem,2vw,1.6rem); margin-top:2.5rem; padding:0 clamp(1rem,4vw,3.5rem) }
.stratum { --sa:#00f0ff; position:relative; display:grid; grid-template-columns:auto minmax(200px,32%) 1fr; gap:clamp(1rem,3vw,2.5rem); align-items:center; padding:clamp(1rem,2.5vw,2rem); border:2px solid var(--sa); background:color-mix(in srgb, var(--panel) 45%, transparent); text-decoration:none; color:var(--ink); box-shadow:var(--step) var(--step) 0 color-mix(in srgb, var(--sa) 45%, transparent); transition:transform .12s steps(2), box-shadow .12s steps(2) }
.stratum:nth-child(2) { margin-left:clamp(0px,4vw,64px) } .stratum:nth-child(3) { margin-left:clamp(0px,8vw,128px) } .stratum:nth-child(4) { margin-left:clamp(0px,12vw,192px) } .stratum:nth-child(5) { margin-left:clamp(0px,16vw,256px) }
.stratum:hover { transform:translate(-3px,-3px); box-shadow:9px 9px 0 color-mix(in srgb, var(--sa) 60%, transparent) }
.st-n { font-size:clamp(2.6rem,6vw,5rem); color:var(--sa); text-shadow:.06em .06em 0 var(--edge2); line-height:.8 }
.st-img { margin:0; aspect-ratio:3/2; overflow:hidden; border:2px solid var(--sa); position:relative } .st-img::after { content:''; position:absolute; inset:0; pointer-events:none; background:repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 1px, transparent 1px 3px); mix-blend-mode:overlay } .st-img img { width:100%; height:100%; object-fit:cover }
.st-b { display:grid; gap:.55rem; align-content:center } .st-h { font-size:clamp(1.8rem,3.6vw,3.2rem); line-height:.95; text-transform:uppercase } .st-t { color:var(--mut); line-height:1.45; max-width:52ch } .st-go { color:var(--sa); letter-spacing:.1em; text-transform:uppercase }
.strata-end { margin-top:clamp(2.5rem,6vw,4.5rem); text-align:center; padding:0 clamp(1rem,4vw,3.5rem) }
/* rush */
.rush { background:#0a0a0a; color:#f4f1ea; overflow:hidden } html.light .rush { background:#f4f1ea; color:#0a0a0a }
.rush-grid { position:relative; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.2fr); gap:clamp(2rem,6vw,6rem); align-items:start }
.rush-l { position:sticky; top:6rem } .rush-num { font-size:clamp(8rem,30vw,30rem); color:var(--lava); text-shadow:0 0 80px rgba(255,59,29,.35) } .rush-mini { display:flex; gap:2.5rem; margin-top:2rem } .rush-mini b { display:block; font:400 3.4rem/1 var(--display); color:var(--ink) }
.r-blk { padding-block:2.2rem; border-top:1px solid var(--line) } .r-blk h3 { font-size:clamp(3.5rem,9vw,8rem); margin:.3rem 0 .8rem } .r-blk p { max-width:46ch; margin:0 }
.r-fig { margin:2rem 0 0; overflow:hidden; aspect-ratio:4/3 } .r-fig img { width:100%; height:120%; object-fit:cover }
.demands-h { margin-top:clamp(5rem,10vw,9rem) !important }
.grad-anim { -webkit-text-stroke:0 !important; color:transparent !important; background:linear-gradient(90deg,var(--cyan),var(--pink),var(--acid),var(--pink),var(--cyan)); background-size:300% 100%; -webkit-background-clip:text; background-clip:text; animation:grad-x 7s linear infinite }
@keyframes grad-x { to { background-position:300% 0 } } @media (prefers-reduced-motion:reduce) { .grad-anim { animation:none } }
.demands { list-style:none; padding:0; margin:2rem 0 0; counter-reset:d } .demands li { display:grid; grid-template-columns:4rem 1fr; gap:1rem; padding:1.4rem 0; border-top:1px solid var(--line); font-size:clamp(1.2rem,2.4vw,2.2rem); font-weight:500; line-height:1.15 } .demands p { margin:0; max-width:34em }
/* map */
.mapsec { position:relative; height:120svh; padding:6rem clamp(1rem,4vw,3.5rem) 3rem; display:flex; flex-direction:column }
.ms-h { position:absolute; z-index:3; left:clamp(1rem,4vw,3.5rem); top:8rem; pointer-events:none; mix-blend-mode:difference; color:#fff; font-size:clamp(3rem,9vw,8.5rem) } .ms-h .o { -webkit-text-stroke-color:#fff }
.ms-chap { position:relative; z-index:3; mix-blend-mode:normal } .ms-map { position:relative; flex:1; border-radius:28px; overflow:hidden; border:1px solid var(--line) } .ms-cta { align-self:flex-end; margin-top:1.2rem }
/* sci */
.sci-p { max-width:36ch; font-size:clamp(1.2rem,2.4vw,2rem); margin:1.5rem 0 3rem } .figs { margin-inline:calc(-1 * clamp(1rem,4vw,3.5rem)) } .figs figure { margin:0 1rem } .figs img { height:min(52vh,520px); width:auto; max-width:none; filter:grayscale(1) contrast(1.15); transition:filter .4s } .figs figure:hover img { filter:none }
/* cities */
.cities { position:relative } .c-list { list-style:none; padding:0; margin:0 } .c-row { display:grid; grid-template-columns:4rem 1fr auto; align-items:baseline; gap:1rem; text-decoration:none; border-top:1px solid var(--line); padding:.4rem 0 .2rem; transition:padding .4s, color .3s }
.c-row:hover { padding-left:2rem; color:var(--lava) } .c-n { font-size:clamp(3rem,10vw,9rem) } .c-list li:last-child .c-row { border-bottom:1px solid var(--line) }
.c-hover { position:absolute; left:0; top:0; width:min(32vw,420px); aspect-ratio:4/5; pointer-events:none; z-index:5; overflow:hidden; border-radius:12px } .c-hover img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0 }
/* news */
.n-list { list-style:none; padding:0; margin:0 0 2rem } .n-list a { display:grid; grid-template-columns:8rem 1fr auto; gap:1rem; padding:1.2rem 0; border-top:1px solid var(--line); text-decoration:none; align-items:baseline; transition:color .25s, padding .35s } .n-list a:hover { color:var(--lava); padding-left:1rem }
.n-t { font-size:clamp(1.1rem,2.2vw,1.9rem); font-weight:600; line-height:1.15 }
/* outro */
.outro { position:relative; min-height:100svh; display:grid; place-content:center; text-align:center; overflow:hidden; padding:6rem 1rem; gap:2rem }
.o-t { position:relative; z-index:2; font-size:clamp(4rem,15vw,15rem); margin:0 } .o-b { position:relative; z-index:2; display:flex; gap:1rem; justify-content:center; flex-wrap:wrap }
@media (max-width:899px) {
  .stratum { grid-template-columns:auto 1fr; margin-left:0 !important } .stratum .st-img { grid-column:1 / -1; order:-1; aspect-ratio:16/10 }
  .rush-grid { grid-template-columns:1fr } .rush-l { position:static } .n-list a { grid-template-columns:1fr } .hero-meta span:nth-child(2) { display:none } .c-hover { display:none }
}
.end-t{text-decoration:none;color:var(--ink)}
.dir{position:relative;padding:8rem clamp(1rem,4vw,3.5rem)}
.dir .fx { z-index:0 } .dir > *:not(.fx) { position:relative; z-index:1 }
.dir-bar{display:flex;flex-wrap:wrap;gap:.5rem;margin:2rem 0}
.dir-q{flex:1 1 16rem;background:transparent;border:2px solid var(--ink);color:var(--ink);padding:.7rem 1rem;font:inherit;border-radius:999px}
.chip{background:transparent;border:2px solid var(--ink);color:var(--ink);padding:.6rem 1rem;border-radius:999px;font:inherit;cursor:pointer}.chip i{font-style:normal;opacity:.6;margin-left:.3rem}
.chip.on{background:var(--lava);border-color:var(--lava);color:#000}
.dir-list{list-style:none;padding:0;margin:0}.dir-list a{display:grid;grid-template-columns:9rem 1fr auto;gap:1rem;padding:1rem 0;border-top:1px solid var(--line);text-decoration:none;color:inherit;align-items:baseline;transition:padding .3s,color .25s}
.dir-list a:hover{color:var(--lava);padding-left:1rem}.dir-n{font-size:clamp(1.1rem,2vw,1.8rem);font-weight:500}.dir-c{margin:1.5rem 0;opacity:.7}
@media(max-width:700px){.dir-list a{grid-template-columns:1fr}}
.can-q{display:block;font-size:.9rem;font-weight:400;opacity:.7;margin-top:.2rem}
.can-t{display:inline-block;margin-left:.8rem;padding:.1rem .6rem;border:2px solid var(--lava);color:var(--lava);border-radius:999px;font-size:.8rem;vertical-align:middle}
.ig-sec{margin-top:4rem}.ig-h{font-size:clamp(2rem,5vw,4rem);margin:0 0 .5rem}
</style>
