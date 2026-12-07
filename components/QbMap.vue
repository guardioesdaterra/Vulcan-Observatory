<template>
  <div class="qb-map">
    <div ref="el" class="qb-canvas" role="region" :aria-label="t('Mapa de captações e sedes municipais')" />
    <ul class="qb-leg mono"><li><i class="qb-i" />{{ t('Captação de abastecimento (DMAE, Poços de Caldas)') }}</li><li><i class="qb-s" />{{ t('Sede do município') }}</li></ul>
  </div>
</template>

<script setup lang="ts">
import type { Map as MlMap } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { QB_POINTS, qbSrcTitle } from '~/content/quem-bebe'
const { t, locale } = useLocale()
const el = ref<HTMLElement>()
let map: MlMap | undefined
let ml: typeof import('maplibre-gl') | undefined
const props = defineProps<{ focus?: string }>()
onMounted(async () => {
  ml = await import('maplibre-gl')
  if (!el.value) return
  map = new ml.Map({
    container: el.value!, center: [-46.58, -21.95], zoom: 9, attributionControl: { compact: true }, cooperativeGestures: true,
    style: { version: 8, sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19, attribution: '© OpenStreetMap contributors' } }, layers: [{ id: 'osm', type: 'raster', source: 'osm' }] },
  })
  map.on('load', () => {
    const m = map!
    m.addSource('pts', { type: 'geojson', data: { type: 'FeatureCollection', features: QB_POINTS.map((p) => ({ type: 'Feature', properties: { id: p.id, kind: p.kind }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } })) } })
    m.addLayer({ id: 'pts', type: 'circle', source: 'pts', paint: { 'circle-radius': ['case', ['==', ['get', 'kind'], 'intake'], 8, 6], 'circle-color': ['case', ['==', ['get', 'kind'], 'intake'], '#00b8ff', '#ffd23f'], 'circle-stroke-width': 2, 'circle-stroke-color': '#fff' } })
    m.on('click', 'pts', (ev) => { const id = (ev.features?.[0]?.properties as any)?.id; if (id) open(id) })
    m.on('mouseenter', 'pts', () => { m.getCanvas().style.cursor = 'pointer' }); m.on('mouseleave', 'pts', () => { m.getCanvas().style.cursor = '' })
    const b = new ml!.LngLatBounds(); for (const p of QB_POINTS) b.extend([p.lon, p.lat]); m.fitBounds(b, { padding: 40, maxZoom: 11, duration: 0 })
  })
})
function open(id: string) {
  const p = QB_POINTS.find((x) => x.id === id); if (!p || !map || !ml) return
  const d = document.createElement('div'); d.style.cssText = 'color:#000;font:600 13px system-ui;max-width:230px;display:grid;gap:4px'
  const b = document.createElement('b'); b.textContent = locale.value === 'en' ? p.en : p.pt; d.appendChild(b)
  const c = document.createElement('span'); c.textContent = p.city; c.style.fontWeight = '400'; d.appendChild(c)
  const a = document.createElement('a'); a.href = p.src.url.startsWith('/') ? useRuntimeConfig().app.baseURL.replace(/\/$/, '') + p.src.url : p.src.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = qbSrcTitle(p.src.t, locale.value === 'en') + (p.src.d ? ' · ' + p.src.d : ''); a.style.cssText = 'font-weight:400;font-size:12px;color:#b3270a'; d.appendChild(a)
  new ml.Popup({ closeButton: true, offset: 10 }).setLngLat([p.lon, p.lat]).setDOMContent(d).addTo(map)
}
watch(() => props.focus, (id) => { const p = QB_POINTS.find((x) => x.id === id); if (p && map) { map.flyTo({ center: [p.lon, p.lat], zoom: 11.5 }); open(p.id) } })
onBeforeUnmount(() => map?.remove())
</script>

<style scoped>
.qb-map { position:relative; border:2px solid var(--ink); border-radius:16px; overflow:hidden }
.qb-canvas { width:100%; height:min(70vh,34rem); min-height:320px }
.qb-leg { list-style:none; margin:0; padding:.7rem 1rem; display:flex; flex-wrap:wrap; gap:.4rem 1.2rem; font-size:.72rem; border-top:2px solid var(--ink) }
.qb-leg li { display:flex; align-items:center; gap:.5rem } .qb-leg i { width:.8rem; height:.8rem; border-radius:50%; display:inline-block } .qb-i { background:#00b8ff } .qb-s { background:#ffd23f }
</style>
