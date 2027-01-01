<template>
  <span class="dt">
    <button type="button" class="dt-b" :aria-expanded="open ? 'true' : 'false'" :aria-label="en ? `Explain ${label}` : `Explicar ${label}`" @click.stop.prevent="show">
      <slot>{{ label.split(' · ')[0] }}</slot>
    </button>
    <Teleport to="body">
      <div v-if="open" class="dt-bg" @click.self="hide">
        <div ref="panel" class="dt-p" role="dialog" aria-modal="true" :aria-label="label" tabindex="-1">
          <div class="dt-top">
            <p class="dt-k mono">{{ en ? 'glossary' : t.novo ? 'termo novo no glossário' : 'glossário' }}</p>
            <button type="button" class="dt-x mono" :aria-label="en ? 'Close' : 'Fechar'" @click="hide">{{ en ? 'close ✕' : 'fechar ✕' }}</button>
          </div>
          <h4 class="dt-h display">{{ label }}</h4>
          <p class="dt-d">{{ body }}</p>
          <p v-if="why" class="dt-w"><span class="mono">{{ en ? 'why it matters' : 'por que importa' }}</span>{{ why }}</p>
          <p v-if="now" class="dt-n mono">{{ now }}</p>
        </div>
      </div>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
import { DAM_TERM_BY_ID } from '~/composables/useDamGlossary'

const props = defineProps<{ term: string }>()
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const open = ref(false)
const panel = ref<HTMLElement | null>(null)
const t = computed(() => DAM_TERM_BY_ID[props.term] ?? { id: props.term, term: props.term, term_en: props.term, d: '', d_en: '' })
const label = computed(() => (en.value ? t.value.term_en || t.value.term : t.value.term) || props.term)
const body = computed(() => (en.value ? t.value.d_en || t.value.d : t.value.d) || '')
const why = computed(() => (en.value ? t.value.why_en || t.value.why : t.value.why) || '')
const now = computed(() => (en.value ? t.value.now_en || t.value.now : t.value.now) || '')

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') hide()
}
async function show() {
  open.value = true
  await nextTick()
  panel.value?.focus()
  window.addEventListener('keydown', onKey)
}
function hide() {
  open.value = false
  window.removeEventListener('keydown', onKey)
}
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.dt { display: inline }
.dt-b {
  /* Termo sublinhado no meio do texto: 21 px de altura. O padding com margem negativa
     dá 45 px de alvo de toque sem empurrar uma linha sequer. */
  padding: 12px 0;
  margin: -12px 0;
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  padding: 0;
  cursor: help;
  text-decoration: underline dotted rgba(255, 75, 31, 0.7);
  text-underline-offset: 3px;
  text-decoration-thickness: 1px;
}
.dt-b:hover, .dt-b:focus-visible { color: var(--acc-t, #ff4b1f); text-decoration-color: currentColor }
.dt-b:focus-visible { outline: 1px solid var(--acc-t, #ff4b1f); outline-offset: 3px }

.dt-bg {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  animation: dt-in 0.16s ease-out;
}
.dt-p {
  width: 100%;
  max-width: 640px;
  max-height: 82vh;
  overflow: auto;
  background: var(--bg, #0a0a0a);
  border: 1px solid var(--hair, #3a3330);
  border-bottom: 0;
  border-radius: 18px 18px 0 0;
  padding: 18px 20px calc(20px + env(safe-area-inset-bottom));
  box-shadow: 0 -24px 60px rgba(0, 0, 0, 0.45);
  outline: none;
}
.dt-top { display: flex; align-items: center; justify-content: space-between; gap: 12px }
.dt-k { margin: 0; font-size: 0.6875rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--acc-t, #ff4b1f) }
.dt-x { background: none; border: 0; color: var(--mut, #a8a09a); font-size: 0.6875rem; letter-spacing: 0.12em; text-transform: uppercase; cursor: pointer; padding: 6px 0 }
.dt-x:hover { color: var(--ink, #f5efe8) }
.dt-h { margin: 10px 0 12px; font-size: clamp(1.5rem, 5vw, 1.9rem); line-height: 1.1; color: var(--ink, #f5efe8) }
.dt-d { margin: 0 0 14px; font-size: 1rem; line-height: 1.6; color: var(--ink, #f5efe8) }
.dt-w { margin: 0 0 14px; font-size: 0.9375rem; line-height: 1.6; color: var(--ink, #f5efe8); border-left: 2px solid var(--acc, #ff4b1f); padding-left: 12px }
.dt-w .mono { display: block; font-size: 0.6875rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--acc-t, #ff4b1f); margin-bottom: 4px }
.dt-n { margin: 0; font-size: 0.75rem; line-height: 1.5; color: var(--mut, #a8a09a) }

@media (min-width: 901px) {
  .dt-bg { align-items: center }
  .dt-p { border: 1px solid var(--hair, #3a3330); border-bottom: 1px solid var(--hair, #3a3330); border-radius: 18px; max-height: 70vh; box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5) }
}
@media (prefers-reduced-motion: reduce) {
  .dt-bg { animation: none }
}
@keyframes dt-in {
  from { opacity: 0; transform: translateY(8px) }
  to { opacity: 1; transform: none }
}
</style>
