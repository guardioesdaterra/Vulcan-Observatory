<template>
  <main class="bl">
    <PageHead :kicker="L('Boletim por cidade', 'City bulletin')" :title="L('Boletim', 'Bulletin') + (kind === 'weekly' ? L(' semanal', ' weekly') : L(' mensal', ' monthly'))" :lede="lede" />
    <div class="bl-bar">
      <div class="bl-seg" role="group" :aria-label="L('Período', 'Period')">
        <button type="button" :class="{ on: kind === 'weekly' }" :aria-pressed="kind === 'weekly'" @click="kind = 'weekly'">{{ L('Semanal', 'Weekly') }}</button>
        <button type="button" :class="{ on: kind === 'monthly' }" :aria-pressed="kind === 'monthly'" @click="kind = 'monthly'">{{ L('Mensal', 'Monthly') }}</button>
      </div>
      <NuxtLink to="/conta" class="btn line">{{ L('Salvar na conta', 'Save to account') }}</NuxtLink>
    </div>
    <section class="bl-pick" aria-labelledby="bl-pk">
      <h2 id="bl-pk" class="mono bl-h">{{ L('Cidades do boletim', 'Bulletin cities') }}</h2>
      <div class="bl-mc" role="group" :aria-label="L('Cidades do boletim', 'Bulletin cities')">
        <button v-for="m in MUN_SLUGS" :key="m.slug" type="button" class="chip" :class="{ on: cities.includes(m.slug) }" :aria-pressed="cities.includes(m.slug)" @click="pickToggle(m.slug)">{{ cityLabel(m.name) }}</button>
        <button type="button" class="chip" :class="{ on: cities.length === MUN_SLUGS.length }" @click="pickAll">{{ L('Todas', 'All') }}</button>
        <button v-if="cities.length" type="button" class="chip" @click="pickNone">{{ L('Limpar', 'Clear') }}</button>
      </div>
      <p v-if="!cities.length" class="mono bl-src">{{ L('Escolha ao menos uma cidade para montar o boletim abaixo. A escolha fica salva neste navegador.', 'Choose at least one city to build the bulletin below. The choice is saved in this browser.') }}</p>
    </section>
    <section class="bl-c bl-ed" aria-labelledby="bl-ed">
      <h2 id="bl-ed" class="display">{{ L('Edições em PDF e dados abertos', 'PDF editions and open data') }}</h2>
      <p class="bl-p">{{ L('Toda semana (domingo) e todo dia 1º, o Jornal do Vulcão fecha uma edição por cidade. Cada edição sai em PDF, em página web e com os dados brutos (JSON e CSV), tudo aberto para ler e baixar sem login.', 'Every week (Sunday) and every 1st of the month, the Jornal do Vulcão closes one edition per city. Each edition comes out as a PDF, a web page and the raw data (JSON and CSV), all open to read and download without login.') }}</p>
      <p v-if="edState === 'loading'" class="mono bl-note" role="status">{{ L('Carregando edições…', 'Loading editions…') }}</p>
      <div v-else-if="edState === 'error'" class="bl-note bl-empty">
        <p class="bl-p" role="status">{{ L('Não foi possível carregar as edições por cidade.', 'Could not load the city editions.') }}</p>
        <button type="button" class="btn line" @click="loadCityEditions">{{ L('Tentar de novo', 'Try again') }}</button>
      </div>
      <p v-else-if="!edCities.length" class="bl-note" role="status">{{ L('Ainda não há edições por cidade publicadas.', 'No city editions have been published yet.') }}</p>
      <div v-else class="bl-m">
        <h3 class="mono bl-h">{{ L('Um PDF só, das cidades que você escolher', 'One merged PDF, for the cities you choose') }}</h3>
        <div class="bl-mc" role="group" :aria-label="L('Cidades do PDF único', 'Cities for the merged PDF')">
          <button v-for="c in edCities" :key="c.slug" type="button" class="chip" :class="{ on: mergeSel.includes(c.slug) }" :aria-pressed="mergeSel.includes(c.slug)" @click="mergeToggle(c.slug)">{{ cityLabel(c.name) }}</button>
          <button type="button" class="chip" :class="{ on: mergeSel.length === edCities.length }" @click="mergeSel = edCities.map((x) => x.slug)">{{ L('Todos', 'All') }}</button>
          <button v-if="mergeSel.length" type="button" class="chip" @click="mergeSel = []">{{ L('Nenhum', 'None') }}</button>
        </div>
        <p class="bl-mb"><button type="button" class="btn" :disabled="merging || !mergeItems.length" @click="mergePdf">{{ merging ? L('Montando o PDF…', 'Building the PDF…') : L('Baixar um PDF só', 'Download one merged PDF') + ' · ' + (kind === 'weekly' ? L('Semanal', 'Weekly') : L('Mensal', 'Monthly')) + (mergeItems.length ? ' · ' + mergeItems.length + ' ' + (mergeItems.length === 1 ? L('cidade', 'city') : L('cidades', 'cities')) : '') }}</button></p>
        <p v-if="mergeMsg" class="mono bl-note" role="status">{{ mergeMsg }}</p>
      </div>
      <div v-for="c in edCities" :key="c.slug" class="bl-ec">
        <h3 class="display">{{ cityLabel(c.name) }}</h3>
        <div v-for="i in availableEditions(c)" :key="i.id" class="bl-ee">
            <span class="mono bl-ek">{{ (i.kind === 'weekly' ? L('Semanal', 'Weekly') : L('Mensal', 'Monthly')) }} · nº {{ i.number }} · {{ i.label }}</span>
            <span class="bl-eb">
              <a v-if="i.file" class="btn line" :href="edUrl(c, i.file)" target="_blank" rel="noopener">PDF</a>
              <a v-if="i.html" class="btn line" :href="edUrl(c, i.html)" target="_blank" rel="noopener">{{ L('Web', 'Web') }}</a>
              <a v-if="i.data_json" class="btn line" :href="edUrl(c, i.data_json)" target="_blank" rel="noopener">JSON</a>
              <a v-if="i.data_csv" class="btn line" :href="edUrl(c, i.data_csv)" download>CSV</a>
            </span>
        </div>
        <NuxtLink class="mono bl-src" :to="'/municipio/' + c.slug + '#mp-jornal'">{{ L('Arquivo de edições de', 'Edition archive of') }} {{ cityLabel(c.name) }}</NuxtLink>
      </div>
      <p class="mono bl-src">{{ L('Fonte', 'Source') }}: Jornal do Vulcão · {{ L('só fontes públicas, cada item com fonte e data', 'public sources only, every item with source and date') }} · <NuxtLink to="/jornal">{{ L('Todas as edições', 'All editions') }}</NuxtLink></p>
    </section>
    <p v-if="!ready" class="mono bl-note" role="status">{{ L('Montando o boletim…', 'Building the bulletin…') }}</p>
    <template v-else-if="!cities.length" />
    <template v-else>
      <section v-for="c in blocks" :key="c.slug" class="bl-c" :aria-labelledby="'bl-' + c.slug">
        <h2 :id="'bl-' + c.slug" class="display">{{ cityLabel(c.name) }}<small v-if="c.slug === prefs.home" class="mono">{{ L('onde você mora', 'where you live') }}</small></h2>
        <h3 class="mono bl-h">{{ L('Notícias', 'News') }}<span v-if="c.recent">{{ L(' · mais recentes', ' · most recent') }}</span></h3>
        <ul class="bl-l"><li v-for="n in c.news" :key="n.url"><a :href="n.url" target="_blank" rel="noopener">{{ n.title }}</a><span class="mono">{{ n.source }} · {{ fmt(n.date) }}</span></li></ul>
        <h3 class="mono bl-h">{{ L('Cachoeiras', 'Waterfalls') }}</h3>
        <ul v-if="c.falls.length" class="bl-l"><li v-for="f in c.falls" :key="f.url"><a :href="f.url" target="_blank" rel="noopener">{{ f.name }}</a><span class="mono">{{ f.source }}</span></li></ul>
        <p v-else class="mono bl-src">{{ c.fallsLoaded ? L('Nenhuma cachoeira com fonte pública cadastrada para esta cidade ainda. Nada foi inventado: quando houver registro com fonte, entra aqui.', 'No waterfall with a public source is on file for this city yet. Nothing is invented: when a sourced record exists it appears here.') : L('Dados de cachoeiras ainda não coletados para esta cidade.', 'Waterfall data not collected for this city yet.') }}</p>
        <p v-if="c.falls.length" class="mono bl-src">{{ L('Fonte: OpenStreetMap (ODbL) e lugares aprovados no mapa. Pode estar incompleto.', 'Source: OpenStreetMap (ODbL) and approved map places. May be incomplete.') }}</p>
        <template v-if="c.camara.length"><h3 class="mono bl-h">{{ L('Câmara Municipal', 'City Council') }}</h3>
          <ul class="bl-l"><li v-for="n in c.camara" :key="n.url"><a :href="n.url" target="_blank" rel="noopener">{{ n.title }}</a><span class="mono">{{ L('Câmara', 'Council') }} · {{ fmt(n.date) }}</span></li></ul></template>
      </section>
      <section v-if="qs.length" class="bl-c" aria-labelledby="bl-q">
        <h2 id="bl-q" class="display">{{ L('Perguntas enviadas', 'Questions sent') }}</h2>
        <ul class="bl-l"><li v-for="q in qs" :key="q.slug + q.asked_on"><a :href="q.source_url" target="_blank" rel="noopener">{{ locale === 'en' && q.question_en ? q.question_en : q.question_pt }}</a><span class="mono">{{ q.source_label }} · {{ fmt(q.asked_on) }}</span></li></ul>
        <NuxtLink to="/perguntas" class="btn line">{{ L('Todas as perguntas', 'All questions') }}</NuxtLink>
      </section>
      <section class="bl-c" aria-labelledby="bl-d">
        <h2 id="bl-d" class="display">{{ L('O que a população pede', 'What the population asks for') }}</h2>
        <ul class="bl-l"><li v-for="d in DEMANDS12" :key="d.pt"><b>{{ L(d.pt, d.en) }}</b> {{ L(d.dpt, d.den) }}</li></ul>
        <p class="mono bl-src"><a :href="DEMANDS_SRC" target="_blank" rel="noopener">terravivaaguarara.org/reivindicacoes</a> · 25/06/2026</p>
      </section>
      <section v-if="issue" class="bl-c" aria-labelledby="bl-j">
        <h2 id="bl-j" class="display">{{ L('Jornal do Vulcão', 'Volcano Journal') }}</h2>
        <p class="bl-p">{{ issue.label }}</p>
        <a class="btn" :href="base + 'jornal/' + issue.file" target="_blank" rel="noopener">{{ L('Ler o PDF', 'Read the PDF') }}</a>
      </section>
    </template>
    <section v-if="hasGeral" class="bl-c" aria-labelledby="bl-g">
      <h2 id="bl-g" class="display">{{ L('Relatórios e boletins oficiais', 'Official reports and bulletins') }}<small class="mono">{{ L('Geral da região', 'Region-wide') }}</small></h2>
      <p class="bl-p">{{ L('Uma anomalia na região afeta as 13 cidades. Aqui ficam os relatórios, comunicados e páginas oficiais de órgãos como INB, CNEN, LAPOC, ANSN e ANM. Cada item mostra órgão, data e o link para o original.', 'An anomaly in the region affects all 13 cities. Here are the reports, announcements and official pages from bodies such as INB, CNEN, LAPOC, ANSN and ANM. Each item shows its body, date and a link to the original.') }}</p>
      <div v-if="dams.length" class="bl-dam">
        <h3 class="mono bl-h">{{ L('Barragens da região em alerta ou emergência', 'Region dams in alert or emergency') }} · ANM</h3>
        <ul class="bl-daml">
          <li v-for="x in dams" :key="x.name"><span class="bl-damn">{{ x.name }} · {{ x.city }}</span><span class="mono bl-lvl" :class="'l' + x.lvl">{{ x.level }}</span></li>
        </ul>
        <p class="mono bl-src">{{ L('Boletim mensal de barragens da ANM', 'ANM monthly dam bulletin') }} · {{ L('dados até', 'data until') }} {{ fmt(damBoard?.data_until) }} · <a :href="damBoard?.source?.url" target="_blank" rel="noopener">{{ L('PDF do boletim', 'Bulletin PDF') }}</a></p>
      </div>
      <template v-if="gReports.length">
        <h3 class="mono bl-h">{{ L('Relatórios', 'Reports') }}</h3>
        <ul class="bl-l"><li v-for="n in gReports" :key="n.id"><a :href="n.url" target="_blank" rel="noopener">{{ n.title }}</a><span class="mono">{{ n.org }} · {{ fmt(n.date) }}<template v-if="n.link_label"> · {{ n.link_label }}</template></span></li></ul>
      </template>
      <template v-if="gNews.length">
        <h3 class="mono bl-h">{{ L('Notícias e comunicados', 'News and announcements') }}</h3>
        <ul class="bl-l"><li v-for="n in gNewsShown" :key="n.id"><a :href="n.url" target="_blank" rel="noopener">{{ n.title }}</a><span class="mono">{{ n.org }} · {{ fmt(n.date) }}</span></li></ul>
        <p v-if="gNews.length > 5"><button type="button" class="btn line" @click="gNewsAll = !gNewsAll">{{ gNewsAll ? L('Ver menos', 'See less') : L('Ver mais', 'See more') + ' (' + (gNews.length - 5) + ')' }}</button></p>
      </template>
      <template v-if="gRefs.length">
        <h3 class="mono bl-h">{{ L('Páginas oficiais', 'Official pages') }}</h3>
        <ul class="bl-l"><li v-for="r in gRefs" :key="r.url"><a :href="r.url" target="_blank" rel="noopener">{{ r.org }} · {{ r.title }}</a></li></ul>
      </template>
      <p class="mono bl-src">{{ L('A INB não publica os resultados do monitoramento de Caldas e não há dados de radiação em tempo real. Quando um órgão publicar, entra aqui com data e link.', 'INB does not publish the Caldas monitoring results and there is no real-time radiation data. When a body publishes, it appears here with a date and link.') }}</p>
    </section>
  </main>
</template>
<script setup lang="ts">
import { MUN_SLUGS } from '~/content/municipios'
import { DEMANDS12, DEMANDS_SRC } from '~/content/demands'
import { cityLabel } from '~/composables/useCityLabel'
import { loadPrefs, savePrefs, type BoletimPrefs } from '~/composables/useBoletimPrefs'
type It = { title: string; url: string; source?: string; date: string }
type Q = { asked_on: string; slug: string; question_pt: string; question_en?: string; source_label: string; source_url: string }
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('Boletim por cidade · Vulcan Observatory', 'City bulletin · Vulcan Observatory') }))
const base = useRuntimeConfig().app.baseURL
const kind = ref<'weekly' | 'monthly'>('weekly')
const prefs = reactive<BoletimPrefs>({ home: '', visits: [], weekly: true, monthly: false, email_consent: false })
const ready = ref(false)
const data = reactive<Record<string, { news: It[]; camara: It[]; falls: any[]; fallsLoaded: boolean }>>({})
const allQ = ref<Q[]>([])
const issues = ref<any[]>([])
const inst = ref<any>(null)
const damBoard = ref<any>(null)
const gNewsAll = ref(false)
const gByDate = (a: any, b: any) => String(b.date || '').localeCompare(String(a.date || ''))
const gReports = computed(() => (inst.value?.items ?? []).filter((i: any) => i && i.kind === 'relatorio' && i.title && i.url).sort(gByDate))
const gNews = computed(() => (inst.value?.items ?? []).filter((i: any) => i && i.kind === 'noticia' && i.title && i.url).sort(gByDate))
const gNewsShown = computed(() => (gNewsAll.value ? gNews.value : gNews.value.slice(0, 5)))
const gRefs = computed(() => (inst.value?.references ?? []).filter((r: any) => r && r.url && r.title))
const dams = computed(() => damBoard.value?.region_dams ?? [])
const hasGeral = computed(() => !!(gReports.value.length || gNews.value.length || gRefs.value.length || dams.value.length))
const cities = computed(() => [...new Set([prefs.home, ...prefs.visits].filter(Boolean))])
const getJ = async (u: string) => { try { return await $fetch<any>(base + u) } catch { return null } }
async function loadCities(list: string[]) {
  await Promise.all(list.filter((s) => !data[s]).map(async (s) => { const j = await getJ(`data/municipios/${s}.json`); data[s] = { news: j?.blocks?.news?.items || [], camara: j?.blocks?.camara?.items || [], falls: j?.blocks?.falls?.items || [], fallsLoaded: !!j?.blocks?.falls } }))
}
async function setCities(sel: string[]) {
  const home = sel.includes(prefs.home) ? prefs.home : (sel[0] || '')
  prefs.home = home; prefs.visits = sel.filter((x) => x !== home)
  await loadCities(sel)
  mergeSel.value = sel.filter((x) => edCities.value.some((c) => c.slug === x))
  void savePrefs({ ...prefs })
}
const pickToggle = (s: string) => setCities(cities.value.includes(s) ? cities.value.filter((x) => x !== s) : [...cities.value, s])
const pickAll = () => setCities(MUN_SLUGS.map((m) => m.slug))
const pickNone = () => setCities([])
onMounted(async () => {
  const x = await loadPrefs(); Object.assign(prefs, x.prefs)
  if (!prefs.weekly && prefs.monthly) kind.value = 'monthly'
  const get = async (u: string) => { try { return await $fetch<any>(base + u) } catch { return null } }
  await loadCities(cities.value)
  allQ.value = (await get('data/perguntas.json'))?.questions || []
  inst.value = await get('data/institucional.json')
  damBoard.value = await get('data/dam-board.json')
  issues.value = (await get('jornal/index.json'))?.issues || []
  await loadCityEditions()
  ready.value = true
})
type Ed = { id: string; kind: 'weekly' | 'monthly'; number: number; label: string; end: string; file: string; html: string; data_json: string; data_csv: string }
type EdCity = { slug: string; name: string; issues: Ed[] }
const edCities = ref<EdCity[]>([])
const edState = ref<'loading' | 'ok' | 'error'>('loading')
async function loadCityEditions() {
  edState.value = 'loading'
  try {
    const r = await $fetch<{ cities: EdCity[] }>(`${base}jornal/cidades/index.json`)
    if (!Array.isArray(r?.cities)) throw new Error('Invalid city editions index')
    edCities.value = r.cities.filter((c) => c.issues.some((i) => i.file))
    mergeSel.value = cities.value.filter((s) => edCities.value.some((c) => c.slug === s))
    edState.value = 'ok'
  } catch { edState.value = 'error' }
}
const edLatest = (c: EdCity, k: string) => c.issues.filter((i) => i.kind === k && i.file).sort((a, b) => b.end.localeCompare(a.end))[0]
const availableEditions = (c: EdCity) => [edLatest(c, 'weekly'), edLatest(c, 'monthly')].filter((i): i is Ed => !!i)
const edUrl = (c: EdCity, f: string) => `${base}jornal/cidades/${c.slug}/${f}`
// Merged PDF: one download with the latest edition (weekly/monthly, follows the period toggle) of each chosen city.
const mergeSel = ref<string[]>([])
const merging = ref(false)
const mergeMsg = ref('')
const mergeToggle = (s: string) => { mergeSel.value = mergeSel.value.includes(s) ? mergeSel.value.filter((x) => x !== s) : [...mergeSel.value, s] }
const mergeItems = computed(() => mergeSel.value.map((s) => { const c = edCities.value.find((x) => x.slug === s); const i = c ? edLatest(c, kind.value) : null; return c && i ? { c, i } : null }).filter((x): x is { c: EdCity; i: Ed } => !!x))
async function mergePdf() {
  if (merging.value || !mergeItems.value.length) return
  merging.value = true; mergeMsg.value = ''
  try {
    const { PDFDocument } = await import('pdf-lib')
    const out = await PDFDocument.create()
    out.setTitle(L('Jornal do Vulcão, edições das cidades escolhidas', 'Volcano Journal, editions of the chosen cities'))
    let n = 0
    const skipped: string[] = []
    for (const { c, i } of mergeItems.value) {
      try {
        const r = await fetch(edUrl(c, i.file))
        if (!r.ok) { skipped.push(cityLabel(c.name)); continue }
        const src = await PDFDocument.load(await r.arrayBuffer(), { ignoreEncryption: true })
        for (const p of await out.copyPages(src, src.getPageIndices())) out.addPage(p)
        n++
      } catch { skipped.push(cityLabel(c.name)) }
    }
    if (!n) { mergeMsg.value = L('Nenhuma edição deste período nas cidades escolhidas.', 'No edition of this period in the chosen cities.'); return }
    const bytes = await out.save()
    const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }))
    const a = document.createElement('a')
    a.href = url; a.download = `jornal-vulcao-${kind.value}-${new Date().toISOString().slice(0, 10)}.pdf`; a.click()
    if (skipped.length) mergeMsg.value = L('PDF montado sem ', 'PDF built without ') + skipped.join(', ') + '.'
    setTimeout(() => URL.revokeObjectURL(url), 8000)
  } catch { mergeMsg.value = L('Não consegui montar o PDF agora.', 'Could not build the PDF right now.') } finally { merging.value = false }
}
const days = computed(() => (kind.value === 'weekly' ? 7 : 30))
const cut = computed(() => { const d = new Date(); d.setDate(d.getDate() - days.value); return d.toISOString().slice(0, 10) })
const byDate = (a: It, b: It) => (a.date < b.date ? 1 : -1)
const blocks = computed(() => cities.value.map((slug) => {
  const name = MUN_SLUGS.find((m) => m.slug === slug)?.name || slug
  const d = data[slug] || { news: [], camara: [], falls: [], fallsLoaded: false }
  const win = d.news.filter((n) => n.date >= cut.value).sort(byDate)
  const recent = !win.length
  return { slug, name, recent, news: (recent ? [...d.news].sort(byDate).slice(0, 3) : win.slice(0, 12)), camara: d.camara.filter((n) => n.date >= cut.value).sort(byDate).slice(0, 8), falls: d.falls, fallsLoaded: d.fallsLoaded }
}))
const qs = computed(() => allQ.value.filter((q) => q.asked_on >= cut.value).sort((a, b) => (a.asked_on < b.asked_on ? 1 : -1)))
const issue = computed(() => issues.value.filter((i) => i.kind === kind.value).sort((a, b) => (a.end < b.end ? 1 : -1))[0])
const fmt = (s: string) => { const [y, m, d] = (s || '').split('-'); return d ? `${d}/${m}/${y}` : s }
const lede = computed(() => L(`Notícias, itens da Câmara, perguntas e pedidos da população das suas cidades. Período: desde ${fmt(cut.value)}. Cada item mostra a fonte e a data.`, `News, City Council items, questions and population demands for your cities. Period: since ${fmt(cut.value)}. Each item shows its source and date.`))
</script>
<style scoped>
.bl-bar { display:flex; flex-wrap:wrap; gap:.8rem; align-items:center; margin:0 0 2rem }
.bl-seg { display:inline-flex; border:1.5px solid var(--ink); border-radius:99px; overflow:hidden } .bl-seg button { min-height:44px; padding:0 1.2rem; background:none; border:0; color:inherit; font:inherit; cursor:pointer } .bl-seg button.on { background:var(--acc); color:#fff }
.bl-note { margin:2rem 0 } .bl-empty { margin:1rem 0 3rem; display:grid; gap:1rem; justify-items:start; max-width:44ch }
.bl-c { margin:0 0 3rem; max-width:62rem } .bl-c h2 { font-size:clamp(1.8rem,3.6vw,2.8rem); line-height:1.05; margin:0 0 1rem; display:flex; flex-wrap:wrap; align-items:baseline; gap:.8rem } .bl-c h2 small { font-size:.72rem; letter-spacing:.12em; text-transform:uppercase; color:var(--acc-t) }
.bl-h { font-size:.78rem; letter-spacing:.14em; text-transform:uppercase; margin:1.2rem 0 .4rem; font-weight:600 }
.bl-l { list-style:none; margin:0 0 1rem; padding:0 } .bl-l li { display:grid; gap:.2rem; padding:.8rem 0; border-top:1px solid color-mix(in srgb,currentColor 18%,transparent); line-height:1.4 } .bl-l li span { font-size:.78rem; opacity:.75 }
.bl-l a { color:inherit; text-underline-offset:3px; overflow-wrap:anywhere } .bl-src, .bl-p { margin:0 0 1rem } .bl-src { font-size:.8rem }
.bl-ed { margin:0 0 3rem } .bl-pick { margin:0 0 2rem }
.bl-m { margin:0 0 1.6rem; padding:1rem 1.1rem; border:1.5px solid var(--ink); border-radius:20px }
.bl-mc { display:flex; flex-wrap:wrap; gap:.45rem; margin:.2rem 0 1rem }
.bl-mb { margin:0 }
.bl-mb .btn:disabled { opacity:.55; cursor:default }
.bl-ec { margin:0 0 1.6rem; padding:1rem 1.1rem; border:1px solid color-mix(in srgb,currentColor 18%,transparent); border-radius:20px }
.bl-ec h3 { font-size:1.6rem; margin:0 0 .6rem; font-weight:400 }
.bl-ee { display:grid; gap:.45rem; padding:.7rem 0; border-top:1px dashed color-mix(in srgb,currentColor 25%,transparent) }
.bl-ek { font-size:.72rem; letter-spacing:.1em; text-transform:uppercase; color:var(--acc-t) }
.bl-eb { display:flex; flex-wrap:wrap; gap:.45rem }
.bl-dam { border:1.5px solid var(--ink); border-radius:14px; padding:1.1rem 1.2rem; margin:1.2rem 0 .6rem } .bl-dam .bl-h { margin-top:0 } :global(html.dark) .bl-dam { border-color:var(--acc) }
.bl-daml { list-style:none; margin:0 0 .8rem; padding:0; display:grid; gap:.5rem } .bl-daml li { display:flex; flex-wrap:wrap; align-items:baseline; gap:.4rem .8rem; justify-content:space-between } .bl-damn { font-weight:600 }
.bl-lvl { font-size:.68rem; letter-spacing:.1em; text-transform:uppercase; border:1px solid var(--acc-t); color:var(--acc-t); border-radius:99px; padding:.18rem .6rem; white-space:nowrap } .bl-lvl.l2 { background:var(--acc); border-color:var(--acc); color:#fff }
.bl-dam .bl-src { margin-bottom:0 }
@media (max-width:600px) { .bl-daml li { display:grid; gap:.3rem; justify-items:start } }
</style>
