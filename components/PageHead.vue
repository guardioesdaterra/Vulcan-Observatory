<template>
  <header class="page-head">
    <p class="ph-kick mono"><template v-if="num !== ''"><b>{{ num || '00' }}</b> <i /></template><span>{{ kicker }}</span></p>
    <h1 class="display">{{ title }}</h1>
    <p v-if="lede" class="lede">{{ lede }}</p>
    <slot />
    <div class="divider-pixel" aria-hidden="true" />
  </header>
</template>

<script setup lang="ts">
defineProps<{ kicker: string; title: string; lede?: string; num?: string }>()
</script>

<style scoped>
.page-head { padding-top: clamp(8rem, 18vw, 12rem) }
.ph-kick { display:flex; gap:1rem; align-items:center; margin:0 0 1.6rem }
.ph-kick b { color:var(--acc-t); font-weight:500 } .ph-kick i { width:clamp(2rem,8vw,6rem); height:1px; background:currentColor; opacity:.5 }
.page-head h1 { font-size:clamp(4rem,12vw,11rem); margin:0 0 1.6rem; line-height:.88 }
.page-head .divider-pixel { margin-top: clamp(2.5rem,6vw,5rem) }
</style>
