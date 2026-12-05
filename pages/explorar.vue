<template>
  <main>
    <h1>Explorar</h1>
    <div class="filters">
      <input v-model="raw" type="search" placeholder="Buscar por nome" />
      <select v-model="city"><option value="">Todas as cidades</option><option v-for="c in CITIES" :key="c">{{ c }}</option></select>
      <select v-model="type"><option value="">Todos os tipos</option><option v-for="(l, t) in TYPE_LABEL" :key="t" :value="t">{{ l }}</option></select>
      <span class="muted">{{ filtered.length }} resultados</span>
    </div>
    <div class="grid">
      <article v-for="e in visible" :key="e.id" class="card velvet">
        <span class="pill">{{ TYPE_LABEL[e.type] ?? e.type }}</span> <span class="pill">{{ e.city }}</span>
        <h3>{{ e.name }}</h3>
        <a v-if="e.url" :href="e.url" target="_blank" rel="noopener">Abrir a matéria</a>
        <p class="muted" style="font-size:.85rem">Fonte: <a :href="e.source.url" target="_blank" rel="noopener">{{ e.source.name }}</a><span v-if="e.source.license"> · {{ e.source.license }}</span> · coletado em {{ e.source.collected_at.slice(0, 10) }}</p>
      </article>
    </div>
    <p v-if="visible.length < filtered.length"><button class="btn" @click="limit += 60">Mostrar mais</button></p>
  </main>
</template>

<script setup lang="ts">
const route = useRoute()
const entities = await useEntities()
const raw = ref('')
const qRaw = refDebounced(raw, 150)
const city = ref('')
const type = ref('')
// Query string is only known in the browser (static build), so read it after mount.
onMounted(() => { city.value = String(route.query.cidade ?? ''); type.value = String(route.query.tipo ?? '') })
const limit = ref(60)
const filtered = computed(() => {
  const s = qRaw.value.trim().toLowerCase()
  return entities.value.entities.filter((e) => (!city.value || e.city === city.value) && (!type.value || e.type === type.value) && (!s || e.name.toLowerCase().includes(s)))
})
const visible = computed(() => filtered.value.slice(0, limit.value))
watch([city, type, qRaw], () => (limit.value = 60))
</script>
