<template>
  <div class="lm" :style="{ height }">
    <div ref="el" class="lm-map" />
    <div v-if="legend" class="lm-leg glass mono">
      <label v-for="l in layers" :key="l.id"><input v-model="l.on" type="checkbox" /><i :style="{ background: l.color }" />{{ t(l.label) }}<b>{{ l.count }}</b></label>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Map as MlMap, GeoJSONSource } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
// Map of the plateau: ANM mining claims, protected areas, cultural agents (all from the EG-Maps data we mirror) and what the daily collector finds.
const { t } = useLocale()
const props = withDefaults(defineProps<{ height?: string; legend?: boolean; zoom?: number; interactive?: boolean }>(), { height: '100%', legend: true, zoom: 9.2, interactive: true })
const emit = defineEmits<{ ready: [map: MlMap] }>()
const el = ref<HTMLElement>()
const { isDark } = useTheme()
const base = useRuntimeConfig().app.baseURL
const entities = await useEntities()
const layers = reactive([
  { id: 'claims', label: 'Processos minerários (ANM)', color: '#ff3b1d', on: true, count: 0, ids: ['claims-fill', 'claims-line'] },
  { id: 'ree', label: 'Só terras raras', color: '#ffd23f', on: false, count: 0, ids: [] },
  { id: 'prot', label: 'Áreas protegidas', color: '#d4ff00', on: true, count: 0, ids: ['prot-fill', 'prot-line'] },
  { id: 'agents', label: 'Agentes culturais', color: '#00e5ff', on: true, count: 0, ids: ['agents', 'agents-count', 'agents-pt'] },
  { id: 'ents', label: 'Nascentes, espaços e pontos', color: '#ff3b30', on: true, count: 0, ids: ['ents'] },
])
const ENT_COLOR: Record<string, string> = { nascente: '#00b8ff', espaco_cultural: '#ff3b30', ponto_turistico: '#ffb000', pomar: '#7cff4d' }
let map: MlMap | undefined
const fetchJson = (p: string) => fetch(base + 'data/' + p).then((r) => r.json())
const OSM = ['https://tile.openstreetmap.org/{z}/{x}/{y}.png']

onMounted(async () => {
  const ml = await import('maplibre-gl')
  map = new ml.Map({
    container: el.value!, center: [-46.55, -21.95], zoom: props.zoom, interactive: props.interactive, attributionControl: { compact: true },
    style: { version: 8, glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf', sources: {
      dark: { type: 'raster', tiles: OSM, tileSize: 256, maxzoom: 19, attribution: '© OpenStreetMap contributors' },
      light: { type: 'raster', tiles: OSM, tileSize: 256, maxzoom: 19, attribution: '© OpenStreetMap contributors' },
    }, layers: [{ id: 'dark', type: 'raster', source: 'dark', paint: { 'raster-brightness-max': 0.34, 'raster-saturation': -0.75, 'raster-contrast': 0.15 } }, { id: 'light', type: 'raster', source: 'light', layout: { visibility: 'none' } }] },
  })
  const [claims, prot, agents] = await Promise.all([fetchJson('eg-claims.geojson'), fetchJson('eg-protected.geojson'), fetchJson('eg-agents.json')])
  layers[0]!.count = claims.features.length; layers[1]!.count = claims.features.filter((f: any) => f.properties.ree).length; layers[2]!.count = prot.features.length; layers[3]!.count = agents.length
  const pts = entities.value.entities.filter((e) => e.lat != null)
  layers[4]!.count = pts.length
  map.on('load', () => {
    const m = map!
    m.addSource('claims', { type: 'geojson', data: claims }); m.addSource('prot', { type: 'geojson', data: prot })
    m.addSource('agents', { type: 'geojson', cluster: true, clusterRadius: 38, data: { type: 'FeatureCollection', features: agents.map((a: any[]) => ({ type: 'Feature', properties: { name: a[2], src: a[3], url: a[4] }, geometry: { type: 'Point', coordinates: [a[0], a[1]] } })) } })
    m.addSource('ents', { type: 'geojson', data: { type: 'FeatureCollection', features: pts.map((e) => ({ type: 'Feature', properties: { name: e.name, city: e.city, color: ENT_COLOR[e.type] ?? '#fff', url: e.source.url }, geometry: { type: 'Point', coordinates: [e.lon!, e.lat!] } })) } })
    m.addLayer({ id: 'claims-fill', type: 'fill', source: 'claims', paint: { 'fill-color': ['case', ['get', 'ree'], '#ff3b1d', '#c98b4a'], 'fill-opacity': ['case', ['get', 'ree'], 0.4, 0.2] } })
    m.addLayer({ id: 'claims-line', type: 'line', source: 'claims', paint: { 'line-color': ['case', ['get', 'ree'], '#ff3b1d', '#c98b4a'], 'line-width': 0.9 } })
    m.addLayer({ id: 'prot-fill', type: 'fill', source: 'prot', paint: { 'fill-color': '#d4ff00', 'fill-opacity': 0.14 } })
    m.addLayer({ id: 'prot-line', type: 'line', source: 'prot', paint: { 'line-color': '#d4ff00', 'line-width': 1.6, 'line-dasharray': [2, 2] } })
    m.addLayer({ id: 'agents', type: 'circle', source: 'agents', filter: ['has', 'point_count'], paint: { 'circle-color': '#00e5ff', 'circle-opacity': 0.85, 'circle-radius': ['step', ['get', 'point_count'], 11, 10, 15, 50, 20], 'circle-stroke-width': 4, 'circle-stroke-color': 'rgba(0,229,255,.25)' } })
    m.addLayer({ id: 'agents-count', type: 'symbol', source: 'agents', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 11, 'text-font': ['Open Sans Semibold'] }, paint: { 'text-color': '#000' } })
    m.addLayer({ id: 'agents-pt', type: 'circle', source: 'agents', filter: ['!', ['has', 'point_count']], paint: { 'circle-color': ['case', ['==', ['get', 'src'], 'f'], '#d4ff00', '#00e5ff'], 'circle-radius': 4.5, 'circle-stroke-width': 1.5, 'circle-stroke-color': '#000' } })
    m.addLayer({ id: 'ents', type: 'circle', source: 'ents', paint: { 'circle-color': ['get', 'color'], 'circle-radius': 5.5, 'circle-stroke-width': 2, 'circle-stroke-color': '#fff' } })
    for (const id of ['agents-pt', 'ents', 'claims-fill']) m.on('click', id, (ev) => {
      const f = ev.features?.[0]; if (!f) return
      const p = f.properties as any
      const d = document.createElement('div'); d.style.cssText = 'color:#000;font:600 13px system-ui;max-width:220px'
      d.textContent = id === 'claims-fill' ? `${p.NOME} · ${p.SUBS} · ${p.FASE}` : `${p.name}${p.city ? ' · ' + p.city : ''}`
      new ml.Popup({ closeButton: false }).setLngLat(ev.lngLat).setDOMContent(d).addTo(m)
    })
    m.on('click', 'agents', async (ev) => { const f = ev.features?.[0]; if (!f) return; const z = await (m.getSource('agents') as GeoJSONSource).getClusterExpansionZoom(f.properties!.cluster_id); m.easeTo({ center: (f.geometry as any).coordinates, zoom: z }) })
    applyTheme(); applyVis(); emit('ready', m)
  })
})
const applyTheme = () => { if (!map?.getLayer('dark')) return; map.setLayoutProperty('dark', 'visibility', isDark.value ? 'visible' : 'none'); map.setLayoutProperty('light', 'visibility', isDark.value ? 'none' : 'visible') }
const applyVis = () => { if (!map?.getLayer('ents')) return; const only = layers.find((l) => l.id === 'ree')!.on; for (const id of ['claims-fill', 'claims-line']) map.setFilter(id, only ? ['==', ['get', 'ree'], true] : null); for (const l of layers) for (const id of l.ids) map.setLayoutProperty(id, 'visibility', l.on ? 'visible' : 'none') }
watch(isDark, applyTheme)
watch(layers, applyVis, { deep: true })
onBeforeUnmount(() => map?.remove())
defineExpose({ getMap: () => map })
</script>

<style scoped>
.lm { position:relative; width:100%; min-height:320px } .lm-map { position:absolute; inset:0 }
.lm-leg { position:absolute; left:1rem; bottom:1rem; z-index:2; display:grid; gap:.45rem; padding:.9rem 1.1rem; border-radius:14px; color:var(--ink) }
.lm-leg label { display:flex; align-items:center; gap:.6rem; cursor:pointer } .lm-leg i { width:.8rem; height:.8rem; border-radius:50% } .lm-leg b { margin-left:auto; padding-left:1rem; font-weight:500; opacity:.7 }
.lm-leg input { accent-color:var(--lava) }
</style>
