<template>
  <main>
    <section class="hero">
      <span class="pill">Planalto Alcalino · Minas Gerais e São Paulo</span>
      <h1 class="title"><BitsSplitText text="O vulcão que ainda fala" tag="span" split-type="words" text-align="left" :delay="90" :duration="0.9" trigger="load" /></h1>
      <p class="lede">Eventos, espaços culturais, nascentes, jornais, órgãos públicos e pesquisas das sete cidades do vulcão alcalino, reunidos em um lugar, com a fonte de cada informação.</p>
      <p><NuxtLink to="/mapa"><BitsStarBorder as="span" :radius="999" color="#e0a35c" text-color="inherit" background-color="transparent" border-color="transparent" style="display:inline-block">Abrir o mapa</BitsStarBorder></NuxtLink>
        <NuxtLink to="/explorar" class="btn" style="margin-left:.6rem;text-decoration:none">Explorar a lista</NuxtLink></p>
    </section>
    <section class="stats">
      <div class="stat velvet"><b>{{ entities.entities.length }}</b><span class="muted">itens coletados</span></div>
      <div class="stat velvet" v-for="(n, t) in counts" :key="t"><b>{{ n }}</b><span class="muted">{{ TYPE_LABEL[t] ?? t }}</span></div>
      <div class="stat velvet"><b>{{ CITIES.length }}</b><span class="muted">cidades</span></div>
    </section>
    <p class="muted" v-if="entities.generated_at">Última coleta: {{ new Date(entities.generated_at).toLocaleString('pt-BR') }}</p>
    <h2>Cidades</h2>
    <div class="grid">
      <NuxtLink v-for="c in CITIES" :key="c" :to="{ path: '/explorar', query: { cidade: c } }" class="card velvet" style="text-decoration:none;color:inherit">
        <h3>{{ c }}</h3><span class="muted">{{ cityCount[c] ?? 0 }} itens</span>
      </NuxtLink>
    </div>
  </main>
</template>

<script setup lang="ts">
const entities = await useEntities()
const counts = computed(() => entities.value.entities.reduce<Record<string, number>>((a, e) => ((a[e.type] = (a[e.type] ?? 0) + 1), a), {}))
const cityCount = computed(() => entities.value.entities.reduce<Record<string, number>>((a, e) => ((a[e.city] = (a[e.city] ?? 0) + 1), a), {}))
</script>
