<template>
  <div class="shell paper">
    <ClientOnly><BitsAurora class="bg-aurora" :color-stops="['#2f5d3a', '#b8742a', '#6b2d2a']" :amplitude="0.7" :blend="0.6" v-if="showFx" /></ClientOnly>
    <header class="top">
      <NuxtLink to="/" class="brand">Observatório Vulcão</NuxtLink>
      <nav>
        <NuxtLink to="/mapa">Mapa</NuxtLink>
        <NuxtLink to="/explorar">Explorar</NuxtLink>
        <NuxtLink to="/fontes">Fontes</NuxtLink>
        <NuxtLink to="/sobre">Sobre</NuxtLink>
        <ClientOnly><button class="theme" :aria-label="'Tema: ' + mode" @click="cycle()">{{ mode === 'dark' ? 'Escuro' : 'Claro' }}</button><template #fallback><button class="theme">Tema</button></template></ClientOnly>
      </nav>
    </header>
    <NuxtPage />
    <footer class="foot">
      <span>Dados públicos, com fonte e data de coleta em cada item.</span>
      <a href="legacy/">Site anterior</a>
    </footer>
  </div>
</template>

<script setup lang="ts">
const { mode, cycle } = useTheme()
const showFx = useFxEnabled()
</script>
