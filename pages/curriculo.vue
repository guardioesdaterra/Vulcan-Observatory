<template>
  <main class="cv">
    <nav class="cv-nav no-print"><NuxtLink :to="slug ? personPath(slug) : '/pessoas'" class="mono">{{ t('Voltar ao perfil') }}</NuxtLink></nav>
    <p v-if="state === 'loading'" class="mono mut" role="status">{{ t('Carregando…') }}</p>
    <p v-else-if="state === 'missing'" class="mono mut" role="status">{{ t('Este perfil não existe ou ainda não foi aprovado.') }}</p>
    <p v-else-if="state === 'error'" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>
    <template v-else-if="person">
      <h1 class="cv-intro display no-print">{{ t('Preparar currículo') }}</h1>
      <div v-if="groups.length" class="cv-tools no-print">
        <fieldset class="cv-f">
          <legend>{{ t('Áreas no currículo') }}</legend>
          <div class="cv-options">
            <label v-for="g in groups" :key="g.area" class="cv-choice" :class="{ on: selected.includes(g.area) }">
              <input type="checkbox" :checked="selected.includes(g.area)" @change="toggleArea(g.area)" />
              <span>{{ g.area }}</span>
            </label>
          </div>
        </fieldset>
        <fieldset class="cv-f cv-theme">
          <legend>{{ t('Aparência do PDF') }}</legend>
          <div class="cv-options">
            <label class="cv-choice" :class="{ on: pdfTheme === 'white' }"><input v-model="pdfTheme" type="radio" name="cv-pdf-theme" value="white" /><span>{{ t('Branco') }}</span></label>
            <label class="cv-choice" :class="{ on: pdfTheme === 'dark' }"><input v-model="pdfTheme" type="radio" name="cv-pdf-theme" value="dark" /><span>{{ t('Escuro') }}</span></label>
          </div>
        </fieldset>
        <div class="cv-actions">
          <button type="button" class="btn line" :disabled="selected.length === groups.length" @click="setAreas(groups.map(g => g.area))">{{ t('Selecionar todas') }}</button>
          <button type="button" class="btn line" :disabled="!selected.length" @click="setAreas([])">{{ t('Limpar seleção') }}</button>
          <button type="button" class="btn lava cv-export" :disabled="!shown.length" @click="printCv">{{ t('Exportar PDF') }}</button>
        </div>
        <p class="cv-hint mut" role="status">{{ selected.length }} / {{ groups.length }} {{ t('áreas selecionadas') }} · {{ t('O PDF segue a prévia abaixo.') }} {{ t('Abre a janela de impressão. Escolha "Salvar como PDF".') }}</p>
      </div>

      <article class="cv-sheet" :class="`cv-sheet-${pdfTheme}`" :aria-label="t('Currículo') + ' ' + person.display_name">
        <div class="cv-hud">
          <div class="cv-hud-title">
            <b>{{ confirmedResident ? t('RESIDENTE DO PLANALTO VULCÂNICO') : t('PERFIL NO OBSERVATÓRIO') }}</b>
            <span>{{ confirmedResident ? t('Membro ativo na região') : t('Currículo por área') }}</span>
          </div>
          <img :src="wolfSrc" class="cv-wolf" width="60" height="54" alt="" />
        </div>
        <header class="cv-h">
          <h2 class="display cv-name">{{ person.display_name }}</h2>
          <p class="mono cv-meta"><span v-for="r in person.roles" :key="r">{{ r }}</span><span v-if="person.city">{{ cityLabel(person.city) }}</span></p>
          <p v-if="bio" class="cv-bio">{{ bio }}</p>
        </header>
        <p v-if="!shown.length" class="mono mut">{{ groups.length ? t('Selecione pelo menos uma área para montar o currículo.') : t('Nenhuma entrada de currículo aprovada ainda.') }}</p>
        <section v-for="(g, index) in shown" :key="g.area" class="cv-g">
          <div class="cv-section-head"><span aria-hidden="true" class="cv-index">{{ String(index + 1).padStart(2, '0') }}</span><h3 class="display">{{ g.area }}</h3></div>
          <ul>
            <li v-for="(e, i) in g.entries" :key="e.id || i">
              <div class="cv-entry-head"><b>{{ e.title }}</b><span v-if="cvPeriod(e, t('atual'))" class="cv-p">{{ cvPeriod(e, t('atual')) }}</span></div>
              <div class="cv-entry-body"><span v-if="e.org" class="cv-org">{{ e.org }}</span>
                <p v-if="e.description">{{ e.description }}</p>
                <a v-if="safeHttp(e.source)" :href="safeHttp(e.source)" class="mono small cv-s" target="_blank" rel="noopener">{{ t('fonte') }}: {{ e.source }}</a>
                <span v-else-if="e.source" class="mono mut small cv-s">{{ t('fonte') }}: {{ e.source }}</span></div>
            </li>
          </ul>
        </section>
        <footer class="cv-foot"><span>{{ t('Gerado a partir do perfil público no Observatório do Vulcão.') }}</span><time :datetime="today">{{ today }}</time></footer>
      </article>
    </template>
  </main>
</template>

<script setup lang="ts">
import { normalizeCv, cvPeriod, safeHttp, type CvGroup } from '~/composables/useCv'
const { t, locale } = useLocale()
const route = useRoute(), router = useRouter(), api = useApiBase()
const wolfSrc = `${String(useRuntimeConfig().app.baseURL).replace(/\/$/, '')}/fauna/lobo.svg`
const pdfTheme = ref<'white' | 'dark'>('white')
const confirmedResident = computed(() => person.value?.verified_plateau_resident === true && person.value?.verified_active_region_member === true)
const slug = computed(() => String(route.query.slug || ''))
const state = ref<'loading' | 'missing' | 'error' | 'ok'>('loading')
const person = ref<{ display_name: string; slug: string; roles: string[]; city?: string | null; bio_pt?: string | null; bio_en?: string | null; verified_plateau_resident?: boolean; verified_active_region_member?: boolean } | null>(null)
const groups = ref<CvGroup[]>([])
const selected = computed(() => {
  if (route.query.area === undefined) return groups.value.map((g) => g.area)
  const params = Array.isArray(route.query.area) ? route.query.area : [route.query.area]
  const known = groups.value.map((g) => g.area).filter((a) => params.includes(a))
  return known.length || params.includes('') ? known : groups.value.map((g) => g.area)
})
const shown = computed(() => groups.value.filter((g) => selected.value.includes(g.area)))
const bio = computed(() => (person.value ? (locale.value === 'en' ? person.value.bio_en || person.value.bio_pt : person.value.bio_pt) : ''))
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format(new Date())
function setAreas(areas: string[]) {
  const next = groups.value.map((g) => g.area).filter((a) => areas.includes(a))
  const { area: _area, ...query } = route.query
  return router.replace({ query: { ...query, ...(next.length === groups.value.length ? {} : { area: next.length ? next : '' }) } })
}
function toggleArea(area: string) {
  void setAreas(selected.value.includes(area) ? selected.value.filter((a) => a !== area) : [...selected.value, area])
}
function printCv() {
  if (!shown.value.length) return
  const prev = document.title
  document.title = `${t('Currículo')} ${person.value?.display_name || ''}${shown.value.length === 1 ? ' - ' + shown.value[0]?.area : ''}`.trim()
  window.addEventListener('afterprint', () => { document.title = prev }, { once: true })
  window.print()
}
let request = 0
async function load() {
  const seq = ++request
  state.value = 'loading'; person.value = null; groups.value = []
  if (!slug.value) { state.value = 'missing'; return }
  try {
    const r = await $fetch<any>(`${api}/api/person`, { query: { slug: slug.value } })
    if (seq !== request) return
    if (!r.person?.slug) { state.value = 'missing'; return }
    person.value = { ...r.person, roles: r.person.roles || [] }; groups.value = normalizeCv(r.cv ?? r.person.cv)
    state.value = 'ok'
  } catch (e: any) { if (seq === request) state.value = e?.response?.status === 404 ? 'missing' : 'error' }
}
onMounted(() => {
  const doc = document.documentElement
  watch(pdfTheme, (theme) => { doc.dataset.cvTheme = theme }, { immediate: true, flush: 'sync' })
  doc.classList.add('cv-print')
  watch(slug, load, { immediate: true })
})
onBeforeUnmount(() => {
  document.documentElement.classList.remove('cv-print')
  delete document.documentElement.dataset.cvTheme
})
usePageTitle(() => person.value ? `${t('Currículo')} ${person.value.display_name}` : t('Currículo'), () => person.value ? `${t('Currículo')} ${person.value.display_name}` : 'CV')
</script>

<style scoped>
main.cv { padding: clamp(7rem, 14vw, 10rem) var(--pad) clamp(6rem, 10vw, 7rem); max-width: 1000px; margin: 0 auto }
.cv-nav { margin-bottom: 1.1rem } .cv-nav a { display: inline-flex; align-items: center; min-height: 44px; color: inherit; text-decoration: none; opacity: .75; font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase }
.cv-intro { margin: 0 0 1rem; font-size: clamp(2.1rem, 5vw, 3.6rem); line-height: 1; overflow-wrap: anywhere }
.cv-tools { display: grid; gap: .95rem; margin-bottom: 1.4rem; border: 1px solid var(--hair); border-radius: 24px; padding: clamp(1rem, 3vw, 1.65rem); background: var(--surface) }
.cv-f { border: 0; margin: 0; padding: 0; min-width: 0 }
.cv-f legend { margin: 0 0 .65rem; font-weight: 600; padding: 0 }
.cv-options, .cv-actions { display: flex; flex-wrap: wrap; gap: .5rem }
.cv-choice { display: inline-flex; min-height: 44px; align-items: center; gap: .55rem; padding: .4rem .8rem; border: 1px solid var(--hair); border-radius: 14px; cursor: pointer; font-size: .91rem }
.cv-choice.on { background: color-mix(in srgb, var(--acc) 9%, var(--bg)); border-color: var(--acc-t) }
.cv-choice:focus-within { outline: 2px solid var(--acc-t); outline-offset: 3px }
.cv-choice input { width: 1rem; height: 1rem; margin: 0; flex: none; accent-color: #b4300d }
.cv-actions .btn { min-height: 44px; justify-content: center; padding-inline: .9rem }
.cv-hint { margin: 0; font-size: .87rem; line-height: 1.45 }
/* The preview and export share the same HTML. Keep text, links and reading order native. */
.cv-sheet { --cv-ink: #211a17; --cv-muted: #544743; --cv-rule: #c9bcb4; --cv-accent: #9d2d0b; --cv-paper: #fff; --cv-tint: #faf1e9; color-scheme: light; background: var(--cv-paper); color: var(--cv-ink); border: 1px solid var(--cv-rule); border-radius: 22px; padding: clamp(1.15rem, 5vw, 2.85rem); min-width: 0; overflow-wrap: anywhere }
.cv-sheet-dark { --cv-ink: #f6eee5; --cv-muted: #d3c3b7; --cv-rule: #615249; --cv-accent: #ffb083; --cv-paper: #211d1b; --cv-tint: #362b26; color-scheme: dark }
.cv-hud { display: flex; justify-content: space-between; align-items: center; gap: .8rem; border-block: 1px solid var(--cv-rule); padding: .6rem 0; margin: 0 0 1.45rem }
.cv-hud-title { min-width: 0 }
.cv-hud-title b, .cv-hud-title span { display: block; font: 700 .82rem/1.28 var(--sans); letter-spacing: .08em }
.cv-hud-title span { margin-top: .25rem; color: var(--cv-muted); font-weight: 500; letter-spacing: .025em }
.cv-wolf { flex: none; width: clamp(42px, 9vw, 60px); height: auto; max-height: 48px; object-fit: contain }
.cv-sheet-dark .cv-wolf { filter: invert(1) }
.cv-sheet .mut { color: var(--cv-muted) }
.cv-h { margin: 0 0 1.5rem }
.cv-h .cv-name { font: 400 clamp(2.35rem, 7vw, 4.5rem)/.96 var(--display); margin: 0 0 .75rem }
.cv-meta { display: flex; flex-wrap: wrap; gap: .35rem .55rem; margin: 0; color: var(--cv-muted); letter-spacing: .055em }
.cv-meta span { border: 1px solid var(--cv-rule); padding: .35rem .55rem; border-radius: 999px }
.cv-meta span:first-child { color: var(--cv-accent) }
.cv-bio { color: var(--cv-ink); line-height: 1.55; max-width: 68ch; margin: .8rem 0 0 }
.cv-g { margin: 0 0 1.35rem }
.cv-section-head { display: flex; align-items: baseline; gap: .75rem; padding: .5rem .65rem .48rem; border-left: 3px solid var(--cv-accent); background: var(--cv-tint); break-after: avoid-page; page-break-after: avoid }
.cv-section-head h3 { font: 400 clamp(1.45rem, 4vw, 2rem)/1.05 var(--display); margin: 0 }
.cv-index { color: var(--cv-accent); font: 600 .76rem/1 ui-monospace,monospace }
.cv-g ul { list-style: none; margin: 0; padding: 0 }
.cv-g li { padding: .6rem 0; border-bottom: 1px solid var(--cv-rule); break-inside: avoid; page-break-inside: avoid }
.cv-entry-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: .2rem .9rem }
.cv-entry-head b { font-size: 1rem; line-height: 1.25 }
.cv-p { color: var(--cv-muted); white-space: nowrap; font: 600 .8rem/1.3 var(--sans) }
.cv-entry-body p { margin: .24rem 0 0; line-height: 1.45; orphans: 2; widows: 2 }
.cv-org { display: block; color: var(--cv-muted); font-size: .85rem; margin-top: .15rem }
.cv-s { display: block; color: var(--cv-accent); margin-top: .3rem; font: 500 .78rem/1.35 var(--sans); letter-spacing: .015em; text-transform: none }
.cv-foot { border-top: 1px solid var(--cv-accent); display: flex; flex-wrap: wrap; gap: .25rem .8rem; justify-content: space-between; align-items: baseline; padding: .65rem 0 0; color: var(--cv-muted); font: 500 .78rem/1.45 var(--sans); break-inside: avoid }
@media print {
  .cv-sheet { print-color-adjust: exact; -webkit-print-color-adjust: exact; border: 0; border-radius: 0; padding: 0; font-size: 10.5pt }
  .cv-hud { padding: 2mm 0; margin: 0 0 6mm; break-after: avoid }
  .cv-hud-title b { font-size: 9pt }
  .cv-hud-title span { font-size: 8pt }
  .cv-wolf { width: 15mm; max-height: 12mm }
  .cv-h { margin-bottom: 6mm; break-inside: avoid }
  .cv-h .cv-name { font-size: 36pt; margin-bottom: 3.4mm }
  .cv-meta { font-size: 8pt }
  .cv-meta span { padding: 1.25mm 2.15mm }
  .cv-bio { font-size: 10.5pt; margin-top: 3mm; max-width: 100% }
  .cv-g { margin: 0 0 4mm }
  .cv-section-head { padding: 1.8mm 2.8mm; border-left-width: 2.2pt }
  .cv-section-head h3 { font-size: 17pt }
  .cv-index { font-size: 8pt }
  .cv-g li { padding: 2.1mm 0 }
  .cv-entry-head b { font-size: 10.75pt }
  .cv-entry-body p { font-size: 10.25pt }
  .cv-p, .cv-org, .cv-s, .cv-foot { font-size: 8pt }
}
</style>

<style>
@media print {
  html.cv-print { page: vulcan-cv; print-color-adjust: exact; -webkit-print-color-adjust: exact }
  html.cv-print[data-cv-theme="dark"] { page: vulcan-cv-dark }
  html.cv-print[data-cv-theme="dark"], html.cv-print[data-cv-theme="dark"] body { background: #211d1b !important; color: #f6eee5 !important; color-scheme: dark }
  html.cv-print, html.cv-print body { background: #fff !important; color: #211a17 !important; color-scheme: light }
  html.cv-print .app > :not(.page-wrap), html.cv-print .bloom-cv, html.cv-print .no-print { display: none !important }
  html.cv-print body { padding-bottom: 0 !important; background-image: none !important }
  html.cv-print body::before, html.cv-print body::after { display: none !important }
  html.cv-print :is(.vdock-tip, .vdock-veil, .vdock-hint) { display: none !important }
  html.cv-print main.cv { padding: 0 !important; max-width: none !important; min-height: 0 !important }
  html.cv-print .page-wrap { min-height: 0 !important }
  @page vulcan-cv {
    size: A4;
    margin: 15mm 16mm 18mm;
    @bottom-left { content: "OBSERVATÓRIO DO VULCÃO  /  CV"; color: #544743; font: 600 7.5pt sans-serif; letter-spacing: .07em; border-top: .5pt solid #c9bcb4; padding-top: 2mm; vertical-align: top }
    @bottom-right { content: counter(page) " / " counter(pages); color: #544743; font: 600 7.5pt sans-serif; border-top: .5pt solid #c9bcb4; padding-top: 2mm; vertical-align: top }
  }
  @page vulcan-cv-dark {
    size: A4;
    margin: 15mm 16mm 18mm;
    background: #211d1b;
    @bottom-left { content: "OBSERVATÓRIO DO VULCÃO  /  CV"; color: #d3c3b7; font: 600 7.5pt sans-serif; letter-spacing: .07em; border-top: .5pt solid #615249; padding-top: 2mm; vertical-align: top }
    @bottom-right { content: counter(page) " / " counter(pages); color: #d3c3b7; font: 600 7.5pt sans-serif; border-top: .5pt solid #615249; padding-top: 2mm; vertical-align: top }
  }
}
</style>
