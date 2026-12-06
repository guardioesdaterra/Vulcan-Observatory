<template>
  <section class="pa" aria-labelledby="pa-t">
    <header class="pa-top">
      <h2 id="pa-t" class="display">{{ t('Pessoas') }}</h2>
      <div class="seg" role="group" :aria-label="t('Estado')">
        <button v-for="s in ST" :key="s" type="button" :class="{ on: st === s }" :aria-pressed="st === s" @click="st = s; load()">{{ t(LBL[s]) }}</button>
      </div>
    </header>
    <p v-if="err" class="mono warn">{{ err }}</p>
    <p v-if="!rows.length && !err" class="mono mut">{{ t('Nada por aqui neste estado.') }}</p>

    <ol class="plist">
      <li v-for="p in rows" :key="p.id" class="pcard">
        <div class="pb">
          <p class="mono k">{{ p.slug }} · {{ p.city || '—' }} · {{ p.origin }}</p>
          <h3 class="display ti">{{ p.display_name }}</h3>
          <p class="tx">{{ p.bio_pt }}</p>
          <p class="mono small mut">{{ t('Papéis') }}: {{ (p.roles || []).join(', ') || '—' }} · {{ t('Fontes') }}: {{ (p.sources || []).length }} · {{ t('responsável') }}: {{ p.claimed_by || '—' }}</p>
          <p v-if="p.contact" class="mono small">{{ t('Contato (privado)') }}: {{ p.contact }}</p>
          <label class="claim mono"><span>{{ t('E-mail do dono (Google)') }}</span><input v-model.trim="claim[p.id]" type="email" placeholder="nome@gmail.com" /></label>
          <label class="claim mono"><span>{{ t('Destaque (ordem)') }}</span><input v-model="rank[p.id]" type="number" min="0" step="1" placeholder="—" /></label>
          <label class="claim mono proj"><span>{{ t('Projetos (JSON: [{name, role, source}])') }}</span><textarea v-model="proj[p.id]" rows="2" spellcheck="false"></textarea></label>
        </div>
        <div class="acts">
          <button v-if="st !== 'approved'" type="button" class="btn sm" :disabled="busy === p.id" @click="save(p, 'approved')">{{ t('Aprovar') }}</button>
          <button v-if="st === 'pending'" type="button" class="btn line sm" :disabled="busy === p.id" @click="save(p, 'rejected')">{{ t('Rejeitar') }}</button>
          <button v-if="st === 'approved'" type="button" class="btn line sm" :disabled="busy === p.id" @click="save(p, 'hidden')">{{ t('Ocultar') }}</button>
          <button type="button" class="btn line sm" :disabled="busy === p.id" @click="save(p, undefined)">{{ t('Salvar dados') }}</button>
          <NuxtLink :to="{ path: '/pessoa', query: { id: p.id } }" class="btn line sm" target="_blank">{{ t('Ver página') }}</NuxtLink>
        </div>
      </li>
    </ol>

    <section v-if="cands.length" class="cands">
      <h3 class="mono">{{ t('Possíveis duplicatas') }}</h3>
      <ol>
        <li v-for="cd in cands" :key="cd.id" class="crow">
          <span>{{ cd.a_person?.display_name }} <i class="mono mut">({{ cd.a_person?.slug }})</i> × {{ cd.b_person?.display_name }} <i class="mono mut">({{ cd.b_person?.slug }})</i> — <span class="mono mut">{{ cd.reason }}</span></span>
          <span class="cacts">
            <button type="button" class="btn sm" :disabled="busy === cd.id" @click="merge(cd, 'a')">{{ t('Fundir em A') }}</button>
            <button type="button" class="btn sm" :disabled="busy === cd.id" @click="merge(cd, 'b')">{{ t('Fundir em B') }}</button>
            <button type="button" class="btn line sm" :disabled="busy === cd.id" @click="dismiss(cd)">{{ t('Não são a mesma') }}</button>
          </span>
        </li>
      </ol>
    </section>
    <p v-if="toast" class="toast mono" role="status">{{ toast }}</p>
  </section>
</template>

<script setup lang="ts">
const { t } = useLocale()
const ST = ['pending', 'approved', 'hidden', 'rejected'] as const
const LBL: Record<string, string> = { pending: 'Pendentes', approved: 'Aprovados', hidden: 'Ocultos', rejected: 'Rejeitados' }
const st = ref<(typeof ST)[number]>('pending')
const rows = ref<any[]>([]), cands = ref<any[]>([]), busy = ref(''), err = ref(''), toast = ref('')
const claim = reactive<Record<string, string>>({})
const rank = reactive<Record<string, string | number>>({})
const proj = reactive<Record<string, string>>({})
function projectsPayload(p: any): { projects?: any[] } {
  const raw = (proj[p.id] ?? '').trim()
  const before = JSON.stringify(p.projects || [])
  if (!raw) return before === '[]' ? {} : { projects: [] }
  if (raw === before) return {}
  try { const v = JSON.parse(raw); return Array.isArray(v) ? { projects: v } : {} } catch { return {} }
}
const say = (m: string) => { toast.value = m; setTimeout(() => { if (toast.value === m) toast.value = '' }, 3500) }

async function load() {
  err.value = ''
  try {
    const r = await vulcanApi<{ people: any[] }>('/admin/people?status=' + st.value)
    rows.value = r.people || []
    for (const p of rows.value) { rank[p.id] = p.featured_rank ?? ''; proj[p.id] = JSON.stringify(p.projects || []) }
    for (const p of rows.value) claim[p.id] = p.claimed_by || ''
  } catch (e: any) { err.value = e?.response?.status === 503 ? t('Painel indisponível no momento (API fora do ar). Tente de novo em instantes.') : t('Não foi possível carregar.') }
  try { cands.value = (await vulcanApi<{ candidates: any[] }>('/admin/people-candidates')).candidates || [] } catch { cands.value = [] }
}
async function save(p: any, status?: string) {
  busy.value = p.id
  try {
    await vulcanApi('/admin/people', { method: 'POST', body: { id: p.id, ...(status ? { status } : {}), ...(claim[p.id] !== (p.claimed_by || '') ? { claimed_by: claim[p.id] || null } : {}), ...(rank[p.id] !== undefined && String(rank[p.id]) !== String(p.featured_rank ?? '') ? { featured_rank: rank[p.id] === '' || rank[p.id] === undefined ? null : Number(rank[p.id]) } : {}), ...projectsPayload(p) } })
    say(t('Salvo.')); await load()
  } catch { say(t('Não foi possível salvar.')) }
  busy.value = ''
}
async function merge(cd: any, into: 'a' | 'b') {
  busy.value = cd.id
  const keep = into === 'a' ? cd.a : cd.b, drop = into === 'a' ? cd.b : cd.a
  try { await vulcanApi('/admin/people/merge', { method: 'POST', body: { keep, drop } }); say(t('Perfis fundidos.')); await load() }
  catch { say(t('Não foi possível fundir.')) }
  busy.value = ''
}
async function dismiss(cd: any) {
  busy.value = cd.id
  try { await vulcanApi(`/admin/people-candidates/${cd.id}/dismiss`, { method: 'POST', body: {} }); await load() } catch { say(t('Não foi possível salvar.')) }
  busy.value = ''
}
onMounted(load)
</script>

<style scoped>
.pa { display: grid; gap: 1rem }
.pa-top { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between }
.pa-top h2 { margin: 0; font-size: clamp(1.8rem, 4vw, 2.6rem) }
.seg { display: inline-flex; border: 1px solid var(--hair); border-radius: 99px; overflow: hidden }
.seg button { border: 0; background: transparent; color: inherit; font: inherit; font-size: 12px; padding: .5rem .9rem; cursor: pointer } .seg button.on { background: var(--ink); color: var(--bg) }
.plist { list-style: none; margin: 0; padding: 0; display: grid; gap: 1rem }
.pcard { border: 1px solid var(--hair); border-radius: var(--r); padding: 1rem 1.2rem; display: grid; gap: .8rem }
.pb .k { font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase; opacity: .6; margin: 0 0 .3rem }
.ti { margin: 0 0 .3rem; font-size: 1.5rem } .tx { margin: 0 0 .5rem; opacity: .85 }
.claim { display: flex; flex-wrap: wrap; gap: .6rem; align-items: center; font-size: 11px; text-transform: uppercase; letter-spacing: .06em }
.claim input { font: inherit; min-height: 38px; padding: 0 .7rem; border: 1px solid var(--hair); border-radius: 8px; background: var(--bg); color: var(--ink) }
.acts { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center }
.acts .btn { text-decoration: none }
.cands { border-top: 1px solid var(--hair); padding-top: 1rem }
.cands h3 { font-size: 11px; letter-spacing: .12em; text-transform: uppercase; opacity: .7 }
.cands ol { list-style: none; margin: 0; padding: 0; display: grid; gap: .6rem }
.crow { display: flex; flex-wrap: wrap; gap: .5rem 1rem; align-items: center; justify-content: space-between }
.cacts { display: flex; flex-wrap: wrap; gap: .4rem }
.warn { color: var(--lava) } .toast { color: var(--accent-2) } .small { font-size: 11px } .mut { opacity: .6 }
</style>
