<template>
  <div class="egm">
    <div v-if="!on" ref="ph" class="egm-ph mono">{{ t('Carregando o mapa…') }}</div>
    <template v-else>
      <iframe ref="frame" :src="src" :title="t('Mapa EG-Maps do Planalto Vulcânico')" :loading="eager ? 'eager' : 'lazy'" referrerpolicy="no-referrer" allow="fullscreen; geolocation" @load="ready = true" />
      <div v-if="!ready" class="egm-ph egm-ph-over mono"><b>{{ t('Carregando o mapa…') }}</b><span>{{ t('O mapa é pesado: pode levar alguns segundos.') }}</span></div>
    </template>
    <a v-if="!bare" class="egm-open btn line" :href="src" target="_blank" rel="noopener">{{ t('Abrir o mapa em outra aba') }} <span></span></a>
  </div>
</template>

<script setup lang="ts">
import { EG_MAP_URL } from '~/content/home'
const props = withDefaults(defineProps<{ eager?: boolean; bare?: boolean; locate?: boolean }>(), { eager: false, bare: false })
const { t, locale } = useLocale()
// Lean embed: no header/dock/controls (hideAll), the rest is configured in EG-Maps docs/embed-mode.md.
// O EG-Maps escolhe o idioma da propria interface (o modal de geolocalizacao, por
// exemplo) pelo parametro lang: sem ele o embed cai no idioma do navegador e um
// visitante em pt-BR via a tela em ingles.
const src = computed(() => `${EG_MAP_URL}?embed=true&hideAll=true&lang=${locale.value}${props.locate ? '&locate=1' : ''}`)
const on = ref(false)
// The embed is heavy (~10 MB): keep the placeholder on screen until the frame has actually loaded.
const ready = ref(false)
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
.egm-ph-over { position: absolute; inset: 0; z-index: 2; align-content: center; gap: 6px; text-align: center; padding: 1rem; background-color: var(--panel); background-image: var(--geo); background-size: 340px 340px }
.egm-ph-over span { font-size: .78rem; opacity: .75 }
.egm-open { position: absolute; left: 1rem; bottom: 1rem; z-index: 3; padding: .6rem 1rem; background-color: color-mix(in srgb, var(--bg) 85%, transparent); background-image: var(--geo); background-size: 340px 340px; backdrop-filter: blur(6px); font-size: .85rem }
</style>
