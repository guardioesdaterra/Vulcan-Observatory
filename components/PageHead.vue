<template>
  <header class="page-head">
    <p class="ph-kick"><span class="badge ok">{{ kicker }}</span></p>
    <h1>{{ title }}</h1>
    <p v-if="lede" class="lede">{{ lede }}</p>
    <slot />
    <div class="divider-pixel" aria-hidden="true" />
  </header>
</template>

<script setup lang="ts">
defineProps<{ kicker: string; title: string; lede?: string }>()
</script>

<style scoped>
.page-head { padding-top: clamp(7rem, 16vw, 10rem) }
.ph-kick { margin: 0 0 calc(var(--px)*4) }
.page-head .divider-pixel { margin: calc(var(--px)*10) 0 0 }
</style>
