<template>
  <main>
    <PageHead kicker="Transparência" title="Fontes" lede="Saúde da coleta diária, fonte a fonte. Uma fonte que falha não derruba as outras; o erro fica visível aqui até voltar." />
    <div class="fs-row fs-pg fs-r"><FaunaSil id="scinax" /></div>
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
const { data } = await useFetch<{ sources: any[] }>(`${base}data/health.json`, { server: false, default: () => ({ sources: [] }) })
const health = data
useHead({ title: 'Fontes · Vulcan Observatory' })
</script>
