<template>
  <section class="sg" aria-labelledby="sg-t">
    <header class="sg-top">
      <h2 id="sg-t" class="display sg-h">{{ t('Sugestões de edição') }}</h2>
      <p class="sg-lede">{{ t('Qualquer pessoa pode sugerir uma mudança numa página. Nada é aplicado até você aprovar aqui. Cada sugestão mostra a página antes e depois, montadas de verdade.') }}</p>
    </header>
    <nav class="seg" role="tablist" :aria-label="t('Estado')">
      <button v-for="s in STATES" :key="s" type="button" role="tab" :aria-selected="status === s" :class="{ on: status === s }" @click="setStatus(s)">{{ t(STATE_L[s]) }} <b class="mono">{{ counts[s] ?? 0 }}</b></button>
    </nav>
    <p v-if="err" class="mono warn" role="alert">{{ err }}</p>

    <div class="sg-grid">
      <ul class="sg-list" :aria-label="t('Sugestões')">
        <li v-if="!rows.length && !loading" class="mono mut">{{ t('Nenhuma sugestão aqui.') }}</li>
        <li v-for="r in rows" :key="r.id">
          <button type="button" class="it" :class="{ on: sel === r.id }" @click="open(r.id)">
            <b>{{ r.place?.name || r.place_id }}</b>
            <span class="mono mut small">{{ r.kind === 'layout' ? t('Página visual') : t('Campos') }} · {{ r.place?.city || '' }} · {{ when(r.created_at) }}</span>
            <span v-if="r.kind === 'fields'" class="mono small keys">{{ summary(r.changes) }}</span>
            <span class="flags"><i v-if="(r.flags || []).includes('has_html')" class="flag warn">HTML/JS</i><i v-if="(r.flags || []).includes('has_embed')" class="flag">{{ t('Incorporação') }}</i></span>
          </button>
        </li>
      </ul>

      <div class="sg-detail">
        <p v-if="!d && !loadingD" class="mono mut">{{ t('Escolha uma sugestão para ver a diferença.') }}</p>
        <p v-if="loadingD" class="mono mut" role="status">{{ t('Carregando…') }}</p>
        <template v-if="d">
          <header class="dh">
            <div>
              <p class="mono kick">{{ d.suggestion.kind === 'layout' ? t('Página visual') : t('Campos') }} · {{ t(STATE_L[d.suggestion.status]) }}</p>
              <h3 class="display">{{ d.place.name }}</h3>
              <p class="mono mut small">{{ t('enviada em') }} {{ when(d.suggestion.created_at) }}<template v-if="d.suggestion.decided_at"> · {{ t('decidida em') }} {{ when(d.suggestion.decided_at) }} {{ t('por') }} {{ d.suggestion.decided_by }}</template></p>
            </div>
            <NuxtLink class="btn sm line" :to="{ path: '/lugar', query: { id: d.place.id } }" target="_blank">{{ t('Ver página no ar') }}</NuxtLink>
          </header>
          <p v-if="d.suggestion.note" class="note"><span class="mono small">{{ t('Nota de quem sugeriu') }}</span>{{ d.suggestion.note }}</p>
          <p v-if="d.suggestion.contact" class="mono mut small">{{ t('Contato privado') }}: {{ d.suggestion.contact }}</p>
          <p v-if="d.suggestion.decision_note" class="mono mut small">{{ t('Nota da decisão') }}: {{ d.suggestion.decision_note }}</p>
          <p v-if="(d.suggestion.flags || []).includes('has_html')" class="alert mono">{{ t('Esta sugestão tem blocos HTML/JS. Eles rodam isolados (iframe sandbox, sem acesso ao site, aos cookies nem à sua sessão, sem rede). Leia o código abaixo antes de aprovar.') }}</p>
          <p v-if="d.stale.length && d.suggestion.status === 'pending'" class="alert mono">{{ t('A página mudou depois desta sugestão (campos afetados:') }} {{ d.stale.join(', ') }}). {{ t('Aprovar vai sobrescrever esses valores.') }}</p>

          <!-- the difference, as a list -->
          <div v-if="d.suggestion.kind === 'fields'" class="diff" role="table" :aria-label="t('Diferenças')">
            <div v-for="r in fieldRows" :key="r.k" class="dr" role="row"><b class="mono" role="rowheader">{{ t(FIELD_LABEL[r.k] || r.k) }}</b><s role="cell">{{ r.from || '—' }}</s><span role="cell">{{ r.to || t('(removido)') }}</span></div>
          </div>
          <ul v-else class="diff el">
            <li v-for="x in elRows" :key="x.id"><i class="tag mono" :class="x.kind">{{ t(x.kind === 'add' ? 'novo' : x.kind === 'del' ? 'removido' : 'alterado') }}</i><b>{{ x.name }}</b><span class="mono mut small">{{ x.type }}</span></li>
            <li v-if="bgChanged" class="el-bg"><i class="tag mono mod">{{ t('alterado') }}</i><b>{{ t('Fundo da página') }}</b></li>
            <li v-if="!elRows.length && !bgChanged" class="mono mut">{{ t('Sem diferença de elementos.') }}</li>
          </ul>

          <!-- before / after, rendered -->
          <div v-if="d.suggestion.kind === 'layout'" class="bpbar"><div class="seg"><button type="button" :class="{ on: bp === 'd' }" @click="bp = 'd'">{{ t('Computador') }}</button><button type="button" :class="{ on: bp === 'm' }" @click="bp = 'm'">{{ t('Celular') }}</button></div></div>
          <div class="ba" :class="{ lay: d.suggestion.kind === 'layout' }">
            <section class="side" aria-label="Antes"><h4 class="mono bh">{{ t('Antes') }}</h4>
              <LayoutPreview v-if="d.suggestion.kind === 'layout'" :doc="beforeDoc" :bp="bp" :label="t('Página antes')" />
              <PlaceView v-else-if="beforePlace" :place="beforePlace" :geo="d.geo" :layout="d.layout.doc" :changed="keys" compact hid="sg-before-t" />
            </section>
            <section class="side" aria-label="Depois"><h4 class="mono bh after">{{ t('Depois') }}</h4>
              <LayoutPreview v-if="d.suggestion.kind === 'layout'" :doc="afterDoc" :bp="bp" :label="t('Página depois')" />
              <PlaceView v-else-if="afterPlace" :place="afterPlace" :geo="d.geo" :layout="d.layout.doc" :changed="keys" compact hid="sg-after-t" />
            </section>
          </div>

          <details v-if="htmlBlocks.length" class="code" open>
            <summary class="mono small">{{ t('Código HTML/JS desta sugestão') }} ({{ htmlBlocks.length }})</summary>
            <div v-for="b in htmlBlocks" :key="b.id" class="blk"><p class="mono small">{{ b.name }}</p><pre>{{ b.html }}</pre></div>
          </details>

          <footer v-if="d.suggestion.status === 'pending'" class="act">
            <label v-if="d.stale.length" class="chk"><input v-model="force" type="checkbox" /> <span>{{ t('Aplicar mesmo assim') }}</span></label>
            <label class="fld"><span class="mono small">{{ t('Nota (opcional, fica no registro)') }}</span><input v-model.trim="decNote" maxlength="500" /></label>
            <div class="btns">
              <button type="button" class="btn lava" :disabled="busy || (d.stale.length > 0 && !force)" @click="decide('approve')">{{ busy ? t('Aplicando…') : t('Aprovar e aplicar') }}</button>
              <button type="button" class="btn line" :disabled="busy" @click="decide('reject')">{{ t('Recusar') }}</button>
            </div>
            <p class="mono mut small">{{ t('Aprovar grava a mudança no site e na auditoria com o seu e-mail. Recusar mantém o registro e não muda nada.') }}</p>
          </footer>
        </template>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { vulcanApi } from '~/composables/useVulcanAuth'
import { applyChanges, changedKeys, FIELD_LABEL, communityOf, type FieldChanges } from '~/composables/placePage'
import { cleanDoc, type LayoutDoc } from '~/composables/layoutDoc'
type Row = { id: string; place_id: string; kind: 'fields' | 'layout'; note?: string; flags?: string[]; status: string; created_at: string; changes?: FieldChanges | null; place?: { name: string; city?: string } }
type Detail = { suggestion: any; place: any; geo: any; layout: { doc: LayoutDoc | null; version: number }; stale: string[] }
const { t } = useLocale()
const STATES = ['pending', 'approved', 'rejected'] as const
const STATE_L: Record<string, string> = { pending: 'Pendentes', approved: 'Aprovadas', rejected: 'Recusadas' }
const status = ref<(typeof STATES)[number]>('pending')
const rows = ref<Row[]>([]), counts = ref<Record<string, number>>({}), sel = ref(''), d = ref<Detail | null>(null)
const loading = ref(false), loadingD = ref(false), busy = ref(false), err = ref(''), force = ref(false), decNote = ref(''), bp = ref<'d' | 'm'>('d')
const when = (s?: string) => { try { return new Date(String(s)).toLocaleString() } catch { return '' } }

async function load() {
  loading.value = true; err.value = ''
  try { const r = await vulcanApi<{ rows: Row[]; counts: Record<string, number> }>(`/admin/suggestions?status=${status.value}`); rows.value = r.rows; counts.value = r.counts } catch { err.value = t('Não foi possível carregar as sugestões.') }
  loading.value = false
}
function setStatus(s: (typeof STATES)[number]) { status.value = s; sel.value = ''; d.value = null; load() }
async function open(id: string) {
  sel.value = id; loadingD.value = true; err.value = ''; force.value = false; decNote.value = ''
  try { d.value = await vulcanApi<Detail>(`/admin/suggestions/${id}`) } catch { d.value = null; err.value = t('Não foi possível abrir esta sugestão.') }
  loadingD.value = false
}
async function decide(kind: 'approve' | 'reject') {
  if (!d.value) return
  busy.value = true; err.value = ''
  try {
    await vulcanApi(`/admin/suggestions/${d.value.suggestion.id}/${kind}`, { method: 'POST', body: { note: decNote.value, force: force.value } })
    const id = d.value.suggestion.id; d.value = null; sel.value = ''
    await load(); if (rows.value.some((r) => r.id === id)) await open(id)
  } catch (e: any) {
    const c = e?.response?._data?.error
    err.value = c === 'stale' ? t('A página mudou. Marque "Aplicar mesmo assim" para continuar.') : c === 'already_decided' ? t('Outra pessoa já decidiu esta sugestão.') : t('Não foi possível concluir. Nada foi aplicado.')
    if (c === 'already_decided') { await load(); d.value = null }
  }
  busy.value = false
}
const summary = (ch?: FieldChanges | null) => changedKeys(ch).map((k) => t(FIELD_LABEL[k] || k)).join(', ')
const changes = computed<FieldChanges>(() => (d.value?.suggestion.kind === 'fields' ? d.value.suggestion.payload?.changes || {} : {}))
const keys = computed(() => changedKeys(changes.value))
const pend = computed(() => d.value?.suggestion.status === 'pending')
// Pending: "before" is the live page. Decided: the change is already (or never) in the page, so rebuild both sides from the stored snapshot.
const beforePlace = computed(() => (!d.value ? null : pend.value ? d.value.place : applyChanges(d.value.place, d.value.suggestion.base || {})))
const afterPlace = computed(() => (!d.value ? null : applyChanges(pend.value ? d.value.place : d.value.place, changes.value)))
const fieldRows = computed(() => {
  const ch = changes.value as any, base = d.value?.suggestion.base || {}, out: { k: string; from: string; to: string }[] = []
  for (const k of ['name', 'kind', 'city', 'description', 'url', 'lat', 'lon']) if (k in ch) out.push({ k, from: String((pend.value ? d.value!.place[k] : base[k]) ?? ''), to: String(ch[k] ?? '') })
  const cur = communityOf(d.value?.place)
  for (const [k, v] of Object.entries(ch.community || {})) out.push({ k: 'community.' + k, from: String((pend.value ? cur[k] : base.community?.[k]) ?? ''), to: String(v ?? '') })
  return out
})
const clean = (x: any): LayoutDoc | null => (x ? cleanDoc(x).doc || null : null)
const beforeDoc = computed(() => clean(d.value?.suggestion.base?.doc))
const afterDoc = computed(() => clean(d.value?.suggestion.payload?.doc))
const elRows = computed(() => {
  const a = new Map((beforeDoc.value?.els || []).map((e) => [e.id, e])), b = new Map((afterDoc.value?.els || []).map((e) => [e.id, e]))
  const out: { id: string; name: string; type: string; kind: 'add' | 'del' | 'mod' }[] = []
  for (const [id, e] of b) { if (!a.has(id)) out.push({ id, name: e.name || e.type, type: e.type, kind: 'add' }); else if (JSON.stringify(a.get(id)) !== JSON.stringify(e)) out.push({ id, name: e.name || e.type, type: e.type, kind: 'mod' }) }
  for (const [id, e] of a) if (!b.has(id)) out.push({ id, name: e.name || e.type, type: e.type, kind: 'del' })
  return out
})
const bgChanged = computed(() => JSON.stringify(beforeDoc.value?.bg || null) !== JSON.stringify(afterDoc.value?.bg || null) && !!(beforeDoc.value || afterDoc.value))
const htmlBlocks = computed(() => (afterDoc.value?.els || []).filter((e) => e.type === 'html').map((e) => ({ id: e.id, name: e.name || e.id, html: String(e.props.html || '') })))
onMounted(load)
</script>

<style scoped>
.sg { display:grid; gap:1rem } .sg-h { font-size:clamp(2rem,4vw,3rem); margin:0 0 .3rem } .sg-lede { margin:0; color:var(--mut); max-width:72ch; font-size:14.5px }
.seg { display:inline-flex; padding:3px; gap:2px; background:color-mix(in srgb,var(--ink) 7%,transparent); border-radius:99px; justify-self:start; flex-wrap:wrap } .seg button { font:500 11px/1 var(--sans); letter-spacing:.08em; text-transform:uppercase; border:0; background:none; color:var(--ink); padding:10px 14px; border-radius:99px; cursor:pointer; display:inline-flex; gap:.5rem; align-items:center } .seg button.on { background:var(--ink); color:var(--bg) } .seg b { font-weight:500; opacity:.7 }
.sg-grid { display:grid; grid-template-columns:minmax(240px,320px) minmax(0,1fr); gap:1.2rem; align-items:start } @media (max-width:900px) { .sg-grid { grid-template-columns:1fr } }
.sg-list { list-style:none; margin:0; padding:0; display:grid; gap:.5rem; max-height:78svh; overflow:auto }
.it { width:100%; text-align:left; display:grid; gap:.25rem; padding:.8rem 1rem; border:1px solid var(--hair); border-radius:18px; background:var(--surface); color:var(--ink); cursor:pointer; font:inherit } .it:hover { border-color:var(--acc) } .it.on { border-color:var(--acc); box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 22%,transparent) } .it b { overflow-wrap:anywhere }
.keys { color:var(--acc-t); overflow-wrap:anywhere } .flags { display:flex; gap:.4rem; flex-wrap:wrap } .flag { font:500 10px var(--sans); font-style:normal; letter-spacing:.08em; text-transform:uppercase; padding:3px 9px; border-radius:99px; border:1px solid var(--hair) } .flag.warn { border-color:#c0361a; color:#c0361a }
.sg-detail { display:grid; gap:1rem; min-width:0 }
.dh { display:flex; gap:1rem; justify-content:space-between; align-items:flex-start; flex-wrap:wrap } .dh h3 { margin:.2rem 0; font-size:clamp(1.6rem,3vw,2.4rem); line-height:1 } .kick { margin:0; font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:var(--acc-t) }
.note { margin:0; padding:.8rem 1rem; border-left:3px solid var(--accent-2); background:var(--surface); border-radius:0 14px 14px 0; display:grid; gap:.3rem; white-space:pre-line; overflow-wrap:anywhere } .note span { color:var(--mut); text-transform:uppercase; letter-spacing:.08em }
.alert { margin:0; padding:.8rem 1rem; border-radius:14px; background:color-mix(in srgb,var(--acc) 14%,transparent); font-size:12px; line-height:1.5; text-transform:none; letter-spacing:.02em }
.diff { display:grid; gap:.4rem; border:1px solid var(--hair); border-radius:20px; padding:.6rem; background:var(--surface) } .dr { display:grid; grid-template-columns:130px minmax(0,1fr) minmax(0,1fr); gap:.8rem; padding:.5rem .6rem; border-radius:12px; font-size:14px } .dr:nth-child(odd) { background:color-mix(in srgb,var(--ink) 4%,transparent) } .dr s { color:var(--mut); overflow-wrap:anywhere; white-space:pre-line } .dr span { overflow-wrap:anywhere; white-space:pre-line; color:var(--accent-2) } .dr b { font-size:10.5px; text-transform:uppercase; letter-spacing:.08em } @media (max-width:640px) { .dr { grid-template-columns:1fr } }
.diff.el { list-style:none; margin:0 } .diff.el li { display:flex; gap:.7rem; align-items:center; padding:.4rem .6rem } .tag { font-style:normal; font-size:10px; padding:3px 9px; border-radius:99px; text-transform:uppercase; letter-spacing:.08em; border:1px solid } .tag.add { color:var(--accent-2) } .tag.del { color:#c0361a } .tag.mod { color:var(--acc-t) }
.ba { display:grid; grid-template-columns:1fr 1fr; gap:1rem; align-items:start } .ba.lay { grid-template-columns:1fr 1fr } @media (max-width:1100px) { .ba { grid-template-columns:1fr } }
.side { min-width:0; display:grid; gap:.6rem; padding:.9rem; border:1px solid var(--hair); border-radius:24px; background:color-mix(in srgb,var(--ink) 3%,var(--bg)) } .bh { margin:0; font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:var(--mut) } .bh.after { color:var(--accent-2) }
.code { border:1px solid var(--hair); border-radius:18px; padding:.7rem 1rem } .code summary { cursor:pointer } .blk pre { margin:.4rem 0 1rem; padding:.8rem; border-radius:12px; background:#0b0a08; color:#efeae2; font:12px/1.5 ui-monospace,Menlo,monospace; overflow:auto; max-height:260px; white-space:pre-wrap; overflow-wrap:anywhere }
.act { display:grid; gap:.8rem; padding:1rem; border:1px solid var(--hair); border-radius:22px; background:var(--surface); }
.fld { display:grid; gap:.3rem } .fld input { font:inherit; color:var(--ink); background:var(--bg); border:1.5px solid color-mix(in srgb,var(--ink) 18%,transparent); border-radius:14px; padding:.65rem .9rem }
.chk { display:flex; gap:.6rem; align-items:center; font-size:14px } .btns { display:flex; gap:.6rem; flex-wrap:wrap }
.mut { color:var(--mut) } .small { font-size:12px } .warn { color:var(--lava) }
.btn.sm { padding:9px 15px; font-size:12px }
</style>
