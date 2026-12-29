<template>
  <main>
    <PageHead num="" :kicker="t('Pessoas')" :title="t('Pessoas')" :lede="t('Perfis de quem faz cultura, ciência e ativismo no planalto. Só entra quem tem fonte pública ou aprovação de um editor, e cada perfil mostra de onde vem a informação.')" />
    <div class="pp-body">
      <div class="filters" role="search">
        <input v-model="raw" type="search" :placeholder="t('Buscar por nome ou área')" :aria-label="t('Buscar por nome ou área')" />
        <GlideSelect v-model="city" :aria-label="t('Todas as cidades')" :options="cityOptions" :menu-width="220" />
        <button v-if="raw || city || role" type="button" class="btn-clear mono" @click="raw = ''; city = ''; role = ''">{{ t('Limpar filtros') }}</button>
      </div>
      <label v-if="roles.length" class="pp-area-mobile">
        <span>{{ t('Filtrar por área') }}</span>
        <GlideSelect v-model="role" :aria-label="t('Filtrar por área')" :options="roleOptions" :menu-width="220" />
      </label>
      <div v-if="roles.length" class="pp-roles" role="group" :aria-label="t('Filtrar por área')">
        <button type="button" class="chip" :class="{ on: !role }" :aria-pressed="!role" @click="role = ''">{{ t('Todas as áreas') }}</button>
        <button v-for="[key, label] in roles" :key="key" type="button" class="chip" :class="{ on: role === key }" :aria-pressed="role === key" @click="role = key">{{ t(label) }}</button>
      </div>
      <p class="mono mut pp-count" role="status" aria-live="polite">{{ state === 'ok' ? `${shown.length} ${t(shown.length === 1 ? 'perfil' : 'perfis')}` : '' }}</p>
      <p v-if="state === 'error'" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>
      <ul v-else-if="state === 'loading'" class="pp-grid" aria-busy="true"><li v-for="n in 6" :key="n" class="pp-card pp-sk" aria-hidden="true" /></ul>
      <p v-else-if="!shown.length" class="mono mut">{{ t('Nenhum perfil com esses filtros.') }}</p>
      <ul v-else class="pp-grid">
        <li v-for="p in shown" :key="p.id">
          <NuxtLink class="pp-card" :to="personPath(p.slug)">
            <span class="pp-ph" :class="{ no: !photo(p) }"><img v-if="photo(p)" :src="photo(p)" :alt="''" loading="lazy" decoding="async" width="96" height="96" /><b v-else aria-hidden="true">{{ initial(p) }}</b></span>
            <span class="pp-tx">
              <b class="display pp-n">{{ p.display_name }}</b>
              <span v-if="comitivaPeople.has(p.slug)" class="pp-com mono">{{ t('Comitiva do Vulcão') }} · 12/12</span>
              <span class="mono pp-m"><i v-for="r in p.roles.slice(0, 3)" :key="r">{{ r }}</i><i v-if="p.city" class="pp-c">{{ cityLabel(p.city) }}</i></span>
              <span v-if="bio(p)" class="pp-b">{{ bio(p) }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </main>
</template>

<script setup lang="ts">
import { comparePeople, directoryKey, distinctRoles, roleKey } from '~/utils/livePeopleDirectory.mjs'
type P = { id: string; slug: string; display_name: string; bio_pt?: string | null; bio_en?: string | null; photo?: string | null; roles: string[]; city?: string | null }
const { t, locale } = useLocale()
const { personBySlug: comitivaPeople } = useComitiva()
const api = useApiBase(), coverFn = usePostCover()
const state = ref<'loading' | 'ok' | 'error'>('loading')
const all = ref<P[]>([])
const raw = ref(''), city = ref(''), role = ref('')
const photo = (p: P) => coverFn(p.photo)
const initial = (p: P) => (p.display_name || '?').trim().charAt(0).toUpperCase()
const bio = (p: P) => { const b = (locale.value === 'en' ? p.bio_en || p.bio_pt : p.bio_pt) || ''; return b.length > 150 ? b.slice(0, 147).replace(/\s+\S*$/, '') + '…' : b }
const cities = computed(() => [...new Set(all.value.map((p) => p.city).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, 'pt')))
const roles = computed(() => distinctRoles(all.value))
const cityOptions = computed(() => [{ value: '', label: t('Todas as cidades') }, ...cities.value.map((c) => ({ value: c, label: cityLabel(c) }))])
const roleOptions = computed(() => [{ value: '', label: t('Todas as áreas') }, ...roles.value.map(([key, label]) => ({ value: key, label: t(label) }))])
const shown = computed(() => {
  const q = directoryKey(raw.value)
  return all.value.filter((p) => (!city.value || p.city === city.value) && (!role.value || p.roles.some((r) => roleKey(r) === role.value)) && (!q || directoryKey(`${p.display_name} ${p.roles.join(' ')} ${p.city || ''}`).includes(q)))
    .sort(comparePeople)
})
onMounted(async () => {
  try { const r = await $fetch<{ people: P[] }>(`${api}/api/people`); all.value = (r.people || []).map((p) => ({ ...p, roles: p.roles || [] })); state.value = 'ok' } catch { state.value = 'error' }
})
useHead(() => ({ title: `${t('Pessoas')} · Vulcao Observatory`, meta: [{ name: 'description', content: t('Perfis de quem faz cultura, ciência e ativismo no planalto, sempre com fonte.') }] }))
</script>

<style scoped>
.pp-body { padding-bottom: calc(7rem + var(--dock-h, 0px)) }
.filters { display: flex; flex-wrap: wrap; gap: .6rem; margin: 0 0 1rem }
.filters input, .filters select { min-height: 44px; border: 1px solid var(--hair); border-radius: 99px; background: var(--surface); color: var(--ink); padding: 0 1.1rem; font: inherit; font-size: 0.875rem; flex: 1 1 14rem; min-width: 0 }
.btn-clear { min-height: 44px; padding: 0 1rem; border-radius: 99px; border: 1px solid var(--hair); background: transparent; color: inherit; cursor: pointer; font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase }
.pp-roles { display: flex; flex-wrap: wrap; gap: .5rem; margin-bottom: 1rem }
.pp-area-mobile { display: none }
@media (max-width: 640px) {
  .pp-roles { display: none }
  .pp-area-mobile { display: grid; gap: .38rem; min-width: 0; margin: 0 0 1rem; font-size: .85rem }
  .pp-area-mobile select { width: 100%; min-width: 0; min-height: 44px; padding: 0 1.1rem; border: 1px solid var(--hair); border-radius: 99px; background: var(--surface); color: var(--ink); font: inherit }
}
.pp-count { font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase; min-height: 1.2em; margin: 0 0 1rem }
.pp-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: .9rem }
.pp-card { display: grid; grid-template-columns: 72px 1fr; gap: 1rem; align-items: start; padding: 1rem; border: 1px solid var(--hair); border-radius: 22px; background: var(--surface); color: var(--ink); text-decoration: none; height: 100%; transition: border-color .2s, transform .2s }
.pp-card:hover, .pp-card:focus-visible { border-color: var(--acc); transform: translateY(-2px); outline: 0 } .pp-card:focus-visible { box-shadow: 0 0 0 3px color-mix(in srgb, var(--acc) 40%, transparent) }
.pp-ph { width: 72px; height: 72px; border-radius: 50%; overflow: hidden; background: var(--dk-hair); display: grid; place-items: center }
.pp-ph img { width: 100%; height: 100%; object-fit: cover; display: block } .pp-ph.no { background: color-mix(in srgb, var(--acc) 22%, var(--surface)) } .pp-ph b { font: 400 1.8rem/1 var(--display, serif); color: var(--ink) }
.pp-tx { display: grid; gap: .35rem; min-width: 0 } .pp-n { font-size: 1.5rem; line-height: 1; font-weight: 400; overflow-wrap: anywhere }
.pp-com { color: var(--acc-t); font-size: .68rem; letter-spacing: .06em; text-transform: uppercase; width: max-content; border-bottom: 1px solid currentColor; padding-bottom: 4px }
.pp-m { display: flex; flex-wrap: wrap; gap: .2rem .7rem; font-size: 0.7812rem; letter-spacing: .08em; text-transform: uppercase } .pp-m i { font-style: normal } .pp-m i:first-child { color: var(--acc-t) } .pp-m .pp-c { opacity: .7 }
.pp-b { font-size: 0.8438rem; line-height: 1.5; opacity: .85 }
.pp-sk { min-height: 112px; background: linear-gradient(100deg, var(--surface) 30%, color-mix(in srgb, var(--hair) 55%, var(--surface)) 50%, var(--surface) 70%); background-size: 300% 100%; animation: pp-sh 1.4s linear infinite }
@keyframes pp-sh { to { background-position: -300% 0 } }
@media (prefers-reduced-motion: reduce) { .pp-sk { animation: none } .pp-card { transition: none } }
</style>
