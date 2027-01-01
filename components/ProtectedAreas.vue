<script setup lang="ts">
// Protected areas: registered, in process and proposed, each with status, legal basis, date and sources.
const { locale } = useLocale()
const base = useRuntimeConfig().app.baseURL
const en = computed(() => locale.value === 'en')
const doc = ref<any>(null)
const st = ref<'all' | 'registered' | 'process' | 'proposed' | 'related'>('all')
const city = ref('')
onMounted(async () => { doc.value = await fetch(base + 'data/explorar/unidades-status.json').then((r) => r.json()).catch(() => null) })
const L: Record<string, [string, string]> = {
  all: ['Todas', 'All'], registered: ['Registradas', 'Registered'], process: ['Em processo', 'In process'], proposed: ['Propostas ou recomendadas', 'Proposed or recommended'], related: ['Relacionadas (não são UC)', 'Related (not conservation units)'],
  city: ['Município', 'Municipality'], allc: ['Todos', 'All'], legal: ['Base legal', 'Legal basis'], date: ['Data', 'Date'], src: ['Fontes', 'Sources'], none: ['Nada com este filtro.', 'Nothing matches this filter.'],
  area: ['Área', 'Area'], loading: ['Carregando…', 'Loading…'], err: ['Dado indisponível no momento. Tente recarregar a página.', 'Data unavailable right now. Try reloading the page.'], undated: ['sem data', 'no date'], attr: ['Origem', 'Origin'], sug: ['Sugerir área ou fonte', 'Suggest an area or source'],
}
const l = (k: string) => L[k][en.value ? 1 : 0]
const items = computed<any[]>(() => doc.value?.items ?? [])
const count = (s: string) => s === 'all' ? items.value.length : items.value.filter((i) => i.status === s).length
const cities = computed(() => [...new Set(items.value.flatMap((i) => i.cities))].sort((a, b) => a.localeCompare(b, 'pt')))
const shown = computed(() => items.value.filter((i) => (st.value === 'all' || i.status === st.value) && (!city.value || i.cities.includes(city.value))))
const fmt = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString(en.value ? 'en-GB' : 'pt-BR')
const when = (i: any) => i.date ? fmt(i.date) : i.year ? String(i.year) : l('undated')
const ha = (n: number) => n.toLocaleString(en.value ? 'en-GB' : 'pt-BR') + ' ha'
</script>

<template>
  <div class="pa" v-if="doc">
    <div class="pa-bar" role="group" :aria-label="l('all')">
      <button v-for="s in ['all', 'registered', 'process', 'proposed', 'related']" :key="s" type="button" class="pa-chip mono" :class="[s, { on: st === s }]" :aria-pressed="st === s" @click="st = s as any">{{ l(s) }} <b>{{ count(s) }}</b></button>
      <label class="pa-sel mono">{{ l('city') }}
        <select v-model="city"><option value="">{{ l('allc') }}</option><option v-for="c in cities" :key="c" :value="c">{{ cityLabel(c) }}</option></select>
      </label>
    </div>
    <VoGlassList variant="panel" v-if="shown.length" :key="st + city" tag="ul" class="pa-list" :n="4">
      <li v-for="i in shown" :key="i.id" :id="'ua-' + i.id" :class="i.status">
        <div class="pa-head"><span class="pa-badge mono" :class="i.status">{{ l(i.status) }}</span><span class="mono mut">{{ i.sphere }} · {{ i.category }}</span></div>
        <h3 class="display">{{ i.name }}</h3>
        <p class="mono mut pa-meta">{{ i.cities.join(', ') }}<template v-if="i.area_ha"> · {{ l('area') }}: <template v-if="i.area_ha >= 10000">~</template>{{ ha(i.area_ha) }}</template> · {{ l('date') }}: {{ when(i) }}</p>
        <p><b class="mono">{{ l('legal') }}</b> {{ en ? i.legal.en : i.legal.pt }}</p>
        <p>{{ en ? i.text.en : i.text.pt }}</p>
        <p v-if="i.attribution" class="pa-attr"><b class="mono">{{ l('attr') }}</b> {{ en ? i.attribution.en : i.attribution.pt }}</p>
        <p class="mono pa-src"><b>{{ l('src') }}:</b> <a v-for="s in i.sources" :key="s.url" :href="s.url" target="_blank" rel="noopener">{{ s.label }}</a></p>
      </li>
    </VoGlassList>
    <p v-else class="mut" role="status">{{ l('none') }}</p>
    <p class="mono mut pa-note">{{ en ? doc.note.en : doc.note.pt }}</p>
  </div>
  <p v-else class="mono mut" role="status">{{ l('loading') }}</p>
</template>

<style scoped>
.pa-bar { display:flex; flex-wrap:wrap; gap:.5rem; align-items:center; margin:1.2rem 0 }
.pa-chip { min-height:44px; padding:0 1rem; border:1px solid var(--hair); border-radius:99px; background:transparent; color:var(--ink); font-size:.75rem; cursor:pointer }
.pa-chip b { margin-left:.4rem; font-weight:600 } .pa-chip.on { border-color:var(--acc); background:var(--hair) }
/* No tema claro o chip selecionado ficava com a tinta escura sobre --hair #83756b (4,15:1).
   Sólido um tom mais escuro com texto branco mantém o chip cheio e sobe para 6,04:1. */
html:not(.dark) .pa-chip.on { background:#6e6056; color:#fff }
.pa-sel { display:inline-flex; align-items:center; gap:.5rem; font-size:.72rem; margin-left:auto } .pa-sel select { min-height:44px; background:var(--bg); color:var(--ink); border:1px solid var(--hair); border-radius:8px; padding:0 .6rem; font:inherit; max-width:60vw }
.pa-list { list-style:none; margin:1rem 0; padding:0; display:grid; gap:0 }
.pa-list li { padding:1.2rem 0; border-top:1px solid var(--hair); display:grid; gap:.45rem; max-width:80ch } .pa-list li p { margin:0 } .pa-list h3 { font-size:clamp(1.3rem,2.6vw,1.9rem); font-weight:400; margin:0; line-height:1.15 }
.pa-head { display:flex; flex-wrap:wrap; gap:.6rem; align-items:center; font-size:.72rem }
.pa-badge { padding:.15rem .6rem; border-radius:99px; border:1px solid var(--hair); font-size:.68rem; letter-spacing:.05em; text-transform:uppercase }
.pa-badge.registered { border-color:var(--acc); color:var(--acc-t) } .pa-badge.process { border-style:dashed; border-color:var(--acc) } .pa-badge.related { border-color:var(--hair); color:var(--mut) } .pa-badge.proposed { border-style:dotted; border-color:var(--mut); color:var(--mut) }
.pa-meta, .pa-attr, .pa-src { font-size:.78rem } .pa-attr { color:var(--mut) }
.pa-src a { display:inline-flex; align-items:center; min-height:44px; margin-right:.9rem; color:var(--acc-t); overflow-wrap:anywhere }
.pa-note { font-size:.75rem; max-width:70ch }
@media (max-width:640px) { .pa-sel { margin-left:0; width:100% } .pa-sel select { flex:1 1 0; min-width:0; max-width:100% } }
</style>
