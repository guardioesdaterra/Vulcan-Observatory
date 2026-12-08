<template>
  <div class="egm">
    <iframe v-if="on" ref="frame" :src="src" :title="t('Mapa EG-Maps do Planalto Vulcânico')" loading="lazy" referrerpolicy="no-referrer" allow="fullscreen; geolocation" />
    <div v-else ref="ph" class="egm-ph mono">{{ t('Carregando o mapa…') }}</div>
    <button v-if="on && gate && !active" type="button" class="egm-veil" :aria-label="t('Tocar para interagir')" @click="active = true">
      <span class="egm-veil-label mono">{{ t('Tocar para interagir') }}</span>
    </button>
    <a v-if="!bare" class="egm-open btn line" :href="src" target="_blank" rel="noopener">{{ t('Abrir o mapa em outra aba') }} <span></span></a>
  </div>
</template>

<script setup lang="ts">
import { EG_MAP_URL } from '~/content/home'
// gate: tap-to-activate veil (off on home, which has its own activation pill)
const props = withDefaults(defineProps<{ eager?: boolean; bare?: boolean; gate?: boolean }>(), { eager: false, bare: false, gate: true })
const { t } = useLocale()
// Lean embed: no header/dock/controls (hideAll), the rest is configured in EG-Maps docs/embed-mode.md.
const src = `${EG_MAP_URL}?embed=true&hideAll=true`
const on = ref(false), active = ref(false)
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
.egm-veil { position: absolute; inset: 0; z-index: 2; display: grid; place-items: center; background: color-mix(in srgb, var(--bg) 45%, transparent); cursor: pointer; border: 0; padding: 0 }
.egm-veil-label { padding: .6rem 1rem; border-radius: .5rem; background-color: color-mix(in srgb, var(--bg) 85%, transparent); background-image: var(--geo); background-size: 340px 340px; color: var(--fg); font-size: .85rem }
.egm-open { position: absolute; left: 1rem; bottom: 1rem; z-index: 3; padding: .6rem 1rem; background-color: color-mix(in srgb, var(--bg) 85%, transparent); background-image: var(--geo); background-size: 340px 340px; backdrop-filter: blur(6px); font-size: .85rem }
</style>
