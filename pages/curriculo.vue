<template>
  <main class="cv">
    <nav class="cv-nav no-print"><NuxtLink :to="{ path: '/pessoa', query: { slug } }" class="mono">← {{ t('Perfil') }}</NuxtLink></nav>
    <p v-if="state === 'loading'" class="mono mut" role="status">{{ t('Carregando…') }}</p>
    <p v-else-if="state === 'missing'" class="mono mut" role="status">{{ t('Este perfil não existe ou ainda não foi aprovado.') }}</p>
    <p v-else-if="state === 'error'" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>
    <template v-else-if="person">
      <div class="cv-tools no-print">
        <AreaSwitcher class="cv-f" tabs-only :groups="groups" :showcase="showcase" :model-value="area" @update:model-value="setArea" />
        <button type="button" class="btn lava" @click="printCv">{{ t('Exportar PDF') }}</button>
        <p class="mono mut small">{{ t('Abre a janela de impressão. Escolha "Salvar como PDF".') }}</p>
      </div>

      <article class="cv-sheet" :aria-label="t('Currículo') + ' ' + person.display_name">
        <header class="cv-h">
          <h1 class="display">{{ person.display_name }}</h1>
          <p class="mono cv-meta"><span v-for="r in person.roles" :key="r">{{ r }}</span><span v-if="person.city">{{ cityLabel(person.city) }}</span></p>
          <p v-if="area" class="cv-area mono">{{ t('Área') }}: {{ area }}</p>
          <p v-if="bio" class="cv-bio">{{ bio }}</p>
        </header>
        <p v-if="!shown.length" class="mono mut">{{ t('Nenhuma entrada de currículo aprovada ainda.') }}</p>
        <section v-for="g in shown" :key="g.area" class="cv-g">
          <h2 class="display">{{ g.area }}</h2>
          <ul>
            <li v-for="(e, i) in g.entries" :key="e.id || i">
              <span class="mono cv-p">{{ cvPeriod(e, t('atual')) }}</span>
              <div><b>{{ e.title }}</b><span v-if="e.org" class="mono mut"> · {{ e.org }}</span>
                <p v-if="e.description">{{ e.description }}</p>
                <span v-if="e.source" class="mono mut small cv-s">{{ t('fonte') }}: {{ e.source }}</span></div>
            </li>
          </ul>
        </section>
        <footer class="cv-foot mono">{{ t('Currículo montado a partir do perfil público no Observatório do Vulcão. Cada entrada traz sua fonte.') }} · {{ today }}</footer>
      </article>
    </template>
  </main>
</template>

<script setup lang="ts">
import { normalizeCv, cvPeriod, type CvGroup } from '~/composables/useCv'
import { normalizeShowcase, type Showcase } from '~/composables/useShowcase'
const { t, locale } = useLocale()
const route = useRoute(), router = useRouter(), api = useApiBase()
const slug = computed(() => String(route.query.slug || ''))
const state = ref<'loading' | 'missing' | 'error' | 'ok'>('loading')
const person = ref<{ display_name: string; slug: string; roles: string[]; city?: string | null; bio_pt?: string | null; bio_en?: string | null } | null>(null)
const groups = ref<CvGroup[]>([])
const area = ref(String(route.query.area || ''))
const showcase = ref<Showcase>({ areas: {} })
const shown = computed(() => (area.value ? groups.value.filter((g) => g.area === area.value) : groups.value))
const bio = computed(() => (person.value ? (locale.value === 'en' ? person.value.bio_en || person.value.bio_pt : person.value.bio_pt) : ''))
const today = new Date().toISOString().slice(0, 10)
function setArea(a: string) { area.value = a; router.replace({ query: { slug: slug.value, ...(a ? { area: a } : {}) } }) }
function printCv() {
  const prev = document.title
  document.title = `Curriculo ${person.value?.display_name || ''}${area.value ? ' - ' + area.value : ''}`.trim()
  window.addEventListener('afterprint', () => { document.title = prev }, { once: true })
  window.print()
}
onMounted(async () => {
  document.documentElement.classList.add('cv-print')
  try {
    const r = await $fetch<any>(`${api}/api/person?slug=${encodeURIComponent(slug.value)}`)
    person.value = r.person; groups.value = normalizeCv(r.cv ?? r.person?.cv); showcase.value = normalizeShowcase(r.person, r.area_settings)
    if (!route.query.area && showcase.value.default_area && groups.value.some((g) => g.area === showcase.value.default_area)) area.value = showcase.value.default_area
    if (area.value && !groups.value.some((g) => g.area === area.value)) area.value = ''
    state.value = 'ok'
  } catch (e: any) { state.value = e?.response?.status === 404 ? 'missing' : 'error' }
})
onBeforeUnmount(() => document.documentElement.classList.remove('cv-print'))
useHead(() => ({ title: person.value ? `${t('Currículo')} ${person.value.display_name} · Vulcan Observatory` : `${t('Currículo')} · Vulcan Observatory` }))
</script>

<style scoped>
main.cv { padding: clamp(7rem, 14vw, 10rem) var(--pad) clamp(6rem, 10vw, 7rem); max-width: 860px; margin: 0 auto }
.cv-nav { margin-bottom: 1.6rem } .cv-nav a { color: inherit; text-decoration: none; opacity: .75; font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase }
.cv-tools { display: grid; gap: .9rem; justify-items: start; margin-bottom: 2rem }
.cv-f { display: flex; flex-wrap: wrap; gap: .5rem }
.cv-sheet { background: var(--surface); border: 1px solid var(--hair); border-radius: 22px; padding: clamp(1.4rem, 5vw, 3rem) }
.cv-h { border-bottom: 2px solid var(--ink); padding-bottom: 1.2rem; margin-bottom: 1.4rem }
.cv-h h1 { font-size: clamp(2.2rem, 7vw, 3.6rem); line-height: .95; margin: 0 0 .7rem }
.cv-meta { display: flex; flex-wrap: wrap; gap: .4rem .9rem; font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase; margin: 0 0 .6rem } .cv-meta span:first-child { color: var(--acc-t) }
.cv-area { margin: .2rem 0 .6rem; font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase }
.cv-bio { line-height: 1.55; max-width: 62ch; margin: .4rem 0 0 }
.cv-g { margin-bottom: 1.6rem; break-inside: avoid-page } .cv-g h2 { font-size: clamp(1.4rem, 4vw, 1.9rem); font-weight: 400; margin: 0 0 .4rem }
.cv-g ul { list-style: none; margin: 0; padding: 0 } .cv-g li { display: grid; grid-template-columns: 6.2rem 1fr; gap: 1rem; padding: .7rem 0; border-top: 1px solid var(--hair); break-inside: avoid }
.cv-g li p { margin: .25rem 0 0; line-height: 1.5 } .cv-p { font-size: 0.8125rem; letter-spacing: .06em; opacity: .75; padding-top: .2rem } .cv-s { display: block; margin-top: .3rem; overflow-wrap: anywhere }
.cv-foot { margin-top: 1.6rem; padding-top: .8rem; border-top: 1px solid var(--hair); font-size: 0.7812rem; letter-spacing: .08em; opacity: .65; text-transform: uppercase; line-height: 1.6 }
@media (max-width: 640px) { .cv-g li { grid-template-columns: 1fr; gap: .15rem } }
</style>

<style>
@media print {
  html.cv-print, html.cv-print body { background: #fff !important; color: #000 !important }
  html.cv-print .vh, html.cv-print .dock, html.cv-print .sn-dock, html.cv-print .sn-sheet, html.cv-print .fab, html.cv-print .snd, html.cv-print .foot, html.cv-print .curtain, html.cv-print .cursor, html.cv-print .no-print, html.cv-print .bgc, html.cv-print [class*="caption"] { display: none !important }
  html.cv-print body { padding-bottom: 0 !important; background-image: none !important }
  html.cv-print main.cv { padding: 0 !important; max-width: none !important }
  html.cv-print .cv-sheet { border: 0 !important; border-radius: 0 !important; background: #fff !important; padding: 0 !important; color: #000 !important }
  html.cv-print .cv-sheet * { color: #000 !important; opacity: 1 !important }
  @page { size: A4; margin: 16mm }
}
</style>
