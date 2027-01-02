<template>
  <div class="rd">
    <div v-if="d" class="rd-stats">
      <div class="rd-s"><b class="display">{{ n(d.total) }}</b><span class="mono">{{ t('processos minerários no recorte') }}</span></div>
      <div class="rd-s"><b class="display">{{ n(d.phase.lavra) }}</b><span class="mono">{{ t('com concessão de lavra') }}</span></div>
      <div class="rd-s"><b class="display">{{ n(d.phase.pesquisa) }}</b><span class="mono">{{ t('em fase de pesquisa') }}</span></div>
      <div class="rd-s hot"><b class="display">{{ n(d.ree) }}</b><span class="mono">{{ t('com terras raras ou associadas') }}</span></div>
    </div>
    <p v-if="d" class="mono rd-src">{{ t('Fonte') }}: <a :href="d.source_url" target="_blank" rel="noopener">ANM / SIGMINE</a> · {{ t('dados até') }} {{ asOf }} · {{ t('Um processo é um direito ou um pedido, não uma licença. A marcação "terras raras ou associadas" é o agrupamento usado pelo EG-Maps.') }}</p>

    <div v-if="d" class="rd-ex">
      <div class="rd-tabs" role="tablist" :aria-label="t('Ver os dados por')">
        <button v-for="k in TABS" :key="k" type="button" role="tab" class="mono" :aria-selected="tab === k" :class="{ on: tab === k }" @click="tab = k">{{ t(LBL[k]) }}</button>
      </div>
      <ul v-if="tab === 'fase'" class="rd-bars">
        <li v-for="r in phaseRows" :key="r.k"><div class="rd-l"><span>{{ t(PH[r.k]) }}</span><b class="mono">{{ n(r.n) }}</b></div><div class="rd-bar"><i :style="{ width: pct(r.n, phaseMax) }" /><i class="r" :style="{ width: pct(r.ree, phaseMax) }" /></div></li>
      </ul>
      <ul v-else-if="tab === 'municipio'" class="rd-bars">
        <li v-if="!mun" class="rd-note mono">{{ t('Carregando…') }}</li>
        <template v-else>
          <li v-for="r in munRows" :key="r.slug"><div class="rd-l"><span>{{ r.name }}</span><b class="mono">{{ n(r.total) }}</b></div><div class="rd-bar"><i :style="{ width: pct(r.total, munMax) }" /><i class="r" :style="{ width: pct(r.ree, munMax) }" /></div></li>
          <li class="rd-note mono">{{ t('Atualizado em') }} {{ mun.generated_at }}. {{ t('Fora das sete cidades') }}: {{ n(mun.fora.principal.total) }} · {{ t('total') }} {{ n(mun.totals.processes) }}. {{ t('Cada processo conta uma vez, no município com a maior área de sobreposição. Processos de divisa podem tocar mais de um município. Malha municipal generalizada, divisas aproximadas.') }} {{ t('Fonte') }}: <a href="https://servicodados.ibge.gov.br/api/docs/malhas?versao=3" target="_blank" rel="noopener">IBGE, malhas territoriais</a> + ANM/SIGMINE, {{ mun.generated_at }}.</li>
        </template>
      </ul>
      <ul v-else-if="tab === 'substancia'" class="rd-bars">
        <li v-for="r in d.substances" :key="r.k"><div class="rd-l"><span>{{ cap(r.k) }}<em v-if="r.ree" class="mono"> · {{ t('terras raras ou associada') }}</em></span><b class="mono">{{ n(r.n) }}</b></div><div class="rd-bar"><i :class="{ r: r.ree }" :style="{ width: pct(r.n, subMax) }" /></div></li>
        <li class="rd-note mono">{{ n(d.substances_na) }} {{ t('processos sem substância cadastrada, fora do gráfico.') }}</li>
      </ul>
      <ul v-else-if="tab === 'titular'" class="rd-bars">
        <li v-for="r in d.holders" :key="r.name"><div class="rd-l"><span>{{ r.name }}</span><b class="mono">{{ n(r.n) }}</b></div><div class="rd-bar"><i :style="{ width: pct(r.n, holdMax) }" /><i class="r" :style="{ width: pct(r.ree, holdMax) }" /></div></li>
        <li class="rd-note mono">{{ t('Só pessoas jurídicas aparecem. Processos de pessoas físicas e sem titular cadastrado ficam de fora.') }}</li>
      </ul>
      <div v-else class="rd-tl">
        <div v-for="r in d.decades" :key="r.d" class="rd-col"><b class="mono">{{ n(r.n) }}</b><div class="rd-colbar"><i :style="{ height: pct(r.n, decMax) }" /><i class="r" :style="{ height: pct(r.ree, decMax) }" /></div><span class="mono">{{ r.d }}s</span></div>
      </div>
      <p v-if="tab !== 'substancia'" class="rd-leg mono"><i /> {{ t('todos os processos') }} <i class="r" /> {{ t('com terras raras ou associadas') }}</p>
      <p v-if="tab === 'fase'" class="rd-note mono">{{ t('Agrupamento do site das fases da ANM: pesquisa inclui reconhecimento geológico; pedido de lavra inclui "direito de requerer a lavra"; licenciamento inclui registro de extração.') }}</p>
      <p v-if="tab === 'tempo'" class="rd-note mono">{{ t('Ano em que o processo foi aberto na ANM. Dos processos com terras raras ou associadas, ' ) }}{{ n(ree2223) }} {{ t('foram abertos em 2022 e 2023.') }}</p>
    </div>

    <div class="rd-two">
      <div class="rd-card">
        <h4 class="display">{{ t('Direito minerário não é licença ambiental') }}</h4>
        <ol class="rd-steps">
          <li><b class="mono">1 · {{ t('Autorização de pesquisa') }}</b><p>{{ t('Define e avalia a jazida. É temporária e não ocupa a terra. Prazo de 1 a 3 anos, áreas de 50 a 2.000 ha.') }}</p></li>
          <li><b class="mono">2 · {{ t('Relatório de pesquisa aprovado') }}</b><p>{{ t('O titular tem 1 ano para pedir a concessão de lavra. Se não pedir, o direito caduca e a área entra em disponibilidade.') }}</p></li>
          <li><b class="mono">3 · {{ t('Concessão de lavra') }}</b><p>{{ t('A Portaria de Lavra é o título que autoriza extrair, beneficiar e vender o minério.') }}</p></li>
          <li class="env"><b class="mono">+ {{ t('Licença ambiental, em paralelo') }}</b><p>{{ t('Outro processo, em outro órgão. Em Minas, Feam/Copam. Licença prévia (LP) atesta a viabilidade, licença de instalação (LI) autoriza construir, licença de operação (LO) autoriza operar.') }}</p></li>
        </ol>
        <p class="mono rd-refs">{{ t('Fontes') }}:
          <a href="https://www.gov.br/anm/pt-br/assuntos/exploracao-mineral/autorizacao-de-pesquisa" target="_blank" rel="noopener">ANM, autorização de pesquisa</a> ·
          <a href="https://www.gov.br/pt-br/servicos/obter-concessao-de-lavra-mineral" target="_blank" rel="noopener">gov.br, concessão de lavra (24/04/2026)</a> ·
          <a href="https://www.planalto.gov.br/ccivil_03/decreto-lei/del0227compilado.htm" target="_blank" rel="noopener">Decreto-Lei 227/1967, art. 32</a> ·
          <a href="https://www.ibama.gov.br/sophia/cnia/legislacao/MMA/RE0237-191297.PDF" target="_blank" rel="noopener">CONAMA 237/1997, art. 8</a>
        </p>
      </div>
      <div class="rd-card">
        <h4 class="display">{{ t('Terras raras na base da ANM') }}</h4>
        <template v-if="d">
          <p>{{ n(d.ree) }} {{ t('processos, cobrindo cerca de') }} {{ n(d.ha_ree) }} ha {{ t('de um total de') }} {{ n(d.ha_total) }} ha {{ t('no recorte. Áreas somadas por processo, sem descontar sobreposição.') }}</p>
          <ul class="rd-bars sm">
            <li v-for="r in d.ree_substances" :key="r[0]"><div class="rd-l"><span>{{ cap(r[0]) }}</span><b class="mono">{{ n(r[1]) }}</b></div><div class="rd-bar"><i class="r" :style="{ width: pct(r[1], d.ree_substances[0][1]) }" /></div></li>
          </ul>
          <p class="rd-note mono">{{ t('Em fase de pesquisa') }}: {{ n(d.phase_ree.pesquisa) }} · {{ t('pedido de pesquisa') }}: {{ n(d.phase_ree.pedido_pesquisa) }} · {{ t('concessão de lavra') }}: {{ n(d.phase_ree.lavra) }}</p>
        </template>
        <div class="rd-go"><NuxtLink class="mono" to="/mapa">{{ t('Ver no mapa') }}</NuxtLink><NuxtLink class="mono" to="/explorar#xp-regiao">{{ t('Explorar os dados') }}</NuxtLink></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t, locale } = useLocale()
const base = useRuntimeConfig().app.baseURL
const { data: d } = await useFetch<any>(`${base}data/terras-raras.json`, { server: false, default: () => null })
const TABS = ['fase', 'municipio', 'substancia', 'titular', 'tempo'] as const
const LBL: Record<string, string> = { fase: 'Fase', substancia: 'Substância', titular: 'Titular', tempo: 'Linha do tempo', municipio: 'Município' }
const PH: Record<string, string> = { pedido_pesquisa: 'Pedido de pesquisa', pesquisa: 'Pesquisa', pedido_lavra: 'Pedido de lavra', lavra: 'Concessão de lavra', disponibilidade: 'Área disponível', licenciamento: 'Licenciamento e extração' }
const mun = ref<any>(null)
const munRows = computed(() => (mun.value?.municipios ?? []).map((m: any) => ({ slug: m.slug, name: m.name, total: m.principal.total, ree: m.principal.ree })).sort((a: any, b: any) => b.total - a.total))
const munMax = computed(() => Math.max(1, ...munRows.value.map((r: any) => r.total)))
const tab = ref<(typeof TABS)[number]>('fase')
const loc = computed(() => (locale.value === 'en' ? 'en-GB' : 'pt-BR'))
const n = (x: number) => x.toLocaleString(loc.value)
watch(tab, async (v) => { if (v === 'municipio' && !mun.value) { try { mun.value = await $fetch(`${base}data/terras-raras-municipios.json`) } catch { mun.value = null } } })
const asOf = computed(() => (d.value ? new Date(d.value.as_of).toLocaleDateString(loc.value) : ''))
const pct = (v: number, m: number) => `${Math.max(v > 0 ? 1.5 : 0, (v / (m || 1)) * 100).toFixed(1)}%`
const cap = (s: string) => s.charAt(0) + s.slice(1).toLowerCase()
const phaseRows = computed(() => Object.keys(PH).map((k) => ({ k, n: d.value.phase[k], ree: d.value.phase_ree[k] })))
const phaseMax = computed(() => Math.max(...phaseRows.value.map((r) => r.n)))
const subMax = computed(() => Math.max(...d.value.substances.map((r: any) => r.n)))
const holdMax = computed(() => Math.max(...d.value.holders.map((r: any) => r.n)))
const decMax = computed(() => Math.max(...d.value.decades.map((r: any) => r.n)))
const ree2223 = computed(() => (d.value?.years_ree_since_2020 ?? []).filter((r: number[]) => r[0] === 2022 || r[0] === 2023).reduce((a: number, r: number[]) => a + r[1], 0))
</script>

<style scoped>
.rd { margin-top:1.5rem; display:grid; grid-template-columns:minmax(0,1fr); gap:1.25rem; max-width:100% } .rd > *, .rd-two > *, .rd-bars li { min-width:0 } .rd-refs, .rd-src, .rd-note, .rd-card p, .rd-steps p { overflow-wrap:anywhere }
.rd-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:0; margin:clamp(1.4rem,2.6vw,2.2rem) 0 0; border-top:1px solid var(--dk-hair); border-bottom:1px solid var(--dk-hair) }
.rd-s { border:0; border-right:1px solid var(--dk-hair); border-radius:0; padding:1.15rem 1.15rem 1.2rem; display:flex; flex-direction:column; justify-content:space-between; gap:.75rem; background:none; min-width:0 }
.rd-s:last-child { border-right:0 }
.rd-s b { font-size:clamp(2.2rem,4.2vw,3.6rem); line-height:.86; font-weight:400; letter-spacing:-.02em; font-variant-numeric:tabular-nums }
.rd-s span { color:var(--dk-mut); font-size:.6rem; line-height:1.35; letter-spacing:.14em; text-transform:uppercase }
.rd-s.hot b { color:var(--acc) }
@media (max-width:800px) {
  .rd-stats { grid-template-columns:repeat(2,minmax(0,1fr)) }
  .rd-s:nth-child(2n) { border-right:0 }
  .rd-s:nth-child(-n+2) { border-bottom:1px solid var(--dk-hair) }
  .rd-s { padding:1rem .9rem }
}
.rd-src, .rd-note, .rd-leg { color:var(--dk-mut); font-size:.72rem; line-height:1.55; max-width:74ch }

/* P42: fora de uma secao escura (que o tema claro inverte), os textos de apoio
   deste bloco usavam --dk-mut (#bdb5ae), que e cor para superficie escura. No
   tema claro sobre o papel (#f0dfd0) isso dava 1,6:1. Aqui a variavel e trocada
   so nesse contexto; dentro de .dark/.vbg nada muda. */
:global(html.light) .rd:not(.dark *):not(.vbg *) { --dk-mut: var(--mut) }
.rd-src { margin:1rem 0 0 } .rd-src a, .rd-refs a { color:var(--acc-t) }
.rd-ex, .rd-card { border:1px solid var(--dk-hair); border-radius:16px; padding:clamp(.9rem,3vw,1.5rem); background:rgba(255,255,255,.04) }
.rd-tabs { display:flex; flex-wrap:wrap; gap:.4rem; margin-bottom:.9rem }
.rd-tabs button { flex:0 0 auto; min-height:44px; padding:0 1rem; border-radius:999px; border:1px solid var(--dk-hair); background:transparent; color:var(--dk-ink); font-size:.75rem; cursor:pointer }
.rd-tabs button.on { background:var(--acc); border-color:var(--acc); color:#1a0a02 }
.rd-bars { list-style:none; margin:0; padding:0; display:grid; gap:.75rem }
.rd-l { display:flex; justify-content:space-between; gap:1rem; font-size:.92rem; margin-bottom:.25rem } .rd-l em { color:var(--acc-t); font-style:normal; font-size:.68rem }
.rd-bar { position:relative; height:.7rem; border-radius:99px; background:rgba(255,255,255,.08); overflow:hidden }
.rd-bar i { position:absolute; left:0; top:0; bottom:0; border-radius:99px; background:var(--dk-ink); opacity:.55 } .rd-bar i.r, .rd-colbar i.r, .rd-leg i.r { background:var(--acc); opacity:1 }
.rd-bars.sm .rd-bar { height:.5rem }
.rd-tl { display:grid; grid-template-columns:repeat(10,1fr); gap:.3rem; align-items:end; height:13rem }
.rd-col { display:grid; grid-template-rows:auto 1fr auto; gap:.25rem; height:100%; text-align:center; font-size:.62rem } .rd-col b { font-weight:400; color:var(--dk-mut) }
.rd-colbar { position:relative; display:flex; align-items:flex-end } .rd-colbar i { position:absolute; left:15%; right:15%; bottom:0; border-radius:4px 4px 0 0; background:var(--dk-ink); opacity:.55 } .rd-colbar i.r { opacity:1 }
.rd-leg { display:flex; align-items:center; gap:.5rem; flex-wrap:wrap; margin:.9rem 0 0 } .rd-leg i { width:.8rem; height:.8rem; border-radius:3px; background:var(--dk-ink); opacity:.55; display:inline-block } .rd-leg i.r { opacity:1 }
.rd-note { margin:.9rem 0 0; list-style:none }
.rd-two { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr)); gap:1.25rem }
.rd-card h4 { font-size:clamp(1.4rem,4vw,2rem); margin:0 0 .8rem; font-weight:400; line-height:1.1 } .rd-card p { color:var(--dk-mut); font-size:.92rem; line-height:1.55; margin:0 0 .6rem }
.rd-steps { list-style:none; margin:0; padding:0 0 0 1rem; border-left:2px solid var(--dk-hair); display:grid; gap:.9rem }
.rd-steps li { position:relative } .rd-steps li::before { content:''; position:absolute; left:calc(-1rem - 6px); top:.35rem; width:10px; height:10px; border-radius:50%; background:var(--dk-ink) }
.rd-steps li.env::before { background:var(--acc) } .rd-steps b { font-weight:500; font-size:.74rem; color:var(--dk-ink) } .rd-steps li.env b { color:var(--acc) } .rd-steps p { margin:.2rem 0 0 }
.rd-refs { font-size:.68rem; line-height:1.7; margin-top:1rem !important }
.rd-go { display:flex; flex-wrap:wrap; gap:.6rem; margin-top:1rem } .rd-go a { min-height:44px; display:inline-flex; align-items:center; padding:0 1rem; border:1px solid var(--dk-hair); border-radius:999px; color:var(--dk-ink); text-decoration:none; font-size:.75rem }
@media (max-width:520px) { .rd-tl { height:11rem; gap:.15rem } .rd-col { font-size:.55rem } }
</style>
