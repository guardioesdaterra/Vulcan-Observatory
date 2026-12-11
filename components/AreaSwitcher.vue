<template>
  <div class="sw">
    <div class="sw-tabs" role="group" :aria-label="t('Filtrar por área')">
      <button type="button" class="sw-tab" :class="{ on: !modelValue }" :aria-pressed="!modelValue" data-th="paper" @click="emit('update:modelValue', '')"><span v-if="!modelValue" class="sw-marker" aria-hidden="true"></span>{{ t('Todas as áreas') }}</button>
      <button v-for="(g, i) in ordered" :key="g.area" type="button" class="sw-tab" :class="{ on: modelValue === g.area }" :aria-pressed="modelValue === g.area" :data-th="themeFor(sc, g.area, i)" @click="emit('update:modelValue', g.area)"><span v-if="modelValue === g.area" class="sw-marker" aria-hidden="true"></span>{{ g.area }}</button>
    </div>
    <p v-if="!tabsOnly" class="sw-status" role="status">{{ t('Exibindo:') }} <strong>{{ modelValue || t('Todas as áreas') }}</strong></p>
    <template v-if="!tabsOnly">
      <article v-for="(g, i) in shown" :key="g.area" class="sw-panel" :data-th="themeFor(sc, g.area, idx(g.area))" :aria-label="g.area">
        <header class="sw-ph">
          <h3 class="display">{{ g.area }}</h3>
        </header>
        <ul class="sw-en">
          <li v-for="(e, k) in g.entries" :key="e.id || k">
            <span class="mono sw-p">{{ cvPeriod(e, t('atual')) }}</span>
            <div><b>{{ e.title }}</b><span v-if="e.org" class="mono sw-org"> · {{ e.org }}</span>
              <p v-if="e.description">{{ e.description }}</p>
              <a v-if="safeHttp(e.source)" :href="safeHttp(e.source)" target="_blank" rel="noopener" class="mono sw-src ext-ind">{{ t('fonte') }}</a>
              <span v-else-if="e.source" class="mono sw-src">{{ t('fonte') }}: {{ e.source }}</span></div>
          </li>
        </ul>
        <div v-if="projectsFor(g.area).length" class="sw-pj">
          <h4 class="mono">{{ t('Projetos em destaque') }}</h4>
          <ul><li v-for="p in projectsFor(g.area)" :key="p.id"><NuxtLink :to="{ path: '/projeto', query: { slug: p.slug } }"><b class="display">{{ p.title }}</b><span v-if="p.summary">{{ p.summary }}</span></NuxtLink></li></ul>
        </div>
      </article>
    </template>
  </div>
</template>

<script setup lang="ts">
import { cvPeriod, safeHttp, type CvGroup } from '~/composables/useCv'
import { themeFor, type Showcase } from '~/composables/useShowcase'
type Pj = { id: string; slug: string; title: string; summary?: string | null; areas?: string[] | null }
const props = defineProps<{ groups: CvGroup[]; modelValue: string; showcase?: Showcase; projects?: Pj[]; tabsOnly?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
const { t } = useLocale()
const sc = computed<Showcase>(() => props.showcase || { areas: {} })
const ordered = computed(() => { const o = (a: string) => sc.value.areas?.[a]?.ord ?? 999; return [...props.groups].sort((a, b) => o(a.area) - o(b.area)) })
const shown = computed(() => (props.modelValue ? ordered.value.filter((g) => g.area === props.modelValue) : ordered.value))
const idx = (area: string) => ordered.value.findIndex((g) => g.area === area)
function projectsFor(area: string): Pj[] {
  const all = props.projects || [], ids = sc.value.areas?.[area]?.project_ids || []
  if (ids.length) return ids.map((i) => all.find((p) => p.id === i)).filter(Boolean) as Pj[]
  return all.filter((p) => (p.areas || []).some((a) => a.toLowerCase() === area.toLowerCase())).slice(0, 4)
}
</script>

<style scoped>
.sw { --sw-ink: var(--ink); display: grid; gap: 1.4rem }
[data-th="paper"] { --bg: #f4efe6; --fg: #141110 } [data-th="sand"] { --bg: #e6dfd0; --fg: #141110 } [data-th="bone"] { --bg: #d8d0bf; --fg: #141110 } [data-th="ink"] { --bg: #141110; --fg: #f4efe6 } [data-th="umber"] { --bg: #2e2820; --fg: #f4efe6 }
.sw-tabs { display: flex; flex-wrap: wrap; gap: .7rem .6rem; padding: 0 6px 6px 0 }
.sw-tab { display: inline-flex; align-items: center; gap: .45rem; text-align: start; min-height: 44px; padding: 0 1.1rem; font: 700 0.8125rem/1.2 var(--mono, ui-monospace, monospace); letter-spacing: .08em; text-transform: uppercase; background: var(--bg); color: var(--fg); border: 2.5px solid var(--sw-ink); border-radius: 12px; box-shadow: 4px 4px 0 var(--sw-ink); cursor: pointer; transition: transform .12s, box-shadow .12s }
.sw-tab:hover { transform: translate(-1px, -1px); box-shadow: 5px 5px 0 var(--sw-ink) }
.sw-tab.on { background: var(--fg); color: var(--bg); transform: translate(3px, 3px); box-shadow: 1px 1px 0 var(--sw-ink); outline: 0 } .sw-tab:focus-visible { outline: 3px solid var(--acc); outline-offset: 3px }
.sw-marker { width: .75rem; height: .75rem; flex: none; background: currentColor; clip-path: polygon(10% 51%, 23% 38%, 42% 57%, 78% 18%, 92% 32%, 42% 85%) }
.sw-status { margin: -.6rem 0 0; font-size: .9rem; color: var(--mut) }
.sw-panel { background: var(--bg); color: var(--fg); border: 2.5px solid var(--sw-ink); border-radius: 22px; box-shadow: 6px 6px 0 var(--sw-ink); padding: 1.3rem 1.3rem 1.2rem; margin: 0 6px 6px 0; display: grid; gap: 1rem; min-width: 0 }
.sw-ph h3 { font-size: clamp(2rem, 7vw, 3.2rem); line-height: .95; font-weight: 400; margin: 0 } .sw-hl { margin: .6rem 0 0; font-size: 1.05rem; line-height: 1.45; font-weight: 500; max-width: 52ch }
.sw-en { list-style: none; margin: 0; padding: 0; display: grid } .sw-en li { display: grid; grid-template-columns: 6.2rem 1fr; gap: 1rem; padding: .8rem 0; border-top: 2px solid currentColor }
.sw-en li p { margin: .3rem 0 0; line-height: 1.55; max-width: 60ch } .sw-p { font-size: 0.8125rem; letter-spacing: .06em; font-weight: 700; padding-top: .2rem } .sw-org { opacity: .85; font-size: 0.8125rem }
.sw-star { display: inline-block; margin-left: .5rem; padding: .1rem .5rem; border: 2px solid currentColor; border-radius: 99px; font-size: 0.7812rem; letter-spacing: .1em; text-transform: uppercase }
.sw-src { display: block; width: fit-content; margin-top: .2rem; padding: .5rem 0; font-size: 0.8125rem; color: inherit; text-decoration: underline; text-underline-offset: 3px }
.sw-pj { border-top: 2px solid currentColor; padding-top: .9rem } .sw-pj h4 { margin: 0 0 .7rem; font-size: 0.7812rem; letter-spacing: .12em; text-transform: uppercase }
.sw-pj ul { list-style: none; margin: 0; padding: 0 4px 4px 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: .8rem }
.sw-pj a { display: grid; gap: .3rem; height: 100%; padding: .8rem .9rem; background: var(--fg); color: var(--bg); border: 2px solid var(--fg); border-radius: 14px; box-shadow: 3px 3px 0 color-mix(in srgb, var(--fg) 45%, transparent); text-decoration: none; transition: transform .12s }
.sw-pj a:hover, .sw-pj a:focus-visible { transform: translate(-1px, -1px); outline: 0 } .sw-pj a, .sw-pj b, .sw-pj span { color: var(--bg) }
.sw-pj b { font-size: 1.25rem; line-height: 1.05; font-weight: 400 } .sw-pj span { font-size: 0.8125rem; line-height: 1.45; opacity: .9 }
@media (max-width: 640px) { .sw-en li { grid-template-columns: 1fr; gap: .2rem } .sw-panel { padding: 1.1rem } }
@media (prefers-reduced-motion: reduce) { .sw-tab, .sw-pj a { transition: none } }
</style>
