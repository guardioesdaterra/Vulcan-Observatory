<template>
  <section class="se" aria-labelledby="se-h">
    <button type="button" class="se-open btn line sm" :aria-expanded="open" aria-controls="se-body" @click="open = !open">{{ open ? t('Fechar personalização') : t('Personalizar vitrine') }}</button>
    <div v-if="open" id="se-body" class="se-body">
      <h2 id="se-h" class="mono">{{ t('Personalizar vitrine') }}</h2>
      <p class="mono small mut">{{ t('Escolha qual área abre primeiro, a ordem das abas e, para cada área, o tema e os projetos em destaque.') }}</p>
      <label class="se-l">{{ t('Área que abre primeiro') }}
        <select v-model="defaultArea"><option value="">{{ t('Todas as áreas') }}</option><option v-for="g in groups" :key="g.area">{{ g.area }}</option></select></label>
      <ol class="se-ord" :aria-label="t('Ordem das abas')"><li v-for="(a, i) in order" :key="a"><span>{{ a }}</span><button type="button" class="btn line sm" :disabled="i === 0" :aria-label="t('Subir') + ' ' + a" @click="mv(order, i, -1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><button type="button" class="btn line sm" :disabled="i === order.length - 1" :aria-label="t('Descer') + ' ' + a" @click="mv(order, i, 1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></li></ol>
      <div class="se-pick" role="group" :aria-label="t('Área')"><button v-for="g in groups" :key="g.area" type="button" class="chip" :class="{ on: cur === g.area }" :aria-pressed="cur === g.area" @click="cur = g.area">{{ g.area }}</button></div>
      <fieldset v-if="cur && a" class="se-f"><legend class="mono">{{ cur }}</legend>
        <div class="se-th" role="radiogroup" :aria-label="t('Tema')"><button v-for="k in THEMES" :key="k" type="button" role="radio" :aria-checked="a.theme === k" class="se-sw" :class="{ on: a.theme === k }" :data-th="vis(k)" @click="a.theme = k">{{ THEME_LABEL[k] }}</button></div>
        <div v-if="projects.length" class="se-l">{{ t('Projetos em destaque (nesta ordem)') }}
          <label v-for="p in projects" :key="p.id" class="se-c"><input type="checkbox" :checked="a.project_ids.includes(p.id)" @change="toggle(a.project_ids, p.id)"> {{ p.title }}</label>
          <ol v-if="a.project_ids.length" class="se-ord"><li v-for="(id, i) in a.project_ids" :key="id"><span>{{ titleOf(id) }}</span><button type="button" class="btn line sm" :disabled="i === 0" @click="mv(a.project_ids, i, -1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><button type="button" class="btn line sm" :disabled="i === a.project_ids.length - 1" @click="mv(a.project_ids, i, 1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></li></ol></div>
        <p v-else class="mono small mut">{{ t('Esta pessoa ainda não tem projetos publicados.') }}</p>
      </fieldset>
      <p v-if="msg" class="mono small" role="status">{{ msg }}</p>
      <button type="button" class="btn lava" :disabled="busy" @click="save">{{ busy ? t('Salvando…') : t('Salvar vitrine') }}</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { vulcanApi } from '~/composables/useVulcanAuth'
import type { CvGroup } from '~/composables/useCv'
import { THEMES, THEME_LABEL, type Showcase, type AreaShow, type ThemeKey } from '~/composables/useShowcase'
const props = defineProps<{ personId: string; groups: CvGroup[]; showcase?: Showcase; projects: { id: string; slug: string; title: string }[] }>()
const emit = defineEmits<{ saved: [Showcase] }>()
const { t } = useLocale()
const open = ref(false), busy = ref(false), msg = ref(''), cur = ref(''), defaultArea = ref('')
const draft = reactive<Record<string, AreaShow>>({})
const order = ref<string[]>([])
const VIS: Record<string, string> = { padrao: 'paper', 'neo-brutal': 'paper', editorial: 'sand', velvet: 'ink', neon: 'bone', terra: 'umber' }
const vis = (k: ThemeKey) => VIS[k]
function init() {
  const s = props.showcase || { areas: {} }
  defaultArea.value = s.default_area || ''
  for (const k of Object.keys(draft)) delete draft[k]
  for (const g of props.groups) { const x = s.areas[g.area]; draft[g.area] = { theme: x?.theme || 'padrao', project_ids: [...(x?.project_ids || [])], ord: x?.ord ?? null } }
  order.value = props.groups.map((g) => g.area).sort((x, y) => (draft[x]!.ord ?? 999) - (draft[y]!.ord ?? 999))
  cur.value = props.groups[0]?.area || ''
}
watch(open, (v) => { if (v) init() })
const a = computed(() => draft[cur.value])
const titleOf = (id: string) => props.projects.find((p) => p.id === id)?.title || id
function mv<T>(arr: T[], i: number, d: number) { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j]!, arr[i]!] }
function toggle(arr: string[], v: string) { const i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1) }
async function save() {
  busy.value = true; msg.value = ''
  try {
    for (const area of props.groups.map((g) => g.area)) {
      const d = draft[area]!
      await vulcanApi('/my/area-settings', { method: 'POST', body: { person_id: props.personId, area, theme: d.theme, showcase_projects: d.project_ids.slice(0, 12), ord: order.value.indexOf(area) } })
    }
    await vulcanApi('/my/default-area', { method: 'POST', body: { person_id: props.personId, area: defaultArea.value || null } })
    const areas: Record<string, AreaShow> = {}
    for (const area of order.value) areas[area] = { ...draft[area]!, ord: order.value.indexOf(area) }
    msg.value = t('Salvo.'); emit('saved', { default_area: defaultArea.value || undefined, areas })
  } catch { msg.value = t('Não foi possível salvar.') } finally { busy.value = false }
}
</script>

<style scoped>
.se { margin: 1.2rem 0 0 } .se-body { display: grid; gap: .9rem; margin-top: 1rem; padding: 1.1rem; border: 2.5px solid var(--ink); border-radius: 20px; box-shadow: 5px 5px 0 var(--ink); background: var(--surface) } .se-body h2 { margin: 0; font-size: 0.8125rem; letter-spacing: .12em; text-transform: uppercase }
.se-l { display: grid; gap: .4rem; font-size: 0.8125rem; letter-spacing: .04em } .se-l select { min-height: 44px; border: 2px solid var(--ink); border-radius: 12px; background: var(--surface); color: var(--ink); padding: 0 .8rem; font: inherit; font-size: 0.875rem }
.se-c { display: flex; align-items: center; gap: .6rem; min-height: 40px; font-size: 0.875rem } .se-c input { width: 20px; height: 20px; accent-color: var(--acc) }
.se-ord { list-style: none; margin: 0; padding: 0; display: grid; gap: .4rem } .se-ord li { display: flex; align-items: center; gap: .5rem } .se-ord span { flex: 1; font-size: 0.875rem }
.se-pick { display: flex; flex-wrap: wrap; gap: .5rem } .se-f { border: 2px solid var(--ink); border-radius: 16px; padding: .9rem; display: grid; gap: .9rem; margin: 0; min-width: 0 } .se-f legend { padding: 0 .4rem; font-size: 0.7812rem; letter-spacing: .1em; text-transform: uppercase }
.se-th { display: flex; flex-wrap: wrap; gap: .6rem }
.se-sw { min-height: 44px; padding: 0 1rem; border: 2.5px solid var(--ink); border-radius: 12px; box-shadow: 3px 3px 0 var(--ink); font: 700 0.8125rem/1 var(--mono, monospace); text-transform: uppercase; letter-spacing: .08em; cursor: pointer }
.se-sw.on { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--ink); outline: 3px solid var(--acc); outline-offset: 2px }
[data-th="paper"] { background: #f4efe6; color: #14120f } [data-th="sand"] { background: #e6dfd0; color: #14120f } [data-th="bone"] { background: #d8d0bf; color: #14120f } [data-th="ink"] { background: #14120f; color: #f4efe6 } [data-th="umber"] { background: #2e2820; color: #f4efe6 }
</style>
