<template>
  <section id="processos" class="anm" aria-labelledby="anm-h">
    <div class="chap mono"><b>ANM</b><i /><span>{{ t(`Processos minerários`) }}</span></div>
    <h2 id="anm-h" class="display anm-h">{{ n(all.length || eg?.claims || 0) }} {{ t(`processos ativos no recorte do planalto`) }}</h2>
    <p v-if="eg?.anm" class="mono anm-src">
      {{ t(`Fonte`) }}: <a :href="eg.anm.source_url" target="_blank" rel="noopener">ANM/SIGMINE</a> · {{ t(`consulta em`) }} {{ date }} ·
      {{ t(`contagem oficial`) }}: {{ n(eg.anm.official.unique_processes) }} {{ t(`processos`) }} ({{ n(eg.anm.official.polygons) }} {{ t(`polígonos`) }})
    </p>
    <p class="anm-note">{{ t(`Um processo é um direito ou pedido de pesquisa ou lavra, não uma licença ambiental. Estar na lista não indica irregularidade.`) }} {{ t(`O filtro Terras raras inclui substâncias associadas, como zircônio e minério de urânio, pela classificação do EG-Maps.`) }}</p>
    <div class="anm-f">
      <button class="anm-b" :class="{ on: !ree }" :aria-pressed="!ree" @click="ree = false">{{ t(`Todos`) }} <i>{{ n(all.length) }}</i></button>
      <button class="anm-b" :class="{ on: ree }" :aria-pressed="ree" @click="ree = true">{{ t(`Terras raras`) }} <i>{{ n(reeCount) }}</i></button>
      <input v-model="raw" type="search" :placeholder="t(`Buscar titular, substância ou número`)" :aria-label="t(`Buscar titular, substância ou número`)" />
      <span class="mono anm-c" aria-live="polite">{{ n(rows.length) }} {{ t(`resultados`) }}</span>
    </div>
    <p v-if="!loaded" class="mono anm-load" role="status">{{ t(`Carregando…`) }}</p>
    <p v-else-if="!all.length" class="mono anm-load" role="status">{{ t(`Dado indisponível no momento. Tente recarregar a página.`) }}</p>
    <p v-else-if="!rows.length" class="anm-load" role="status">{{ t(`Nenhum processo encontrado com esse filtro.`) }} <button type="button" class="anm-b" @click="ree = false; raw = ''">{{ t(`Limpar filtros`) }}</button></p>
    <ul class="anm-l">
      <li v-for="r in visible" :key="r[0]">
        <div><b class="mono">{{ r[0] }}</b><span v-if="r[5]" class="anm-tag">{{ t(`associada a terras raras`) }}</span></div>
        <div>{{ r[1] }}</div>
        <div class="mono">{{ r[2] }} · {{ r[3] }}<span v-if="r[4]"> · {{ r[4] }} ha</span></div>
      </li>
    </ul>
    <div v-if="rows.length > 6" class="ml-m"><button type="button" class="btn line ml-b" :aria-expanded="limit > 6" @click="visible.length < rows.length ? (limit += 12) : (limit = 6)">{{ visible.length < rows.length ? t(`Ver mais`) : t(`Ver menos`) }}<span class="mono ml-c">{{ visible.length < rows.length ? ` +${rows.length - visible.length}` : '' }}</span></button></div>
  </section>
</template>

<script setup lang="ts">
const { t, locale } = useLocale()
const eg = await useEgSummary()
const { data: all, status } = useEgProcesses()
const loaded = computed(() => status.value === 'success' || status.value === 'error')
const ree = ref(false), raw = ref(''), limit = ref(6)
const q = refDebounced(raw, 150)
const n = (x: number) => x.toLocaleString(locale.value === 'en' ? 'en-GB' : 'pt-BR')
const date = computed(() => eg.value?.anm ? new Date(eg.value.anm.fetched_at).toLocaleDateString(locale.value === 'en' ? 'en-GB' : 'pt-BR') : '')
const reeCount = computed(() => all.value.reduce((n, r) => n + Number(!!r[5]), 0))
const searchRows = computed(() => all.value.map((r) => `${r[0]} ${r[1]} ${r[2]}`.toLowerCase()))
const rows = computed(() => {
  const s = q.value.trim().toLowerCase()
  const search = s ? searchRows.value : undefined
  return all.value.filter((r, i) => (!ree.value || r[5]) && (!search || search[i]!.includes(s)))
})
const visible = computed(() => rows.value.slice(0, limit.value))
watch([ree, q], () => (limit.value = 6))
</script>

<style scoped>
.anm { margin-top:clamp(3rem,7vw,6rem); padding-top:2rem; border-top:1px solid var(--hair) }
.anm-h { font-size:clamp(2rem,5vw,4rem); line-height:1.02; margin:0 0 1rem; max-width:20ch }
.anm-src, .anm-note { color:var(--mut); max-width:70ch; margin:.3rem 0 }
.anm-src a { color:var(--acc-t) }
.anm-f { display:flex; flex-wrap:wrap; gap:.6rem; align-items:center; margin:1.4rem 0 1rem }
.anm-b { min-height:44px; padding:0 1.1rem; border-radius:99px; border:1px solid var(--hair); background:transparent; color:var(--ink); font:600 0.8125rem var(--sans); cursor:pointer; transition:background .2s, color .2s, border-color .2s }
.anm-b i { font-style:normal; opacity:.65; margin-left:.35rem }
.anm-b.on { background:#d03608; border-color:#d03608; color:#fff }
.anm-f input { flex:1 1 min(100%,220px); min-width:0; max-width:100%; box-sizing:border-box; min-height:44px; padding:0 1rem; border-radius:99px; border:1px solid var(--hair); background:var(--surface); color:var(--ink); font:inherit }
.anm-c, .anm-load { color:var(--mut) }
.anm-l { list-style:none; margin:0; padding:0 }
.anm-l li { display:grid; grid-template-columns:minmax(0,1.1fr) minmax(0,1.6fr) minmax(0,1.6fr); gap:1rem; padding:.9rem 0; border-top:1px solid var(--hair); font-size:.95rem }
.anm-l li div:nth-child(3) { color:var(--mut); font-size:.8rem }
.anm-tag { margin-left:.6rem; padding:.1rem .5rem; border:1px solid var(--acc-t); border-radius:99px; color:var(--acc-t); font:600 0.7812rem var(--sans); letter-spacing:.08em; text-transform:uppercase }
.anm-m { margin:1.5rem 0 }
@media (max-width:800px) { .anm-l li { grid-template-columns:1fr; gap:.2rem } }
@media (max-width:480px) {
  .anm .chap { gap:.5rem }
  .anm .chap i { flex:0 1 2rem }
  .anm .chap span { min-width:0; overflow-wrap:anywhere }
}
</style>
