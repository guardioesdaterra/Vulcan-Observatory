<template>
  <button type="button" class="vo-share" :class="{ labeled }" :title="label" :aria-label="label" @click="share">
    <svg v-if="!copied" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13" /><path d="m7 8 5-5 5 5" /><path d="M5 13v5a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-5" /></svg>
    <svg v-else viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>
    <span v-if="labeled">{{ copied ? copiedLabel : label }}</span>
    <span v-else class="sr-only" role="status">{{ copied ? copiedLabel : '' }}</span>
  </button>
</template>

<script setup lang="ts">
// Web Share API with clipboard fallback: native share sheet where it exists, copy link elsewhere.
const props = withDefaults(defineProps<{ title: string; text?: string; url?: string; labeled?: boolean }>(), { labeled: false })
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const native = ref(false)
const copied = ref(false)
const label = computed(() => (native.value ? (en.value ? 'Share' : 'Compartilhar') : (en.value ? 'Copy link' : 'Copiar link')))
const copiedLabel = computed(() => (en.value ? 'Link copied' : 'Link copiado'))
onMounted(() => { native.value = typeof navigator.share === 'function' })
let timer: ReturnType<typeof setTimeout> | undefined
async function share() {
  const url = props.url || window.location.href
  if (native.value) {
    try { await navigator.share({ title: props.title, text: props.text || props.title, url }); return } catch (e) { if ((e as DOMException)?.name === 'AbortError') return }
  }
  try {
    await navigator.clipboard.writeText(url)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => { copied.value = false }, 2500)
  } catch { /* clipboard can be unavailable outside a secure context */ }
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<style scoped>
.vo-share { display: inline-flex; align-items: center; justify-content: center; gap: .45em; min-width: 44px; min-height: 44px; padding: .42em; border: 1px solid currentColor; border-radius: 99px; background: transparent; color: inherit; font: 600 .82rem/1.2 var(--sans); cursor: pointer }
.vo-share.labeled { padding: .42em .9em }
</style>
