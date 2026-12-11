<template>
  <div ref="el" class="exmap" role="img" :aria-label="L('Mapa de calor da exposição por cidade', 'Heat map of exposure by city')" />
</template>

<script setup lang="ts">
// Real map (MapLibre GL + OSM-based basemap) of the exposure snapshot.
// Why: the owner asked for a true map, not a hand-drawn scatter. What shows:
// city-centroid heat (the only honest precision: per-city aggregates, never
// device locations), city dots/labels as DOM markers (site fonts, theme-aware
// via CSS vars), and the 33 km caldera ring. Basemap: CARTO Positron (light)
// / Dark Matter (dark, near-AMOLED), both OSM data; style swaps with the site
// theme. maplibre-gl is lazy-loaded so the page stays light.
import { EXPOSICAO } from '~/content/exposicao'
import { RING_CITIES, RING_CENTER, RING_KM } from '~/content/city-ring'

const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const { isDark } = useTheme()
const el = ref<HTMLElement>()
let map: any = null
let markers: any[] = []

const LIGHT_STYLE = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'
const DARK_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const expoByName = new Map(EXPOSICAO.cidades.map((c) => [norm(c.nome), c]))
const pts = RING_CITIES.map((c) => {
  const e = expoByName.get(norm(c.name))
  return { slug: c.slug, name: c.name, lat: c.lat, lon: c.lon, expo: e ? e.hikvision + e.dahua + e.rtsp : 0 }
})
// Label side per city for the crowded spots (default: right of the dot).
const SIDE: Record<string, string> = {
  'aguas-da-prata': 'left', 'vargem-grande-do-sul': 'bottom', 'sao-joao-da-boa-vista': 'bottom',
  'andradas': 'top', 'ibitiura-de-minas': 'right', 'santa-rita-de-caldas': 'top',
  'caldas': 'bottom', 'botelhos': 'bottom', 'bandeira-do-sul': 'bottom', 'divinolandia': 'right',
  'santo-antonio-do-jardim': 'bottom', 'sao-sebastiao-da-grama': 'bottom', 'pocos-de-caldas': 'left',
}

function ringPolygon(lat: number, lon: number, km: number) {
  const coords: [number, number][] = []
  const kLat = km / 110.57
  const kLon = km / (111.32 * Math.cos((lat * Math.PI) / 180))
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * 2 * Math.PI
    coords.push([lon + kLon * Math.cos(a), lat + kLat * Math.sin(a)])
  }
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [coords] } }
}

function build(m: any, dark: boolean) {
  // Hide the basemap's own place labels: our markers already name the 13
  // cities, and the basemap duplicates them (double labels, collisions).
  const style = m.getStyle()
  if (style && style.layers) {
    for (const l of style.layers) {
      if (l.type === 'symbol' && l['source-layer'] && String(l['source-layer']).includes('place')) {
        m.setLayoutProperty(l.id, 'visibility', 'none')
      }
    }
  }
  if (m.getSource('expo')) return
  m.addSource('expo', {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: pts.map((p) => ({ type: 'Feature', properties: { expo: p.expo }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } })),
    },
  })
  m.addSource('ring', { type: 'geojson', data: ringPolygon(RING_CENTER.lat, RING_CENTER.lon, RING_KM) })
  m.addLayer({
    id: 'expo-heat', type: 'circle', source: 'expo', filter: ['>', ['get', 'expo'], 0],
    paint: {
      'circle-color': '#ff4b1f',
      'circle-opacity': dark ? 0.6 : 0.5,
      'circle-blur': 1,
      'circle-radius': ['interpolate', ['linear'], ['sqrt', ['get', 'expo']], 1, 10, 19, 58],
    },
  })
  m.addLayer({
    id: 'caldera-ring', type: 'line', source: 'ring',
    paint: { 'line-color': dark ? '#f5efe8' : '#1a1210', 'line-opacity': 0.4, 'line-width': 1.4, 'line-dasharray': [2, 2.4] },
  })
}

function buildMarkers(maplibregl: any) {
  for (const mk of markers) mk.remove()
  markers = []
  for (const p of pts) {
    const d = document.createElement('div')
    d.className = `exm-pt ${SIDE[p.slug] || 'right'}${p.expo ? '' : ' zero'}`
    d.innerHTML = `<i></i><span class="mono"></span>`
    d.querySelector('span')!.textContent = p.name
    markers.push(new maplibregl.Marker({ element: d, anchor: 'center' }).setLngLat([p.lon, p.lat]).addTo(map))
  }
  const lb = document.createElement('div')
  lb.className = 'exm-ringlb mono'
  lb.textContent = L('caldeira do vulcão · 33 km', 'volcano caldera · 33 km')
  const topLat = RING_CENTER.lat + RING_KM / 110.57
  markers.push(new maplibregl.Marker({ element: lb, anchor: 'bottom' }).setLngLat([RING_CENTER.lon, topLat]).addTo(map))
}

onMounted(async () => {
  const maplibregl = (await import('maplibre-gl')).default
  await import('maplibre-gl/dist/maplibre-gl.css')
  map = new maplibregl.Map({
    container: el.value!,
    style: isDark.value ? DARK_STYLE : LIGHT_STYLE,
    center: [RING_CENTER.lon, RING_CENTER.lat],
    zoom: 8.6,
    attributionControl: { compact: true },
  })
  map.scrollZoom.disable()
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
  map.on('load', () => {
    build(map, isDark.value)
    buildMarkers(maplibregl)
    // Frame every city marker plus the ring, so no label lands off-canvas.
    const kLat = RING_KM / 110.57
    const kLon = RING_KM / (111.32 * Math.cos((RING_CENTER.lat * Math.PI) / 180))
    let w = RING_CENTER.lon - kLon, e = RING_CENTER.lon + kLon
    let s = RING_CENTER.lat - kLat, n = RING_CENTER.lat + kLat
    for (const p of pts) {
      w = Math.min(w, p.lon); e = Math.max(e, p.lon)
      s = Math.min(s, p.lat); n = Math.max(n, p.lat)
    }
    map.fitBounds([[w, s], [e, n]], { padding: 44, duration: 0 })
  })
  watch(isDark, (d) => {
    if (!map) return
    map.setStyle(d ? DARK_STYLE : LIGHT_STYLE)
    map.once('styledata', () => build(map, d))
  })
})

onBeforeUnmount(() => { if (map) map.remove() })
</script>

<style>
/* unscoped: markers are appended by maplibre outside this component's scope */
.exmap { height: 540px; border: 2px solid var(--ink); border-radius: 16px; overflow: hidden; background: #fff }
html.dark .exmap { background: #000 }
.exmap .maplibregl-canvas { outline: none }
.exm-pt { position: relative; width: 0; height: 0 }
.exm-pt i { position: absolute; left: -4px; top: -4px; width: 8px; height: 8px; border-radius: 50%; background: #fff; border: 2px solid #1a1210 }
html.dark .exm-pt i { background: #000; border-color: #f5efe8 }
.exm-pt span { position: absolute; white-space: nowrap; font-size: 11px; letter-spacing: .04em; color: #1a1210; text-shadow: 0 0 4px #fff, 0 0 4px #fff }
html.dark .exm-pt span { color: #f5efe8; text-shadow: 0 0 4px #000, 0 0 4px #000 }
.exm-pt.right span { left: 10px; top: -6px }
.exm-pt.left span { right: 10px; top: -6px }
.exm-pt.top span { bottom: 10px; left: 50%; transform: translateX(-50%) }
.exm-pt.bottom span { top: 10px; left: 50%; transform: translateX(-50%) }
.exm-pt.zero i { opacity: .65 }
.exm-ringlb { white-space: nowrap; font-size: 11px; letter-spacing: .06em; color: #5e4443; text-shadow: 0 0 4px #fff, 0 0 4px #fff; transform: translateY(-6px) }
html.dark .exm-ringlb { color: #a8a09a; text-shadow: 0 0 4px #000, 0 0 4px #000 }
.exmap .maplibregl-ctrl-attrib { font-size: 10px; opacity: .75 }
@media (max-width: 640px) { .exmap { height: 420px } .exm-pt span { font-size: 10px } }
</style>
