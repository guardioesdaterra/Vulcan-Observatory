<template>
  <component :is="to ? 'a' : 'span'" :href="to" class="lst mono" :aria-label="`${value} ${label}`">
    <i class="lst-dot" :class="{ off: stale }" aria-hidden="true" />
    <b class="lst-n"><VoNum :value="value" /></b>
    <span class="lst-l">{{ label }}</span>
  </component>
</template>

<script setup lang="ts">
// Inline live stat chip; the number counts up via the shared VoNum engine.
defineProps<{ value: number; label: string; to?: string; stale?: boolean }>()
</script>

<style scoped>
.lst { display:inline-flex; align-items:center; gap:.5rem; min-height:36px; padding:0 .9rem; border:1px solid color-mix(in srgb, currentColor 28%, transparent); border-radius:99px; color:inherit; text-decoration:none; font-size:0.8125rem; letter-spacing:.08em; text-transform:uppercase; background:color-mix(in srgb, currentColor 5%, transparent); max-width:100% }
a.lst:hover { border-color:var(--acc); color:var(--acc) }
.lst-n { font:400 1.35rem/1 var(--serif); letter-spacing:0; font-variant-numeric:tabular-nums; color:var(--acc-t, var(--acc)) }
.lst-l { min-width:0 }
.lst-dot { flex:none; width:7px; height:7px; border-radius:50%; background:#2fbf6b; animation:lsp 2s ease-out infinite } .lst-dot.off { background:currentColor; opacity:.4; animation:none }
@keyframes lsp { 0% { box-shadow:0 0 0 0 rgba(47,191,107,.5) } 70%, 100% { box-shadow:0 0 0 7px rgba(47,191,107,0) } }
@media (prefers-reduced-motion:reduce) { .lst-dot { animation:none } }
</style>
