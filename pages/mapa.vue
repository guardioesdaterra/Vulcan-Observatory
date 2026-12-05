<template>
  <main>
    <h1>Mapa do Planalto</h1>
    <div class="filters">
      <select v-model="type"><option value="">Todos os tipos</option><option v-for="(l, t) in TYPE_LABEL" :key="t" :value="t">{{ l }}</option></select>
      <span class="muted">{{ points.length }} pontos · mapa © OpenStreetMap contributors</span>
    </div>
    <div id="map" ref="el" />
  </main>
</template>

<script setup lang="ts">
import type { Map as MlMap, GeoJSONSource } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
const entities = await useEntities()
const type = ref('')
const el = ref<HTMLElement>()
const points = computed(() => entities.value.entities.filter((e) => e.lat != null && e.lon != null && (!type.value || e.type === type.value)))
const COLORS: Record<string, string> = { nascente: '#2b7cb8', espaco_cultural: '#a23b72', ponto_turistico: '#c9792b', pomar: '#4c8c3a' }
const geo = () => ({
  type: 'FeatureCollection' as const,
  features: points.value.map((e) => ({ type: 'Feature' as const, properties: { name: e.name, city: e.city, type: e.type, color: COLORS[e.type] ?? '#555' }, geometry: { type: 'Point' as const, coordinates: [e.lon!, e.lat!] } })),
})
let map: MlMap | undefined
onMounted(async () => {
  const ml = await import('maplibre-gl')
  map = new ml.Map({
    container: el.value!,
    center: [-46.55, -21.95],
    zoom: 9.2,
    style: { version: 8, sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap contributors' } }, layers: [{ id: 'osm', type: 'raster', source: 'osm' }] },
  })
  map.on('load', () => {
    map!.addSource('pts', { type: 'geojson', data: geo(), cluster: true, clusterRadius: 40 })
    map!.addLayer({ id: 'clusters', type: 'circle', source: 'pts', filter: ['has', 'point_count'], paint: { 'circle-color': '#8a4b1c', 'circle-radius': ['step', ['get', 'point_count'], 14, 20, 20, 100, 26], 'circle-opacity': 0.85 } })
    map!.addLayer({ id: 'cluster-count', type: 'symbol', source: 'pts', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 12 }, paint: { 'text-color': '#fff' } })
    map!.addLayer({ id: 'unclustered', type: 'circle', source: 'pts', filter: ['!', ['has', 'point_count']], paint: { 'circle-color': ['get', 'color'], 'circle-radius': 6, 'circle-stroke-width': 1.5, 'circle-stroke-color': '#fff' } })
    map!.on('click', 'unclustered', (ev) => {
      const f = ev.features?.[0]; if (!f) return
      const p = f.properties as any
      const div = document.createElement('div'); div.textContent = `${p.name} · ${p.city}`
      new ml.Popup().setLngLat((f.geometry as any).coordinates).setDOMContent(div).addTo(map!)
    })
    map!.on('click', 'clusters', async (ev) => {
      const f = ev.features?.[0]; if (!f) return
      const z = await (map!.getSource('pts') as GeoJSONSource).getClusterExpansionZoom(f.properties!.cluster_id)
      map!.easeTo({ center: (f.geometry as any).coordinates, zoom: z })
    })
  })
})
watch(points, () => (map?.getSource('pts') as GeoJSONSource | undefined)?.setData(geo()))
onBeforeUnmount(() => map?.remove())
</script>
