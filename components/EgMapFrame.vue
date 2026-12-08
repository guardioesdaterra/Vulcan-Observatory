<template>
  <div class="egm">
    <iframe v-if="on" :src="EG_MAP_URL" :title="t('Mapa EG-Maps do Planalto Vulcânico')" loading="lazy" referrerpolicy="no-referrer" allow="fullscreen; geolocation" />
    <div v-else ref="ph" class="egm-ph mono">{{ t('Carregando o mapa…') }}</div>
    <a v-if="!bare" class="egm-open btn line" :href="EG_MAP_URL" target="_blank" rel="noopener">{{ t('Abrir o mapa em outra aba') }} <span></span></a>
  </div>
</template>

<script setup lang="ts">
import { EG_MAP_URL } from '~/content/home'
const props = withDefaults(defineProps<{ eager?: boolean; bare?: boolean }>(), { eager: false, bare: false })
const { t } = useLocale()
const on = ref(false), ph = ref<HTMLElement>()
// The EG-Maps page loads only when it is near the viewport, so the home stays light.
onMounted(() => { if (props.eager) { on.value = true; return } useIntersectionObserver(ph, ([e]) => { if (e?.isIntersecting) on.value = true }, { rootMargin: '50% 0px' }) })
</script>

<style scoped>
.egm { position: relative; width: 100%; height: 100%; background-color: var(--panel); background-image: var(--geo); background-size: 340px 340px }
.egm iframe { width: 100%; height: 100%; border: 0; display: block }
.egm-ph { display: grid; place-items: center; height: 100%; color: var(--mut) }
.egm-open { position: absolute; left: 1rem; bottom: 1rem; padding: .6rem 1rem; background-color: color-mix(in srgb, var(--bg) 85%, transparent); background-image: var(--geo); background-size: 340px 340px; backdrop-filter: blur(6px); font-size: .85rem }
</style>
