<template>
  <article class="pv" :class="{ compact }" :aria-labelledby="hid">
    <header v-if="editorialAgent" class="pa-head" :class="{ 'pa-with-photo': coverSrc && !brokenCover }">
      <div class="pa-copy">
        <p class="pv-kick mono"><span>{{ t(KIND_LABEL[place.kind] || 'Lugar') }}</span><template v-if="place.city"> · <span>{{ cityLabel(place.city) }}</span></template><b v-if="place.verified" class="pv-ok">{{ t('Verificado') }}</b></p>
        <h1 :id="hid" class="display pv-title">{{ place.name }}</h1>
        <p v-if="place.description" class="pv-desc pa-bio">{{ place.description }}</p>
        <p v-if="comi" class="pv-com"><NuxtLink to="/evento-12-dez" class="mono">{{ t('Comitiva do Vulcão') }} · 12/12</NuxtLink><span v-if="comRole" class="mut small"> · {{ comRole }}</span></p>
        <div v-if="site || ig || $slots.actions" class="pa-actions">
          <a v-if="site" :href="site" class="btn line" target="_blank" rel="noopener noreferrer nofollow">{{ locale === 'en' ? 'Visit public profile' : 'Ver perfil público' }}</a>
          <a v-if="ig && ig !== site" :href="ig" class="btn line" target="_blank" rel="noopener noreferrer nofollow">Instagram</a>
          <slot name="actions" />
        </div>
      </div>
      <figure v-if="coverSrc && !brokenCover" class="pa-portrait">
        <img :src="coverSrc" :alt="t('Foto de') + ' ' + place.name" decoding="async" @error="brokenCover = true" />
        <figcaption v-if="coverCredit.text || coverCredit.url" class="mono small mut">
          {{ coverCredit.text }}<template v-if="coverCredit.url"><template v-if="coverCredit.text"> · </template><a :href="coverCredit.url" target="_blank" rel="noopener noreferrer">{{ t('perfil de origem') }}</a></template>
        </figcaption>
      </figure>
    </header>
    <header v-else class="pv-head">
      <p class="pv-kick mono"><span :class="{ chg: has('kind') }">{{ t(KIND_LABEL[place.kind] || 'Lugar') }}</span><template v-if="place.city"> · <span :class="{ chg: has('city') }">{{ cityLabel(place.city) }}</span></template><b v-if="place.verified" class="pv-ok">{{ t('Verificado') }}</b></p>
      <div class="pv-titlerow">
        <h1 :id="hid" class="display pv-title" :class="{ chg: has('name') }">{{ place.name }}</h1>
        <slot name="actions" />
      </div>
      <p v-if="comi" class="pv-com"><NuxtLink to="/evento-12-dez" class="mono">{{ t('Comitiva do Vulcão') }} · 12/12</NuxtLink><span v-if="comRole" class="mut small"> · {{ comRole }}</span></p>
    </header>

    <figure v-if="!editorialAgent && coverSrc" class="pv-cover">
      <img :src="coverSrc" :alt="t('Foto de') + ' ' + place.name" loading="lazy" @error="hideImg" />
      <figcaption v-if="coverCredit.text" class="mono small mut">
        {{ coverCredit.text }}<template v-if="coverCredit.url"> · <a :href="coverCredit.url" target="_blank" rel="noopener noreferrer">{{ t('perfil de origem') }}</a></template>
      </figcaption>
    </figure>

    <div v-if="doc" class="pv-canvas"><LayoutPreview :doc="doc" :bp="bp" :label="t('Página montada no editor visual')" /></div>

    <section v-if="!editorialAgent && (place.description || has('description'))" class="pv-s">
      <h2 class="mono pv-h">{{ t('Sobre') }}</h2>
      <p v-if="place.description" class="pv-desc" :class="{ chg: has('description') }">{{ place.description }}</p>
      <p v-else class="mono mut" :class="{ chg: has('description') }">{{ t('Descrição removida') }}</p>
    </section>

    <section v-if="!editorialAgent || hasAgentDetails" class="pv-s">
      <h2 class="mono pv-h">{{ t('Dados') }}</h2>
      <dl class="pv-dl">
        <div v-if="!editorialAgent" :class="{ chg: has('kind') }"><dt class="mono">{{ t('Tipo') }}</dt><dd>{{ t(KIND_LABEL[place.kind] || 'Lugar') }}</dd></div>
        <div v-if="aliases.length"><dt class="mono">{{ t('Também chamado') }}</dt><dd>{{ aliases.join(', ') }}</dd></div>
        <div v-if="!editorialAgent && (place.city || has('city'))" :class="{ chg: has('city') }"><dt class="mono">{{ t('Cidade') }}</dt><dd>{{ place.city || '—' }}</dd></div>
        <div v-if="!editorialAgent && (address || has('community.endereco'))" :class="{ chg: has('community.endereco') }"><dt class="mono">{{ t('Endereço') }}</dt><dd>{{ address || '—' }}<span v-if="!com.endereco && geo?.address_source === 'osm_reverse'" class="mono mut small"> · {{ t('estimado pelo mapa') }}</span></dd></div>
        <div v-if="!editorialAgent && geoBairro"><dt class="mono">{{ t('Bairro') }}</dt><dd>{{ geoBairro }}</dd></div>
        <div v-if="!editorialAgent && geo?.cep"><dt class="mono">CEP</dt><dd>{{ geo.cep }}</dd></div>
        <div v-if="!editorialAgent && place.lat != null && place.lon != null" :class="{ chg: has('lat') || has('lon') }"><dt class="mono">{{ t('Coordenadas') }}</dt><dd>{{ place.lat }}, {{ place.lon }} <a v-if="osmHref" :href="osmHref" target="_blank" rel="noopener noreferrer" class="mono small">{{ t('abrir no mapa') }}</a></dd></div>
        <div v-else-if="!editorialAgent && (has('lat') || has('lon'))" class="chg"><dt class="mono">{{ t('Coordenadas') }}</dt><dd>—</dd></div>
        <div v-if="!editorialAgent && (site || has('url'))" :class="{ chg: has('url') }"><dt class="mono">{{ t('Site') }}</dt><dd><a v-if="site" :href="site" target="_blank" rel="noopener noreferrer nofollow">{{ host(site) }}</a><template v-else>—</template></dd></div>
        <div v-if="!editorialAgent && (com.horario || has('community.horario'))" :class="{ chg: has('community.horario') }"><dt class="mono">{{ t('Horário') }}</dt><dd>{{ com.horario || '—' }}</dd></div>
        <div v-if="tels.length || has('community.telefone')" :class="{ chg: has('community.telefone') }"><dt class="mono">{{ t('Telefone') }}</dt><dd><template v-if="tels.length"><template v-for="(p, i) in tels" :key="i"><a v-if="telDigits(p)" :href="'tel:' + telDigits(p)">{{ p }}</a><template v-else>{{ p }}</template><br v-if="i < tels.length - 1" /></template></template><template v-else>—</template></dd></div>
        <div v-if="(!editorialAgent || !ig) && (igs.length || has('community.instagram'))" :class="{ chg: has('community.instagram') }"><dt class="mono">Instagram</dt><dd><template v-if="igs.length"><template v-for="(h, i) in igs" :key="i"><a v-if="igUrl(h)" :href="igUrl(h)" target="_blank" rel="noopener noreferrer nofollow">{{ h }}</a><template v-else>{{ h }}</template><br v-if="i < igs.length - 1" /></template></template><template v-else>—</template></dd></div>
        <div v-if="links.length || has('community.links')" :class="{ chg: has('community.links') }"><dt class="mono">{{ t('Links') }}</dt><dd><template v-if="links.length"><template v-for="(u, i) in links" :key="i"><a :href="u" target="_blank" rel="noopener noreferrer nofollow">{{ host(u) }}</a><br v-if="i < links.length - 1" /></template></template><template v-else>—</template></dd></div>
        <div v-if="!editorialAgent && (com.acessibilidade || has('community.acessibilidade'))" :class="{ chg: has('community.acessibilidade') }"><dt class="mono">{{ t('Acessibilidade') }}</dt><dd>{{ com.acessibilidade || '—' }}</dd></div>
        <div v-if="!editorialAgent && (com.como_chegar || has('community.como_chegar'))" :class="{ chg: has('community.como_chegar') }"><dt class="mono">{{ t('Como chegar') }}</dt><dd>{{ com.como_chegar || '—' }}</dd></div>
        <div v-if="com.atividades || has('community.atividades')" :class="{ chg: has('community.atividades') }"><dt class="mono">{{ t('Atividades') }}</dt><dd>{{ com.atividades || '—' }}</dd></div>
      </dl>
    </section>

    <section v-if="map && !compact && !editorialAgent" class="pv-s">
      <h2 class="mono pv-h">{{ t('No mapa') }}</h2>
      <iframe class="pv-map" :src="map" :title="t('Mapa do local')" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer" loading="lazy" />
      <p class="mono mut small">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a></p>
    </section>

    <section v-if="place.sources?.length" class="pv-s">
      <h2 class="mono pv-h">{{ t('Fontes') }}</h2>
      <ul class="pv-src">
        <li v-for="(s, i) in place.sources" :key="i">
          <b>{{ t(SYSTEM_LABEL[s.system] || s.system) }}</b>
          <a v-if="safeHttp(s.url)" :href="safeHttp(s.url)" target="_blank" rel="noopener noreferrer nofollow" class="mono small">{{ host(safeHttp(s.url)) }}</a>
          <span v-if="s.license" class="mono mut small">{{ s.license }}</span>
          <span v-if="s.collected_at" class="mono mut small">{{ t('coletado em') }} {{ day(s.collected_at) }}</span>
        </li>
      </ul>
    </section>

    <section v-if="!compact" class="pv-s">
      <h2 class="mono pv-h">{{ t('Registro') }}</h2>
      <p class="mono mut small"><template v-if="place.audit === 'reviewed'">{{ t('Revisado pela equipe') }} · </template>{{ t('atualizado em') }} {{ day(place.updated_at) }}</p>
      <details v-if="raw.length" class="pv-raw">
        <summary class="mono small">{{ t('Dados da fonte') }} ({{ raw.length }})</summary>
        <dl class="pv-dl raw"><div v-for="r in raw" :key="r.k"><dt class="mono">{{ r.k }}</dt><dd>{{ r.v }}</dd></div></dl>
      </details>
    </section>
    <slot />
  </article>
</template>

<script setup lang="ts">
import type { Place } from '~/composables/usePlaces'
import { KIND_LABEL, SYSTEM_LABEL, communityOf, listOf, safeHttp, igUrl, telDigits, osmEmbed, osmLink, flatTags, type PlaceGeo } from '~/composables/placePage'
import { isEmptyDoc, type LayoutDoc } from '~/composables/layoutDoc'
// One place, rendered from data only: every value goes through text interpolation (escaped), links are rebuilt from validated parts.
// Used by the public page and, twice (before / after), by the admin review screen. `changed` highlights the fields of a suggestion.
const props = withDefaults(defineProps<{ place: Place; geo?: PlaceGeo; layout?: LayoutDoc | null; changed?: string[]; compact?: boolean; editorialAgent?: boolean; bp?: 'auto' | 'd' | 'm'; hid?: string }>(), { geo: null, layout: null, changed: () => [], compact: false, bp: 'auto', hid: 'pv-title' })
const { t, locale } = useLocale()
const has = (k: string) => props.changed.includes(k)
const coverSrc = computed(() => { const c = (props.place as any).cover; return mediaUrl(typeof c === 'string' ? c : null) })
const brokenCover = ref(false)
watch(coverSrc, () => { brokenCover.value = false })
const { placeById: comitivaPlaces } = useComitiva()
const comi = computed(() => comitivaPlaces.value.get(props.place.id) ?? null)
const comRole = computed(() => (comi.value ? (locale.value === 'en' ? comi.value.role_en : comi.value.role_pt) : ''))
const coverCredit = computed(() => {
  const raw = String((props.place as any).cover_credit || '')
  const parts = raw.split('\n').map((x) => x.trim()).filter(Boolean)
  const url = parts.find((x) => /^https?:\/\//.test(x)) || ''
  const text = parts.filter((x) => x !== url).join(' · ')
  return { text, url }
})
const com = computed(() => communityOf(props.place))
const doc = computed(() => (props.layout && !isEmptyDoc(props.layout) ? props.layout : null))
const address = computed(() => com.value.endereco || props.geo?.endereco || '')
const geoBairro = computed(() => (props.geo && props.geo.bairro ? props.geo.bairro : ''))
const site = computed(() => safeHttp(props.place.url))
const tels = computed(() => listOf(com.value.telefone))
const igs = computed(() => listOf(com.value.instagram))
const links = computed(() => listOf(com.value.links).map((u) => safeHttp(u)).filter(Boolean))
const ig = computed(() => igUrl(igs.value[0]))
const map = computed(() => osmEmbed(props.place.lat, props.place.lon))
const osmHref = computed(() => osmLink(props.place.lat, props.place.lon))
const raw = computed(() => flatTags(props.place.tags))
const aliases = computed(() => { const a = (props.place.tags as any)?.aliases; return Array.isArray(a) ? a.filter((x: unknown) => typeof x === 'string' && x).slice(0, 5) : [] })
const hasAgentDetails = computed(() => !!(aliases.value.length || com.value.telefone || (com.value.instagram && !ig.value) || com.value.atividades))
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }
const day = (s?: string) => { try { return new Date(String(s)).toLocaleDateString(useLocale().locale.value === 'en' ? 'en-GB' : 'pt-BR') } catch { return '' } }
</script>

<style scoped>
.pv { display:grid; gap:clamp(1.4rem,3vw,2.4rem); min-width:0 }
.pv-kick { margin:0 0 .8rem; display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; font-size:0.8125rem; text-transform:uppercase; letter-spacing:.1em; color:var(--acc-t) }
.pv-ok { margin-left:.6rem; padding:3px 10px; border-radius:99px; border:1px solid var(--accent-2); color:var(--accent-2); font-weight:500 }
.pv-titlerow { display:flex; gap:1rem; align-items:flex-start; justify-content:space-between }
.pv-title { margin:0; font-size:clamp(2.6rem,8vw,6.5rem); line-height:.95; overflow-wrap:anywhere }
.compact .pv-title { font-size:clamp(1.8rem,3vw,2.6rem) }
.pv-canvas { border-radius:var(--r,28px); overflow:hidden }
.pv-s { display:grid; gap:.8rem; min-width:0 }
.pv-h { margin:0; font-size:0.8125rem; letter-spacing:.14em; text-transform:uppercase; color:var(--mut); display:flex; gap:.8rem; align-items:center } .pv-h::after { content:''; flex:1; height:1px; background:var(--hair) }
.pv-desc { margin:0; max-width:68ch; font-size:1.08rem; line-height:1.65; white-space:pre-line; overflow-wrap:anywhere }
.pv-dl { margin:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr)); gap:.7rem }
.compact .pv-dl { grid-template-columns:1fr }
.pv-dl > div { padding:.8rem 1rem; border:1px solid var(--hair); border-radius:18px; background:var(--surface); min-width:0 }
.pv-dl dt { font-size:0.7812rem; text-transform:uppercase; letter-spacing:.1em; color:var(--mut); margin-bottom:.25rem }
.pv-dl dd { margin:0; overflow-wrap:anywhere; line-height:1.4 } .pv-dl a { color:var(--acc-t) }
.pv-dl.raw > div { padding:.5rem .8rem } .pv-dl.raw dd { font-size:0.8125rem }
.pv-map { width:100%; height:clamp(220px,36vw,360px); border:1px solid var(--hair); border-radius:22px; display:block; background:var(--surface) }
.pv-src { list-style:none; margin:0; padding:0; display:grid; gap:.5rem } .pv-src li { display:flex; flex-wrap:wrap; gap:.4rem .9rem; align-items:baseline; padding:.7rem 1rem; border:1px solid var(--hair); border-radius:16px; background:var(--surface) }
.pv-raw { border:1px solid var(--hair); border-radius:18px; padding:.7rem 1rem } .pv-raw summary { cursor:pointer } .pv-raw[open] summary { margin-bottom:.8rem }
.mut { color:var(--mut) } .small { font-size:0.8125rem }
.chg { background:color-mix(in srgb,var(--acc) 20%,transparent); outline:2px solid color-mix(in srgb,var(--acc) 55%,transparent); outline-offset:2px; border-radius:6px }
.pv-dl > div.chg { border-radius:18px; outline-offset:-2px; background:color-mix(in srgb,var(--acc) 14%,var(--surface)) }
</style>
<style scoped>
.pv-cover { margin: 14px 0 4px; }
.pv-com { margin: .4rem 0 0; } .pv-com a { color: var(--acc-t); text-decoration: none; border-bottom: 1px solid currentColor; padding-bottom: 4px; }
.pv-cover img { width: 100%; max-height: 420px; object-fit: cover; border-radius: 12px; display: block; }
.pv-cover figcaption { margin-top: 6px; }
</style>

<style scoped>
.pa-head { display: grid; gap: clamp(1rem, 4vw, 3rem); align-items: start; min-width: 0; padding-bottom: clamp(1.25rem, 3vw, 2rem); border-bottom: 1px solid var(--hair) }
.pa-with-photo { grid-template-columns: minmax(0, 1.45fr) minmax(0, .72fr) }
.pa-copy { min-width: 0; display: grid; gap: clamp(.7rem, 2vw, 1rem); align-content: start }
.pa-copy .pv-kick, .pa-copy .pv-com { margin: 0 }
.pa-copy .pv-title { font-size: clamp(2.6rem, 7vw, 5.8rem) }
.pa-copy .pa-bio { line-height: 1.55; max-width: 57ch }
.pa-actions { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem }
.pa-portrait { margin: 0; min-width: 0; max-width: 340px; justify-self: end; width: 100% }
.pa-portrait img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; object-position: center; background: var(--surface); border: 1px solid var(--hair); border-radius: clamp(18px, 3vw, 28px) }
.pa-portrait figcaption { margin-top: .65rem; overflow-wrap: anywhere }
@media (max-width: 650px) { .pa-with-photo { grid-template-columns: 1fr } .pa-portrait { justify-self: start; width: min(78%, 280px) } }
</style>
