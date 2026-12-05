<template>
  <header class="hdr">
    <NuxtLink to="/" class="logo" data-cursor="início">Vulcão<sup style="font-size:.5em">®</sup></NuxtLink>
    <nav class="nav mono">
      <NuxtLink to="/mapa">Mapa</NuxtLink><NuxtLink to="/explorar">Explorar</NuxtLink><NuxtLink to="/fontes">Fontes</NuxtLink><NuxtLink to="/sobre">Sobre</NuxtLink>
      <div class="tsw" role="group" aria-label="Tema">
        <button v-for="o in opts" :key="o.v" :class="{ on: choice === o.v }" :aria-pressed="choice === o.v" @click="choice = o.v">{{ o.l }}</button>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import type { ThemeChoice } from '~/composables/useTheme'
const { choice } = useTheme()
const opts: { v: ThemeChoice; l: string }[] = [{ v: 'light', l: 'Claro' }, { v: 'dark', l: 'Escuro' }, { v: 'auto', l: 'Auto' }]
</script>
