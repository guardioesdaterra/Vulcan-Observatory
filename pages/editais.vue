<template>
  <main class="ed-page" lang="pt-BR">
    <PageHead kicker="Rede do Vulcão / Fomento" title="Editais" lede="Fomento para cultura, território e meio ambiente, do entorno do Vulcão ao Brasil." />
    <section class="summary" aria-label="Resumo do painel">
      <div class="stats">
        <div><strong>{{ count('aberto') }}</strong><span>com inscrições abertas</span></div>
        <div><strong>{{ count('continuo') }}</strong><span>em fluxo contínuo</span></div>
        <div><strong>{{ count('encerrado') }}</strong><span>no histórico</span></div>
      </div>
      <p>Confira o regulamento, os horários e as retificações no site do responsável antes de se inscrever.</p>
    </section>
    <section aria-labelledby="ed-filtros">
      <div class="panel">
        <div class="panel-title"><h2 id="ed-filtros">Encontre um edital</h2><button v-if="modified" type="button" @click="reset">Limpar filtros</button></div>
        <div class="filters" role="search" aria-label="Pesquisar editais">
          <label><span>Busca</span><input v-model="query" type="search" placeholder="Título, programa, órgão ou município" maxlength="120" /></label>
          <label><span>Abrangência</span><GlideSelect v-model="scope" :aria-label="'Abrangência'" :options="scopeOptions" :menu-width="200" /></label>
          <label><span>Programa</span><GlideSelect v-model="program" :aria-label="'Programa'" :options="programOptions" :menu-width="200" /></label>
          <label><span>Situação</span><GlideSelect v-model="status" :aria-label="'Situação'" :options="statusOptions" :menu-width="240" /></label>
        </div>
      </div>
      <p class="count mono" role="status">{{ filtered.length }} {{ filtered.length === 1 ? 'edital' : 'editais' }} <span v-if="latest">· Última verificação registrada: {{ formatEditalDate(latest) }}</span></p>
      <p v-if="!filtered.length" class="empty">Nenhum edital com esses filtros. Escolha outra abrangência ou inclua os encerrados no filtro de situação.</p>
      <ul v-else class="cards" aria-label="Editais encontrados">
        <li v-for="item in filtered.slice(0, limit)" :key="item.id" class="card" :data-status="item.status">
          <div class="badges mono"><span class="state">{{ statusLabel[item.status] }}</span><span>{{ item.program }}</span></div>
          <div><h3>{{ item.titulo }}</h3><p class="org">{{ item.orgao }}</p></div>
          <p class="modality">{{ item.modalidade }}</p>
          <dl>
            <div><dt>Abrangência</dt><dd>{{ item.abrangencia || scopeLabel[item.scope] }}<span v-if="item.municipio && item.estado"> · {{ item.estado }}</span></dd></div>
            <div v-if="item.abertura"><dt>Abertura</dt><dd><time :datetime="item.abertura">{{ formatEditalDate(item.abertura) }}</time></dd></div>
            <div><dt>{{ item.status === 'encerrado' ? 'Prazo informado' : 'Prazo' }}</dt><dd><time v-if="item.prazo" :datetime="item.prazo">{{ formatEditalDate(item.prazo) }}</time><span v-else>{{ item.status === 'continuo' ? 'Sem data final indicada na fonte' : 'Não informado' }}</span></dd></div>
            <div v-if="item.valor"><dt>Valor</dt><dd><span v-if="valueLabel(item.valor)">{{ valueLabel(item.valor) }}</span><span v-if="item.valor.condicao" class="condition">{{ item.valor.condicao }}</span></dd></div>
          </dl>
          <footer class="source">
            <a :href="item.url_oficial" target="_blank" rel="noopener noreferrer" :aria-label="`Fonte oficial: ${item.titulo} (abre em nova aba)`">Fonte oficial</a>
            <span>Verificado em <time :datetime="item.verificado_em">{{ formatEditalDate(item.verificado_em) }}</time></span>
          </footer>
        </li>
      </ul>
      <button v-if="filtered.length > limit" class="btn line more" type="button" @click="limit += 24">Mostrar mais</button>
    </section>
    <aside class="note">
      <h2>Como ler este painel</h2>
      <p>A situação muda conforme as datas registradas. Sem datas suficientes ou quando a última verificação passa de {{ MAX_CONFIRMATION_AGE_DAYS }} dias, a situação aparece como "A conferir". Editais encerrados ficam no histórico.</p>
      <NuxtLink to="/oportunidades">Ver também vagas, oficinas e outras oportunidades</NuxtLink>
    </aside>
  </main>
</template>

<script setup lang="ts">
import officialSources from '~/data/editais/fontes-oficiais.json'
import { editalStatus, fold, formatEditalDate, MAX_CONFIRMATION_AGE_DAYS, projectEditais, SCOPES, sortEditais, STATES } from '~/utils/editais.mjs'
import { CITIES } from '~/composables/useEntities'

const scopeLabel: Record<string, string> = { territorio: 'Território do Vulcão', entorno: 'Entorno do Vulcão', 'mg-sp': 'Minas Gerais e São Paulo', brasil: 'Nacional', internacional: 'Internacional' }
const statusLabel: Record<string, string> = { aberto: 'Inscrições abertas', previsto: 'Abertura prevista', continuo: 'Fluxo contínuo', conferir: 'A conferir', encerrado: 'Encerrado' }
const query = ref(''), scope = ref(''), program = ref(''), status = ref('ativos'), limit = ref(24)
const clock = useState('editais-clock', () => Date.now())
let interval: ReturnType<typeof setInterval> | undefined
function refreshClock() { clock.value = Date.now() }
onMounted(() => {
  refreshClock()
  interval = setInterval(refreshClock, 60_000)
  document.addEventListener('visibilitychange', refreshClock)
})
onBeforeUnmount(() => {
  clearInterval(interval)
  if (import.meta.client) document.removeEventListener('visibilitychange', refreshClock)
})
const records = computed(() => {
  const now = new Date(clock.value)
  return projectEditais(officialSources, [...CITIES], now).map(row => ({ ...row, status: editalStatus(row, now) })).sort(sortEditais)
})
const count = (state: string) => records.value.filter(r => r.status === state).length
const latest = computed(() => records.value.map(r => r.verificado_em).sort().at(-1) || '')
const programs = computed(() => [...new Set(records.value.map(r => r.program))].sort((a, b) => a.localeCompare(b, 'pt-BR')))
const scopes = computed(() => SCOPES.filter(x => records.value.some(r => r.scope === x)))
const scopeOptions = computed(() => [{ value: '', label: 'Todas' }, ...scopes.value.map(item => ({ value: item, label: scopeLabel[item] }))])
const programOptions = computed(() => [{ value: '', label: 'Todos' }, ...programs.value.map(item => ({ value: item, label: item }))])
const statusOptions = computed(() => [
  { value: 'ativos', label: 'Atuais e a conferir' },
  { value: '', label: 'Todas, inclusive encerrados' },
  ...STATES.map(item => ({ value: item, label: statusLabel[item] }))
])
const modified = computed(() => !!(query.value || scope.value || program.value || status.value !== 'ativos'))
const filtered = computed(() => {
  const words = fold(query.value).split(' ').filter(Boolean)
  return records.value.filter(r => {
    if (scope.value && r.scope !== scope.value) return false
    if (program.value && r.program !== program.value) return false
    if (status.value && (status.value === 'ativos' ? r.status === 'encerrado' : r.status !== status.value)) return false
    const haystack = fold([r.titulo, r.orgao, r.municipio, r.estado, r.abrangencia, r.modalidade, r.program, scopeLabel[r.scope]].join(' '))
    return words.every(word => haystack.includes(word))
  })
})
watch([query, scope, program, status], () => { limit.value = 24 })
function reset() { query.value = ''; scope.value = ''; program.value = ''; status.value = 'ativos' }
function valueLabel(v: NonNullable<ReturnType<typeof projectEditais>[number]['valor']>) {
  const fmt = (n: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: v.moeda, minimumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n)
  if (!v.unidade) return ''
  const label = v.faixas.length ? v.faixas.map(fmt).join(' / ')
    : v.minimo && v.maximo ? `${fmt(v.minimo)} a ${fmt(v.maximo)}`
    : v.maximo ? `Até ${fmt(v.maximo)}` : v.minimo ? `A partir de ${fmt(v.minimo)}`
    : v.fixo ? fmt(v.fixo) : v.total ? `Total de ${fmt(v.total)}` : ''
  return label ? `${label} (${v.unidade})` : ''
}
useSeoMeta({ title: 'Editais | Observatório do Vulcão', description: 'Editais e fomento para cultura, território e meio ambiente. Filtre por abrangência, programa e situação. Confira prazos e fontes oficiais.' })
</script>

<style scoped>
.ed-page { padding-bottom: calc(5rem + var(--dock-h, 0px)); }
.summary { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, .8fr); gap: 1.5rem; align-items: center; padding: 1rem 0 2rem; }
.summary p, .note p { line-height: 1.55; max-width: 62ch; }
.stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border: 1px solid var(--hair); border-radius: 1rem; overflow: hidden; background: var(--surface); }
.stats div { display: grid; align-content: start; gap: .25rem; min-width: 0; padding: .95rem .8rem; }
.stats div + div { border-left: 1px solid var(--hair); }
.stats strong { color: var(--acc-t); font-size: clamp(1.5rem, 4vw, 2.8rem); line-height: 1; }
.stats span { font-size: .76rem; line-height: 1.3; }
.panel { border: 1px solid var(--hair); border-radius: 1rem; padding: 1rem; background: var(--surface); }
.panel-title { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem; align-items: center; margin-bottom: .8rem; }
.panel h2, .note h2 { margin: 0; font-size: 1.2rem; }
.panel button { min-height: 44px; cursor: pointer; border: 0; background: none; color: var(--acc-t); font: inherit; text-decoration: underline; }
.filters { display: grid; grid-template-columns: minmax(0, 1.4fr) repeat(3, minmax(0, 1fr)); gap: .75rem; }
.filters label { display: grid; gap: .4rem; min-width: 0; font-size: .78rem; font-weight: 650; }
.filters select, .filters input { min-width: 0; width: 100%; min-height: 44px; border-radius: .55rem; padding: .45rem .6rem; border: 1px solid var(--hair); background: var(--surface); color: var(--ink); font: inherit; font-size: .875rem; font-weight: 400; }
.ed-page :is(a, button, select, input):focus-visible { outline: 2px solid var(--acc-t); outline-offset: 3px; }
.count { font-size: .78rem; margin: 1rem 0; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); gap: 1rem; padding: 0; margin: 0; list-style: none; }
.card { min-width: 0; scroll-margin-top: 4.75rem; overflow-wrap: anywhere; display: flex; flex-direction: column; gap: .85rem; padding: 1rem; border: 1px solid var(--hair); border-radius: 1rem; background: var(--surface); }
.card[data-status="aberto"] { border-top: 3px solid var(--acc-t); }
.badges { display: flex; flex-wrap: wrap; gap: .45rem .75rem; align-items: center; font-size: .72rem; }
.state { border: 1px solid var(--hair); border-radius: 2rem; padding: .24rem .5rem; font-weight: 700; }
.card[data-status="aberto"] .state, .card[data-status="continuo"] .state { border-color: currentColor; color: var(--acc-t); }
.card h3 { margin: 0; font-size: clamp(1.25rem, 3vw, 1.65rem); line-height: 1.12; }
.org { margin: .35rem 0 0; font-size: .83rem; }
.modality { margin: 0; font-size: .9rem; line-height: 1.4; }
.card dl { margin: 0; display: grid; gap: .6rem; font-size: .85rem; }
.card dt { font-weight: 700; }
.card dd { margin: .15rem 0 0; line-height: 1.36; }
.condition { display: block; margin-top: .25rem; }
.source { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; column-gap: .65rem; margin-top: auto; padding-top: .5rem; border-top: 1px solid var(--hair); font-size: .75rem; }
.source a { display: inline-flex; align-items: center; gap: .35rem; min-height: 44px; color: var(--acc-t); text-decoration: underline; font-size: .85rem; }
.empty, .note { margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--hair); }
.note a { color: var(--acc-t); text-decoration: underline; }
.more { margin-top: 1rem; }
@media (max-width: 900px) { .summary { grid-template-columns: 1fr; gap: .6rem; } .filters { grid-template-columns: 1fr 1fr; } }
@media (max-width: 540px) { .filters { grid-template-columns: 1fr; } .summary { padding-bottom: 1rem; } .stats div { padding: .75rem .45rem; } }
</style>
