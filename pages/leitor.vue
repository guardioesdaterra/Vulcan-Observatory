<template>
  <main>
    <PageHead class="lt-head" num="" :kicker="L('Leitor coletivo', 'Collective reader')" :title="L('Leitor de estudos', 'Study reader')" :lede="L('Trechos literais de documentos públicos sobre a mineração de terras raras no planalto, ao lado das afirmações que eles fazem. Cada afirmação traz a página, quem fala e como conferir. A citação é sempre do documento; o resto é nosso resumo.', 'Exact passages from public documents about rare earth mining on the plateau, next to the claims they make. Each claim gives the page, who is speaking and how to check it. The quote is always from the document; the rest is our summary.')" />
    <div class="lt-body">
      <div class="lt-tabs" role="tablist" :aria-label="L('Documento', 'Document')">
        <button v-for="d in docs" :key="d.id" type="button" role="tab" :aria-selected="doc === d.id" class="lt-tab" :class="{ on: doc === d.id }" @click="doc = d.id">{{ d.short }}</button>
      </div>
      <p class="mono lt-meta">{{ cur.title }} · {{ cur.by }} · {{ fmtDate(cur.date) }} · <a :href="cur.url" target="_blank" rel="noopener" class="ext-ind">{{ L('Abrir o documento', 'Open the document') }}</a></p>
      <div class="lt-filters" role="group" :aria-label="L('Filtrar por situação', 'Filter by status')">
        <button v-for="f in filters" :key="f.id" type="button" class="lt-f" :class="{ on: st === f.id }" :aria-pressed="st === f.id" @click="st = f.id">{{ f.label }} <span class="mono">{{ f.n }}</span></button>
      </div>
      <p v-if="!list.length" class="mono mut">{{ L('Nenhuma afirmação com esse filtro.', 'No claims with this filter.') }}</p>
      <ol v-else class="lt-list">
        <li v-for="c in list" :id="c.id" :key="c.id" class="lt-row">
          <blockquote class="lt-q">
            <p class="mono lt-pg">{{ L('Trecho do documento', 'Passage from the document') }} · {{ L('página', 'page') }} {{ c.page }}</p>
            <p class="lt-qt">“{{ c.quote }}”</p>
          </blockquote>
          <div class="lt-c">
            <p class="mono lt-top"><span class="lt-st" :class="c.status">{{ stLabel(c.status) }}</span><span>{{ L('Quem diz', 'Who says') }}: {{ c.who }}</span><span v-if="c.author">{{ L('Enviado por', 'Sent by') }} {{ c.author }}</span></p>
            <p class="lt-claim">{{ c.claim }}</p>
            <p v-if="c.note" class="lt-note">{{ c.note }}</p>
            <p class="lt-how"><b class="mono">{{ L('Como conferir', 'How to check') }}</b><br />{{ c.check }}</p>
            <p class="lt-lk"><a v-for="(l, i) in c.links" :key="i" :href="l.url" target="_blank" rel="noopener noreferrer" class="btn line sm ext-ind">{{ l.label }}</a><a :href="docUrl(c)" target="_blank" rel="noopener" class="btn line sm ext-ind">{{ L('Fonte', 'Source') }}, p. {{ c.page }}</a></p>
            <div class="lt-rp">
              <b class="mono">{{ L('Resposta da empresa ou do órgão', 'Reply from the company or agency') }}</b>
              <template v-if="c.replies.length">
                <blockquote v-for="(r, i) in c.replies" :key="i" class="lt-rq"><p>“{{ r.quote }}”</p><p class="mono">{{ r.by }} · {{ fmtDate(r.date) }} · <a :href="r.url" target="_blank" rel="noopener noreferrer" class="ext-ind">{{ L('fonte', 'source') }}</a></p></blockquote>
              </template>
              <p v-else class="mut lt-none">{{ L('Nenhuma resposta registrada até agora.', 'No reply recorded so far.') }}</p>
            </div>
          </div>
        </li>
      </ol>
      <p class="lt-lede-fold">{{ L('Trechos literais de documentos públicos sobre a mineração de terras raras no planalto, ao lado das afirmações que eles fazem. Cada afirmação traz a página, quem fala e como conferir. A citação é sempre do documento; o resto é nosso resumo.', 'Exact passages from public documents about rare earth mining on the plateau, next to the claims they make. Each claim gives the page, who is speaking and how to check it. The quote is always from the document; the rest is our summary.') }}</p>
      <section class="lt-send" aria-labelledby="lt-send-h">
        <h2 id="lt-send-h" class="display">{{ L('Leia junto', 'Read along') }}</h2>
        <p class="mut">{{ L('Achou um trecho que merece estar aqui? Envie com a página e como conferir. A equipe confere o trecho no documento antes de publicar. Respostas de empresas e órgãos entram com link e data.', 'Found a passage that belongs here? Send it with the page and how to check it. The team checks the passage against the document before publishing. Replies from companies and agencies go in with a link and a date.') }}</p>
        <LeitorForm :docs="docOpts" :doc="doc" />
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { DOCS, CLAIMS, STATUS_LABEL, type LeitorStatus } from '~/content/leitor'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const B = (b: { pt: string; en: string }) => (locale.value === 'en' ? b.en : b.pt)
const api = useApiBase()
type ApiRow = { id: string; kind: string; doc: string; page: number; quote: string; claim?: string; who_says?: string; check_how?: string; check_url?: string; ref?: string; reply_by?: string; reply_url?: string; reply_date?: string; claim_status?: LeitorStatus; author?: string }
const remote = ref<{ claims: ApiRow[]; replies: ApiRow[] }>({ claims: [], replies: [] })
const route = useRoute()
const doc = ref(DOCS.find((d) => d.id === route.query.doc)?.id || DOCS[0].id)
const st = ref<'all' | LeitorStatus>('all')
const docs = computed(() => DOCS.map((d) => ({ id: d.id, short: B(d.short), title: B(d.title), by: B(d.by), date: d.date, url: d.url })))
const docOpts = computed(() => docs.value.map((d) => ({ id: d.id, short: d.short })))
const cur = computed(() => docs.value.find((d) => d.id === doc.value) || docs.value[0])
type Row = { id: string; page: number; quote: string; who: string; claim: string; check: string; links: { label: string; url: string }[]; status: LeitorStatus; note?: string; author?: string; replies: { by: string; date: string; quote: string; url: string }[] }
const replyOf = (id: string) => remote.value.replies.filter((r) => r.ref === id && r.reply_url && r.reply_by && r.reply_date).map((r) => ({ by: r.reply_by!, date: r.reply_date!, quote: r.quote, url: r.reply_url! }))
const rows = computed<Row[]>(() => {
  const seed: Row[] = CLAIMS.filter((c) => c.doc === doc.value).map((c) => ({
    id: c.id, page: c.page, quote: c.quote, who: B(c.who), claim: B(c.claim), check: B(c.check), links: c.links.map((l) => ({ label: B(l.label), url: l.url })), status: c.status, note: c.note ? B(c.note) : undefined,
    replies: [...(c.replies || []).map((r) => ({ by: B(r.by), date: r.date, quote: r.quote, url: r.url })), ...replyOf(c.id)],
  }))
  const vol: Row[] = remote.value.claims.filter((c) => c.doc === doc.value).map((c) => ({
    id: 'v-' + c.id, page: c.page, quote: c.quote, who: c.who_says || '', claim: c.claim || '', check: c.check_how || '',
    links: c.check_url ? [{ label: L('Link para conferir', 'Link to check'), url: c.check_url }] : [], status: (c.claim_status || 'open') as LeitorStatus, author: c.author, replies: replyOf(c.id),
  }))
  return [...seed, ...vol].sort((a, b) => a.page - b.page)
})
const stLabel = (s: LeitorStatus) => B(STATUS_LABEL[s])
const filters = computed(() => ([{ id: 'all', label: L('Todas', 'All') }, ...(['open', 'match', 'diverge'] as LeitorStatus[]).map((s) => ({ id: s, label: stLabel(s) }))] as { id: 'all' | LeitorStatus; label: string; n?: number }[]).map((f) => ({ ...f, n: rows.value.filter((r) => f.id === 'all' || r.status === f.id).length })))
const list = computed(() => rows.value.filter((r) => st.value === 'all' || r.status === st.value))
watch(doc, () => { st.value = 'all' })
const fmtDate = (d: string) => { const [y, m, dd] = d.split('-'); return dd ? (locale.value === 'en' ? `${y}-${m}-${dd}` : `${dd}/${m}/${y}`) : (locale.value === 'en' ? `${y}-${m}` : `${m}/${y}`) }
const docUrl = (c: Row) => `${cur.value.url}#page=${c.page}`
onMounted(async () => { try { remote.value = await $fetch(`${api}/api/leitor`); } catch { /* seed claims stay */ } })
useHead(() => ({ title: `${L('Leitor de estudos', 'Study reader')} · Vulcan Observatory`, meta: [{ name: 'description', content: L('Trechos literais do EIA do Projeto Colossus e da Informação Técnica do Ibama, com página, quem diz e como conferir.', 'Exact passages from the Colossus Project EIA and the Ibama Technical Information, with page, who says it and how to check it.') }] }))
</script>

<style scoped>
.lt-body { padding-bottom: calc(7rem + var(--dock-h, 0px)) }
.lt-tabs { display: flex; flex-wrap: wrap; gap: .6rem; margin: 0 0 .9rem }
.lt-tab, .lt-f { min-height: 44px; padding: 0 1.1rem; border: 1px solid var(--hair); border-radius: 99px; background: var(--surface); color: var(--ink); font: inherit; font-size: .875rem; cursor: pointer }
.lt-tab.on, .lt-f.on { background: var(--acc); color: #000; border-color: var(--acc) }
.lt-f .mono { font-size: .75rem; opacity: .75; margin-left: .3rem }
.lt-meta { font-size: .78rem; letter-spacing: .06em; margin: 0 0 1.1rem; overflow-wrap: anywhere; opacity: .85 }
.lt-filters { display: flex; flex-wrap: wrap; gap: .5rem; margin: 0 0 1.4rem }
.lt-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 1rem }
.lt-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 1.2rem; padding: 1.1rem 1.2rem; border: 1px solid var(--hair); border-radius: 22px; background: var(--surface); scroll-margin-top: 6rem }
.lt-q { margin: 0; padding: 0 0 0 1rem; border-left: 3px solid var(--acc); min-width: 0 }
.lt-pg { font-size: .75rem; letter-spacing: .1em; text-transform: uppercase; margin: 0 0 .5rem; color: var(--acc-t) }
.lt-qt { margin: 0; font-size: 1rem; line-height: 1.6; overflow-wrap: anywhere; font-family: 'Instrument Serif', serif; font-size: 1.2rem }
.lt-c { display: grid; gap: .7rem; align-content: start; min-width: 0 }
.lt-top { display: flex; flex-wrap: wrap; gap: .3rem .8rem; align-items: center; margin: 0; font-size: .75rem; letter-spacing: .08em; text-transform: uppercase }
.lt-st { padding: .25rem .65rem; border: 1px solid currentColor; border-radius: 99px }
.lt-st.match { color: #2f7d4f } .lt-st.diverge { color: var(--acc-t) } .lt-st.open { opacity: .8 }
.lt-claim { margin: 0; font-size: 1.05rem; line-height: 1.45; font-weight: 600; overflow-wrap: anywhere }
.lt-note, .lt-how, .lt-none { margin: 0; font-size: .875rem; line-height: 1.55; overflow-wrap: anywhere }
.lt-how b, .lt-rp > b { font-size: .75rem; letter-spacing: .1em; text-transform: uppercase }
.lt-lk { display: flex; flex-wrap: wrap; gap: .5rem; margin: 0 }
.lt-rp { display: grid; gap: .4rem; padding-top: .7rem; border-top: 1px solid var(--hair) }
.lt-rq { margin: 0; padding: .1rem 0 .1rem .8rem; border-left: 2px solid var(--hair); font-size: .875rem; line-height: 1.5; overflow-wrap: anywhere } .lt-rq p { margin: 0 0 .3rem } .lt-rq .mono { font-size: .75rem }
.lt-send { margin-top: 3rem; display: grid; gap: 1rem } .lt-send h2 { margin: 0; font-size: 2.4rem; font-weight: 400 } .lt-lede-fold { display:none; margin:2.5rem 0 0; max-width:70ch; font-size:.9375rem; line-height:1.55; opacity:.85 }
@media (max-width: 760px) { .lt-row { grid-template-columns: minmax(0, 1fr); padding: 1rem } .lt-tab { flex: 1 1 100% } }
@media (min-width:600px) and (max-width:1100px) and (max-height:440px) {
  .lt-head :deep(.divider-pixel) { display:none }
  .lt-head :deep(h1) { font-size:clamp(1.75rem, 5.2vw, 2.15rem); margin-bottom:4px }
  .lt-head :deep(.lede) { max-width:min(70ch, 100%); line-height:1.14 }
  .lt-tabs { display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 1fr); gap:8px; margin:6px 0 .9rem; max-width:min(calc(100% - 96px), 620px) }
  .lt-tab { padding-inline:8px; line-height:1.15 }
  /* WebGL dock: the hold-to-explore hint paints over the lower first fold, so the intro lede moves below the fold and the tabs sit above its band */
  html:has(.vdock) .lt-head :deep(.lede) { display:none }
  html:has(.vdock) .lt-lede-fold { display:block }
}
@media (min-width:801px) and (max-width:1100px) and (max-height:440px) {
  /* wide Contribuir pill at these widths needs more right clearance */
  .lt-tabs { max-width:min(calc(100% - 250px), 620px) }
}
</style>
<style>
/* Leitor only, short landscape: no clean space for the hold hint on this dense fold; it still shows on taller viewports (same suppression pattern as html.menu-open). Self-scoped by :has(.lt-head) so it only matches while this page is mounted. */
@media (min-width:600px) and (max-width:1100px) and (max-height:440px) {
  html:has(.lt-head) .vdock-hint { display:none }
}
</style>
