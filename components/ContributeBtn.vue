<template>
  <a class="cb mono" :class="{ solid, sm }" :href="href" :aria-label="label" role="button" @click.prevent="open">
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
    <span>{{ text || t('Contribuir') }}</span>
  </a>
</template>

<script setup lang="ts">
// Individual "contribute" entry: opens the intake form with the topic prefilled (kind, city, note). Review by an admin still applies.
const props = defineProps<{ kind?: string; city?: string; note?: string; species?: string; text?: string; solid?: boolean; sm?: boolean }>()
const { t } = useLocale()
const q = computed(() => Object.fromEntries(Object.entries({ tipo: props.kind, cidade: props.city, nota: props.note, especie: props.species }).filter(([, v]) => v)) as Record<string, string>)
const { show } = useContributeModal()
const open = () => show(q.value)
const router = useRouter()
const href = computed(() => router.resolve({ path: '/contribuir', query: q.value }).href)
const label = computed(() => `${props.text || t('Contribuir')}${props.note ? ': ' + props.note : props.city ? ': ' + props.city : ''}`)
</script>

<style scoped>
.cb { display:inline-flex; align-items:center; gap:.45rem; min-height:44px; padding:0 1rem; border:1px solid currentColor; border-radius:99px; font-size:11px; letter-spacing:.1em; text-transform:uppercase; text-decoration:none; color:inherit; opacity:.92; transition:background .2s, color .2s, border-color .2s, opacity .2s }
.cb:hover { background:#d03608; border-color:#d03608; color:#fff; opacity:1 }
.cb.solid { background:#d03608; border-color:#d03608; color:#fff }
.cb.solid:hover { background:#fff; color:#0b0a08; border-color:#fff }
.cb.sm { min-height:44px; padding:0 .8rem }
</style>
