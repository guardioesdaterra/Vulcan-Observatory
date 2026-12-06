<template>
  <main ref="root" class="home">
    <!-- 01 HERO -->
    <section ref="hero" class="hero">
      
      <svg class="caldera" viewBox="0 0 800 800" aria-hidden="true">
        <g v-for="(l, i) in STRATA" :key="i" :class="`strata s${i}`">
          <path :d="l.d" :fill="l.fill" :fill-opacity="l.fo" :stroke="l.stroke" :stroke-opacity="l.so" :stroke-width="l.sw" :stroke-dasharray="l.dash" />
        </g>
        <g class="faults" fill="none" stroke="#2bff88" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round">
          <path v-for="(f, i) in FAULTS" :key="i" :d="f" />
        </g>
      </svg>
      <div class="hero-meta mono"><span>{{ t(`PLANALTO VULCÂNICO`) }}</span><span>{{ t(`ALT. 1300 M`) }}</span></div>
      <div class="hero-side mono" aria-hidden="true">21°47′S 46°33′O · {{ t(`ALT. 1300 M`) }}</div>
      <h1 class="display hero-h" aria-label="Vulcan Observatory">
        <span class="mask-line"><span class="hl">VULCAN</span></span>
        <span class="mask-line"><span class="hl o">OBSERVATORY</span></span>
      </h1>
      <div ref="photo" class="hero-photo"><img :src="img(HERO_LOOP_IMGS[0])" :alt="t(`Fotos reais do território e das pessoas do Planalto`)" width="1800" height="1200" fetchpriority="high" /><canvas ref="cvPhoto" /></div>
      <div class="hero-foot">
        <p class="hero-p">{{ t(`Caldas, Poços de Caldas, Águas da Prata, Andradas, Santa Rita de Caldas, São João da Boa Vista e Ibitiura de Minas. Uma caldera, sete cidades e a água que sai dela.`) }}</p>
        <BitsClickSpark spark-color="#2bff88" :spark-count="10" shape="dot" :duration="450"><a href="#diretorio" class="btn lava" data-cursor="ver">{{ t(`Ver o diretório`) }} <span>↓</span></a></BitsClickSpark><BitsClickSpark spark-color="#2bff88" :spark-count="10" shape="dot" :duration="450"><a :href="legacyUrl" class="btn line" data-cursor="html">{{ t(`Página original`) }} <span>↗</span></a></BitsClickSpark>
        <span class="mono scroll-cue">{{ t(`Role ↓`) }}</span>
      </div>
    </section>

    <Highlights />

    <Marquee class="band display" :speed="90"><span>{{ t(`Água é bem comum`) }}</span><i>✦</i><span>{{ t(`Evidência da comunidade`) }}</span><i>✦</i><span>{{ t(`Planalto Vulcânico`) }}</span><i>✦</i></Marquee>

    <!-- 02 MANIFESTO -->
    <section class="sec manifesto">
      <div class="chap mono"><b>01</b><i /><span>{{ t(`Manifesto`) }}</span></div>
      <p ref="manifesto" class="man-t">{{ t(`Sob 1.300 metros de altitude, uma caldera colapsada de 33 km guarda as nascentes de sete cidades. Hoje a pergunta é grande: terras raras. Este observatório junta o que é público, com fonte e data, para a água ser defendida com evidência.`) }}</p>
    </section>

    <!-- 06 LIVE MAP -->
    <section ref="mapSec" class="mapsec">
      <div class="chap mono ms-chap"><b>02</b><i /><span>{{ t(`Mapa vivo`) }}</span></div>
      <h2 class="display big ms-h">{{ t(`O território`) }}<br /><span class="o">{{ t(`em camadas`) }}</span></h2>
      <div class="ms-map"><EgMapFrame /></div>
      <div class="clip-slot rv"><SceneClip n="02" title="O ciclo e o território" :start="100" :end="287" /></div>
      <NuxtLink to="/mapa" class="btn ms-cta" data-cursor="ver">{{ t(`Tela cheia →`) }}</NuxtLink>
    </section>

    <!-- 08 CITIES -->
    <section id="cidades" ref="cities" class="sec cities">
      <div class="chap mono"><b>03</b><i /><span>{{ t(`Sete cidades`) }}</span></div>
      <ul class="c-list">
        <li v-for="(c, i) in CITY_ORDER" :key="c" :data-img="CITY_IMG[c]">
          <NuxtLink :to="{ path: '/explorar', query: { cidade: c } }" class="c-row" data-cursor="ver">
            <span class="mono">{{ String(i + 1).padStart(2, '0') }}</span><span class="display c-n">{{ c }}</span><span class="mono c-k">{{ cityCount[c] ?? 0 }} {{ t('itens') }}</span>
          </NuxtLink>
        </li>
      </ul>
      <div ref="hoverImg" class="c-hover"><img v-for="c in CITY_ORDER" :key="c" :src="img(CITY_IMG[c]!)" :data-c="c" alt="" /></div>
    </section>

    <!-- 03 DESCENT -->
    <section ref="descent" class="descent">
      <div class="fx"><img :src="img('fig-dem-3d')" :alt="t(`Relevo 3D do maciço de Poços de Caldas, visto do sul para o norte`)" class="d-bg" loading="lazy" decoding="async" /></div>
      <div class="chap mono d-chap"><b>04</b><i /><span>{{ t(`A caldera`) }}</span></div>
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
      <div class="crew-head"><div class="chap mono"><b>05</b><i /><span>{{ t(`Camadas do vulcão`) }}</span></div><h2 class="display big">{{ t(`Um vulcão,`) }}<br /><span class="o">{{ t(`cinco camadas`) }}</span></h2></div>
      <div class="gcol-col">
        <NuxtLink v-for="(p, i) in LAYERS" :key="p.n" :to="p.to" class="stratum rv" :style="{ '--sa': STRATA_ACC[i % STRATA_ACC.length] }">
          <span class="st-n display">{{ p.n }}</span>
          <figure class="st-img"><img :src="img(p.img)" :alt="t(p.y)" loading="lazy" width="1200" height="800" /></figure>
          <span class="st-b"><span class="display st-h">{{ t(p.y) }}</span><span class="st-t">{{ t(p.t) }}</span><span class="mono st-go">{{ t(`Abrir camada`) }} →</span></span>
        </NuxtLink>
      </div>
      <div class="clip-slot rv"><SceneClip n="04" title="Urânio no planalto" :start="420" :end="660" /></div>
      <div class="strata-end"><a href="#diretorio" class="display big end-t" data-cursor="ver">{{ t(`Tudo isso,`) }}<br />{{ t(`aqui embaixo ↓`) }}</a></div>
    </section>

    <!-- 05 RUSH -->
    <section class="sec rush">
      <div class="fx"><FxView><BitsPixelBurst :colors="['#ff4d1f', '#ff3b30', '#ff3b30', '#2bff88']" :speed="0.8" :light-mode="!isDark" /></FxView></div>
      <div class="chap mono"><b>06</b><i /><span>{{ t(`A corrida das terras raras`) }}</span></div>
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
      <div class="clip-slot rv"><SceneClip n="05" title="Caldas e a INB" :start="660" :end="950" /></div>
      <h3 class="display demands-h big">{{ t(`12 demandas, `) }}<span class="o grad-anim">{{ t(`6 delas aqui`) }}</span></h3>
      <ol class="demands"><li v-for="(d, i) in DEMANDS" :key="i" class="rv"><span class="mono">{{ String(i + 1).padStart(2, '0') }}</span><p>{{ t(d) }}</p></li></ol>
      <p class="mono mut" style="margin-top:2rem">{{ t(`Resumo da Agenda de Reivindicações, Terra Viva / Água Rara, Poços de Caldas, 25 de junho de 2026.`) }}</p>
    </section>

    <!-- 09 NEWS -->
    <section class="sec news">
      <div class="chap mono"><b>07</b><i /><span>{{ t(`Agora na região`) }}</span></div>
      <ul class="n-list">
        <li v-for="n in news" :key="n.id" class="rv"><a :href="n.url" target="_blank" rel="noopener"><span class="mono">{{ n.published_at?.slice(0, 10) }}</span><span class="n-t">{{ n.title }}</span><span class="mono mut">{{ n.source.name }}</span></a></li>
      </ul>
      <div class="clip-slot rv"><SceneClip n="06" title="Monitorar para sempre" :start="950" :end="1230" /></div>
      <p class="mono mut">{{ t(`Só título e link, com a fonte. Coleta diária.`) }}</p>
    </section>

    <!-- DIRETORIO -->
    <section id="diretorio" class="dir">
      <div class="fx"><FxView><BitsPixelStars :light-mode="!isDark" /></FxView></div>
      <div class="chap mono"><b>08</b><i /><span>{{ t(`Diretório vivo`) }}</span></div>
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
      <div class="clip-slot rv"><SceneClip n="07" title="Vozes da comunidade" :start="1230" :end="1680" /></div>
      <div v-if="hasIg" class="ig-sec">
        <h3 class="display ig-h">{{ t(`Posts de coletivos`) }}</h3>
        <p class="mono mut">{{ t(`Posts públicos do Instagram, incorporados pelo player oficial a partir de links curados. Sem raspagem.`) }}</p>
        <LazyInstagramGrid />
      </div>
    </section>

    <!-- 07 SCIENCE -->
    <section class="sec sci">
      <div class="chap mono"><b>09</b><i /><span>{{ t(`Ciência`) }}</span></div>
      <h2 class="display big">{{ t(`O chão tem memória`) }}</h2>
      <p class="sci-p">{{ t(`Falhas antigas ainda se movem sob o planalto. Cada furo, cava e pilha de rejeito está sobre um terreno que lembra, e vaza.`) }}</p>
      <Marquee class="figs" :speed="60"><figure v-for="f in figs" :key="f"><img :src="img(f)" :alt="'Figura científica ' + f" loading="lazy" height="520" /></figure></Marquee>
          <div class="clip-slot rv"><SceneClip n="08" title="Pesquisa nos bairros" :start="1680" :end="1980" /></div>
    </section>

    <!-- 10 HISTORIA -->
    <section class="sec hist">
      <div class="chap mono"><b>10</b><i /><span>{{ t(`História das águas`) }}</span></div>
      <h2 class="display big">{{ t(`Um fio d'água,`) }}<br /><span class="o">{{ t(`cinco séculos`) }}</span></h2>
      <ol class="tl">
        <li class="rv"><span class="badge">{{ t(`Antes de Minas`) }}</span><p>{{ t(`Povos indígenas, como os Caiapó em Poços de Caldas, viviam neste território com outras ocupações e outras visões de mundo, muito antes do ouro e da mineração.`) }}</p></li>
        <li class="rv"><span class="badge">{{ t(`Séc. XV em diante`) }}</span><p>{{ t(`Bandeirantes paulistas descobrem ouro no território. Para escoar a riqueza nascem os caminhos do ouro, com postos militares e de controle fiscal — um deles entre o atual Bairro do Marco e o centro de Águas da Prata, com uma tranqueira de troncos documentada em registros da época.`) }}</p></li>
        <li class="rv"><span class="badge">1823</span><p>{{ t(`Nasce em Cabo Verde (MG) Rufino Luiz de Castro Gavião. Negro em tempo pré-Abolição, viveu e trabalhou em São João da Boa Vista como alfaiate, dentista, curador, secretário e vereador.`) }}</p></li>
        <li class="rv"><span class="badge">1876</span><p>{{ t(`Caçando na fazenda do coronel Gabriel Ferreira, Rufino nota um veio d'água às beiras do Ribeirão da Prata, procurado pelos animais. Ao beber, suas frequentes indisposições estomacais desaparecem — e ele espalha a notícia com a comunidade da Estrada de Ferro Mogiana.`) }}</p></li>
        <li class="rv"><span class="badge ok">1910</span><p>{{ t(`Um laboratório em São Paulo confirma: a água é alcalina e de alta mineralização, semelhante à de Vichy, na França. O reconhecimento chega mais de 20 anos após a morte de Rufino.`) }}</p></li>
        <li class="rv"><span class="badge">1913</span><p>{{ t(`As nascentes de Águas da Prata são arrendadas para a iniciativa privada.`) }}</p></li>
        <li class="rv"><span class="badge warn">1982–1995</span><p>{{ t(`A INB produz urânio em Caldas. A unidade está hoje em descomissionamento, a menos de 2 km do projeto Caldeira.`) }}</p></li>
        <li class="rv"><span class="badge warn">2025</span><p>{{ t(`Copam aprova, em 19 de dezembro, as licenças prévias Colossus (Viridis, Poços de Caldas) e Caldeira (Meteoric, Caldas).`) }}</p></li>
      </ol>
      <p class="mono mut">{{ t(`Fonte: documentário PRATA ATIVA (Bhumisparsha School, 2024), citando a pesquisa do historiador Rodrigo Falcone.`) }}</p>
      <div class="clip-slot rv"><SceneClip n="11" title="História das fontes" :start="2829" :end="3290" /></div>
    </section>

    <!-- CANAIS -->
    <section id="canais" class="dir canais">
      <div class="chap mono"><b>11</b><i /><span>{{ t(`Quem pode resolver`) }}</span></div>
      <h2 class="display big">{{ t(`Canais de`) }}<br /><span class="o">{{ t(`denúncia e acesso`) }}</span></h2>
      <div class="dir-bar"><button v-for="k2 in ['', 'ambiental', 'social', 'criminal', 'comunitario', 'camara', 'prefeitura']" :key="k2" class="chip" :class="{ on: ctipo === k2 }" @click="ctipo = k2">{{ t(CHIP[k2] || 'todos') }}</button></div>
      <ul class="dir-list">
        <li v-for="c in canaisShown" :key="c.url"><a :href="c.url" target="_blank" rel="noopener"><span class="mono">{{ t(c.tipo) }}<br />{{ c.ambito }}</span><span class="dir-n">{{ t(c.nome) }}<b v-if="c.tel" class="can-t mono">{{ c.tel }}</b><b v-if="c.app" class="can-t mono">APP</b><small class="can-q">{{ t(c.quem) }}</small></span><span class="mono">{{ t(c.status === 'ok' ? 'Site oficial ↗' : 'Site oficial ↗ (confirmar)') }}</span></a></li>
      </ul>
      <p class="mono dir-c">{{ t('Só canais institucionais públicos, sem telefones pessoais. Verificado em') }} {{ canais?.checked_at }}. {{ t('Números só quando publicados na página oficial.') }}</p>
    </section>

    <!-- OUTRO -->
    <section ref="outro" class="outro">
      <div class="fx"><FxView><BitsLightRays v-if="isDark" rays-origin="bottom-center" rays-color="#ff3b30" :ray-length="1.8" :light-mode="!isDark" :opacity="0.85" /></FxView></div>
      <p class="display o-t">
        <span class="mask-line"><span class="ol">{{ t(`A gente vive`) }}</span></span><span class="mask-line"><span class="ol">{{ t(`de água,`) }}</span></span><span class="mask-line"><span class="ol o">{{ t(`não de minério`) }}</span></span>
      </p>
      <div class="clip-slot"><SceneClip n="12" title="Cuidado e ação" :start="3290" :end="3590" /></div>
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
const STRATA = [
  { r: 392, amp: 7, k: 5, ph: 0.4, fill: 'none', fo: 0, stroke: 'var(--edge)', so: 0.55, sw: 2, dash: '4 10' },
  { r: 352, amp: 9, k: 6, ph: 1.7, fill: 'none', fo: 0, stroke: '#ff3b30', so: 0.95, sw: 3, dash: '' },
  { r: 308, amp: 10, k: 4, ph: 2.9, fill: 'none', fo: 0, stroke: '#ff3b30', so: 0.95, sw: 3, dash: '' },
  { r: 262, amp: 9, k: 7, ph: 4.1, fill: 'none', fo: 0, stroke: '#2bff88', so: 0.95, sw: 3, dash: '18 8' },
  { r: 222, amp: 8, k: 5, ph: 5.3, fill: '#ff4d1f', fo: 0.12, stroke: '#2bff88', so: 0.95, sw: 3, dash: '' },
  { r: 188, amp: 7, k: 8, ph: 0.9, fill: '#ff4d1f', fo: 0.4, stroke: '#ff4d1f', so: 1, sw: 4, dash: '' },
  { r: 150, amp: 5, k: 6, ph: 2.2, fill: '#ff4d1f', fo: 0.9, stroke: '#2bff88', so: 1, sw: 3, dash: '' },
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
const cvPhoto = ref<HTMLCanvasElement>()
let heroTimer: any
const heroStart = async () => {
  const frames = await Promise.all(HERO_LOOP_IMGS.map((n) => new Promise<HTMLImageElement>((ok) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = () => ok(im); im.src = img(n) })))
  const cvs = [cvPhoto.value].filter(Boolean) as HTMLCanvasElement[]
  const size = () => { const k = Math.min(devicePixelRatio || 1, 1.25); cvs.forEach((c) => { c.width = Math.round(c.clientWidth * k); c.height = Math.round(c.clientHeight * k) }) }
  const draw = (i: number) => {
    const im = frames[i]; if (!im?.naturalWidth) return
    cvs.forEach((c) => { const g = c.getContext('2d')!, r = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r; const px = 7, sw = Math.max(1, Math.round(c.width / px)), sh = Math.max(1, Math.round(c.height / px)); const off = document.createElement('canvas'); off.width = sw; off.height = sh; const og = off.getContext('2d')!; const sr = Math.max(sw / im.naturalWidth, sh / im.naturalHeight), dw = im.naturalWidth * sr, dh = im.naturalHeight * sr; og.drawImage(im, (sw - dw) / 2, (sh - dh) / 2, dw, dh); g.imageSmoothingEnabled = false; g.drawImage(off, 0, 0, sw, sh, 0, 0, c.width, c.height) })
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
const STRATA_ACC = ['#2bff88', '#ff3b30', '#2bff88', '#ff3b30', '#ff4d1f']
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
    intro.from('.hero .strata', { scale: 0.5, opacity: 0, duration: 1.6, ease: 'expo.out', transformOrigin: '50% 50%', stagger: 0.12 }, 0)
      .from('.hero-meta span, .hero-side, .hero-foot > *', { y: 24, opacity: 0, stagger: 0.08, duration: 0.8 }, 0.6)
    gsap.utils.toArray<SVGElement>('.hero .strata').forEach((g, i) => gsap.to(g, { rotation: (i % 2 ? -360 : 360), transformOrigin: '50% 50%', duration: 90 + i * 40, repeat: -1, ease: 'none' }))
    gsap.to('.hero .faults', { rotation: 360, transformOrigin: '50% 50%', duration: 240, repeat: -1, ease: 'none' })

    // Hero scroll: the photo circle opens until it fills the screen, the words drift apart.
    const mob = window.innerWidth < 700
    const heroTl = gsap.timeline({ scrollTrigger: { trigger: hero.value, start: 'top top', end: '+=140%', scrub: 0.6, pin: true, anticipatePin: 1 } })
    heroTl.fromTo(photo.value, { scale: 1, yPercent: 0 }, { scale: 1.12, yPercent: 6, ease: 'none' }, 0)
      .to('.hero-h .mask-line:nth-child(1) .hl', { xPercent: -5, ease: 'none' }, 0)
      .to('.hero-h .mask-line:nth-child(2) .hl', { xPercent: 7, ease: 'none' }, 0)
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
.hero { position:relative; height:100svh; min-height:640px; overflow:hidden; isolation:isolate }
.caldera { position:absolute; width:min(120vh,100vw); left:auto; right:-24%; top:50%; translate:0 -50%; color:var(--ink); z-index:3; opacity:.42; pointer-events:none }
.hero-meta { position:absolute; top:5.2rem; left:clamp(1rem,3vw,2.5rem); right:clamp(1rem,3vw,2.5rem); display:flex; justify-content:space-between; z-index:5; text-shadow:0 1px 10px rgba(0,0,0,.55) } html.light .hero-meta { text-shadow:0 1px 10px rgba(255,255,255,.7) }
.hero-side { position:absolute; right:clamp(.7rem,1.8vw,1.5rem); top:50%; translate:0 -50%; writing-mode:vertical-rl; z-index:5; letter-spacing:.22em; color:var(--ink); opacity:.75; text-shadow:0 1px 10px rgba(0,0,0,.55) } html.light .hero-side { text-shadow:0 1px 10px rgba(255,255,255,.7) } @media (max-width:700px) { .hero-side { display:none } }
.hero-h { position:absolute; z-index:4; left:calc(var(--px)*4); bottom:24vh; font-size:clamp(2rem,8.5vw,11rem); text-align:left; line-height:1.1; letter-spacing:0; margin:0; color:var(--ink); pointer-events:none } .hero-h .mask-line:nth-child(2) { margin-left:.55em } @media (max-width:700px) { .hero-h { bottom:42vh; font-size:clamp(1.1rem,7.5vw,2.5rem) } .hero-meta { top:calc(var(--px)*28) } }

.hero-h .mask-line { padding:.06em .14em .14em .04em } .hero-h .mask-line:nth-child(1) .hl { animation:hl-rise .96s steps(8,end) 2.35s backwards } .hero-h .mask-line:nth-child(2) .hl { animation:hl-rise .96s steps(8,end) 2.47s backwards } @keyframes hl-rise { from { transform:translateY(115%) } } @media (prefers-reduced-motion:reduce) { .hero-h .hl { animation:none !important } } .hero-h .o { font-family:var(--mono); font-weight:700; color:var(--edge); letter-spacing:.04em; font-size:.55em } @media (max-width:700px) { .hero-h .o { font-size:.62em; letter-spacing:.06em } }

/* sprite removed in the modern pass */

.hero-photo { position:absolute; inset:0; z-index:2; animation:ph-in 1.6s steps(6,end) 2.15s backwards } @keyframes ph-in { from { opacity:0; transform:scale(1.07) } } @media (prefers-reduced-motion:reduce) { .hero-photo { animation:none } } .hero-photo::after { content:''; position:absolute; inset:0; z-index:1; background:linear-gradient(180deg, rgba(0,0,0,.72) 0 16%, rgba(0,0,0,.3) 16% 34%, rgba(0,0,0,0) 34% 55%, rgba(0,0,0,.34) 55% 72%, rgba(0,0,0,.82) 72% 100%), url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4'><rect x='0' y='0' width='2' height='2' fill='%23000'/><rect x='2' y='2' width='2' height='2' fill='%23000'/></svg>") ; background-size:auto, 4px 4px; opacity:1 } html.light .hero-photo::after { background:linear-gradient(180deg, rgba(255,255,255,.72) 0 16%, rgba(255,255,255,.3) 16% 34%, rgba(255,255,255,0) 34% 55%, rgba(255,255,255,.34) 55% 72%, rgba(255,255,255,.85) 72% 100%), url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4'><rect x='0' y='0' width='2' height='2' fill='%23fff'/><rect x='2' y='2' width='2' height='2' fill='%23fff'/></svg>"); background-size:auto, 4px 4px } @media (max-width:700px) { .caldera { right:-62% !important; width:150vw !important } } .hero-photo img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; filter:contrast(1.12) saturate(1.12) } .hero-photo canvas { position:absolute; inset:0; width:100%; height:100%; filter:contrast(1.12) saturate(1.12) }
.hero-foot { position:absolute; z-index:4; left:clamp(1rem,3vw,2.5rem); right:clamp(1rem,3vw,2.5rem); bottom:clamp(1rem,3vw,2.5rem); display:flex; align-items:flex-end; justify-content:space-between; gap:2rem; flex-wrap:wrap }
.hero-p { max-width:32ch; margin:0; font-weight:500; color:var(--ink) }
.scroll-cue { color:#fff; mix-blend-mode:difference }
.band { background-color:var(--lava); background-image:var(--geo); background-size:340px 340px; color:#000; font-size:clamp(2.5rem,7vw,6rem); padding:1rem 0 .7rem; border-block:2px solid #000 } .band i { font-style:normal }
/* manifesto */
.manifesto { padding-block:clamp(7rem,16vw,15rem) }
.man-t { font-size:clamp(1.8rem,5.2vw,5rem); line-height:1.08; font-weight:600; letter-spacing:-.025em; max-width:22em; margin:0 }
/* descent */
.descent { position:relative; height:100svh; overflow:hidden; display:grid; place-items:center; background:#000; background-image:var(--geo); background-size:340px 340px; color:#f4f1ea }
.descent .fx img { object-fit:cover; opacity:.5; filter:grayscale(1) contrast(1.4) } .d-chap { position:absolute; top:5.5rem; left:clamp(1rem,4vw,3.5rem); z-index:3; margin:0 }
.d-rings { position:absolute; height:min(92vh,92vw); aspect-ratio:1; z-index:1;  } .dr { stroke-dasharray:1; stroke-dashoffset:0 }
.d-steps { position:relative; z-index:2; width:min(90%,60rem); height:60vh } .d-step { position:absolute; inset:0; display:grid; align-content:center; justify-items:center; text-align:center; gap:1.5rem }
.d-step:not(:first-child) { opacity:0 } .d-n { font-size:clamp(7rem,28vw,28rem); display:flex; align-items:baseline; gap:.1em; color:#ff3b1d } .d-n small { font-size:.28em; color:#f4f1ea; text-shadow:none }
.d-step p { max-width:30ch; font-size:clamp(1.1rem,2.2vw,1.8rem); margin:0; font-weight:500; backdrop-filter:blur(10px); padding:.4rem .8rem; background:rgba(0,0,0,.35) }
.d-cap { position:absolute; bottom:1.4rem; left:clamp(1rem,4vw,3.5rem); z-index:3; opacity:.7 }
/* layers: geological column */
.crew-head { padding:0 clamp(1rem,4vw,3.5rem); margin-bottom:1rem } .crew-head .big { font-size:clamp(2.6rem,7vw,6.5rem) }
.gcol { position:relative; padding:clamp(4rem,9vw,8rem) 0 }
.gcol-col { display:grid; gap:clamp(1rem,2vw,1.6rem); margin-top:2.5rem; padding:0 clamp(1rem,4vw,3.5rem) }
.stratum { --sa:#2bff88; position:relative; display:grid; grid-template-columns:auto minmax(200px,32%) 1fr; gap:clamp(1rem,3vw,2.5rem); align-items:center; padding:clamp(1rem,2.5vw,2rem); border:1px solid color-mix(in srgb, var(--sa) 45%, transparent); border-radius:20px; background-color:color-mix(in srgb, var(--panel) 45%, transparent); background-image:var(--geo); background-size:340px 340px; text-decoration:none; color:var(--ink); box-shadow:0 18px 50px rgba(0,0,0,.35); transition:transform .3s cubic-bezier(.2,.7,.2,1), box-shadow .3s, border-color .3s }
.stratum:nth-child(2) { margin-left:clamp(0px,4vw,64px) } .stratum:nth-child(3) { margin-left:clamp(0px,8vw,128px) } .stratum:nth-child(4) { margin-left:clamp(0px,12vw,192px) } .stratum:nth-child(5) { margin-left:clamp(0px,16vw,256px) }
.stratum:hover { transform:translateY(-4px); border-color:var(--sa); box-shadow:0 26px 60px rgba(0,0,0,.45), 0 0 40px color-mix(in srgb, var(--sa) 22%, transparent) }
.st-n { font-size:clamp(2.6rem,6vw,5rem); color:var(--sa); line-height:.8 }
.st-img { margin:0; aspect-ratio:3/2; overflow:hidden; border-radius:14px; position:relative } .st-img img { width:100%; height:100%; object-fit:cover }
.st-b { display:grid; gap:.55rem; align-content:center } .st-h { font-size:clamp(1.8rem,3.6vw,3.2rem); line-height:.95; text-transform:uppercase } .st-t { color:var(--mut); line-height:1.45; max-width:52ch } .st-go { color:var(--sa); letter-spacing:.1em; text-transform:uppercase }
.strata-end { margin-top:clamp(2.5rem,6vw,4.5rem); text-align:center; padding:0 clamp(1rem,4vw,3.5rem) }
/* rush */
.rush { background:#000; background-image:var(--geo); background-size:340px 340px; color:#f4f1ea; overflow:hidden } html.light .rush { background:#fff; background-image:var(--geo); background-size:340px 340px; color:#0a0a0a }
.rush-grid { position:relative; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.2fr); gap:clamp(2rem,6vw,6rem); align-items:start }
.rush-l { position:sticky; top:6rem } .rush-num { font-size:clamp(8rem,30vw,30rem); color:var(--lava);  } .rush-mini { display:flex; gap:2.5rem; margin-top:2rem } .rush-mini b { display:block; font:400 3.4rem/1 var(--display); color:var(--ink) }
.r-blk { padding-block:2.2rem; border-top:1px solid var(--line) } .r-blk h3 { font-size:clamp(3.5rem,9vw,8rem); margin:.3rem 0 .8rem } .r-blk p { max-width:46ch; margin:0 }
.r-fig { margin:2rem 0 0; overflow:hidden; aspect-ratio:4/3 } .r-fig img { width:100%; height:120%; object-fit:cover }
.demands-h { margin-top:clamp(5rem,10vw,9rem) !important }
.grad-anim { -webkit-text-stroke:0 !important; color:var(--edge) !important }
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
/* clip slot */
.clip-slot { max-width:560px; margin:calc(var(--px)*8) 0 }
/* historia timeline */
.tl { list-style:none; padding:0; margin:calc(var(--px)*10) 0 0; max-width:70ch }
.tl li { display:grid; grid-template-columns:11rem 1fr; gap:calc(var(--px)*4); padding:calc(var(--px)*5) 0; border-top:2px solid var(--line) }
.tl p { margin:0; max-width:56ch }
@media (max-width:700px) { .tl li { grid-template-columns:1fr; gap:calc(var(--px)*2) } }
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
