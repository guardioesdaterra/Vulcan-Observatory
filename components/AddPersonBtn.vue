<template>
  <NuxtLink class="apb mono" :class="{ solid, sm }" :to="to" :aria-label="label">
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
    <span class="apb-l">{{ text || t('Adicionar Pessoa') }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
// Reusable "add a person" entry: opens the person intake form (reviewed by an admin before anything goes live).
const props = defineProps<{ name?: string; city?: string; text?: string; solid?: boolean; sm?: boolean }>()
const { t } = useLocale()
const to = computed(() => ({ path: '/adicionar-pessoa', query: Object.fromEntries(Object.entries({ nome: props.name, cidade: props.city }).filter(([, v]) => v)) as Record<string, string> }))
const label = computed(() => `${props.text || t('Adicionar Pessoa')}${props.name ? ': ' + props.name : ''}`)
</script>

<style scoped>
.apb { display:inline-flex; flex-flow:row nowrap; align-items:center; justify-content:center; gap:.5rem; box-sizing:border-box; max-width:100%; min-height:44px; padding:0 clamp(.75rem,3.4vw,1.1rem); border:1px solid currentColor; border-radius:99px; font-size:clamp(10px,2.9vw,11px); letter-spacing:clamp(.04em,.6vw,.1em); line-height:1; white-space:nowrap; text-transform:uppercase; text-decoration:none; color:inherit; opacity:.94; transition:background .25s, color .25s, border-color .25s, opacity .25s, transform .25s }
.apb svg { flex:none; width:13px; height:13px; transition:transform .3s }
.apb-l { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.apb:hover { background:#d03608; border-color:#d03608; color:#fff; opacity:1; transform:translateY(-1px) } .apb:hover svg { transform:rotate(90deg) }
.apb:focus-visible { outline:2px solid var(--acc); outline-offset:3px }
.apb.solid { background:#d03608; border-color:#d03608; color:#fff }
.apb.solid:hover { background:#fff; color:#0b0a09; border-color:#fff }
.apb.sm { padding:0 clamp(.7rem,3vw,.9rem) }
@media (prefers-reduced-motion:reduce) { .apb, .apb svg { transition:none } .apb:hover { transform:none } }
</style>
