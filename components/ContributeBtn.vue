<template>
  <a class="cb mono" :class="{ solid, sm }" :href="href" :aria-label="label" :title="text || undefined" role="button" @click.prevent="open">
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
    <span class="cb-l">{{ text || t('Contribuir') }}</span>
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
const label = computed(() => `${props.text || t('Contribuir')}${props.note ? ': ' + props.note : props.city ? ': ' + cityLabel(props.city) : ''}`)
</script>

<style scoped>
.cb { display:inline-flex; flex-flow:row nowrap; align-items:center; justify-content:center; gap:.5rem; box-sizing:border-box; max-width:100%; min-height:44px; padding:0 clamp(.75rem,3.4vw,1.1rem); border:1px solid currentColor; border-radius:99px; font-size:clamp(10px,2.9vw,11px); letter-spacing:clamp(.04em,.6vw,.1em); line-height:1; white-space:nowrap; text-transform:uppercase; text-decoration:none; color:inherit; opacity:.94; transition:background .25s, color .25s, border-color .25s, opacity .25s, transform .25s }
.cb svg { flex:none; width:13px; height:13px; transition:transform .3s }
.cb-l { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.cb:hover { background:#d03608; border-color:#d03608; color:#fff; opacity:1; transform:translateY(-1px) } .cb:hover svg { transform:rotate(90deg) }
.cb:focus-visible { outline:2px solid var(--acc); outline-offset:3px }
.cb.solid { background:#d03608; border-color:#d03608; color:#fff }
.cb.solid:hover { background:#fff; color:#0b0a09; border-color:#fff }
.cb.sm { padding:0 clamp(.7rem,3vw,.9rem) }
@media (prefers-reduced-motion:reduce) { .cb, .cb svg { transition:none } .cb:hover { transform:none } }
</style>
