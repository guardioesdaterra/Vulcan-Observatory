<template>
  <div class="pe">
    <form v-if="!sent" class="pe-f" @submit.prevent>
      <p class="mono mut small">{{ t('Altere só o que precisa. O que você não mexer fica como está, e a sugestão mostra apenas as diferenças.') }}</p>
      <label class="fld"><span class="mono">{{ t('Nome') }}</span><input v-model.trim="f.name" maxlength="160" required /></label>
      <div class="two">
        <label class="fld"><span class="mono">{{ t('Tipo') }}</span><select v-model="f.kind"><option v-for="(l, k) in KIND_LABEL" :key="k" :value="k">{{ t(l) }}</option></select></label>
        <label class="fld"><span class="mono">{{ t('Cidade') }}</span><input v-model.trim="f.city" maxlength="120" list="pe-cities" /><datalist id="pe-cities"><option v-for="c in CITIES" :key="c" :value="c" /></datalist></label>
      </div>
      <label class="fld"><span class="mono">{{ t('Descrição') }} <em>{{ f.description.length }}/2000</em></span><textarea v-model="f.description" rows="6" maxlength="2000" /></label>
      <label class="fld"><span class="mono">{{ t('Site') }} (https)</span><input v-model.trim="f.url" type="url" maxlength="500" placeholder="https://" /></label>
      <div v-if="!isAgentKind" class="two">
        <label class="fld"><span class="mono">{{ t('Latitude') }}</span><input v-model="f.lat" inputmode="decimal" placeholder="-21.78" /></label>
        <label class="fld"><span class="mono">{{ t('Longitude') }}</span><input v-model="f.lon" inputmode="decimal" placeholder="-46.56" /></label>
      </div>
      <h3 class="mono sub">{{ t('Informações da comunidade') }}</h3>
      <template v-for="c in communityFields" :key="c.k">
        <div v-if="c.multi" class="fld">
          <span class="mono">{{ t(c.l) }}</span>
          <div v-for="(item, i) in multiList(c.k)" :key="i" class="mrow">
            <input v-model.trim="multiList(c.k)[i]" :maxlength="c.max" :placeholder="c.ph" />
            <button type="button" class="mx" :aria-label="t('Remover')" :title="t('Remover')" @click="multiRemove(c.k, i)">×</button>
          </div>
          <button type="button" class="madd mono" @click="multiAdd(c.k)">+ {{ t('adicionar') }}</button>
        </div>
        <label v-else class="fld"><span class="mono">{{ t(c.l) }}</span><input v-model.trim="f.community[c.k]" :maxlength="c.max" :placeholder="c.ph" /></label>
      </template>
      <p class="mono mut small">{{ t('Texto simples. HTML e scripts são removidos.') }}</p>
      <div class="sum" aria-live="polite">
        <h3 class="mono sub">{{ t('O que será sugerido') }}</h3>
        <p v-if="!rows.length" class="mono mut small">{{ t('Nenhuma diferença ainda.') }}</p>
        <ul v-else><li v-for="r in rows" :key="r.k"><b class="mono">{{ t(FIELD_LABEL[r.k] || r.k) }}</b><s>{{ r.from || '—' }}</s><span>{{ r.to || t('(vazio)') }}</span></li></ul>
      </div>
    </form>
    <SuggestSend :body="body" :disabled="!rows.length" @sent="sent = true" />
  </div>
</template>

<script setup lang="ts">
import type { Place } from '~/composables/usePlaces'
import { KIND_LABEL, FIELD_LABEL, COMMUNITY_FIELDS, COMMUNITY_MULTI, communityOf, listOf, type FieldChanges } from '~/composables/placePage'
import { CITIES } from '~/composables/useEntities'
// Edit form for a place page. It builds a DIFF (only the fields that differ) and sends it as a suggestion. Nothing is applied here.
const props = defineProps<{ place: Place; community?: Record<string, string> }>()
const { t } = useLocale()
const sent = ref(false)
const c0 = communityOf(props.place)
// Multi fields (site links, Instagrams, phones) are edited as a list with "+ adicionar"; everything else stays a single input.
const f = reactive({ name: props.place.name, kind: props.place.kind, city: props.place.city || '', description: props.place.description || '', url: props.place.url || '', lat: props.place.lat == null ? '' : String(props.place.lat), lon: props.place.lon == null ? '' : String(props.place.lon), community: Object.fromEntries(COMMUNITY_FIELDS.map((c) => [c.k, COMMUNITY_MULTI.has(c.k) ? listOf(c0[c.k]) : (c0[c.k] || '')])) as Record<string, any> })
const multiList = (k: string): string[] => (Array.isArray(f.community[k]) ? f.community[k] : (f.community[k] = []))
const multiAdd = (k: string) => multiList(k).push('')
const multiRemove = (k: string, i: number) => multiList(k).splice(i, 1)
// Venue-only fields (directions, opening hours, accessibility, address, coordinates) do not apply to a person profile.
const VENUE_FIELDS = ['endereco', 'horario', 'acessibilidade', 'como_chegar']
const isAgentKind = computed(() => f.kind === 'agente_cultural')
const communityFields = computed(() => isAgentKind.value ? COMMUNITY_FIELDS.filter((c) => !VENUE_FIELDS.includes(c.k)) : COMMUNITY_FIELDS)
const nz = (v: unknown) => (v === '' || v === undefined ? null : v)
const changes = computed<FieldChanges>(() => {
  const ch: FieldChanges = {}, p = props.place
  if (f.name !== p.name) ch.name = f.name
  if (f.kind !== p.kind) ch.kind = f.kind
  if (nz(f.city) !== nz(p.city)) ch.city = f.city || null
  if (nz(f.description) !== nz(p.description)) ch.description = f.description || null
  if (nz(f.url) !== nz(p.url)) ch.url = f.url || null
  const lat = f.lat === '' ? null : Number(f.lat), lon = f.lon === '' ? null : Number(f.lon)
  if (lat !== (p.lat ?? null)) ch.lat = lat as any
  if (lon !== (p.lon ?? null)) ch.lon = lon as any
  const cc: Record<string, string | string[] | null> = {}
  for (const c of COMMUNITY_FIELDS) {
    if (COMMUNITY_MULTI.has(c.k)) {
      const next = listOf(f.community[c.k]).map((s) => s.trim()).filter(Boolean), prev = listOf(c0[c.k])
      if (JSON.stringify(next) !== JSON.stringify(prev)) cc[c.k] = next.length ? next : null
    } else if ((f.community[c.k] || null) !== (c0[c.k] || null)) cc[c.k] = f.community[c.k] || null
  }
  if (Object.keys(cc).length) ch.community = cc
  return ch
})
const show = (v: unknown): string => (Array.isArray(v) ? v.join(', ') : String(v ?? ''))
const rows = computed(() => {
  const ch = changes.value, p = props.place as any, out: { k: string; from: string; to: string }[] = []
  for (const k of ['name', 'kind', 'city', 'description', 'url', 'lat', 'lon']) if (k in ch) out.push({ k, from: String(p[k] ?? ''), to: String((ch as any)[k] ?? '') })
  for (const [k, v] of Object.entries(ch.community || {})) out.push({ k: 'community.' + k, from: show(c0[k]), to: show(v) })
  return out
})
const body = () => ({ place_id: props.place.id, kind: 'fields', changes: changes.value })
</script>

<style scoped>
.pe { display:grid; gap:1.4rem }
.pe-f { display:grid; gap:1rem }
.two { display:grid; grid-template-columns:1fr 1fr; gap:.8rem } @media (max-width:560px) { .two { grid-template-columns:1fr } }
.fld { display:grid; gap:.4rem } .fld .mono { font-size:0.8125rem; text-transform:uppercase; letter-spacing:.08em; display:flex; justify-content:space-between } .fld em { font-style:normal; opacity:.6 }
.fld input, .fld select, .fld textarea { width:100%; box-sizing:border-box; font:inherit; color:var(--ink); background:var(--bg); border:1.5px solid color-mix(in srgb,var(--ink) 18%,transparent); border-radius:16px; padding:.75rem 1rem; min-height:44px }
.fld input:focus, .fld select:focus, .fld textarea:focus { outline:0; border-color:var(--acc); box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 22%,transparent) }
.mrow { display:grid; grid-template-columns:1fr 44px; gap:.5rem; align-items:center } .mrow + .mrow { margin-top:.5rem }
.mx { width:44px; min-height:44px; border-radius:14px; border:1.5px solid color-mix(in srgb,var(--ink) 18%,transparent); background:var(--bg); color:var(--mut); font-size:1.2rem; line-height:1; cursor:pointer } .mx:hover { color:var(--ink); border-color:var(--ink) }
.madd { justify-self:start; margin-top:.5rem; min-height:44px; padding:.5rem 1rem; border-radius:999px; border:1.5px dashed color-mix(in srgb,var(--ink) 30%,transparent); background:transparent; color:var(--acc-t); font-size:0.8125rem; letter-spacing:.08em; text-transform:uppercase; cursor:pointer } .madd:hover { border-color:var(--acc); color:var(--acc) }
.sub { margin:.6rem 0 0; font-size:0.8125rem; letter-spacing:.12em; text-transform:uppercase; color:var(--acc-t) }
.sum { border:1px solid var(--hair); border-radius:20px; padding:1rem; background:var(--surface) } .sum ul { list-style:none; margin:.6rem 0 0; padding:0; display:grid; gap:.5rem } .sum li { display:grid; gap:.15rem; font-size:0.875rem } .sum s { color:var(--mut); overflow-wrap:anywhere } .sum li span { overflow-wrap:anywhere }
.mut { color:var(--mut) } .small { font-size:0.8125rem }
</style>
