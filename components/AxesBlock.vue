<template>
  <section v-if="groups.length" class="ax" aria-labelledby="ax-h">
    <h2 id="ax-h" class="mono ax-h">{{ t('Frentes, eixos e temáticas') }}</h2>
    <div v-for="g in groups" :key="g.kind" class="ax-g">
      <h3 class="mono ax-k">{{ t(LABEL[g.kind] || g.kind) }}</h3>
      <ul>
        <li v-for="a in g.items" :key="a.label"><b>{{ a.label }}</b><span v-if="a.description">{{ a.description }}</span></li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
export type Axis = { kind: string; label: string; description?: string | null; ord?: number | null }
const props = defineProps<{ axes?: Axis[] | null }>()
const { t } = useLocale()
const LABEL: Record<string, string> = { frente: 'Frentes', eixo: 'Eixos', tematica: 'Temáticas' }
const ORDER = ['frente', 'eixo', 'tematica']
const groups = computed(() => {
  const by = new Map<string, Axis[]>()
  for (const a of props.axes || []) if (a?.label) (by.get(a.kind) || by.set(a.kind, []).get(a.kind)!).push(a)
  return [...by.entries()].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])).map(([kind, items]) => ({ kind, items: items.sort((x, y) => (x.ord ?? 0) - (y.ord ?? 0)) }))
})
</script>

<style scoped>
.ax { border-top: 1px solid var(--hair); padding-top: 1.4rem; margin: 2rem 0 }
.ax-h { margin: 0 0 1rem; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; opacity: .7 }
.ax-g { margin-bottom: 1.2rem } .ax-k { margin: 0 0 .5rem; font-size: 10.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--acc-t) }
.ax ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: .6rem }
.ax li { display: grid; gap: .25rem; padding: .8rem 1rem; border: 1px solid var(--hair); border-radius: 18px; background: var(--surface) } .ax li b { font-weight: 500 } .ax li span { font-size: 13px; line-height: 1.45; opacity: .8 }
</style>
