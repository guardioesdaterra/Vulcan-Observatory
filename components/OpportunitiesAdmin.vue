<template>
  <section class="oa">
    <p class="mono small mut">{{ t('Revise os rascunhos antes de publicar. Só itens aprovados aparecem em /oportunidades. Confira o link oficial; "verificado" só depois de conferir.') }}</p>
    <form class="oa-f" role="search" @submit.prevent="apply">
      <select v-model="f.status" :aria-label="t('Estado')"><option v-for="s in STATES" :key="s" :value="s">{{ s }}</option></select>
      <select v-model="f.kind" :aria-label="t('Tipo')"><option value="">{{ t('Todos os tipos') }}</option><option v-for="k in KINDS" :key="k">{{ k }}</option></select>
      <input v-model="f.city" :placeholder="t('Cidade')" :aria-label="t('Cidade')">
      <input v-model="f.area" :placeholder="t('Área')" :aria-label="t('Área')">
      <input v-model="f.q" type="search" :placeholder="t('Buscar título ou organização')" :aria-label="t('Buscar')">
      <button type="submit" class="btn lava sm">{{ t('Filtrar') }}</button>
    </form>
    <p class="mono small" role="status" aria-live="polite">{{ state === 'ok' ? `${total} ${t('itens')} · ${t('página')} ${page + 1}/${pages}` : '' }}</p>
    <p v-if="state === 'loading'" class="mono mut" aria-busy="true">{{ t('Carregando…') }}</p>
    <p v-else-if="state === 'error'" class="mono mut" role="status">{{ t('Não foi possível carregar. Entre como administrador e tente de novo.') }}</p>
    <p v-else-if="!rows.length" class="mono mut">{{ t('Nada com esses filtros.') }}</p>
    <ul v-else class="oa-l">
      <li v-for="o in rows" :key="o.id" :class="{ busy: busy === o.id }">
        <div class="oa-t mono"><span class="oa-k">{{ o.kind }}</span><span>{{ o.status }}</span><span v-if="o.verified" class="oa-v">{{ t('verificado') }}</span><span v-if="o.scope === 'outside'">{{ t('fora do planalto') }}</span></div>
        <h3 class="display">{{ o.title }}</h3>
        <p class="mono oa-m"><span v-if="o.org">{{ o.org }}</span><span v-if="o.city">{{ o.city }}</span><span v-if="o.deadline">{{ t('prazo') }} {{ o.deadline }}</span><span v-if="o.amount">{{ o.amount }}</span></p>
        <p v-if="o.description" class="oa-d">{{ o.description }}</p>
        <p v-if="o.areas?.length" class="mono oa-m"><span v-for="a in o.areas" :key="a">{{ a }}</span></p>
        <p class="oa-s mono"><a v-if="o.url" :href="o.url" target="_blank" rel="noopener">{{ t('Link oficial') }} ↗</a><template v-for="(s, i) in o.sources || []" :key="i"><a v-if="s.url" :href="s.url" target="_blank" rel="noopener">{{ s.system }} ↗</a><span v-else>{{ s.system }}</span></template></p>
        <div class="oa-a">
          <button v-if="o.status !== 'approved'" type="button" class="btn sm" :disabled="!!busy" @click="act(o, { status: 'approved' })">{{ t('Aprovar') }}</button>
          <button v-if="o.status !== 'approved' || !o.verified" type="button" class="btn sm line" :disabled="!!busy" @click="act(o, { status: 'approved', verified: true })">{{ t('Aprovar e verificar') }}</button>
          <button v-if="o.status === 'approved'" type="button" class="btn sm line" :disabled="!!busy" @click="act(o, { verified: !o.verified })">{{ o.verified ? t('Tirar verificado') : t('Marcar verificado') }}</button>
          <button v-if="o.status !== 'rejected'" type="button" class="btn sm line" :disabled="!!busy" @click="act(o, { status: 'rejected' })">{{ t('Rejeitar') }}</button>
          <button v-if="o.status === 'approved'" type="button" class="btn sm line" :disabled="!!busy" @click="act(o, { status: 'hidden' })">{{ t('Ocultar') }}</button>
        </div>
      </li>
    </ul>
    <p v-if="msg" class="mono small" role="status">{{ msg }}</p>
    <div v-if="pages > 1" class="oa-p"><button type="button" class="btn line sm" :disabled="page === 0" @click="go(page - 1)">← {{ t('Anterior') }}</button><button type="button" class="btn line sm" :disabled="page + 1 >= pages" @click="go(page + 1)">{{ t('Próxima') }} →</button></div>
  </section>
</template>

<script setup lang="ts">
import { vulcanApi } from '~/composables/useVulcanAuth'
const { t } = useLocale()
const STATES = ['draft', 'pending', 'approved', 'rejected', 'hidden']
const KINDS = ['edital', 'vaga', 'oficina', 'chamada', 'residencia', 'parceria', 'fomento_resultado']
const PER = 25
type O = { id: string; title: string; kind: string; status: string; scope?: string; areas?: string[] | null; org?: string | null; city?: string | null; url?: string | null; deadline?: string | null; amount?: string | null; description?: string | null; sources?: { system: string; url?: string }[] | null; verified?: boolean; review_note?: string | null }
const f = reactive({ status: 'draft', kind: '', city: '', area: '', q: '' })
const state = ref<'loading' | 'ok' | 'error'>('loading'), rows = ref<O[]>([]), total = ref(0), page = ref(0), busy = ref(''), msg = ref('')
const pages = computed(() => Math.max(1, Math.ceil(total.value / PER)))
async function load() {
  state.value = 'loading'
  const qs = new URLSearchParams({ status: f.status, limit: String(PER), offset: String(page.value * PER) })
  for (const k of ['kind', 'city', 'area', 'q'] as const) if (f[k].trim()) qs.set(k, f[k].trim())
  try { const r = await vulcanApi<{ total: number; opportunities: O[] }>(`/admin/opportunities?${qs}`); rows.value = r.opportunities || []; total.value = r.total ?? rows.value.length; state.value = 'ok' } catch { state.value = 'error' }
}
function apply() { page.value = 0; load() }
function go(n: number) { page.value = n; load(); if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' }) }
// The backend upsert replaces the whole row, so every field is sent back with the change.
async function act(o: O, patch: Partial<O>) {
  busy.value = o.id; msg.value = ''
  const n = { ...o, ...patch }
  try {
    await vulcanApi('/admin/opportunities', { method: 'POST', body: { id: n.id, title: n.title, kind: n.kind, areas: n.areas || [], org: n.org, city: n.city, scope: n.scope, url: n.url, deadline: n.deadline, amount: n.amount, description: n.description, sources: n.sources || [], verified: !!n.verified, status: n.status, review_note: n.review_note } })
    Object.assign(o, patch)
    if (o.status !== f.status) { rows.value = rows.value.filter((x) => x.id !== o.id); total.value = Math.max(0, total.value - 1) }
    msg.value = t('Salvo.')
  } catch { msg.value = t('Não foi possível salvar.') } finally { busy.value = '' }
}
onMounted(load)
</script>

<style scoped>
.oa { display: grid; gap: 1rem; max-width: 900px }
.oa-f { display: flex; flex-wrap: wrap; gap: .5rem } .oa-f select, .oa-f input { min-height: 44px; border: 1px solid var(--hair); border-radius: 99px; background: var(--surface); color: var(--ink); padding: 0 1rem; font: inherit; font-size: 14px; flex: 1 1 9rem; min-width: 0 }
.oa-l { list-style: none; margin: 0; padding: 0; display: grid; gap: .8rem } .oa-l li { border: 1px solid var(--hair); border-radius: 20px; padding: 1rem 1.1rem; background: var(--surface); display: grid; gap: .5rem } .oa-l li.busy { opacity: .6 }
.oa-t { display: flex; flex-wrap: wrap; gap: .2rem .8rem; font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase } .oa-k { color: var(--acc-t) } .oa-v { border: 1px solid currentColor; border-radius: 99px; padding: 0 .5rem }
.oa h3 { font-size: 1.35rem; line-height: 1.1; font-weight: 400; margin: 0; overflow-wrap: anywhere }
.oa-m { display: flex; flex-wrap: wrap; gap: .2rem .8rem; font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; margin: 0; opacity: .8 }
.oa-d { margin: 0; font-size: 13.5px; line-height: 1.55; opacity: .88; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden }
.oa-s { display: flex; flex-wrap: wrap; gap: .2rem 1rem; font-size: 11px; margin: 0 } .oa-s a { display: inline-block; padding: .35rem 0; text-decoration: underline; text-underline-offset: 3px }
.oa-a, .oa-p { display: flex; flex-wrap: wrap; gap: .5rem }
</style>
