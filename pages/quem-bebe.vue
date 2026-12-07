<template>
  <main class="qb">
    <PageHead :kicker="L('Água · Quem bebe daqui', 'Water · Who drinks from here')" :title="L('Quem bebe daqui', 'Who drinks from here')" :lede="L('Quem capta água no Planalto e nos rios que saem dele: companhias, prefeituras e comitês de bacia. Só dados públicos, cada linha com fonte e data.', 'Who draws water on the Plateau and the rivers that leave it: utilities, city governments and basin committees. Public data only, each line with source and date.')" />
    <p class="mono qb-note">{{ L(`Dados lidos em ${fmt(QB_READ)}. O mapa mostra as captações com coordenadas publicadas em documento oficial e a sede de cada município. Outorgas individuais de irrigantes e indústrias ficam nos sistemas do Igam e da ANA e não estão neste mapa.`, `Data read on ${fmt(QB_READ)}. The map shows intakes with coordinates published in an official document and the seat of each municipality. Individual grants to irrigators and industry are held in the Igam and ANA systems and are not on this map.`) }}</p>
    <VoBranch class="qb-nav" :label="L('Nesta página', 'On this page')" :items="NAV" />

    <section id="mapa" class="qb-s" aria-labelledby="qb-h-m">
      <p class="mono qb-n"><b>01</b><i /><span>{{ L('Mapa', 'Map') }}</span></p>
      <h2 id="qb-h-m" class="display">{{ L('Captações e sedes', 'Intakes and seats') }}</h2>
      <QbMap :focus="focus" />
      <p class="mono qb-src">{{ L('Captações: Ofício 0209/2026 do DMAE, 14/05/2026. Sedes: dados das páginas de município deste site. Toque num ponto para ver a fonte.', 'Intakes: DMAE letter 0209/2026, 14 May 2026. Seats: data from the municipality pages of this site. Tap a point to see the source.') }}</p>
    </section>

    <section id="municipios" class="qb-s" aria-labelledby="qb-h-c">
      <p class="mono qb-n"><b>02</b><i /><span>{{ L('Um quadro por município', 'One sheet per municipality') }}</span></p>
      <h2 id="qb-h-c" class="display">{{ L('Quem abastece cada cidade', 'Who supplies each city') }}</h2>
      <ul class="qb-grid">
        <li v-for="c in QB_CITIES" :id="'m-' + c.slug" :key="c.slug" class="qb-card">
          <p class="mono qb-uf">{{ c.uf }}</p>
          <h3 class="display">{{ c.name }}</h3>
          <p class="qb-who"><span class="mono">{{ L('Quem presta o serviço', 'Service provider') }}</span><b>{{ en ? c.who.en : c.who.pt }}</b></p>
          <ul class="qb-f">
            <li v-for="(f, i) in c.facts" :key="i"><p>{{ en ? f.en : f.pt }}</p><a class="mono" :href="u(f.src.url)" target="_blank" rel="noopener noreferrer">{{ tt(f.src.t) }}<template v-if="f.src.d"> · {{ fmt(f.src.d) }}</template></a></li>
          </ul>
          <button v-if="pointOf(c.slug)" type="button" class="qb-b" @click="focus = pointOf(c.slug)!">{{ L('Ver no mapa', 'See on map') }}</button>
        </li>
      </ul>
    </section>

    <section id="comites" class="qb-s" aria-labelledby="qb-h-k">
      <p class="mono qb-n"><b>03</b><i /><span>{{ L('Comitês de bacia', 'Basin committees') }}</span></p>
      <h2 id="qb-h-k" class="display">{{ L('Quem decide sobre a bacia', 'Who decides for the basin') }}</h2>
      <ul class="qb-grid">
        <li v-for="k in QB_COMMITTEES" :id="'c-' + k.id" :key="k.id" class="qb-card">
          <h3 class="display">{{ en ? k.nameEn : k.name }}</h3>
          <ul class="qb-f">
            <li v-for="(f, i) in k.facts" :key="i"><p>{{ en ? f.en : f.pt }}</p><a class="mono" :href="u(f.src.url)" target="_blank" rel="noopener noreferrer">{{ tt(f.src.t) }}<template v-if="f.src.d"> · {{ fmt(f.src.d) }}</template></a></li>
          </ul>
        </li>
      </ul>
    </section>

    <section id="rio-abaixo" class="qb-s" aria-labelledby="qb-h-r">
      <p class="mono qb-n"><b>04</b><i /><span>{{ L('Rio abaixo', 'Downstream') }}</span></p>
      <h2 id="qb-h-r" class="display">{{ L('Do Ribeirão das Antas ao Rio Pardo', 'From the Ribeirão das Antas to the Rio Pardo') }}</h2>
      <ol class="qb-chain">
        <li v-for="(f, i) in QB_CHAIN" :key="i"><p>{{ en ? f.en : f.pt }}</p><a class="mono" :href="u(f.src.url)" target="_blank" rel="noopener noreferrer">{{ tt(f.src.t) }}<template v-if="f.src.d"> · {{ fmt(f.src.d) }}</template></a></li>
      </ol>
    </section>

    <section id="fontes" class="qb-s" aria-labelledby="qb-h-f">
      <p class="mono qb-n"><b>05</b><i /><span>{{ L('Fontes', 'Sources') }}</span></p>
      <h2 id="qb-h-f" class="display">{{ L('Todas as fontes desta página', 'All sources on this page') }}</h2>
      <ul class="qb-all">
        <li v-for="s in ALL" :key="s.url"><a :href="u(s.url)" target="_blank" rel="noopener noreferrer">{{ tt(s.t) }}</a><span v-if="s.d" class="mono"> · {{ fmt(s.d) }}</span></li>
      </ul>
      <p class="ev-more"><NuxtLink to="/fontes" class="qb-b">{{ L('Saúde da coleta, fonte a fonte', 'Collection health, source by source') }}</NuxtLink></p>
    </section>
  </main>
</template>

<script setup lang="ts">
import { QB_CITIES, QB_COMMITTEES, QB_CHAIN, QB_POINTS, QB_READ, type QbSrc, qbSrcTitle } from '~/content/quem-bebe'
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const L = (pt: string, e: string) => (en.value ? e : pt)
const base = useRuntimeConfig().app.baseURL
const u = (url: string) => (url.startsWith('/') ? base.replace(/\/$/, '') + url : url)
const tt = (t: string) => qbSrcTitle(t, en.value)
const fmt = (d: string) => { const m = d.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/); return m ? (en.value ? [m[1], m[2], m[3]] : [m[3], m[2], m[1]]).filter(Boolean).join(en.value ? '-' : '/') : d }
const focus = ref<string>()
const SEAT: Record<string, string> = { 'pocos-de-caldas': 's-pocos', caldas: 's-caldas', andradas: 's-andradas', 'santa-rita-de-caldas': 's-santarita', 'ibitiura-de-minas': 's-ibitiura', 'aguas-da-prata': 's-prata', 'sao-joao-da-boa-vista': 's-sjbv' }
const pointOf = (slug: string) => SEAT[slug]
const ALL = computed(() => {
  const seen = new Map<string, QbSrc>()
  const add = (s: QbSrc) => { if (!s.url.startsWith('/') && !seen.has(s.url)) seen.set(s.url, s) }
  QB_POINTS.forEach((p) => add(p.src)); QB_CITIES.forEach((c) => c.facts.forEach((f) => add(f.src))); QB_COMMITTEES.forEach((k) => k.facts.forEach((f) => add(f.src))); QB_CHAIN.forEach((f) => add(f.src))
  return [...seen.values()]
})
useHead(() => ({ title: L('Quem bebe daqui · Vulcan Observatory', 'Who drinks from here · Vulcan Observatory') }))
const NAV = computed(() => [
  { label: L('Água e quem usa', 'Water and who uses it'), children: [{ value: 'mapa', label: L('Mapa', 'Map') }, { value: 'municipios', label: L('Um quadro por município', 'One sheet per municipality') }, { value: 'comites', label: L('Comitês de bacia', 'Basin committees') }, { value: 'rio-abaixo', label: L('Rio abaixo', 'Downstream') }, { value: 'fontes', label: L('Fontes', 'Sources') }] },
])
</script>

<style scoped>
main.qb .qb-note { max-width:70ch; margin:.4rem 0 1rem; padding:.6rem .9rem; border:2px solid var(--acc); border-radius:14px }
main.qb .qb-s { padding-top:clamp(2.5rem,6vw,5rem); scroll-margin-top:120px }
main.qb .qb-n { display:flex; align-items:center; gap:.8rem } main.qb .qb-n b { color:var(--acc-t) } main.qb .qb-n i { flex:0 0 3rem; border-top:1px solid var(--ink) }
main.qb h2 { font-size:clamp(1.9rem,4.5vw,3.2rem); font-weight:400; line-height:1.04; margin:.4rem 0 1rem; max-width:24ch }
main.qb .qb-src { font-size:.7rem; color:var(--mut); max-width:70ch; margin:.6rem 0 }
main.qb .qb-grid { list-style:none; margin:0; padding:0; display:grid; gap:1rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr)) }
main.qb .qb-card { min-width:0; border:2px solid var(--ink); border-radius:18px; padding:1.1rem; display:grid; gap:.7rem; align-content:start; scroll-margin-top:120px }
main.qb .qb-card h3 { font-size:1.6rem; font-weight:400; line-height:1.05; margin:0 }
main.qb .qb-uf { margin:0; font-size:.68rem; color:var(--acc-t) }
main.qb .qb-who { margin:0; display:grid; gap:.15rem } main.qb .qb-who b { font-weight:600 } main.qb .qb-who span { font-size:.68rem; color:var(--mut) }
main.qb .qb-f { list-style:none; margin:0; padding:0; display:grid; gap:.8rem }
main.qb .qb-f li, main.qb .qb-chain li { min-width:0; border-top:1px solid var(--ink); padding-top:.6rem; display:grid; gap:.3rem }
main.qb .qb-f p, main.qb .qb-chain p { margin:0 }
main.qb .qb-f a, main.qb .qb-chain a { font-size:.68rem; color:var(--acc-t); overflow-wrap:anywhere }
main.qb .qb-chain { margin:0; padding:0; list-style:none; display:grid; gap:1rem; max-width:70ch }
main.qb .qb-all { margin:0; padding:0 0 0 1.1rem; display:grid; gap:.4rem; max-width:80ch } main.qb .qb-all a { color:var(--acc-t); overflow-wrap:anywhere } main.qb .qb-all span { font-size:.7rem; color:var(--mut) }
main.qb .qb-b { display:inline-flex; align-items:center; min-height:44px; padding:0 1.1rem; border:2px solid var(--ink); border-radius:99px; background:none; color:var(--ink); text-decoration:none; font:600 .8rem inherit; cursor:pointer; justify-self:start }
main.qb .qb-b:hover { border-color:var(--acc); color:var(--acc-t) }
</style>
