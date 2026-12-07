<template>
  <main class="an">
    <PageHead :kicker="L('Água · números comparáveis', 'Water · comparable numbers')" :title="L('Água em números', 'Water in numbers')" :lede="L('Os volumes que os projetos de terras raras declaram, ao lado do abastecimento de Poços de Caldas, na mesma unidade: litros por dia. Cada número mantém a unidade original, a fonte e a data.', 'The volumes the rare earth projects declare, next to Poços de Caldas water supply, in the same unit: liters per day. Each number keeps its original unit, source and date.')" />
    <p class="mono an-note">{{ L('Os números dos projetos são os declarados nos documentos de licenciamento. Não são medições independentes. Os números de datas e fontes diferentes não devem ser somados.', 'Project numbers are those declared in licensing documents. They are not independent measurements. Numbers from different dates and sources should not be added together.') }}</p>

    <section id="grafico" class="an-s" aria-labelledby="an-h-g">
      <p class="mono an-n"><b>01</b><i /><span>{{ L('Gráfico', 'Chart') }}</span></p>
      <h2 id="an-h-g" class="display">{{ L('Litros por dia, na mesma escala', 'Liters per day, on the same scale') }}</h2>
      <ul class="an-bars" :aria-label="L('Barras comparando litros por dia', 'Bars comparing liters per day')">
        <li v-for="it in sorted" :key="it.id" :class="it.group">
          <div class="an-bl"><span>{{ L(it.pt, it.en) }}</span><b class="display">{{ fmt(it.lpd) }} <small>{{ L('L/dia', 'L/day') }}</small></b></div>
          <div class="an-track" aria-hidden="true"><i :style="{ width: Math.max(0.6, (it.lpd / max) * 100) + '%' }" /></div>
        </li>
      </ul>
      <p class="an-key mono"><span class="k projeto" />{{ L('Declarado pelo projeto', 'Declared by the project') }} <span class="k abastecimento" />{{ L('Abastecimento de Poços de Caldas', 'Poços de Caldas supply') }}</p>
      <p class="mono an-src">{{ L('Conversão: m³/h × 24 × 1.000; m³/dia × 1.000; L/s × 86.400. Escala linear.', 'Conversion: m³/h × 24 × 1,000; m³/day × 1,000; L/s × 86,400. Linear scale.') }}</p>
    </section>

    <section id="cartoes" class="an-s" aria-labelledby="an-h-c">
      <p class="mono an-n"><b>02</b><i /><span>{{ L('Cartões', 'Cards') }}</span></p>
      <h2 id="an-h-c" class="display">{{ L('Cada número com sua fonte', 'Each number with its source') }}</h2>
      <ul class="an-cards">
        <li v-for="it in items" :key="it.id">
          <span class="mono an-tag">{{ it.group === 'projeto' ? L('Declarado pelo projeto', 'Declared by the project') : L('Abastecimento', 'Supply') }}</span>
          <b class="display">{{ L(it.pt, it.en) }}</b>
          <p class="an-big display">{{ fmt(it.lpd) }} <small>{{ L('L/dia', 'L/day') }}</small></p>
          <p class="mono an-orig">{{ L('Valor original', 'Original value') }}: {{ it.orig }}</p>
          <p v-if="it.note" class="an-nt">{{ L(it.note.pt, it.note.en) }}</p>
          <em class="mono"><a :href="it.src.url" target="_blank" rel="noopener noreferrer">{{ it.src.l }}</a> · {{ it.src.date }}</em>
        </li>
        <li>
          <span class="mono an-tag">{{ L('Abastecimento', 'Supply') }}</span>
          <b class="display">{{ L(loss.pt, loss.en) }}</b>
          <em class="mono"><a :href="loss.src.url" target="_blank" rel="noopener noreferrer">{{ loss.src.l }}</a> · {{ loss.src.date }}</em>
        </li>
        <li>
          <span class="mono an-tag">{{ L('Nota', 'Note') }}</span>
          <b class="display">{{ L(diff.pt, diff.en) }}</b>
          <p class="an-nt">{{ L(diff.dpt, diff.den) }}</p>
          <em class="mono"><template v-for="(x, i) in diff.srcs" :key="x.url"><template v-if="i"> · </template><a :href="x.url" target="_blank" rel="noopener noreferrer">{{ x.l }}</a> ({{ x.date }})</template></em>
        </li>
        <li>
          <span class="mono an-tag">{{ L('Referência regional', 'Regional reference') }}</span>
          <b class="display">{{ L('Café irrigado, por hectare', 'Irrigated coffee, per hectare') }}</b>
          <p class="an-big display">{{ fmt(Math.round(cafe.ha_day)) }} <small>{{ L('L/ha/dia, média anual', 'L/ha/day, annual average') }}</small></p>
          <p class="mono an-orig">{{ L('Valor original', 'Original value') }}: {{ cafe.mm }} mm/ano = {{ fmt(cafe.ha_year) }} {{ L('L/ha/ano', 'L/ha/year') }}</p>
          <p class="an-nt">{{ L(cafe.pt, cafe.en) }}</p>
          <em class="mono"><a :href="cafe.src.url" target="_blank" rel="noopener noreferrer">{{ cafe.src.l }}</a> · {{ cafe.src.date }}</em>
        </li>
      </ul>
    </section>

    <section id="outros" class="an-s" aria-labelledby="an-h-o">
      <p class="mono an-n"><b>03</b><i /><span>{{ L('Outros números', 'Other numbers') }}</span></p>
      <h2 id="an-h-o" class="display">{{ L('Fora da escala diária', 'Outside the daily scale') }}</h2>
      <ul class="an-list">
        <li v-for="e in env" :key="e.src.url + e.pt">{{ L(e.pt, e.en) }} <em class="mono"><a :href="e.src.url" target="_blank" rel="noopener noreferrer">{{ e.src.l }}</a> · {{ e.src.date }}</em></li>
      </ul>
    </section>

    <section id="lacunas" class="an-s" aria-labelledby="an-h-l">
      <p class="mono an-n"><b>04</b><i /><span>{{ L('Dados que faltam', 'Missing data') }}</span></p>
      <h2 id="an-h-l" class="display">{{ L('O que ainda não é público', 'What is not yet public') }}</h2>
      <ul class="an-cards">
        <li v-for="g in gaps" :key="g.k"><b class="display">{{ L(g.pt, g.en) }}</b><p class="an-nt">{{ L(g.dpt, g.den) }}</p><em class="mono"><a :href="g.url" target="_blank" rel="noopener noreferrer">{{ g.src }}</a></em></li>
      </ul>
      <p class="an-more"><NuxtLink to="/fontes" class="an-b">{{ L('Ver todas as fontes do site', 'See all site sources') }}</NuxtLink></p>
    </section>
  </main>
</template>

<script setup lang="ts">
import { AGUA_ITEMS, AGUA_LOSS, AGUA_CAFE, AGUA_ENV, AGUA_GAPS, AGUA_DIFF } from '~/content/agua-numeros'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('Água em números · Vulcan Observatory', 'Water in numbers · Vulcan Observatory') }))
const items = AGUA_ITEMS, loss = AGUA_LOSS, cafe = AGUA_CAFE, env = AGUA_ENV, gaps = AGUA_GAPS, diff = AGUA_DIFF
const sorted = [...items].sort((a, b) => b.lpd - a.lpd)
const max = Math.max(...items.map((i) => i.lpd))
const fmt = (n: number) => Math.round(n).toLocaleString(locale.value === 'en' ? 'en-US' : 'pt-BR')
</script>

<style scoped>
main.an .an-note { max-width:70ch; margin:.4rem 0 1rem; padding:.6rem .9rem; border:2px solid var(--acc); border-radius:14px }
main.an .an-s { padding-top:clamp(2.5rem,6vw,5rem); scroll-margin-top:120px }
main.an .an-n { display:flex; align-items:center; gap:.8rem } main.an .an-n b { color:var(--acc-t) } main.an .an-n i { flex:0 0 3rem; border-top:1px solid var(--ink) }
main.an h2 { font-size:clamp(1.9rem,4.5vw,3.2rem); font-weight:400; line-height:1.04; margin:.4rem 0 1rem; max-width:22ch }
main.an .an-bars { list-style:none; margin:0; padding:0; display:grid; gap:1rem }
main.an .an-bars li { min-width:0; display:grid; gap:.35rem }
main.an .an-bl { display:flex; flex-wrap:wrap; justify-content:space-between; gap:.2rem .8rem; align-items:baseline } main.an .an-bl span { font-size:.9rem; min-width:0; overflow-wrap:anywhere; flex:1 1 14rem } main.an .an-bl b { font-weight:400; font-size:1.3rem } main.an .an-bl small { font-size:.7rem }
main.an .an-track { height:18px; border:2px solid var(--ink); border-radius:99px; overflow:hidden } main.an .an-track i { display:block; height:100%; background:var(--acc) }
main.an .an-bars li.abastecimento .an-track i { background:var(--ink) }
main.an .an-key { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem 1rem; font-size:.75rem; margin:1rem 0 0 }
main.an .an-key .k { display:inline-block; width:14px; height:14px; border:2px solid var(--ink); border-radius:99px; background:var(--acc) } main.an .an-key .k.abastecimento { background:var(--ink) }
main.an .an-src { font-size:.7rem; color:var(--mut); max-width:70ch; margin:.6rem 0 }
main.an .an-cards { list-style:none; margin:0; padding:0; display:grid; gap:1rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr)) }
main.an .an-cards li { min-width:0; border:2px solid var(--ink); border-radius:16px; padding:1rem; display:grid; gap:.5rem; align-content:start }
main.an .an-cards b { font-size:1.2rem; font-weight:400; line-height:1.15 }
main.an .an-tag { font-size:.68rem; color:var(--acc-t) }
main.an .an-big { font-size:clamp(1.8rem,5vw,2.4rem); margin:0; color:var(--acc-t); line-height:1; overflow-wrap:anywhere } main.an .an-big small { font-size:.8rem; color:var(--ink) }
main.an .an-orig, main.an .an-cards em, main.an .an-list em { font-size:.7rem; font-style:normal; color:var(--mut); overflow-wrap:anywhere }
main.an .an-nt { margin:0; font-size:.9rem }
main.an a { color:inherit }
main.an .an-list { list-style:none; margin:0; padding:0; display:grid; gap:.8rem; max-width:70ch } main.an .an-list li { border-top:2px solid var(--ink); padding-top:.6rem; display:grid; gap:.3rem }
main.an .an-more { margin:1.2rem 0 0 }
main.an .an-b { display:inline-flex; align-items:center; min-height:44px; padding:0 1.1rem; border:2px solid var(--ink); border-radius:99px; color:var(--ink); text-decoration:none; font-size:.8rem; font-weight:600 } main.an .an-b:hover { border-color:var(--acc); color:var(--acc-t) }
</style>
