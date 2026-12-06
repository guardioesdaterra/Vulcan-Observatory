<template>
  <div class="pa">
    <p v-if="offline" class="mono warn">{{ t('Base de dados ainda não conectada (Supabase). Tente de novo depois da configuração.') }}</p>
    <template v-else>
      <ul v-if="stats" class="stats mono">
        <li><b>{{ stats.total }}</b>{{ t('registros') }}</li>
        <li><b>{{ stats.audit?.unreviewed || 0 }}</b>{{ t('por auditar') }}</li>
        <li><b>{{ stats.status?.pending || 0 }}</b>{{ t('pendentes') }}</li>
        <li><b>{{ stats.open_candidates }}</b>{{ t('duplicados a decidir') }}</li>
        <li><b>{{ stats.scope?.plateau || 0 }}</b>{{ t('no planalto') }}</li>
      </ul>
      <nav class="sub mono">
        <button v-for="v in VIEWS" :key="v.k" type="button" :class="{ on: view === v.k }" @click="setView(v.k)">{{ t(v.l) }}</button>
      </nav>

      <!-- duplicates -->
      <div v-if="view === 'dup'">
        <p v-if="!cands.length" class="mono mut">{{ t('Nenhum duplicado em aberto.') }}</p>
        <article v-for="c in cands" :key="c.id" class="cand">
          <p class="mono mut small">{{ c.reason }}<span v-if="c.distance_m != null"> · {{ c.distance_m }} m</span></p>
          <div class="pair">
            <div v-for="(p, side) in [c.pa, c.pb]" :key="p?.id" class="side">
              <b>{{ p?.name }}</b>
              <span class="mono small mut">{{ KIND[p?.kind] || p?.kind }} · {{ p?.city || t('sem município') }} · {{ p?.status }}</span>
              <a v-if="p?.url" :href="p.url" target="_blank" rel="noopener" class="mono small">{{ host(p.url) }}</a>
              <span class="mono small mut">{{ (p?.sources || []).map((s: any) => s.system).join(', ') }}</span>
              <button class="btn" type="button" @click="merge(c, side === 0 ? c.pa.id : c.pb.id, side === 0 ? c.pb.id : c.pa.id)">{{ t('Manter este e mesclar o outro') }}</button>
            </div>
          </div>
          <button class="btn line" type="button" @click="dismiss(c)">{{ t('Não é duplicado') }}</button>
        </article>
      </div>

      <!-- history -->
      <ul v-else-if="view === 'hist'" class="hist mono small">
        <li v-for="a in hist" :key="a.id"><span class="mut">{{ (a.ts || '').slice(0, 19).replace('T', ' ') }}</span> {{ a.action }} <span class="mut">{{ a.actor }}</span> <span v-if="a.place_id" class="mut">{{ a.place_id.slice(0, 8) }}</span></li>
      </ul>

      <!-- places table -->
      <div v-else>
        <form class="filters" @submit.prevent="load(0)">
          <input v-model.trim="f.q" type="search" :placeholder="t('Buscar por nome')" />
          <select v-model="f.kind"><option value="">{{ t('Todos os tipos') }}</option><option v-for="(l, k) in KIND" :key="k" :value="k">{{ l }}</option></select>
          <select v-model="f.city"><option value="">{{ t('Todas as cidades') }}</option><option value="_none">{{ t('Sem município') }}</option><option v-for="c in CITIES" :key="c" :value="c">{{ c }}</option></select>
          <select v-model="f.scope"><option value="">{{ t('Qualquer área') }}</option><option value="plateau">{{ t('Planalto') }}</option><option value="outside">{{ t('Fora do planalto') }}</option></select>
          <select v-model="f.source"><option value="">{{ t('Qualquer fonte') }}</option><option v-for="s in SOURCES" :key="s" :value="s">{{ s }}</option></select>
          <select v-model="f.status"><option value="">{{ t('Qualquer status') }}</option><option v-for="s in STATUS" :key="s" :value="s">{{ s }}</option></select>
          <select v-model="f.audit"><option value="">{{ t('Auditoria: todos') }}</option><option value="unreviewed">{{ t('Por auditar') }}</option><option value="reviewed">{{ t('Auditado') }}</option></select>
          <label class="mono small"><input v-model="f.conflict" type="checkbox" /> {{ t('só conflitos') }}</label>
          <button class="btn" type="submit">{{ t('Filtrar') }}</button>
        </form>
        <p class="mono small mut">{{ total }} {{ t('resultados') }} · {{ offset + 1 }}–{{ Math.min(offset + rows.length, total) }}</p>
        <ul class="rows2">
          <li v-for="r in rows" :key="r.id" :class="{ open: editing === r.id }">
            <div class="main">
              <b class="nm">{{ r.name }}</b>
              <span class="badge">{{ KIND[r.kind] || r.kind }}</span>
              <span class="badge" :class="r.status">{{ r.status }}</span>
              <span v-if="r.audit === 'reviewed'" class="badge ok">{{ t('auditado') }}</span>
              <span v-if="r.tags?.coord_conflict_m" class="badge warnb">{{ t('coordenadas divergem') }} {{ r.tags.coord_conflict_m }} m</span>
              <span v-if="r.tags?.city_conflict" class="badge warnb">{{ t('cidade diverge') }}</span>
              <span v-if="r.tags?.osm?.doubt" class="badge warnb" :title="r.tags.osm.doubt">{{ t('OSM duvidoso') }}: {{ r.tags.osm.doubt }}</span>
              <span v-else-if="r.tags?.osm?.osm_only" class="badge">{{ t('só OSM') }}</span>
              <span v-if="r.geo" class="badge" :class="{ warnb: r.geo.address_source === 'none' }">{{ r.geo.address_source === 'none' ? t('sem endereço (real)') : r.geo.address_source === 'osm_reverse' ? t('endereço pelo mapa (OSM)') : t('endereço da fonte') }}</span>
              <span class="mono small mut">{{ r.city || t('sem município') }} · {{ r.scope === 'plateau' ? t('planalto') : t('fora') }} · {{ r.origin }}</span>
            </div>
            <div class="meta mono small mut">
              <span v-for="(s, i) in r.sources || []" :key="i"><a v-if="s.url" :href="s.url" target="_blank" rel="noopener">{{ s.system }}</a><template v-else>{{ s.system }}</template><template v-if="s.license"> ({{ s.license }})</template></span>
              <span v-if="r.lat != null">{{ r.lat.toFixed(4) }}, {{ r.lon.toFixed(4) }}</span>
              <span v-if="r.geo?.endereco">{{ r.geo.endereco }}</span>
              <span v-if="r.contact">{{ t('contato') }}: {{ r.contact }}</span>
              <span v-if="r.reviewed_by">{{ r.reviewed_by }} · {{ (r.reviewed_at || '').slice(0, 10) }}</span>
            </div>
            <p v-if="r.description" class="small">{{ r.description }}</p>
            <div class="acts">
              <button v-if="r.status !== 'approved'" class="btn" type="button" @click="act(r, 'approve')">{{ t('Aprovar e publicar') }}</button>
              <button v-if="r.audit !== 'reviewed'" class="btn line" type="button" @click="act(r, 'review')">{{ t('Marcar como auditado') }}</button>
              <button v-if="r.status === 'approved'" class="btn line" type="button" @click="act(r, 'hide')">{{ t('Ocultar do site') }}</button>
              <button v-if="r.status === 'pending'" class="btn line" type="button" @click="act(r, 'reject')">{{ t('Recusar') }}</button>
              <button class="btn line" type="button" @click="startEdit(r)">{{ editing === r.id ? t('Fechar') : t('Editar') }}</button>
            </div>
            <form v-if="editing === r.id" class="edit" @submit.prevent="saveEdit(r)">
              <label>{{ t('Nome') }}<input v-model.trim="ed.name" required /></label>
              <label>{{ t('Tipo') }}<select v-model="ed.kind"><option v-for="(l, k) in KIND" :key="k" :value="k">{{ l }}</option></select></label>
              <label>{{ t('Cidade') }}<input v-model.trim="ed.city" list="pa-cities" /></label>
              <label>{{ t('Link') }}<input v-model.trim="ed.url" type="url" /></label>
              <label>{{ t('Latitude') }}<input v-model="ed.lat" inputmode="decimal" /></label>
              <label>{{ t('Longitude') }}<input v-model="ed.lon" inputmode="decimal" /></label>
              <label class="wide">{{ t('Descrição') }}<textarea v-model.trim="ed.description" rows="2" maxlength="1000" /></label>
              <label class="wide">{{ t('Nota da auditoria') }}<input v-model.trim="ed.review_note" /></label>
              <label class="mono small"><input v-model="ed.verified" type="checkbox" /> {{ t('verificado') }}</label>
              <label>{{ t('Destaque (ordem)') }}<input v-model="ed.featured_rank" type="number" min="0" step="1" :placeholder="t('vazio = ordem padrão')" /></label>
              <label class="wide">{{ t('Foto de capa (caminho ou URL)') }}<input v-model.trim="ed.cover" :placeholder="'/media/perfis/…'" /></label>
              <label class="wide">{{ t('Crédito da foto') }}<input v-model.trim="ed.cover_credit" /></label>
              <button class="btn" type="submit">{{ t('Salvar e marcar como auditado') }}</button>
              <p v-if="msg" class="mono small warn wide">{{ msg }}</p>
            </form>
          </li>
        </ul>
        <datalist id="pa-cities"><option v-for="c in CITIES" :key="c" :value="c" /></datalist>
        <div class="pager">
          <button class="btn line" type="button" :disabled="offset === 0" @click="load(Math.max(0, offset - LIMIT))">{{ t('Anterior') }}</button>
          <button class="btn line" type="button" :disabled="offset + LIMIT >= total" @click="load(offset + LIMIT)">{{ t('Próxima') }}</button>
        </div>
      </div>
      <p v-if="toast" class="toast mono small">{{ toast }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { CITIES } from '~/composables/useEntities'
const { t } = useLocale()
const api = async <T>(path: string, opts: any = {}): Promise<T> =>
  await vulcanApi<T>(path, opts)

const KIND: Record<string, string> = { agente_cultural: 'Agente cultural', espaco_cultural: 'Espaço cultural', ponto_turistico: 'Ponto turístico', nascente: 'Nascente', outro: 'Outro' }
const STATUS = ['pending', 'approved', 'rejected', 'hidden']
const SOURCES = ['mapa_cultura', 'floresta_ativista', 'OpenStreetMap', 'egmaps_db', 'formulario_publico', 'admin']
const VIEWS = [
  { k: 'pend', l: 'Fila de envios' }, { k: 'aud', l: 'Dados a auditar' }, { k: 'geo', l: 'Sem endereço (real)' }, { k: 'osm', l: 'OSM duvidosos' }, { k: 'all', l: 'Todos' }, { k: 'dup', l: 'Duplicados' }, { k: 'hist', l: 'Histórico' },
]
const LIMIT = 50
const view = ref('aud')
const offline = ref(false)
const stats = ref<any>(null)
const rows = ref<any[]>([]), total = ref(0), offset = ref(0)
const cands = ref<any[]>([]), hist = ref<any[]>([])
const f = reactive({ q: '', kind: '', city: '', scope: 'plateau', source: '', status: '', audit: 'unreviewed', conflict: false, geosrc: '', doubt: false })
const editing = ref(''), msg = ref(''), toast = ref('')
const ed = reactive<any>({})
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }
const say = (m: string) => { toast.value = m; setTimeout(() => { toast.value = '' }, 3500) }

async function loadStats() { try { stats.value = await api('/admin/places/stats') } catch (e: any) { if (e?.response?.status === 503) offline.value = true } }
async function load(off = 0) {
  offset.value = off
  const p = new URLSearchParams({ limit: String(LIMIT), offset: String(off) })
  for (const [k, v] of Object.entries(f)) if (v === true) p.set(k, '1'); else if (v) p.set(k, String(v))
  try { const r = await api<any>('/admin/places?' + p); rows.value = r.rows; total.value = r.total } catch (e: any) { if (e?.response?.status === 503) offline.value = true }
}
async function setView(v: string) {
  view.value = v; editing.value = ''
  if (v === 'pend') Object.assign(f, { status: 'pending', audit: '', scope: '', conflict: false, geosrc: '', doubt: false })
  else if (v === 'aud') Object.assign(f, { status: '', audit: 'unreviewed', scope: 'plateau', conflict: false, geosrc: '', doubt: false })
  else if (v === 'geo') Object.assign(f, { status: '', audit: '', scope: '', conflict: false, geosrc: 'none', doubt: false })
  else if (v === 'osm') Object.assign(f, { status: '', audit: '', scope: '', conflict: false, geosrc: '', doubt: true })
  else if (v === 'all') Object.assign(f, { status: '', audit: '', scope: '', conflict: false, geosrc: '', doubt: false })
  if (v === 'dup') { try { cands.value = (await api<any>('/admin/candidates')).rows } catch { cands.value = [] } }
  else if (v === 'hist') { try { hist.value = (await api<any>('/admin/place-audit')).rows } catch { hist.value = [] } }
  else await load(0)
}
async function act(r: any, a: string) {
  try {
    const out = await api<any>(`/admin/places/${r.id}/${a}`, { method: 'POST', body: {} })
    Object.assign(r, out); say(`${r.name}: ${a === 'approve' ? t('publicado') : a === 'hide' ? t('oculto') : a === 'reject' ? t('recusado') : t('auditado')}${out.mirror && out.mirror !== 'not_mirrored' ? ' · ' + out.mirror : ''}`)
    void loadStats()
  } catch { say(t('Não foi possível salvar.')) }
}
function startEdit(r: any) {
  if (editing.value === r.id) { editing.value = ''; return }
  editing.value = r.id; msg.value = ''
  Object.assign(ed, { name: r.name, kind: r.kind, city: r.city || '', url: r.url || '', lat: r.lat ?? '', lon: r.lon ?? '', description: r.description || '', review_note: r.review_note || '', verified: !!r.verified, featured_rank: r.featured_rank ?? '', cover: r.cover || '', cover_credit: (r.cover_credit || '').split('\n')[0] || '' })
}
async function saveEdit(r: any) {
  msg.value = ''
  try {
    const out = await api<any>(`/admin/places/${r.id}`, { method: 'PATCH', body: { ...ed } })
    Object.assign(r, out); editing.value = ''; say(t('Salvo e auditado.')); void loadStats()
  } catch (e: any) { msg.value = e?.response?._data?.error === 'bad_coords' ? t('Coordenadas inválidas.') : t('Não foi possível salvar.') }
}
async function merge(c: any, keep: string, drop: string) {
  try { await api('/admin/places/merge', { method: 'POST', body: { keep, drop } }); cands.value = cands.value.filter((x) => x.id !== c.id); say(t('Mesclado.')); void loadStats() } catch { say(t('Não foi possível mesclar.')) }
}
async function dismiss(c: any) {
  try { await api(`/admin/candidates/${c.id}/dismiss`, { method: 'POST', body: {} }); cands.value = cands.value.filter((x) => x.id !== c.id); void loadStats() } catch { say(t('Não foi possível salvar.')) }
}
onMounted(async () => { await loadStats(); if (!offline.value) await setView('aud') })
</script>

<style scoped>
.stats { display: flex; flex-wrap: wrap; gap: calc(var(--px)*5); list-style: none; padding: 0; margin: 0 0 calc(var(--px)*4); font-size: 12px; text-transform: uppercase }
.stats b { display: block; font-size: 1.8rem; font-weight: 400; color: var(--lava) }
.sub { display: flex; gap: calc(var(--px)*2); flex-wrap: wrap; margin-bottom: calc(var(--px)*4) }
.sub button { font: inherit; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; background: transparent; color: var(--ink); border: 1px solid var(--edge); padding: .45rem .8rem; cursor: pointer }
.sub button.on { background: var(--ink); color: var(--bg) }
.filters { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; margin-bottom: .8rem }
.filters input[type=search], .filters select { font: inherit; font-size: 13px; color: var(--ink); background: var(--bg); border: 1px solid var(--edge); padding: .45rem .6rem; border-radius: 0 }
.filters input[type=search] { min-width: 12rem }
.rows2 { list-style: none; padding: 0; margin: 0 }
.rows2 li { padding: .9rem 0; border-top: 1px solid var(--line); display: grid; gap: .4rem }
.main { display: flex; flex-wrap: wrap; gap: .5rem; align-items: baseline }
.nm { font-weight: 600 }
.meta { display: flex; flex-wrap: wrap; gap: .3rem 1rem }
.meta a { color: inherit }
.acts { display: flex; flex-wrap: wrap; gap: .4rem }
.badge.approved, .badge.ok { color: var(--accent-2) } .badge.pending { color: var(--lava) } .badge.rejected, .badge.hidden { opacity: .6 }
.badge.warnb { color: var(--lava); border-color: var(--lava) }
.edit { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .6rem; margin-top: .4rem; padding: .8rem; border: 1px dashed var(--edge) }
.edit label { display: grid; gap: .25rem; font-size: 12px }
.edit .wide { grid-column: 1 / -1 }
.edit input, .edit select, .edit textarea { font: inherit; color: var(--ink); background: var(--bg); border: 1px solid var(--edge); padding: .45rem .6rem; border-radius: 0 }
.cand { padding: 1rem 0; border-top: 1px solid var(--line); display: grid; gap: .6rem }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem }
.side { display: grid; gap: .3rem; align-content: start; padding: .8rem; border: 1px solid var(--edge) }
.hist { list-style: none; padding: 0; margin: 0; display: grid; gap: .3rem }
.pager { display: flex; gap: .5rem; margin-top: 1rem }
.toast { position: fixed; left: 50%; bottom: 1.2rem; transform: translateX(-50%); background: var(--ink); color: var(--bg); padding: .6rem 1rem; z-index: 50 }
.small { font-size: 12px } .mut { color: var(--mut, #8b8b8b) } .warn { color: var(--lava) }
@media (max-width: 700px) { .pair, .edit { grid-template-columns: 1fr } }
</style>
