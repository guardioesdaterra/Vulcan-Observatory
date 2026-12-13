<template>
  <div class="egm">
    <iframe v-if="on" ref="frame" :src="src" :title="t('Mapa EG-Maps do Planalto Vulcânico')" :loading="eager ? 'eager' : 'lazy'" referrerpolicy="no-referrer" allow="fullscreen; geolocation" />
    <div v-else ref="ph" class="egm-ph mono">{{ t('Carregando o mapa…') }}</div>
    <a v-if="!bare" class="egm-open btn line" :href="src" target="_blank" rel="noopener">{{ t('Abrir o mapa em outra aba') }} <span></span></a>
  </div>
</template>

<script setup lang="ts">
import { EG_MAP_URL } from '~/content/home'
const props = withDefaults(defineProps<{ eager?: boolean; bare?: boolean; locate?: boolean }>(), { eager: false, bare: false })
const { t } = useLocale()
// Lean embed: no header/dock/controls (hideAll), the rest is configured in EG-Maps docs/embed-mode.md.
const src = computed(() => `${EG_MAP_URL}?embed=true&hideAll=true${props.locate ? '&locate=1' : ''}`)
const on = ref(false)
const ph = ref<HTMLElement>(), frame = ref<HTMLIFrameElement>()
// The EG-Maps page loads only when it is near the viewport, so the home stays light.
onMounted(() => { if (props.eager) { on.value = true; return } useIntersectionObserver(ph, ([e]) => { if (e?.isIntersecting) on.value = true }, { rootMargin: '50% 0px' }) })
// Tell the embed when it leaves the viewport so it can pause rendering work.
useIntersectionObserver(frame, ([e]) => {
  frame.value?.contentWindow?.postMessage({ source: 'eg-host', type: 'host:visibility', payload: { visible: !!e?.isIntersecting } }, new URL(EG_MAP_URL).origin)
}, { threshold: 0 })
</script>

<style scoped>
.egm { position: relative; width: 100%; height: 100%; background-color: var(--panel); background-image: var(--geo); background-size: 340px 340px }
.egm iframe { width: 100%; height: 100%; border: 0; display: block }
.egm-ph { display: grid; place-items: center; height: 100%; color: var(--mut) }
.egm-open { position: absolute; left: 1rem; bottom: 1rem; z-index: 3; padding: .6rem 1rem; background-color: color-mix(in srgb, var(--bg) 85%, transparent); background-image: var(--geo); background-size: 340px 340px; backdrop-filter: blur(6px); font-size: .85rem }
</style>
