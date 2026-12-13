<template>
  <main>
    <PageHead :kicker="t('Transparência')" :title="t('Fontes')" :lede="t('Saúde da coleta diária, fonte a fonte. Uma fonte que falha não derruba as outras; o erro fica visível aqui até voltar.')" />
    <div class="fs-row fs-pg fs-r"><FaunaSil id="scinax" /></div>
    <p class="mono">{{ t('O Observatório é um agregador. Os dados de cultura vêm do Mapa da Cultura (MinC), da Floresta Ativista, do Fora do Eixo e da Mídia Ninja, além do OpenStreetMap. Cada item mostra a fonte e a data.') }}</p>
    <p class="mono" :style="{ color: stale.length ? '#ff6a3d' : 'inherit' }">{{ t('Atualizado em') }} {{ fmt(health.generated_at) }}<template v-if="stale.length"> · {{ t('Atenção, dados parados há mais de 3 dias') }}: {{ stale.map((x) => x.name + ' (' + fmt(x.at) + ')').join(', ') }}</template></p>
    <div class="tbl-wrap">
      <table class="velvet">
        <thead><tr><th align="left">Fonte</th><th align="left">Tipo</th><th align="left">Estado</th><th align="right">Itens</th></tr></thead>
        <tbody><tr v-for="s in (all ? health.sources : health.sources.slice(0, 6))" :key="s.id">
          <td><a :href="s.url" target="_blank" rel="noopener">{{ s.name }}</a></td><td>{{ s.kind }}</td>
          <td><span class="badge" :class="s.status === 'ok' ? 'ok' : 'warn'">{{ s.status }}</span><span v-if="s.note" class="muted"> · {{ s.note }}</span></td>
          <td align="right">{{ s.items }}</td></tr></tbody>
      </table>
      <div v-if="health.sources.length > 6" class="ml-m"><button type="button" class="btn line ml-b" :aria-expanded="all" @click="all = !all">{{ all ? t('Ver menos') : t('Ver mais') }}<span class="mono ml-c">{{ all ? '' : ` +${health.sources.length - 6}` }}</span></button></div>
    </div>
  </main>
    <div class="fs-row fs-pg fs-r"><FaunaSil id="puma" /></div>
</template>

<script setup lang="ts">
const all = ref(false)
const { t } = useLocale()
const base = useRuntimeConfig().app.baseURL
const { data } = await useFetch<{ generated_at?: string; sources: any[] }>(`${base}data/health.json`, { server: false, default: () => ({ sources: [] }) })
const feeds = [['data/health.json', 'Coleta diária'], ['data/eg-summary.json', 'ANM, processos e áreas protegidas'], ['data/dam-board.json', 'ANM, boletim de barragens (mensal, limite 45 dias)'], ['data/terras-raras-municipios.json', 'Terras raras por município']]
const at = ref<{ name: string; at: string; max: number }[]>([])
onMounted(async () => { at.value = (await Promise.all(feeds.map(async ([f, name]) => { try { const j = await (await fetch(base + f)).json(); return { name, at: j.generated_at, max: f.includes('dam') ? 45 : 3 } } catch { return { name, at: '', max: 3 } } }))) })
const stale = computed(() => at.value.filter((x) => !x.at || Date.now() - new Date(x.at).getTime() > x.max * 864e5))
const fmt = (d?: string) => d ? new Date(d).toLocaleDateString('pt-BR') : 'sem data'
const health = data
useHead({ title: 'Fontes · Vulcan Observatory' })
</script>
