<template>
  <main class="pq">
    <PageHead :kicker="L('Transparência', 'Transparency')" :title="L('Perguntas sem resposta', 'Unanswered questions')" :lede="L('Perguntas técnicas feitas a órgãos públicos sobre a mineração de terras raras no Planalto de Poços de Caldas, em audiências, requerimentos e pedidos de acesso à informação. Cada linha tem o protocolo ou documento de origem. O contador de dias é calculado no seu navegador, a partir da data da pergunta.', 'Technical questions put to public bodies about rare earth mining on the Poços de Caldas plateau, in hearings, formal requests and access-to-information requests. Every row links to the protocol or source document. The day counter is computed in your browser from the date of the question.')" />

    <p v-if="pending" class="mono pq-note" role="status">{{ L('Carregando as perguntas…', 'Loading the questions…') }}</p>
    <p v-else-if="!list.length" class="mono pq-note" role="status">{{ L('Nenhuma pergunta publicada ainda. Cada uma entra só com data e documento de origem.', 'No questions published yet. Each one is added only with a date and a source document.') }}</p>

    <template v-else>
      <ul class="pq-sum" :aria-label="L('Resumo', 'Summary')">
        <li><b class="display">{{ count.sem_resposta }}</b><span class="mono">{{ L('sem resposta', 'unanswered') }}</span></li>
        <li><b class="display">{{ count.parcial }}</b><span class="mono">{{ L('resposta parcial', 'partial answer') }}</span></li>
        <li><b class="display">{{ count.respondida }}</b><span class="mono">{{ L('respondidas', 'answered') }}</span></li>
      </ul>

      <div class="pq-f" role="group" :aria-label="L('Filtrar por estado', 'Filter by status')">
        <button v-for="f in FILTERS" :key="f.k" type="button" class="pq-b" :class="{ on: filter === f.k }" :aria-pressed="filter === f.k" @click="filter = f.k">{{ L(f.pt, f.en) }}</button>
      </div>

      <ol class="pq-l">
        <li v-for="q in shown" :key="q.slug" class="pq-q">
          <p class="mono pq-m"><span>{{ CH[q.channel] ? L(CH[q.channel][0], CH[q.channel][1]) : '' }}</span><span>{{ L('Perguntado em', 'Asked on') }} {{ fmt(q.asked_on) }}</span></p>
          <h2 class="display">{{ locale === 'en' && q.question_en ? q.question_en : q.question_pt }}</h2>
          <ul class="pq-r">
            <li v-for="r in q.recipients" :key="r.recipient" :class="r.answer_status">
              <span class="pq-who">{{ r.recipient }}</span>
              <span class="pq-s mono">{{ L(ST[r.answer_status][0], ST[r.answer_status][1]) }}</span>
              <b class="pq-d display">{{ days(q, r) }}</b>
              <span v-if="r.note_pt || r.note_en" class="pq-n">{{ locale === 'en' && r.note_en ? r.note_en : r.note_pt }}</span>
              <a v-if="r.answer_url" :href="r.answer_url" target="_blank" rel="noopener noreferrer" class="pq-a">{{ L('Documento da resposta', 'Answer document') }}</a>
            </li>
          </ul>
          <p class="mono pq-src">{{ L('Fonte', 'Source') }}: <a :href="q.source_url" target="_blank" rel="noopener noreferrer">{{ q.source_label || L('documento de origem', 'source document') }}</a>, {{ fmt(q.asked_on) }}</p>
        </li>
      </ol>
    </template>

    <p class="mono pq-src pq-end">{{ L('Tem um protocolo ou documento que falta aqui? Envie pelo botão Contribuir do site.', 'Have a protocol or document that is missing here? Send it through the Contribute button on the site.') }}</p>
  </main>
</template>

<script setup lang="ts">
type Rec = { recipient: string; answer_status: 'sem_resposta' | 'parcial' | 'respondida'; answered_on: string | null; answer_url: string | null; note_pt: string | null; note_en: string | null }
type Q = { slug: string; asked_on: string; channel: string; question_pt: string; question_en: string | null; source_url: string; source_label: string | null; recipients: Rec[] }
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('Perguntas sem resposta · Vulcan Observatory', 'Unanswered questions · Vulcan Observatory') }))
const FILTERS = [{ k: 'all', pt: 'Todas', en: 'All' }, { k: 'sem_resposta', pt: 'Sem resposta', en: 'Unanswered' }, { k: 'parcial', pt: 'Parcial', en: 'Partial' }, { k: 'respondida', pt: 'Respondidas', en: 'Answered' }]
const ST: Record<string, [string, string]> = { sem_resposta: ['Sem resposta', 'Unanswered'], parcial: ['Resposta parcial', 'Partial answer'], respondida: ['Respondida', 'Answered'] }
const CH: Record<string, [string, string]> = { audiencia: ['Audiência', 'Hearing'], requerimento: ['Requerimento', 'Formal request'], lai: ['Acesso à informação', 'Access to information'], oficio: ['Ofício', 'Letter'], outro: ['Pergunta', 'Question'] }
const filter = ref('all')
const list = ref<Q[]>([])
const pending = ref(true)
const now = ref(0)
onMounted(async () => {
  now.value = Date.now()
  try { list.value = (await $fetch<{ questions: Q[] }>(`${useApiBase()}/api/questions`)).questions || [] } catch { list.value = [] }
  if (!list.value.length) { try { list.value = (await $fetch<{ questions: Q[] }>(`${useRuntimeConfig().app.baseURL}data/perguntas.json`)).questions || [] } catch { list.value = [] } }
  pending.value = false
})
const DAY = 86400000
const ymd = (s: string) => Date.parse(s + 'T12:00:00-03:00')
const fmt = (s: string) => { const [y, m, d] = s.split('-'); return locale.value === 'en' ? `${d}/${m}/${y}` : `${d}/${m}/${y}` }
const plural = (n: number) => (locale.value === 'en' ? `${n} ${n === 1 ? 'day' : 'days'}` : `${n} ${n === 1 ? 'dia' : 'dias'}`)
function days(q: Q, r: Rec): string {
  if (r.answer_status === 'sem_resposta') return now.value ? L(`${plural(Math.max(0, Math.floor((now.value - ymd(q.asked_on)) / DAY)))} sem resposta`, `${plural(Math.max(0, Math.floor((now.value - ymd(q.asked_on)) / DAY)))} without an answer`) : ' '
  const n = r.answered_on ? Math.max(0, Math.round((ymd(r.answered_on) - ymd(q.asked_on)) / DAY)) : 0
  return r.answer_status === 'parcial' ? L(`Parcial após ${plural(n)}`, `Partial after ${plural(n)}`) : L(`Respondida em ${plural(n)}`, `Answered in ${plural(n)}`)
}
const count = computed(() => { const c = { sem_resposta: 0, parcial: 0, respondida: 0 }; for (const q of list.value) for (const r of q.recipients) c[r.answer_status]++; return c })
const open = (q: Q) => q.recipients.filter((r) => r.answer_status !== 'respondida').length
const shown = computed(() => list.value.filter((q) => filter.value === 'all' || q.recipients.some((r) => r.answer_status === filter.value)).sort((a, b) => (open(b) > 0 ? 1 : 0) - (open(a) > 0 ? 1 : 0) || b.asked_on.localeCompare(a.asked_on)))
</script>

<style scoped>
main.pq .pq-note { max-width:70ch; margin:1.5rem 0; padding:.6rem .9rem; border:2px solid var(--acc); border-radius:14px }
main.pq .pq-sum { list-style:none; margin:2rem 0 1rem; padding:0; display:grid; gap:1rem; grid-template-columns:repeat(3,minmax(0,1fr)) }
main.pq .pq-sum li { min-width:0; border-top:2px solid var(--ink); padding-top:.6rem; display:grid; gap:.2rem } main.pq .pq-sum b { font-size:clamp(2rem,7vw,4rem); line-height:1; color:var(--acc-t); font-weight:400 }
main.pq .pq-f { display:flex; flex-wrap:wrap; gap:.6rem; margin:1rem 0 2rem }
main.pq .pq-b { min-height:44px; padding:0 1.1rem; border:2px solid var(--ink); border-radius:99px; background:transparent; color:var(--ink); font:inherit; font-size:.8rem; cursor:pointer }
main.pq .pq-b.on, main.pq .pq-b:hover { border-color:var(--acc); color:var(--acc-t) }
main.pq .pq-l { list-style:none; margin:0; padding:0; display:grid; gap:1.2rem }
main.pq .pq-q { min-width:0; border:2px solid var(--ink); border-radius:18px; padding:1.2rem; display:grid; gap:.7rem }
main.pq .pq-m { display:flex; flex-wrap:wrap; gap:.4rem 1.2rem; font-size:.72rem; margin:0; color:var(--mut) }
main.pq h2 { font-size:clamp(1.3rem,3.2vw,2rem); font-weight:400; line-height:1.12; margin:0; overflow-wrap:anywhere }
main.pq .pq-r { list-style:none; margin:0; padding:0; display:grid; gap:.6rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr)) }
main.pq .pq-r li { min-width:0; border-top:2px solid var(--ink); padding-top:.5rem; display:grid; gap:.25rem; align-content:start }
main.pq .pq-r li.sem_resposta { border-top-color:var(--acc) }
main.pq .pq-who { font-weight:600; overflow-wrap:anywhere }
main.pq .pq-s { font-size:.7rem } main.pq .sem_resposta .pq-s { color:var(--acc-t) }
main.pq .pq-d { font-size:1.35rem; font-weight:400; line-height:1.1 }
main.pq .pq-n { font-size:.85rem; overflow-wrap:anywhere }
main.pq .pq-a, main.pq .pq-src a { color:var(--ink); overflow-wrap:anywhere } main.pq .pq-a:hover, main.pq .pq-src a:hover { color:var(--acc-t) }
main.pq .pq-src { font-size:.7rem; color:var(--mut); max-width:70ch; margin:.2rem 0 0 }
main.pq .pq-end { margin-top:2.5rem }
@media (max-width:480px) {
  main.pq .pq-sum { gap:.55rem }
  main.pq .pq-sum li { grid-template-columns:minmax(0,1fr); overflow-wrap:anywhere }
  main.pq .pq-sum .mono { font-size:.75rem; line-height:1.25 }
}
</style>
