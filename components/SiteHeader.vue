<template>
  <header class="hdr">
    <NuxtLink to="/" class="logo" data-cursor="início">{{ t('Vulcão') }}®</NuxtLink>
    <nav class="nav mono">
      <NuxtLink to="/mapa">{{ t('Mapa') }}</NuxtLink><NuxtLink to="/explorar">{{ t('Explorar') }}</NuxtLink><NuxtLink to="/fontes">{{ t('Fontes') }}</NuxtLink><NuxtLink to="/sobre">{{ t('Sobre') }}</NuxtLink>
      <a :href="legacy" class="orig" data-cursor="html">{{ t('Original') }} ↗</a>
      <div class="tsw" role="group" aria-label="Idioma / Language">
        <button :class="{ on: locale === 'pt' }" :aria-pressed="locale === 'pt'" @click="setLocale('pt')">PT</button>
        <button :class="{ on: locale === 'en' }" :aria-pressed="locale === 'en'" @click="setLocale('en')">EN</button>
      </div>
      <div class="tsw" role="group" :aria-label="t('Tema')">
        <button v-for="o in opts" :key="o.v" :class="{ on: choice === o.v }" :aria-pressed="choice === o.v" @click="choice = o.v">{{ t(o.l) }}</button>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import type { ThemeChoice } from '~/composables/useTheme'
const { choice } = useTheme()
const { t, locale, setLocale } = useLocale()
const legacy = useRuntimeConfig().app.baseURL + 'legacy/'
const opts: { v: ThemeChoice; l: string }[] = [{ v: 'light', l: 'Claro' }, { v: 'dark', l: 'Escuro' }]
</script>

<style scoped>
.orig { border:1px solid currentColor; border-radius:999px; padding:.3rem .8rem; text-decoration:none }
.orig:hover { background:#fff; color:#000 }
.orig::after { display:none }
@media (max-width:700px) { .orig { display:none } }
</style>
