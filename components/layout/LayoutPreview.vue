<template>
  <div class="lp" :class="[bp === 'm' ? 'm' : bp === 'd' ? 'd' : 'auto']" role="img" :aria-label="label">
    <div class="lp-back" aria-hidden="true"><img v-if="bgSrc" :src="bgSrc" alt="" loading="lazy" decoding="async" /><i v-if="doc?.bg?.shade" :style="{ opacity: doc.bg.shade }" /></div>
    <LayoutStage v-if="doc" :doc="doc" :bp="bp" :lang="locale" />
  </div>
</template>

<script setup lang="ts">
import { resolveSrc, cleanDoc, type LayoutDoc, type Bp } from '~/composables/layoutDoc'
// Read-only rendering of a layout document (page canvas on place pages, before/after views in the admin).
// The document is re-validated here; HTML/JS blocks only ever run inside LayoutStage's sandboxed iframes.
const props = withDefaults(defineProps<{ doc?: LayoutDoc | null; bp?: Bp | 'auto'; label?: string }>(), { bp: 'auto', label: '' })
const { locale } = useLocale()
const img = useImg(); const cfg = useRuntimeConfig(); const apiBase = useApiBase()
const doc = computed(() => (props.doc ? cleanDoc(props.doc).doc || null : null))
const bgSrc = computed(() => (doc.value?.bg?.img ? resolveSrc(doc.value.bg.img, { img, api: apiBase, site: cfg.app.baseURL }) : ''))
</script>

<style scoped>
.lp { position:relative; width:100%; background:#0c0912; border-radius:var(--r,28px); overflow:hidden; aspect-ratio:16 / 9; container:lp / size }
.lp.m { width:min(390px,100%); aspect-ratio:390 / 780; margin:0 auto }
@media (max-width:800px) { .lp.auto { width:min(420px,100%); aspect-ratio:390 / 780; margin:0 auto } }
.lp-back, .lp-back img, .lp-back i { position:absolute; inset:0; width:100%; height:100%; display:block } .lp-back img { object-fit:cover } .lp-back i { background:#000 }
</style>
