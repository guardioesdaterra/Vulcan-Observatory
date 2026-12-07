<template>
  <main>
    <PageHead num="" :kicker="t('Oportunidades')" :title="t('Oportunidades')" :lede="t('Editais, vagas, oficinas, chamadas e parcerias para quem faz cultura e território no planalto. Cada item traz o link oficial; o que ainda não foi conferido pela equipe fica marcado.')" />
    <div class="op-body">
      <div class="filters" role="search">
        <select v-model="kind" :aria-label="t('Tipo')"><option value="">{{ t('Todos os tipos') }}</option><option v-for="k in kinds" :key="k" :value="k">{{ t(KIND[k] || k) }}</option></select>
        <select v-model="area" :aria-label="t('Área')"><option value="">{{ t('Todas as áreas') }}</option><option v-for="a in areas" :key="a">{{ a }}</option></select>
        <select v-model="city" :aria-label="t('Cidade')"><option value="">{{ t('Todas as cidades') }}</option><option v-for="c in cities" :key="c" :value="c">{{ cityLabel(c) }}</option></select>
        <select v-model="when" :aria-label="t('Prazo')"><option value="open">{{ t('Abertas ou sem prazo') }}</option><option value="soon">{{ t('Fecham em 30 dias') }}</option><option value="all">{{ t('Todas, inclusive encerradas') }}</option></select>
        <button v-if="kind || area || city || when !== 'open'" type="button" class="btn-clear mono" @click="kind = ''; area = ''; city = ''; when = 'open'">{{ t('Limpar filtros') }}</button>
      </div>
      <p class="mono mut op-count" role="status" aria-live="polite">{{ state === 'ok' ? `${shown.length} ${t('oportunidades')}` : '' }}</p>
      <p v-if="state === 'error'" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>
      <ul v-else-if="state === 'loading'" class="op-list" aria-busy="true"><li v-for="n in 4" :key="n" class="op-card op-sk" aria-hidden="true" /></ul>
      <p v-else-if="!shown.length" class="mono mut">{{ t('Nenhuma oportunidade com esses filtros.') }}</p>
      <ul v-else class="op-list">
        <li v-for="o in visible" :key="o.id" class="op-card" :class="{ ended: isEnded(o) }">
          <div class="op-top">
            <span class="mono op-kind">{{ t(KIND[o.kind] || o.kind) }}</span>
            <span v-if="!o.verified" class="mono op-nv" :title="t('Ainda não conferido pela equipe')">{{ t('não verificado') }}</span>
            <span v-if="isEnded(o)" class="mono op-end">{{ t('encerrado') }}</span>
          </div>
          <h2 class="display op-t">{{ o.title }}</h2>
          <p class="mono op-meta"><span v-if="o.org">{{ o.org }}</span><span v-if="o.city">{{ cityLabel(o.city) }}</span><span v-if="o.deadline" class="op-dl">{{ t('prazo') }} {{ fmt(o.deadline) }}</span><span v-if="o.amount">{{ o.amount }}</span></p>
          <p v-if="o.description" class="op-d">{{ o.description }}</p>
          <p v-if="o.areas?.length" class="mono op-ar"><i v-for="a in o.areas" :key="a">{{ a }}</i></p>
          <a v-if="link(o)" :href="link(o)" target="_blank" rel="noopener" class="btn line sm">{{ t('Link oficial') }} ↗</a>
          <span v-else class="mono mut small">{{ t('Sem link oficial registrado') }}</span>
        </li>
      </ul>
      <p v-if="shown.length > visible.length" class="op-more"><button type="button" class="btn line" @click="limit += 24">{{ t('Mostrar mais') }}</button></p>
    </div>
  </main>
</template>

<script setup lang="ts">
type O = { id: string; title: string; kind: string; areas?: string[] | null; org?: string | null; city?: string | null; url?: string | null; deadline?: string | null; amount?: string | null; description?: string | null; verified?: boolean }
const { t, locale } = useLocale()
const api = useApiBase()
const KIND: Record<string, string> = { edital: 'Edital', vaga: 'Vaga', oficina: 'Oficina', chamada: 'Chamada', residencia: 'Residência', parceria: 'Parceria', fomento_resultado: 'Resultado de fomento' }
const state = ref<'loading' | 'ok' | 'error'>('loading')
const all = ref<O[]>([])
const kind = ref(''), area = ref(''), city = ref(''), when = ref('open'), limit = ref(24)
const today = () => new Date().toISOString().slice(0, 10)
const isEnded = (o: O) => !!o.deadline && o.deadline < today()
const link = (o: O) => (o.url && /^https?:\/\//.test(o.url) ? o.url : '')
const fmt = (d: string) => { const [y, m, dd] = d.slice(0, 10).split('-'); return locale.value === 'en' ? `${y}-${m}-${dd}` : `${dd}/${m}/${y}` }
const kinds = computed(() => [...new Set(all.value.map((o) => o.kind))].sort())
const areas = computed(() => [...new Set(all.value.flatMap((o) => o.areas || []))].sort((a, b) => a.localeCompare(b, 'pt')))
const cities = computed(() => [...new Set(all.value.map((o) => o.city).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, 'pt')))
const shown = computed(() => {
  const td = today(), in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)
  return all.value.filter((o) => (!kind.value || o.kind === kind.value) && (!area.value || (o.areas || []).includes(area.value)) && (!city.value || o.city === city.value)
    && (when.value === 'all' || (when.value === 'open' ? !o.deadline || o.deadline >= td : !!o.deadline && o.deadline >= td && o.deadline <= in30)))
})
const visible = computed(() => shown.value.slice(0, limit.value))
watch([kind, area, city, when], () => { limit.value = 24 })
onMounted(async () => { try { all.value = (await $fetch<{ opportunities: O[] }>(`${api}/api/opportunities`)).opportunities || []; state.value = 'ok' } catch { state.value = 'error' } })
useHead(() => ({ title: `${t('Oportunidades')} · Vulcan Observatory`, meta: [{ name: 'description', content: t('Editais, vagas, oficinas e parcerias do planalto, com link oficial e prazo.') }] }))
</script>

<style scoped>
.op-body { padding-bottom: calc(7rem + var(--dock-h, 0px)) }
.filters { display: flex; flex-wrap: wrap; gap: .6rem; margin: 0 0 1rem }
.filters select { min-height: 44px; border: 1px solid var(--hair); border-radius: 99px; background: var(--surface); color: var(--ink); padding: 0 1.1rem; font: inherit; font-size: 0.875rem; flex: 1 1 11rem; min-width: 0 }
.btn-clear { min-height: 44px; padding: 0 1rem; border-radius: 99px; border: 1px solid var(--hair); background: transparent; color: inherit; cursor: pointer; font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase }
@media (max-width: 640px) { .filters select { flex: 1 1 calc(50% - .3rem); padding: 0 .8rem; font-size: 0.8125rem } }
.op-count { font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase; min-height: 1.2em; margin: 0 0 1rem }
.op-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: .9rem }
.op-card { display: grid; gap: .6rem; align-content: start; padding: 1.1rem 1.2rem; border: 1px solid var(--hair); border-radius: 22px; background: var(--surface) } .op-card.ended { opacity: .6 }
.op-card .btn { justify-self: start }
.op-top { display: flex; flex-wrap: wrap; gap: .4rem .7rem; align-items: center }
.op-kind { font-size: 0.7812rem; letter-spacing: .12em; text-transform: uppercase; color: var(--acc-t) }
.op-nv, .op-end { font-size: 0.7812rem; letter-spacing: .1em; text-transform: uppercase; padding: .25rem .6rem; border: 1px solid currentColor; border-radius: 99px } .op-nv { color: var(--acc-t) } .op-end { opacity: .7 }
.op-t { font-size: 1.5rem; line-height: 1.05; font-weight: 400; margin: 0; overflow-wrap: anywhere }
.op-meta { display: flex; flex-wrap: wrap; gap: .2rem .8rem; font-size: 0.7812rem; letter-spacing: .08em; text-transform: uppercase; margin: 0; opacity: .8 } .op-dl { color: var(--acc-t); opacity: 1 }
.op-d { margin: 0; font-size: 0.8438rem; line-height: 1.55; opacity: .88; display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden }
.op-ar { display: flex; flex-wrap: wrap; gap: .2rem .7rem; font-size: 0.7812rem; letter-spacing: .08em; text-transform: uppercase; margin: 0; opacity: .7 } .op-ar i { font-style: normal }
.op-more { margin: 1.4rem 0 0; text-align: center }
.op-sk { min-height: 190px; background: linear-gradient(100deg, var(--surface) 30%, color-mix(in srgb, var(--hair) 55%, var(--surface)) 50%, var(--surface) 70%); background-size: 300% 100%; animation: op-sh 1.4s linear infinite }
@keyframes op-sh { to { background-position: -300% 0 } }
@media (prefers-reduced-motion: reduce) { .op-sk { animation: none } }
</style>
