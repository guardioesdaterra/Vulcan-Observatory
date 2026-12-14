<template>
  <main class="an">
    <PageHead :kicker="L('Água · números comparáveis', 'Water · comparable numbers')" :title="L('Água em números', 'Water in numbers')" :lede="L('Quanta água os projetos de terras raras declaram, comparada com a que Poços de Caldas produz. Tudo em litros por dia e em piscinas olímpicas.', 'How much water the rare earth projects declare, compared with what Poços de Caldas produces. All in liters per day and in Olympic pools.')" />
    <p class="mono an-note">{{ L('Os números dos projetos são os declarados nos documentos de licenciamento. Não são medições independentes.', 'Project numbers are those declared in licensing documents. They are not independent measurements.') }}</p>

    <section id="projetos" class="an-s" aria-labelledby="an-h-1">
      <p class="mono an-n"><b>01</b><i /><span>{{ L('Comparação 1', 'Comparison 1') }}</span></p>
      <h2 id="an-h-1" class="display">{{ L('Os projetos, ao lado do que a cidade produz', 'The projects, next to what the city produces') }}</h2>
      <ul class="an-bars">
        <li v-for="r in rows1" :key="r.k" :class="r.cls">
          <div class="an-bl"><span>{{ L(r.pt, r.en) }}</span><b class="display">{{ fmt(r.v) }} <small>{{ L('L por dia', 'L per day') }}</small></b></div>
          <div class="an-track" aria-hidden="true"><i :style="{ width: Math.max(1, (r.v / max1) * 100) + '%' }" /></div>
          <p class="an-eq">{{ L('Equivale a', 'Equals') }} <b>{{ pools(r.v) }}</b> {{ L('piscinas olímpicas por dia.', 'Olympic pools per day.') }}</p>
        </li>
      </ul>
      <p class="an-take display">{{ L(`O Colossus declara o equivalente a ${pct(colossus)} da água que o DMAE produz por dia. A Caldeira, ${pct(caldeira)}. Os dois projetos somados: ${pct(colossus + caldeira)}.`, `Colossus declares the equivalent of ${pct(colossus)} of the water DMAE produces per day. Caldeira, ${pct(caldeira)}. The two projects added: ${pct(colossus + caldeira)}.`) }}</p>
      <p class="mono an-src">{{ L('Colossus: 103,8 m³/h, RIMA (Viridis), publicado em dez/2025. Caldeira: até 7.680 m³/dia de captação superficial pedida em outorga preventiva, Informação Técnica 2/2026 do Ibama. DMAE: média de 51.235,35 m³/dia nos 12 meses até 25/06/2026, Ofício 0259/2026. Os projetos são empresas separadas e os documentos têm datas diferentes. Piscina olímpica: 50 × 25 × 2 m = 2.500.000 L (World Aquatics).', 'Colossus: 103.8 m³/h, RIMA (Viridis), published Dec 2025. Caldeira: up to 7,680 m³/day of surface withdrawal requested in a preventive permit, Ibama Technical Information 2/2026. DMAE: average of 51,235.35 m³/day over the 12 months to 25 Jun 2026, Official Letter 0259/2026. The projects are separate companies and the documents have different dates. Olympic pool: 50 × 25 × 2 m = 2,500,000 L (World Aquatics).') }}</p>
    </section>

    <section id="cidade" class="an-s" aria-labelledby="an-h-2">
      <p class="mono an-n"><b>02</b><i /><span>{{ L('Comparação 2', 'Comparison 2') }}</span></p>
      <h2 id="an-h-2" class="display">{{ L('Dois números para a mesma cidade', 'Two numbers for the same city') }}</h2>
      <ul class="an-bars">
        <li v-for="r in rows2" :key="r.k" :class="r.cls">
          <div class="an-bl"><span>{{ L(r.pt, r.en) }}</span><b class="display">{{ fmt(r.v) }} <small>{{ L('L por dia', 'L per day') }}</small></b></div>
          <div class="an-track" aria-hidden="true"><i :style="{ width: Math.max(1, (r.v / max2) * 100) + '%' }" /></div>
          <p class="an-eq">{{ L('Equivale a', 'Equals') }} <b>{{ pools(r.v) }}</b> {{ L('piscinas olímpicas por dia.', 'Olympic pools per day.') }}</p>
        </li>
      </ul>
      <p class="an-take display">{{ L('O RIMA do Colossus e o DMAE dão números diferentes para a água da cidade. Os documentos têm datas e autores diferentes, e o RIMA não informa o ano-base do seu número.', 'The Colossus RIMA and DMAE give different numbers for the city water. The documents have different dates and authors, and the RIMA does not state the base year of its figure.') }}</p>
      <p class="mono an-src">{{ L('RIMA: 1.164,1 m³/h (consumo da cidade). DMAE: 51.235,35 m³/dia produzidos, Ofício 0259/2026, 25/06/2026.', 'RIMA: 1,164.1 m³/h (city consumption). DMAE: 51,235.35 m³/day produced, Official Letter 0259/2026, 25 Jun 2026.') }}</p>
    </section>

    <section id="fontes" class="an-s" aria-labelledby="an-h-3">
      <p class="mono an-n"><b>03</b><i /><span>{{ L('Fontes e mais números', 'Sources and more numbers') }}</span></p>
      <h2 id="an-h-3" class="display">{{ L('De onde vem cada número', 'Where each number comes from') }}</h2>
      <details class="an-d">
        <summary class="mono">{{ L('Ver todos os números, com unidade original, fonte e data', 'See all numbers, with original unit, source and date') }}</summary>
        <ul class="an-list">
          <li v-for="it in items" :key="it.id"><b>{{ L(it.pt, it.en) }}</b>: {{ it.orig }} = {{ fmt(it.lpd) }} {{ L('L/dia', 'L/day') }} <em class="mono"><a :href="it.src.url" target="_blank" rel="noopener noreferrer">{{ it.src.l }}</a> · {{ it.src.date }}</em></li>
          <li>{{ L(loss.pt, loss.en) }} <em class="mono"><a :href="loss.src.url" target="_blank" rel="noopener noreferrer">{{ loss.src.l }}</a> · {{ loss.src.date }}</em></li>
          <li>{{ L(cafe.pt, cafe.en) }} {{ cafe.mm }} mm/{{ L('ano', 'year') }} = {{ fmt(cafe.ha_year) }} {{ L('L/ha/ano', 'L/ha/year') }} <em class="mono"><a :href="cafe.src.url" target="_blank" rel="noopener noreferrer">{{ cafe.src.l }}</a> · {{ cafe.src.date }}</em></li>
          <li v-for="e in env" :key="e.src.url + e.pt">{{ L(e.pt, e.en) }} <em class="mono"><a :href="e.src.url" target="_blank" rel="noopener noreferrer">{{ e.src.l }}</a> · {{ e.src.date }}</em></li>
          <li>{{ L('Piscina olímpica: 50 × 25 × 2 m, 2.500 m³.', 'Olympic pool: 50 × 25 × 2 m, 2,500 m³.') }} <em class="mono"><a href="https://en.wikipedia.org/wiki/Olympic-size_swimming_pool" target="_blank" rel="noopener noreferrer">World Aquatics (Wikipedia)</a></em></li>
        </ul>
      </details>
      <h3 class="display an-h3">{{ L('Ainda sem dado público', 'No public data yet') }}</h3>
      <ul class="an-list">
        <li v-for="g in gaps" :key="g.k"><b>{{ L(g.pt, g.en) }}</b>: {{ L(g.dpt, g.den) }} <em class="mono"><a :href="g.url" target="_blank" rel="noopener noreferrer">{{ g.src }}</a></em></li>
      </ul>
      <p class="an-more"><NuxtLink to="/fontes" class="an-b">{{ L('Ver todas as fontes do site', 'See all site sources') }}</NuxtLink></p>
    </section>
  </main>
</template>

<script setup lang="ts">
import { AGUA_ITEMS, AGUA_LOSS, AGUA_CAFE, AGUA_ENV, AGUA_GAPS } from '~/content/agua-numeros'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('Água em números · Vulcan Observatory', 'Water in numbers · Vulcan Observatory') }))
const items = AGUA_ITEMS, loss = AGUA_LOSS, cafe = AGUA_CAFE, env = AGUA_ENV, gaps = AGUA_GAPS
const v = (id: string) => items.find((i) => i.id === id)!.lpd
const colossus = v('col-op'), caldeira = v('cal-sup'), dmae = v('dmae-prod'), rimaCity = v('rima-cid')
const rows1 = [
  { k: 'd', cls: 'abastecimento', pt: 'O que o DMAE produz de água tratada, em média', en: 'What DMAE produces in treated water, on average', v: dmae },
  { k: 'c', cls: 'projeto', pt: 'Caldeira (Meteoric): captação superficial pedida', en: 'Caldeira (Meteoric): surface withdrawal requested', v: caldeira },
  { k: 'o', cls: 'projeto', pt: 'Colossus (Viridis): água de processo na operação', en: 'Colossus (Viridis): process water in operation', v: colossus },
]
const rows2 = [
  { k: 'd', cls: 'abastecimento', pt: 'DMAE: água tratada produzida (ofício de 2026)', en: 'DMAE: treated water produced (2026 letter)', v: dmae },
  { k: 'r', cls: 'projeto', pt: 'RIMA do Colossus: consumo da cidade', en: 'Colossus RIMA: city consumption', v: rimaCity },
]
const max1 = Math.max(...rows1.map((r) => r.v)), max2 = Math.max(...rows2.map((r) => r.v))
const nf = () => (locale.value === 'en' ? 'en-US' : 'pt-BR')
const fmt = (n: number) => Math.round(n).toLocaleString(nf())
const pools = (lpd: number) => (lpd / 2500000).toLocaleString(nf(), { maximumFractionDigits: 1, minimumFractionDigits: 1 })
const pct = (x: number) => ((x / dmae) * 100).toLocaleString(nf(), { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + '%'
</script>

<style scoped>
main.an .an-note { max-width:70ch; margin:.4rem 0 1rem; padding:.6rem .9rem; border:2px solid var(--acc); border-radius:14px }
main.an .an-s { padding-top:clamp(2.5rem,6vw,5rem); scroll-margin-top:120px }
main.an .an-n { display:flex; align-items:center; gap:.8rem } main.an .an-n b { color:var(--acc-t) } main.an .an-n i { flex:0 0 3rem; border-top:1px solid var(--ink) }
main.an h2 { font-size:clamp(1.9rem,4.5vw,3.2rem); font-weight:400; line-height:1.04; margin:.4rem 0 1.4rem; max-width:24ch }
main.an .an-bars { list-style:none; margin:0; padding:0; display:grid; gap:1.6rem }
main.an .an-bars li { min-width:0; display:grid; gap:.4rem }
main.an .an-bl { display:flex; flex-wrap:wrap; justify-content:space-between; gap:.2rem .8rem; align-items:baseline } main.an .an-bl span { font-size:1rem; min-width:0; overflow-wrap:anywhere; flex:1 1 14rem } main.an .an-bl b { font-weight:400; font-size:1.6rem } main.an .an-bl small { font-size:.75rem }
main.an .an-track { height:28px; border:2px solid var(--ink); border-radius:99px; overflow:hidden } main.an .an-track i { display:block; height:100%; background:var(--acc) }
main.an .an-bars li.abastecimento .an-track i { background:var(--ink) }
main.an .an-eq { margin:0; font-size:.95rem } main.an .an-eq b { color:var(--acc-t); font-size:1.15rem }
main.an .an-take { font-size:clamp(1.3rem,3vw,1.8rem); line-height:1.2; font-weight:400; margin:1.6rem 0 .8rem; max-width:34ch }
main.an .an-src { font-size:.7rem; color:var(--mut); max-width:70ch; margin:.6rem 0 }
main.an .an-d { border:2px solid var(--ink); border-radius:16px; padding:.4rem 1rem; max-width:80ch } main.an .an-d summary { min-height:44px; display:flex; align-items:center; cursor:pointer; font-size:.78rem }
main.an .an-list { list-style:none; margin:.6rem 0 1rem; padding:0; display:grid; gap:.8rem; max-width:70ch } main.an .an-list li { border-top:2px solid var(--ink); padding-top:.6rem; display:grid; gap:.3rem; font-size:.92rem; overflow-wrap:anywhere }
main.an .an-list em { font-size:.7rem; font-style:normal; color:var(--mut) }
main.an .an-h3 { font-size:1.6rem; font-weight:400; margin:2rem 0 .4rem }
main.an a { color:inherit }
main.an .an-more { margin:1.2rem 0 0 }
main.an .an-b { display:inline-flex; align-items:center; min-height:44px; padding:0 1.1rem; border:2px solid var(--ink); border-radius:99px; color:var(--ink); text-decoration:none; font-size:.8rem; font-weight:600 } main.an .an-b:hover { border-color:var(--acc); color:var(--acc-t) }
@media (max-width:480px) {
  main.an .an-n { gap:.45rem }
  main.an .an-n i { flex:0 1 1.5rem }
  main.an .an-n span { min-width:0; overflow-wrap:anywhere }
}
</style>
