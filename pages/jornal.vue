<template>
  <main class="jn">
    <PageHead :kicker="t('Edições semanais e mensais')" :title="t('Jornal do Vulcão')" :lede="t('Todo domingo e todo dia 1º, um PDF com o que mudou nos dados, no mapa e nas notícias do planalto. Cada número vem do fechamento diário dos dados do site, com fonte pública.')" />
    <div class="jn-f" role="group" :aria-label="t('Filtrar edições')">
      <button v-for="f in FILTERS" :key="f.k" type="button" class="jn-b" :class="{ on: kind === f.k }" :aria-pressed="kind === f.k" @click="kind = f.k">{{ t(f.l) }}</button>
    </div>
    <p v-if="state === 'loading'" class="mono jn-m">{{ t('Carregando…') }}</p>
    <p v-else-if="!list.length" class="jn-m">{{ t('Ainda não há edições publicadas.') }}</p>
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
            <a class="btn" :href="pdf(i)" target="_blank" rel="noopener">{{ t('Ler PDF') }} →</a>
            <a class="btn" :href="pdf(i)" download>{{ t('Baixar') }}</a>
          </div>
        </div>
      </li>
    </ul>
    <p class="mono jn-m">{{ t('Dados coletados até') }} {{ asOf }}. {{ t('Só fontes públicas, sem contatos pessoais.') }}</p>
  </main>
</template>

<script setup lang="ts">
type Issue = { id: string; kind: 'weekly' | 'monthly'; number: number; label: string; start: string; end: string; complete: boolean; data_as_of?: string; pages: number; file: string; bytes: number; cover?: string; headline_metrics?: { processos?: number; terras_raras?: number; noticias?: number }; diff?: { processos_novos: number; processos_saidas: number; fase_mudou: number; noticias_novas: number } }
const { t, locale } = useLocale()
useHead({ title: 'Jornal do Vulcão · Vulcan Observatory' })
const base = useRuntimeConfig().app.baseURL
const FILTERS = [{ k: 'all', l: 'Todas' }, { k: 'weekly', l: 'Semanais' }, { k: 'monthly', l: 'Mensais' }]
const kind = ref('all')
const issues = ref<Issue[]>([])
const state = ref<'loading' | 'ok'>('loading')
onMounted(async () => {
  try { issues.value = ((await $fetch<{ issues: Issue[] }>(`${base}jornal/index.json`)).issues || []).slice().sort((a, b) => b.end.localeCompare(a.end)) } catch { issues.value = [] }
  state.value = 'ok'
})
const list = computed(() => issues.value.filter((i) => kind.value === 'all' || i.kind === kind.value))
const asOf = computed(() => { const d = issues.value[0]?.data_as_of; return d ? dd(d) : '-' })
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
.jn-cover { position:relative; display:grid; align-content:space-between; gap:1rem; aspect-ratio:210/297; padding:1.1rem; border-radius:18px; overflow:hidden; background:#ffd23f; color:#0c0912; text-decoration:none; transform:rotate(-1.2deg); box-shadow:0 10px 26px rgba(40,20,60,.2); transition:transform .3s }
.jn-cover.alt { transform:rotate(1.2deg); background:#f6f2ea } .jn-cover.monthly { background:#ff4b1f; color:#fff } .jn-cover.monthly.alt { background:#0c0912; color:#ffd23f }
.jn-cover:hover { transform:rotate(0) translateY(-3px) }
.jn-cover img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover }
.jn-k { font-size:.72rem; letter-spacing:.1em; text-transform:uppercase }
.jn-t { font-size:clamp(2.6rem, 11vw, 3.6rem); line-height:.88; text-transform:uppercase; letter-spacing:-.01em; font-weight:400 }
.jn-n { display:grid; gap:.2rem } .jn-n b { font-size:clamp(3rem, 14vw, 4.4rem); line-height:.9; font-weight:400 } .jn-n i { font-style:normal; font-size:.72rem; letter-spacing:.08em; text-transform:uppercase }
.jn-i h2 { font-size:1.9rem; line-height:1; margin:0 0 .4rem; font-weight:400 }
.jn-d { margin:.2rem 0; color:var(--mut); font-size:.78rem } .jn-s { margin:.6rem 0; line-height:1.5; font-size:.95rem }
.jn-a { display:flex; flex-wrap:wrap; gap:.5rem; margin-top:.8rem } .jn-m { margin:1.6rem 0; color:var(--mut) }
</style>
