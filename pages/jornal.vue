<template>
  <main class="jn">
    <PageHead class="jn-head" :kicker="t('Edições semanais e mensais')" :title="t('Jornal do Vulcão')" :lede="t('Todo domingo e todo dia 1º, um PDF com o que mudou nos dados, no mapa e nas notícias do planalto. Cada número vem do fechamento diário dos dados do site, com fonte pública.')" />
    <div class="jn-f" role="group" :aria-label="t('Filtrar edições')">
      <button v-for="f in FILTERS" :key="f.k" type="button" class="jn-b" :class="{ on: kind === f.k }" :aria-pressed="kind === f.k" @click="kind = f.k">{{ t(f.l) }}</button>
    </div>
    <p v-if="state === 'loading'" class="mono jn-m jn-slot" role="status">{{ t('Carregando…') }}</p>
    <div v-else-if="state === 'error'" class="jn-m jn-state jn-slot">
      <p role="status">{{ L('Não foi possível carregar as edições regionais.', 'Could not load the regional editions.') }}</p>
      <button type="button" class="btn line" @click="loadRegional">{{ L('Tentar de novo', 'Try again') }}</button>
    </div>
    <p v-else-if="!issues.length" class="jn-m" role="status">{{ t('Ainda não há edições publicadas.') }}</p>
    <p v-else-if="!list.length" class="jn-m" role="status">{{ L('Não há edições publicadas neste período.', 'There are no published editions for this period.') }}</p>
    <ul v-else class="jn-g">
      <li v-for="(i, n) in list" :key="i.id" class="jn-c">
        <a class="jn-cover" :class="[i.kind, { alt: n % 2 }]" :href="pdf(i)" target="_blank" rel="noopener" :aria-label="t('Abrir PDF') + ': ' + i.label">
          <img v-if="i.cover" :src="base + 'jornal/' + i.cover" :alt="''" loading="lazy" decoding="async">
          <template v-else>
            <span class="mono jn-k">{{ t(i.kind === 'weekly' ? 'Edição semanal' : 'Edição mensal') }} · nº {{ i.number }}</span>
            <span class="display jn-t">{{ t('Jornal do Vulcão') }}</span>
            <span class="jn-n"><b class="display">{{ fmt(i.headline_metrics && i.headline_metrics.processos) }}</b><i class="mono">{{ t('processos na ANM') }}</i></span>
          </template>
        </a>
        <div class="jn-i">
          <h2 class="display">{{ i.label }}</h2>
          <p class="mono jn-d">{{ range(i) }}<span v-if="!i.complete"> · {{ t('em andamento') }}</span></p>
          <p v-if="i.diff" class="jn-s">{{ summary(i) }}</p>
          <p class="mono jn-d">{{ i.pages }} {{ t('páginas') }} · {{ size(i.bytes) }}</p>
          <div class="jn-a">
            <a class="btn" :href="pdf(i)" target="_blank" rel="noopener">{{ t('Ler PDF') }}</a>
            <a class="btn" :href="pdf(i)" download>{{ t('Baixar') }}</a>
          </div>
        </div>
      </li>
    </ul>
    <h2 class="display jn-ct">{{ t('Edições por cidade') }}</h2>
    <p class="jn-m">{{ t('Toda semana (domingo) e todo dia 1º, cada cidade ganha uma edição própria, em PDF e em página web, aberta para ler sem login.') }}</p>
    <p v-if="cstate === 'loading'" class="mono jn-m jn-slot" role="status">{{ t('Carregando…') }}</p>
    <div v-else-if="cstate === 'error'" class="jn-m jn-state jn-slot">
      <p role="status">{{ L('Não foi possível carregar as edições por cidade.', 'Could not load the city editions.') }}</p>
      <button type="button" class="btn line" @click="loadCityEditions">{{ L('Tentar de novo', 'Try again') }}</button>
    </div>
    <p v-else-if="!cities.length" class="jn-m" role="status">{{ L('Ainda não há edições por cidade publicadas.', 'No city editions have been published yet.') }}</p>
    <ul v-else class="jn-cg">
      <li v-for="c in cities" :key="c.slug" class="jn-cc">
        <h3 class="display">{{ c.name }}</h3>
        <div class="jn-ca">
          <template v-for="i in [c.weekly, c.monthly]" :key="i?.kind">
            <div v-if="i?.file || i?.html" class="jn-ce">
              <span class="mono jn-ck">{{ t(i.kind === 'weekly' ? 'Semanal' : 'Mensal') }} · nº {{ i.number }}</span>
              <span class="jn-cl">{{ i.label }}</span>
              <span class="jn-cb">
                <a v-if="i.file" class="btn" :href="cpdf(c, i)" target="_blank" rel="noopener">{{ t('Ler PDF') }}</a>
                <a v-if="i.html" class="btn" :href="chtml(c, i)" target="_blank" rel="noopener">{{ t('Ler na web') }}</a>
              </span>
            </div>
          </template>
        </div>
        <NuxtLink class="mono jn-cm" :to="'/municipio/' + c.slug + '#mp-jornal'">{{ t('Todas as edições de') }} {{ c.name }}</NuxtLink>
      </li>
    </ul>
    <p class="mono jn-m"><template v-if="asOf">{{ t('Dados coletados até') }} {{ asOf }}. </template> {{ t('Só fontes públicas, sem contatos pessoais.') }}</p>
  </main>
</template>

<script setup lang="ts">
type Issue = { id: string; kind: 'weekly' | 'monthly'; number: number; label: string; start: string; end: string; complete: boolean; data_as_of?: string; pages: number; file: string; bytes: number; cover?: string; headline_metrics?: { processos?: number; terras_raras?: number; noticias?: number }; diff?: { processos_novos: number; processos_saidas: number; fase_mudou: number; noticias_novas: number } }
const { t, locale } = useLocale()
const L = (pt: string, en: string) => locale.value === 'en' ? en : pt
type LoadState = 'loading' | 'ok' | 'error'
usePageTitle('Jornal do Vulcão', 'Vulcao Journal')
const base = useRuntimeConfig().app.baseURL
const FILTERS = [{ k: 'all', l: 'Todas' }, { k: 'weekly', l: 'Semanais' }, { k: 'monthly', l: 'Mensais' }]
const kind = ref('all')
const issues = ref<Issue[]>([])
const state = ref<LoadState>('loading')
type CIssue = { id: string; kind: 'weekly' | 'monthly'; number: number; label: string; end: string; file?: string; html?: string; bytes?: number }
type CCity = { slug: string; name: string; issues: CIssue[] }
const cities = shallowRef<{ slug: string; name: string; weekly?: CIssue; monthly?: CIssue }[]>([])
const cstate = ref<LoadState>('loading')
async function loadRegional() {
  state.value = 'loading'
  try {
    const r = await $fetch<{ issues: Issue[] }>(`${base}jornal/index.json`)
    if (!Array.isArray(r?.issues)) throw new Error('Invalid editions index')
    issues.value = r.issues.slice().sort((a, b) => b.end.localeCompare(a.end))
    state.value = 'ok'
  } catch { state.value = 'error' }
}
async function loadCityEditions() {
  cstate.value = 'loading'
  try {
    const r = await $fetch<{ cities: CCity[] }>(`${base}jornal/cidades/index.json`)
    if (!Array.isArray(r?.cities)) throw new Error('Invalid city editions index')
    cities.value = r.cities.flatMap(({ slug, name, issues }) => {
      const latest: { weekly?: CIssue; monthly?: CIssue } = {}
      for (const issue of issues) {
        if (!issue.file && !issue.html) continue
        const previous = latest[issue.kind]
        if (!previous || previous.end < issue.end) latest[issue.kind] = issue
      }
      return latest.weekly || latest.monthly ? [{ slug, name, ...latest }] : []
    })
    cstate.value = 'ok'
  } catch { cstate.value = 'error' }
}
onMounted(() => { void loadRegional(); void loadCityEditions() })
const cpdf = (c: Pick<CCity, 'slug'>, i: CIssue) => `${base}jornal/cidades/${c.slug}/${i.file}`
const chtml = (c: Pick<CCity, 'slug'>, i: CIssue) => `${base}jornal/cidades/${c.slug}/${i.html}`
const list = computed(() => issues.value.filter((i) => kind.value === 'all' || i.kind === kind.value))
const asOf = computed(() => { const d = issues.value[0]?.data_as_of; return d ? dd(d) : '' })
const loc = () => (locale.value === 'en' ? 'en-US' : 'pt-BR')
const dd = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString(loc(), { day: '2-digit', month: 'short', year: 'numeric' })
const range = (i: Issue) => `${dd(i.start)} – ${dd(i.end)}`
const fmt = (n?: number) => (n == null ? '-' : n.toLocaleString(loc()))
const size = (b: number) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB')
const pdf = (i: Issue) => `${base}jornal/${i.file}`
const summary = (i: Issue) => { const d = i.diff!; const p = locale.value === 'en'
  return p ? `${d.processos_novos} new and ${d.processos_saidas} removed mining processes, ${d.fase_mudou} phase changes, ${d.noticias_novas} new news items.` : `${d.processos_novos} processos novos e ${d.processos_saidas} que saíram, ${d.fase_mudou} mudanças de fase, ${d.noticias_novas} notícias novas.` }
</script>

<style scoped>
.jn-f { display:flex; flex-wrap:wrap; gap:.5rem; margin:1.6rem 0 }
.jn-b { min-height:44px; padding:0 1.1rem; border:1px solid var(--hair); border-radius:99px; background:var(--surface); color:var(--ink); font:inherit; font-size:.95rem; cursor:pointer }
.jn-b.on { background:var(--ink); color:var(--bg); border-color:var(--ink) }
.jn-g { list-style:none; padding:0; margin:0; display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 19rem), 1fr)); gap:1.4rem }
.jn-c { display:grid; gap:1rem; align-content:start; padding:1rem; border:1px solid var(--hair); border-radius:26px; background:var(--surface) }
.jn-cover { position:relative; display:grid; align-content:space-between; gap:1rem; aspect-ratio:210/297; padding:1.1rem; border-radius:18px; overflow:hidden; background:#ffd23f; color:#0b0a09; text-decoration:none; transform:rotate(-1.2deg); box-shadow:0 10px 26px rgba(0,0,0,.2); transition:transform .3s }
.jn-cover.alt { transform:rotate(1.2deg); background:#f6f2ea } .jn-cover.monthly { background:#ff4b1f; color:#1a0a04 } .jn-cover.monthly.alt { background:#0b0a09; color:#ffd23f }
.jn-cover:hover { transform:rotate(0) translateY(-3px) }
.jn-cover img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover }
.jn-k { font-size:.72rem; letter-spacing:.1em; text-transform:uppercase }
.jn-t { font-size:clamp(2.6rem, 11vw, 3.6rem); line-height:.88; text-transform:uppercase; letter-spacing:-.01em; font-weight:400 }
.jn-n { display:grid; gap:.2rem } .jn-n b { font-size:clamp(3rem, 14vw, 4.4rem); line-height:.9; font-weight:400 } .jn-n i { font-style:normal; font-size:.72rem; letter-spacing:.08em; text-transform:uppercase }
.jn-i h2 { font-size:1.9rem; line-height:1; margin:0 0 .4rem; font-weight:400 }
.jn-d { margin:.2rem 0; color:var(--mut); font-size:.78rem } .jn-s { margin:.6rem 0; line-height:1.5; font-size:.95rem }
.jn-a { display:flex; flex-wrap:wrap; gap:.5rem; margin-top:.8rem } .jn-m { margin:1.6rem 0; color:var(--mut) }
.jn-slot { min-height:min(70vh, 40rem) }
.jn-state { display:grid; gap:.55rem; justify-items:start } .jn-state p { margin:0 }
.jn-ct { font-size:clamp(2rem,6vw,3.2rem); margin:3rem 0 .4rem; font-weight:400 }
.jn-cg { list-style:none; padding:0; margin:1.2rem 0 0; display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 21rem), 1fr)); gap:1.2rem }
.jn-cc { display:grid; gap:.9rem; align-content:start; padding:1.1rem 1.2rem; border:1px solid var(--hair); border-radius:26px; background:var(--surface) }
.jn-cc h3 { font-size:1.8rem; line-height:1; margin:0; font-weight:400 }
.jn-ca { display:grid; gap:.7rem }
.jn-ce { display:grid; gap:.25rem; padding-top:.7rem; border-top:1px dashed var(--hair) }
.jn-ck { font-size:.72rem; letter-spacing:.1em; text-transform:uppercase; color:var(--acc) }
/* Laranja cheio em texto pequeno sobre creme dá 3,34:1; no tema claro usa o tom escuro da paleta. */
html.light .jn-ck { color:var(--acc-t) }
.jn-cl { font-size:1.02rem; line-height:1.25 }
.jn-cb { display:flex; flex-wrap:wrap; gap:.5rem; margin-top:.35rem }
.jn-cm { color:var(--mut); font-size:.78rem; text-decoration:underline; text-underline-offset:3px }
@media (min-width:600px) and (max-width:1100px) and (max-height:440px) {
  .jn-head :deep(.divider-pixel) { display:none }
  .jn-head :deep(h1) { font-size:clamp(1.75rem, 5.2vw, 2.15rem); margin-bottom:4px }
  .jn-head :deep(.lede) { max-width:min(70ch, 100%); line-height:1.14 }
  .jn-f { gap:8px; margin:6px 0 1.1rem }
  .jn-b { padding-inline:12px }
}
</style>
