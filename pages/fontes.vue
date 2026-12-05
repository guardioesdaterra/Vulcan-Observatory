<template>
  <main>
    <h1>Fontes e saúde da coleta</h1>
    <p class="muted">Gerado a cada coleta diária. Fonte que falha não derruba as outras.</p>
    <table class="velvet" style="width:100%;border-collapse:collapse">
      <thead><tr><th align="left">Fonte</th><th align="left">Tipo</th><th align="left">Estado</th><th align="right">Itens</th></tr></thead>
      <tbody><tr v-for="s in health.sources" :key="s.id" style="border-top:1px solid var(--line)">
        <td><a :href="s.url" target="_blank" rel="noopener">{{ s.name }}</a></td><td>{{ s.kind }}</td><td>{{ s.status }}<span v-if="s.note" class="muted"> · {{ s.note }}</span></td><td align="right">{{ s.items }}</td></tr></tbody>
    </table>
  </main>
</template>

<script setup lang="ts">
const base = useRuntimeConfig().app.baseURL
const { data } = await useFetch<{ sources: any[] }>(`${base}data/health.json`, { server: false, default: () => ({ sources: [] }) })
const health = data
</script>
