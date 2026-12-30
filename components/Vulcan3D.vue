++ b/components/Vulcan3D.vue
<template>
  <main class="vc">
    <div ref="el" class="vc-map" role="application" :aria-label="t('Mapa 3D da caldeira e das treze cidades')" />

    <header ref="headEl" class="vc-head">
      <p class="vc-kicker mono">{{ L('Vulcan · projeção 3D', 'Vulcan · 3D projection') }}</p>
      <h1 class="vc-title">{{ L('A caldeira,', 'The caldera,') }}<br /><i>{{ L('em relevo.', 'in relief.') }}</i></h1>
      <p class="vc-lede">
        {{ L('Relevo real (SRTM) num disco de 46 km de raio. Arraste para orbitar, role para descer, toque numa cidade para entrar nela.',
             'Real relief (SRTM) on a disc 46 km in radius. Drag to orbit, scroll to descend, tap a city to enter it.') }}
      </p>
      <p class="vc-note mono">
        {{ L('Os três anéis: o interno é a borda da caldeira e leva as quatro cidades do maciço, o médio até Ibitiúra, Santa Rita e São João, o externo com as seis restantes. O traço segue a crista do relevo onde ela existe; nos trechos sem crista é estimado.',
             'The three rings: the inner one is the caldera border and holds the four towns of the massif, the middle one adds Ibitiúra, Santa Rita and São João, the outer one the remaining six. The line follows the crest where there is one; where there is not, it is estimated.') }}
      </p>
    </header>

    <button v-show="!panel" class="vc-open mono" :aria-expanded="panel" @click="panel = true">{{ L('Cidades · 13', 'Cities · 13') }}</button>

    <aside class="vc-drawer" :class="{ on: panel }" :aria-hidden="!panel">
    <button class="vc-close mono" @click="panel = false">{{ L('Fechar', 'Close') }}</button>
    <nav class="vc-cities" :aria-label="L('Treze cidades', 'Thirteen cities')">
      <button class="vc-city-all mono" :class="{ on: !active }" @click="goCaldera(); panel = false">{{ L('Caldeira', 'Caldera') }}</button>
      <button v-for="c in RING_CITIES" :key="c.slug" class="mono" :class="{ on: active === c.slug }" @click="goCity(c); panel = false">{{ c.name }}</button>
    </nav>

    <div class="vc-panel">
      <div v-if="active" class="vc-citybox">
        <b>{{ cityName }}</b>
        <p class="mono">{{ L('prédios no quadro', 'buildings in view') }}: <span>{{ buildingCount }}</span> · {{ L('pontos', 'points') }}: <span>{{ poiCount }}</span></p>
        <p class="vc-small">{{ L('Pegada e altura vêm do OpenStreetMap; onde o mapa ainda não tem o prédio, ele não aparece.', 'Footprints and heights come from OpenStreetMap; where the map has no building yet, none is drawn.') }}</p>
        <p class="vc-small vc-keys">{{ L('verde: floresta · azul: água · verde-limão: unidade de conservação (CNUC/MMA)', 'green: forest · blue: water · lime: conservation unit (CNUC/MMA)') }}</p>
        <div class="vc-cityview">
          <button class="mono" @click="cityView(13.4, 70)">{{ L('Visão geral', 'Overview') }}</button>
          <button class="mono" @click="cityView(16.8, 58)">{{ L('Drone', 'Drone') }}</button>
        </div>
      </div>
      <button class="vc-toggle mono" :class="{ on: ringsOn }" :aria-pressed="ringsOn" @click="toggleRings()">{{ L('Anéis', 'Rings') }}</button>
      <div class="vc-views">
        <button v-for="v in VIEWS" :key="v.id" class="mono" :class="{ on: activeView === v.id }" @click="pickView(v)">{{ locale === 'en' ? v.en : v.pt }}</button>
      </div>
      <label class="vc-slider mono">{{ L('Exagero do relevo', 'Relief exaggeration') }}
        <input v-model.number="exaggeration" type="range" min="1" max="3.2" step="0.1" />
      </label>
      <label class="vc-slider mono">{{ L('Sol', 'Sun') }}
        <input v-model.number="sun" type="range" min="0" max="24" step="0.5" />
      </label>
      <p class="vc-alt mono">{{ L('cota sob o cursor', 'elevation under cursor') }}: <b>{{ alt == null ? '—' : Math.round(alt) + ' m' }}</b></p>
      <p class="vc-src mono">{{ L('Fontes', 'Sources') }}: SRTM · AWS Terrain Tiles · Sentinel-2 L2A (Copernicus 2026) · CBERS-4A/WPM © INPE (CC BY 4.0) · OpenFreeMap / © OpenStreetMap (ODbL)</p>
    </div>
    </aside>

  </main>
</template>

<script setup lang="ts">
// /vulcan — a caldeira em 3D, no navegador.
// Relevo real (SRTM, tiles "terrarium" da AWS, sem chave) dentro de um disco circular grande;
// os predios sao os do OpenStreetMap (tiles vetoriais OpenFreeMap, ODbL) e a base de cada um e
// assentada na cota do terreno, porque o fill-extrusion do MapLibre nasce no nivel do mar.
// Nada de malha baixada: a pagina le os tiles ao vivo, entao qualquer cidade abre na hora.
import type { Map as MlMap, MapMouseEvent } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { RING_CITIES, RING_CENTER } from '~/content/city-ring'
import { contourRingPoints } from '~/utils/homeContour'
import calderaRings from '~/content/caldera-rings.json'

const { t, locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const el = ref<HTMLElement>()
const headEl = ref<HTMLElement>()
const base = useRuntimeConfig().app.baseURL
let map: MlMap | undefined
let ml: typeof import('maplibre-gl') | undefined

// 100 km: o disco acaba dentro do mosaico largo (120 km), senao o relevo sem imagem
// aparecia como parede esticada de um lado e laje escura do outro.
const DISC_KM = 46
const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

type Poi = { name: string; type: string; lat: number; lon: number; url?: string; city?: string; rank?: number }
type City = (typeof RING_CITIES)[number]

const active = ref<string>('')            // slug da cidade aberta (vazio = caldeira)
const alt = ref<number | null>(null)      // cota sob o cursor
const exaggeration = ref(1.1)
const sun = ref(16.5)
const pois = ref<Poi[]>([])
const poiCount = ref(0)
const buildingCount = ref(0)
const ready = ref(false)
const city = computed(() => RING_CITIES.find((c) => c.slug === active.value))
const cityName = computed(() => city.value?.name ?? '')

// Anel geodésico (nao um retangulo em graus): vale como disco e como recorte do "fora do disco".
function ring(lat: number, lon: number, km: number) {
  const coords: [number, number][] = []
  const kLat = km / 110.57
  const kLon = km / (111.32 * Math.cos((lat * Math.PI) / 180))
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * 2 * Math.PI
    coords.push([lon + kLon * Math.cos(a), lat + kLat * Math.sin(a)])
  }
  return coords
}

// Borda do disco em gradiente, nao em corte (pedido do Tupa, 12:08): a imagem e o relevo
// escurecem em aneis concentricos ate o preto. Cada anel e um anel poligonal proprio, entao
// as opacidades nao se somam; 16 passos dao o degradê sem custo de raster.
const FADE_STEPS = 32
// Os três anéis do atlas da capa (HomeContour), na mesma geometria: mesmos pontos,
// mesmas harmônicas, mesma proporção. Escala escolhida para o anel externo passar
// logo depois da cidade mais distante (~31 km), então os treze pontos caem dentro.
// Anéis traçados no MDE (content/caldera-rings.json), não círculos harmónicos: cada um é
// uma curva de nível fechada do SRTM, então acompanha a crista da serra onde ela existe.
// A mesma geometria serve a página e os vídeos.
const RING_STYLE = [
  { color: '#ff2f24', width: 4.0 },   // interno: vermelho, grosso, com halo
  { color: '#ff8a5c', width: 3.4 },   // médio: mistura vermelho/branco
  { color: '#f6f4ef', width: 3.0 },   // externo: branco
]
function ringFeatures() {
  return {
    type: 'FeatureCollection' as const,
    features: calderaRings.rings.map((r, i) => ({
      type: 'Feature' as const,
      properties: {
        ring: r.index,
        name: r.name,
        level_m: r.level_m,
        radius_km: r.mean_radius_km,
        color: (RING_STYLE[i] ?? RING_STYLE[2])!.color,
        width: (RING_STYLE[i] ?? RING_STYLE[2])!.width,
      },
      geometry: { type: 'LineString' as const, coordinates: r.points },
    })),
  }
}

function discFeatures() {
  const inner = ring(RING_CENTER.lat, RING_CENTER.lon, DISC_KM)
  const outer = ring(RING_CENTER.lat, RING_CENTER.lon, 2000)
  const feats: unknown[] = [
    { type: 'Feature' as const, properties: { k: 'disc' }, geometry: { type: 'Polygon' as const, coordinates: [inner] } },
  ]
  // Escurece ate a borda do disco: se o fade parasse antes (0.88), sobrava um anel
  // claro entre o fim do fade e a mascara, que no quadro alto aparecia como uma
  // segunda borda elevada acima do disco.
  const fadeFrom = 0.45
  const fadeTo = 1.0
  for (let i = 0; i < FADE_STEPS; i++) {
    const r1 = DISC_KM * (fadeFrom + (fadeTo - fadeFrom) * ((i + 1) / FADE_STEPS))
    const r0 = DISC_KM * (fadeFrom + (fadeTo - fadeFrom) * (i / FADE_STEPS))
    const a = Math.pow((i + 1) / FADE_STEPS, 0.75)
    feats.push({
      type: 'Feature' as const,
      properties: { k: 'fade', op: a },
      geometry: { type: 'Polygon' as const, coordinates: [ring(RING_CENTER.lat, RING_CENTER.lon, r1), ring(RING_CENTER.lat, RING_CENTER.lon, r0).slice().reverse()] },
    })
  }
  // Fora do disco: preto cheio.
  feats.push({ type: 'Feature' as const, properties: { k: 'mask' }, geometry: { type: 'Polygon' as const, coordinates: [outer, inner.slice().reverse()] } })
  return { type: 'FeatureCollection' as const, features: feats }
}

// Anel de cada cidade, igual ao homeContour. O anel 0 e a caldeira: esses rotulos ficam
// sempre; os de fora so aparecem quando a camera desce, senao o quadro enche de texto.
const CORE_CITIES = new Set(['pocos-de-caldas', 'aguas-da-prata', 'caldas', 'andradas'])
const citiesGeo = {
  type: 'FeatureCollection' as const,
  features: RING_CITIES.map((c) => ({
    type: 'Feature' as const,
    properties: { slug: c.slug, name: c.name, major: c.slug === 'pocos-de-caldas', core: CORE_CITIES.has(c.slug) },
    geometry: { type: 'Point' as const, coordinates: [c.lon, c.lat] },
  })),
}

function style() {
  const dark = true
  return {
    version: 8 as const,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      ofm: { type: 'vector' as const, url: 'https://tiles.openfreemap.org/planet', attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> (ODbL)' },
      // Mosaico largo (240 km, 60 m) por baixo do fino: sem ele, no zoom da caldeira os
      // tiles finos nao cobrem o quadro inteiro e o rodape ficava com buracos pretos.
      s2w: { type: 'raster' as const, tiles: [base + 'data/vulcan/s2w/{z}/{x}/{y}.jpg'], tileSize: 256, minzoom: 9, maxzoom: 12 },
      s2: { type: 'raster' as const, tiles: [base + 'data/vulcan/s2/{z}/{x}/{y}.jpg'], tileSize: 256, minzoom: 10, maxzoom: 14 },
      dem: { type: 'raster-dem' as const, tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium' as const, tileSize: 256, maxzoom: 15, attribution: 'SRTM · <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">AWS Terrain Tiles</a>' },
      rings: { type: 'geojson' as const, data: ringFeatures() },
      disc: { type: 'geojson' as const, data: discFeatures() },
      cities: { type: 'geojson' as const, data: citiesGeo },
      poi: { type: 'geojson' as const, data: { type: 'FeatureCollection' as const, features: [] as unknown[] } },
      // Malha municipal oficial (IBGE) das treze cidades, uma feicao por municipio.
      territory: { type: 'geojson' as const, data: { type: 'FeatureCollection' as const, features: [] as unknown[] } },
      // Processos minerarios ativos da ANM (SIGMINE) dentro de cada municipio.
      mining: { type: 'geojson' as const, data: { type: 'FeatureCollection' as const, features: [] as unknown[] } },
      mine: { type: 'geojson' as const, data: { type: 'FeatureCollection' as const, features: [] as unknown[] } },
      buildings: { type: 'geojson' as const, data: { type: 'FeatureCollection' as const, features: [] as unknown[] } },
      protected: { type: 'geojson' as const, data: { type: 'FeatureCollection' as const, features: [] as unknown[] } },
    },
    layers: [
      { id: 'bg', type: 'background' as const, paint: { 'background-color': '#05070a' } },
      // Mosaico Sentinel-2 L2A montado por nós (scripts/vulcan/build-s2-mosaic.py + tile-s2-mosaic.py).
      { id: 'sat-wide', type: 'raster' as const, source: 's2w', paint: { 'raster-opacity': 1, 'raster-saturation': -0.08, 'raster-contrast': 0.06, 'raster-brightness-min': 0.05, 'raster-brightness-max': 0.95 } },
      { id: 'sat', type: 'raster' as const, source: 's2', paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 11.9, 0, 12.9, 1] as any, 'raster-saturation': -0.08, 'raster-contrast': 0.06, 'raster-brightness-min': 0.05, 'raster-brightness-max': 0.95 } },
      // Sem hillshade (2026-12-29): por cima do mosaico ele virava listras brancas por todo
      // o quadro. O relevo aparece na geometria do terreno; a cor vem só da imagem.
      { id: 'water', type: 'fill' as const, source: 'ofm', 'source-layer': 'water', paint: { 'fill-color': '#3c5c58', 'fill-opacity': 0.62 } },
      // Destaques do modo cidade: floresta, agua e areas protegidas. Ficam ocultos na caldeira.
      // Verde suave (2026-12-29): a 0.42 os poligonos de floresta do OpenFreeMap viravam
      // manchas opacas por cima da imagem, e em Caldas cobriam o quadro inteiro. Agora sao um
      // veu que tinge a mata sem esconder o satelite.
      { id: 'forest-hl', type: 'fill' as const, source: 'ofm', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['wood', 'forest', 'scrub']]], layout: { visibility: 'none' as const }, paint: { 'fill-color': '#3e8f4a', 'fill-opacity': 0.14 } },
      // Unidades de conservacao: poligonos oficiais do CNUC/MMA (WFS do INDE), nao desenho a mao.
      { id: 'protected-hl', type: 'fill' as const, source: 'protected', layout: { visibility: 'none' as const }, filter: ['<', ['get', 'ha_total'], 20000] as any, paint: { 'fill-color': '#c6f24a', 'fill-opacity': 0.12 } },
      { id: 'protected-line', type: 'line' as const, source: 'protected', layout: { visibility: 'none' as const }, paint: { 'line-color': '#d4ff00', 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1.0, 13, 2.0] as any, 'line-opacity': 0.9 } },
      { id: 'protected-label', type: 'symbol' as const, source: 'protected', minzoom: 12, layout: { visibility: 'none' as const, 'text-field': ['get', 'nome_uc'] as any, 'text-size': ['interpolate', ['linear'], ['zoom'], 12, 10, 14, 12] as any, 'text-transform': 'uppercase' as any, 'text-letter-spacing': 0.08, 'text-max-width': 9, 'text-allow-overlap': false }, paint: { 'text-color': '#eaffb0', 'text-halo-color': '#0b1206', 'text-halo-width': 1.4 } },
      { id: 'outside-fade', type: 'fill' as const, source: 'disc', filter: ['==', ['get', 'k'], 'fade'], paint: { 'fill-color': '#05070a', 'fill-opacity': ['get', 'op'] as any } },
      { id: 'outside', type: 'fill' as const, source: 'disc', filter: ['==', ['get', 'k'], 'mask'], paint: { 'fill-color': '#05070a', 'fill-opacity': 1 } },
      { id: 'disc-glow', type: 'line' as const, source: 'disc', filter: ['==', ['get', 'k'], 'disc'], paint: { 'line-color': '#ff6a3d', 'line-width': 22, 'line-opacity': 0.10, 'line-blur': 16 } },
      { id: 'disc-rim', type: 'line' as const, source: 'disc', filter: ['==', ['get', 'k'], 'disc'], paint: { 'line-color': '#ffb08a', 'line-width': 1.3, 'line-opacity': 0.75 } },
      // Três anéis do atlas da capa, com sombra escura por baixo para não sumirem no relevo claro.
      // Anéis (2026-12-29, Tupa 17:35): traço grosso, cada anel com a sua cor, o interno em
      // vermelho e o externo em branco, e o médio entre os dois. A sombra escura por baixo é o
      // que os mantém legíveis sobre a serra clara.
      { id: 'rings-casing', type: 'line' as const, source: 'rings', paint: { 'line-color': '#100b08', 'line-width': ['+', ['get', 'width'], 3.0] as any, 'line-opacity': 0.42, 'line-blur': 2.0 } },
      { id: 'rings-glow', type: 'line' as const, source: 'rings', filter: ['==', ['get', 'ring'], 0], paint: { 'line-color': '#ff2f24', 'line-width': 18, 'line-opacity': 0.16, 'line-blur': 14 } },
      { id: 'rings', type: 'line' as const, source: 'rings', paint: { 'line-color': ['get', 'color'] as any, 'line-width': ['get', 'width'] as any, 'line-opacity': 0.96 } },
      { id: 'roads', type: 'line' as const, source: 'ofm', 'source-layer': 'transportation', minzoom: 11.5, filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary']]], paint: { 'line-color': '#e6ddcd', 'line-width': ['interpolate', ['linear'], ['zoom'], 11.5, 0.4, 15, 1.6] as any, 'line-opacity': 0.55 } },
      { id: 'roads-minor', type: 'line' as const, source: 'ofm', 'source-layer': 'transportation', minzoom: 13.5, filter: ['in', ['get', 'class'], ['literal', ['minor', 'service', 'residential']]], paint: { 'line-color': '#cfc6b4', 'line-width': ['interpolate', ['linear'], ['zoom'], 13.5, 0.4, 16, 1.2] as any, 'line-opacity': 0.7 } },
      // Predios: camada viva do OpenFreeMap, usada so na caldeira (longe). No modo cidade quem desenha
      // e a fonte "buildings", com a base assentada no terreno.
      { id: 'buildings-osm', type: 'fill-extrusion' as const, source: 'ofm', 'source-layer': 'building', minzoom: 13,
        filter: ['!=', ['get', 'hide_3d'], true],
        paint: {
          'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 0], 0, '#d7d1c6', 4, '#e4ded4', 10, '#efeae2', 24, '#f7f3ec', 55, '#ffffff'] as any,
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 0] as any,
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0] as any,
          'fill-extrusion-opacity': 0.97,
          'fill-extrusion-vertical-gradient': true,
        } },
      // Pegada plana: com o terreno ligado a camada de fill-extrusion acima nao pinta (testado
      // em Caldas: 3.295 predios na consulta e nada na tela, nem com 300 m de altura). A fill
      // chapada desenha sempre, e e ela que mostra a cidade hoje.
      { id: 'buildings-flat', type: 'fill' as const, source: 'buildings', layout: { visibility: 'none' as const }, paint: { 'fill-color': '#e9e3d9', 'fill-opacity': 0.88, 'fill-outline-color': '#5f574d' } },
      // Contorno do territorio inteiro de cada municipio (line art), malha oficial do IBGE
      // (public/data/vulcan/territories.geojson, API de malhas v3). Sem preenchimento: marca a
      // area da cidade sem cobrir a imagem. No panorama os treze ficam no mesmo tom fraco.
      { id: 'territory-line', type: 'line' as const, source: 'territory', paint: { 'line-color': '#ffe4b8', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.1, 13, 1.8] as any, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 8, 0.55, 11, 0.40, 14, 0.30] as any } },
      // Dentro de uma cidade, o contorno dela ganha sombra e corpo; os outros apagam.
      { id: 'territory-casing', type: 'line' as const, source: 'territory', filter: ['==', ['get', 'slug'], ''] as any, paint: { 'line-color': '#0b0906', 'line-width': 5.0, 'line-opacity': 0.32, 'line-blur': 3 } },
      { id: 'territory-active', type: 'line' as const, source: 'territory', filter: ['==', ['get', 'slug'], ''] as any, paint: { 'line-color': '#ffd9a0', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.6, 16, 2.6] as any, 'line-opacity': 0.92 } },
      // Mineracao (ANM/SIGMINE): poligono de cada processo minerario ativo dentro do
      // municipio. Lavra em tom cheio, pesquisa e disponibilidade quase transparentes.
      { id: 'mining-fill', type: 'fill' as const, source: 'mining', minzoom: 10.4, layout: { visibility: 'none' as const }, paint: { 'fill-color': '#e0a23c', 'fill-opacity': ['case', ['in', 'LAVRA', ['get', 'fase']], 0.26, 0.1] as any } },
      { id: 'mining-line', type: 'line' as const, source: 'mining', minzoom: 10.4, layout: { visibility: 'none' as const }, paint: { 'line-color': ['case', ['in', 'LAVRA', ['get', 'fase']], '#f5b954', '#c8a06a'] as any, 'line-width': ['interpolate', ['linear'], ['zoom'], 10.4, 0.85, 13, 1.3, 16, 1.9] as any, 'line-opacity': ['case', ['in', 'LAVRA', ['get', 'fase']], 0.95, 0.6] as any } },
      // Cascata (Tupa, 30/12): dois processos ANM distintos, nunca um substituindo o outro.
      // Concessao de lavra de zirconio 164402/1935 (Minegral) e autorizacao de pesquisa de
      // terras raras 820504/2023 (RCO), a 1,8 km uma da outra. Entram como ponto proprio, com
      // rotulo, porque no zoom de entrada o rotulo de POI secundario (15.2) nao aparece.
      { id: 'mine-halo', type: 'circle' as const, source: 'mine', minzoom: 10.4, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10.4, 7, 14, 12] as any, 'circle-color': '#ff723b', 'circle-opacity': 0.22 } },
      { id: 'mine-dot', type: 'circle' as const, source: 'mine', minzoom: 10.4, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10.4, 3.5, 14, 6] as any, 'circle-color': '#ff723b', 'circle-stroke-width': 1.6, 'circle-stroke-color': '#0a0a0a' } },
      { id: 'mine-label', type: 'symbol' as const, source: 'mine', minzoom: 11.6, layout: { 'text-field': ['get', 'label'] as any, 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11.6, 10.5, 14, 12] as any, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-allow-overlap': true, 'text-ignore-placement': true } as any, paint: { 'text-color': '#ffd9a0', 'text-halo-color': '#0a0a0a', 'text-halo-width': 1.6 } },
      { id: 'poi', type: 'circle' as const, source: 'poi', paint: { 'circle-color': '#ffd23f', 'circle-radius': 4, 'circle-stroke-width': 1.4, 'circle-stroke-color': '#0a0a0a' } },
      // Dois niveis de rotulo: os pontos que definem a cidade aparecem no zoom de entrada,
      // os secundarios so quando a camera desce. Sem isso, no enquadramento de entrada os
      // rotulos do centro de Pocos se empilham em quatro linhas.
      { id: 'poi-label', type: 'symbol' as const, source: 'poi', minzoom: 13.4, filter: ['>=', ['get', 'rank'], 60], layout: { 'text-field': ['get', 'name'] as any, 'text-font': ['Noto Sans Regular'], 'text-size': 11, 'text-offset': [0, 1], 'text-anchor': 'top', 'text-allow-overlap': false, 'text-padding': 16 }, paint: { 'text-color': '#fff4e2', 'text-halo-color': '#0a0a0a', 'text-halo-width': 1.5 } },
      { id: 'poi-label-minor', type: 'symbol' as const, source: 'poi', minzoom: 15.2, filter: ['<', ['get', 'rank'], 60], layout: { 'text-field': ['get', 'name'] as any, 'text-font': ['Noto Sans Regular'], 'text-size': 10.5, 'text-offset': [0, 1], 'text-anchor': 'top', 'text-allow-overlap': false, 'text-padding': 9 }, paint: { 'text-color': '#f3e9d8', 'text-halo-color': '#0a0a0a', 'text-halo-width': 1.4 } },
      { id: 'poi-halo', type: 'circle', source: 'poi', paint: { 'circle-color': '#ffd23f', 'circle-radius': 6, 'circle-opacity': 0, 'circle-blur': 1 } },
      { id: 'city-halo', type: 'circle' as const, source: 'cities', paint: { 'circle-color': '#ff4b1f', 'circle-radius': ['case', ['get', 'major'], 8, 5] as any, 'circle-opacity': 0.24, 'circle-blur': 1.4 } },
      { id: 'city-pt', type: 'circle' as const, source: 'cities', paint: { 'circle-color': ['case', ['get', 'major'], '#ffd23f', '#ff4b1f'] as any, 'circle-radius': ['case', ['get', 'major'], 4.2, 2.8] as any, 'circle-stroke-width': 1, 'circle-stroke-color': '#0a0a0a' } },
      { id: 'city-label-core', type: 'symbol' as const, source: 'cities', filter: ['==', ['get', 'core'], true], minzoom: 8.2, maxzoom: 12.6, layout: { 'text-field': ['get', 'name'] as any, 'text-font': ['Noto Sans Regular'], 'text-size': ['case', ['get', 'major'], 14.5, 12.5] as any, 'text-transform': 'uppercase', 'text-letter-spacing': 0.12, 'text-offset': [0, 0.75], 'text-anchor': 'top', 'text-variable-anchor': ['top', 'bottom', 'left', 'right'] as any, 'text-justify': 'auto' as any, 'text-allow-overlap': false, 'text-padding': 10, 'symbol-sort-key': ['case', ['get', 'major'], 0, 1] as any }, paint: { 'text-color': '#0d1216', 'text-halo-color': '#ffffff', 'text-halo-width': 2.4 } },
      { id: 'city-label', type: 'symbol' as const, source: 'cities', filter: ['!=', ['get', 'core'], true], minzoom: 11, maxzoom: 13.2, layout: { 'text-field': ['get', 'name'] as any, 'text-font': ['Noto Sans Regular'], 'text-size': 12.5, 'text-transform': 'uppercase', 'text-letter-spacing': 0.12, 'text-offset': [0, 0.75], 'text-anchor': 'top', 'text-variable-anchor': ['top', 'bottom', 'left', 'right'] as any, 'text-justify': 'auto' as any, 'text-allow-overlap': false, 'text-padding': 10 }, paint: { 'text-color': '#0d1216', 'text-halo-color': '#ffffff', 'text-halo-width': 2.4 } },
    ],
    terrain: { source: 'dem', exaggeration: exaggeration.value },
    // Haze preto, nao branco (pedido do Tupa, 11:59): a nevoa do horizonte escurece o fundo
    // em vez de lavar o relevo. O terreno continua claro, quem escurece e so o longe.
    light: { anchor: 'viewport' as const, color: '#fff4e0', intensity: 0.45, position: [1.4, 72, 40] as [number, number, number] },
  }
}

// Camera inicial: mais alta e sem rotacao (bearing 0), senao a borda do disco entrava no
// quadro como uma faixa inclinada e a caldeira saia do centro. 33 graus mostra o relevo
// sem transformar o horizonte numa parede.
const CALDERA_CAM = { center: [RING_CENTER.lon, RING_CENTER.lat] as [number, number], zoom: 10.15, pitch: 26, bearing: 0 }
// O mosaico base tem 20 m e os tiles param no z14: descer muito no panorama so estica textura
// borrada. No panorama a camera para em 12.6; entrar numa cidade sobe o limite.
const OVERVIEW_MAXZOOM = 12.6
const VIEWS = [
  { id: 'caldeira', pt: 'A caldeira', en: 'The caldera', cam: CALDERA_CAM },
  { id: 'borda', pt: 'Borda norte', en: 'North rim', cam: { center: [-46.585, -21.735] as [number, number], zoom: 12.1, pitch: 66, bearing: 186 } },
  { id: 'cratera', pt: 'Dentro da cratera', en: 'Inside the crater', cam: { center: [-46.575, -21.858] as [number, number], zoom: 13.2, pitch: 82, bearing: 34 } },
  { id: 'treze', pt: 'As treze', en: 'All thirteen', cam: { center: [RING_CENTER.lon, RING_CENTER.lat] as [number, number], zoom: 9.6, pitch: 40, bearing: 0 } },
]
const activeView = ref('caldeira')
const panel = ref(false)
const ringsOn = ref(true)
const ctxLost = ref(false)  // contexto WebGL perdido (canvas preto)

function fly(cam: { center: [number, number]; zoom: number; pitch: number; bearing: number }, ms = 2400) {
  map?.flyTo({ ...cam, duration: reduceMotion() ? 0 : ms, essential: true, curve: 1.5 })
}

function toggleRings() {
  ringsOn.value = !ringsOn.value
  const v = ringsOn.value ? 'visible' : 'none'
  for (const id of ['rings', 'rings-casing', 'rings-glow']) map?.setLayoutProperty(id, 'visibility', v)
}

function goCaldera() {
  active.value = ''
  activeView.value = 'caldeira'
  pois.value = []
  setPois([])
  poiList = []
  poiKey = ''
  groundKey = ''
  setBuildings([])
  map?.setLayoutProperty('buildings-osm', 'visibility', 'visible')
  map?.setLayoutProperty('buildings-flat', 'visibility', 'none')
  map?.setLayoutProperty('forest-hl', 'visibility', 'none')
  map?.setLayoutProperty('protected-label', 'visibility', 'none')
  for (const id of ['protected-hl', 'protected-line']) map?.setLayoutProperty(id, 'visibility', 'visible')
  void loadProtected()
  void loadTerritories()
  setTerritoryFocus('')
  for (const id of ['mining-fill', 'mining-line']) map?.setLayoutProperty(id, 'visibility', 'none')
  for (const id of ['outside', 'outside-fade']) map?.setLayoutProperty(id, 'visibility', 'visible')
  if (citySatId && map?.getLayer(citySatId)) { map.removeLayer(citySatId); citySatId = '' }
  if (cityHiId && map?.getLayer(cityHiId)) { map.removeLayer(cityHiId); cityHiId = '' }
  map?.setPaintProperty('water', 'fill-opacity', 0.62)
  map?.setMaxZoom(OVERVIEW_MAXZOOM)
  fly(CALDERA_CAM)
}

function setPois(features: unknown[]) {
  const src = map?.getSource('poi') as { setData?: (d: unknown) => void } | undefined
  src?.setData?.({ type: 'FeatureCollection', features })
}
function setBuildings(features: unknown[]) {
  const src = map?.getSource('buildings') as { setData?: (d: unknown) => void } | undefined
  src?.setData?.({ type: 'FeatureCollection', features })
}

// Pegada de cada cidade: a base da Microsoft (GlobalMLBuildingFootprints, CDLA Permissive 2.0),
// enxugada por scripts/vulcan/slim-city-buildings.py para 2,5 km e ~1 m de precisao. O
// OpenStreetMap nao serve para isso: tem 2 predios mapeados em Caldas e 484 num raio de 2 km,
// entao o modo cidade de Caldas abria sem nada. A altura e estimada pela area da pegada e vai
// marcada como estimada em height_note, nunca como medida.
const bldCache: Record<string, { features: any[] }> = {}
async function loadBuildings(c: City) {
  if (!bldCache[c.slug]) {
    const d = await fetch(`${base}data/vulcan/bld/${c.slug}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    bldCache[c.slug] = { features: d?.features ?? [] }
  }
  groundBuildings(true)
}

// Assenta cada predio na cota do terreno. Sem isto o fill-extrusion nasce no nivel do mar e
// afunda nas encostas (a cidade fica com predios cortados ao meio).
let groundKey = ''
function groundBuildings(force = false) {
  if (!map || !active.value) return
  const b = map.getBounds()
  const key = active.value + '|' + [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()].map((v) => v.toFixed(4)).join(',')
  if (!force && key === groundKey) return
  groundKey = key
  const c = city.value
  const baked = c ? bldCache[c.slug]?.features ?? [] : []
  const out: unknown[] = []
  // Cota de reserva: queryTerrainElevation devolve null (ou 0) para ponto fora dos tiles de
  // DEM ja carregados, e com base 0 o predio nasce no nivel do mar e some dentro do terreno.
  const fallback = map.queryTerrainElevation(map.getCenter()) ?? 0
  const ex = exaggeration.value
  if (baked.length) {
    const w = b.getWest(), s = b.getSouth(), e = b.getEast(), n = b.getNorth()
    for (const f of baked) {
      const p = f.properties
      if (p.cx < w || p.cx > e || p.cy < s || p.cy > n) continue
      // A cota de cada predio so vale se estiver perto da cota do centro do quadro: fora dos
      // tiles de DEM ja carregados o MapLibre devolve valor de outra vizinhanca (em Caldas,
      // 60 m abaixo do chao) e o predio some dentro do terreno.
      const gq = map.queryTerrainElevation([p.cx, p.cy])
      const ground = gq != null && Math.abs(gq - fallback) < 25 ? gq : fallback
      const h = Number(p.h) || 6
      out.push({
        type: 'Feature',
        // O terreno e desenhado com exagero (exaggeration), mas a cota do DEM vem sem exagero:
        // sem multiplicar, o predio nasce ~10% da altitude abaixo da superficie (124 m em Caldas)
        // e some dentro do morro.
        properties: { base: Math.max(0, ground * ex - 2), top: Math.max(0, ground * ex - 2) + h, hh: h },
        geometry: f.geometry,
      })
      if (out.length >= 5000) break
    }
    setBuildings(out)
    buildingCount.value = out.length
    return
  }
  // Reserva: tiles vetoriais do OpenFreeMap, para cidade sem arquivo assado.
  const feats = map.querySourceFeatures('ofm', { sourceLayer: 'building' }) as unknown as { geometry: { type: string; coordinates: any }; properties: Record<string, unknown> }[]
  let count = 0
  for (const f of feats) {
    if (!f.geometry) continue
    const g = f.geometry
    const poly = g.type === 'Polygon' ? g.coordinates[0] : g.type === 'MultiPolygon' ? g.coordinates[0]?.[0] : null
    if (!poly || !poly.length) continue
    let sx = 0, sy = 0
    for (const p of poly) { sx += p[0]; sy += p[1] }
    const cx = sx / poly.length, cy = sy / poly.length
    const ground = (map.queryTerrainElevation([cx, cy]) ?? 0) * exaggeration.value
    const h = Number(f.properties.render_height ?? f.properties.height ?? 0) || 6
    out.push({
      type: 'Feature',
      properties: { base: Math.max(0, ground - 2), top: Math.max(0, ground - 2) + h, hh: h },
      geometry: g,
    })
    count++
  }
  setBuildings(out)
  buildingCount.value = count
}

let protectedLoaded = false
let ucData: { features?: any[] } | null = null
async function loadProtected() {
  if (protectedLoaded) return
  protectedLoaded = true
  const data = await fetch(base + 'data/vulcan/uc.geojson').then((r) => r.json()).catch(() => null)
  const src = map?.getSource('protected') as { setData?: (d: unknown) => void } | undefined
  if (data?.features) { ucData = data; src?.setData?.(data) }
  updateEdgeLabels()
}

let mineLoaded = false
async function loadMineMarkers() {
  if (mineLoaded) return
  mineLoaded = true
  const d = await fetch(base + 'data/vulcan/services.geojson').then((r) => (r.ok ? r.json() : null)).catch(() => null)
  const feats = (d?.features ?? []).filter((f: any) => f?.properties?.kind === 'mineracao')
  const src = map?.getSource('mine') as { setData?: (x: unknown) => void } | undefined
  src?.setData?.({ type: 'FeatureCollection', features: feats })
}

let miningLoaded = false
async function loadMining() {
  if (miningLoaded) return
  miningLoaded = true
  const d = await fetch(base + 'data/vulcan/mining.geojson').then((r) => (r.ok ? r.json() : null)).catch(() => null)
  const src = map?.getSource('mining') as { setData?: (x: unknown) => void } | undefined
  if (d?.features) src?.setData?.(d)
}
// Contornos dos municipios (IBGE). Carrega uma vez; o foco troca a cada cidade.
let territoryLoaded = false
async function loadTerritories() {
  if (territoryLoaded) return
  territoryLoaded = true
  const d = await fetch(base + 'data/vulcan/territories.geojson').then((r) => (r.ok ? r.json() : null)).catch(() => null)
  const src = map?.getSource('territory') as { setData?: (x: unknown) => void } | undefined
  if (d?.features) src?.setData?.(d)
}
function setTerritoryFocus(slug: string) {
  const on = ['==', ['get', 'slug'], slug] as any
  for (const id of ['territory-active', 'territory-casing']) if (map?.getLayer(id)) map.setFilter(id, on)
  if (map?.getLayer('territory-line')) map.setFilter('territory-line', slug ? (['!=', ['get', 'slug'], slug] as any) : null)
}

// Pontos por cidade: os editoriais (data/entities.json) primeiro, depois os do OSM
// (data/vulcan/poi/<slug>.json, ODbL, gerado por scripts/vulcan/bake-city-poi.py). Em Caldas o
// OSM tem seis elementos nomeados num raio de 4 km, então a lista é curta porque a fonte é curta.
function editDist(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = cur
  }
  return prev[b.length]
}
// Servicos de saude, educacao e assistencia (OSM): o que define a cidade para o Tupa.
// Vem de public/data/vulcan/services.geojson, gerado a partir do Overpass.
let servicesCache: Record<string, Poi[]> | null = null
async function loadServices() {
  if (servicesCache) return servicesCache
  const d = await fetch(base + 'data/vulcan/services.geojson').then((r) => (r.ok ? r.json() : null)).catch(() => null)
  const out: Record<string, Poi[]> = {}
  for (const f of d?.features ?? []) {
    const q = f.properties
    ;(out[q.slug] ??= []).push({
      name: q.name, type: q.kind ?? 'servico', lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0],
      url: q.osm ? 'https://www.openstreetmap.org/' + String(q.osm) : undefined, rank: 100,
    })
  }
  servicesCache = out
  return out
}
const poiCache: Record<string, Poi[]> = {}
let poiList: Poi[] = []
let poiKey = ''
async function loadPois(c: City) {
  if (!pois.value.length) {
    const data = await fetch(base + 'data/entities.json').then((r) => r.json()).catch(() => ({ entities: [] }))
    pois.value = (data.entities ?? [])
      .filter((e: any) => e.lat != null && e.lon != null && ['nascente', 'ponto_turistico', 'espaco_cultural'].includes(e.type))
      .map((e: any) => ({ name: e.name, type: e.type, lat: e.lat, lon: e.lon, url: e.source?.url, city: e.city, rank: 70 }))
  }
  if (!poiCache[c.slug]) {
    const d = await fetch(`${base}data/vulcan/poi/${c.slug}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    poiCache[c.slug] = (d?.features ?? []).map((f: any) => ({
      name: f.properties.name,
      type: f.properties.type,
      lat: f.geometry.coordinates[1],
      lon: f.geometry.coordinates[0],
      url: f.properties.osm ? 'https://www.openstreetmap.org/' + String(f.properties.osm) : undefined,
      rank: Number(f.properties.rank) || 50,
    }))
  }
  const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const cityName = norm(c.name)
  const local = pois.value.filter((p) => norm(p.city ?? '') === cityName)
  // Saloes do Reino saem do mapa (Tupa, 20:43 "pode tirar"): o pedido e sobre os pontos
  // destacados, o dado segue no JSON do OSM. A lista duravel e scripts/vulcan/poi-exclude.json,
  // que este patch nao toca de proposito (o escritor mantem o arquivo); aqui fica o filtro da tela.
  // Marcadores (Tupa, 30/12 07:55): "nada de igrejas, foque em hospitais, escolas, CAPs etc".
  // Igreja nao entra; saude, educacao e assistencia sobem para o primeiro plano.
  const SKIP = /igreja|par[oó]quia|capela|catedral|santu[aá]rio|templo|sal[aã]o do reino|testemunhas de jeov|centro esp[ií]rita|assembleia de deus|universal do reino|batista|presbiteriana|adventista|congrega[cç][aã]o|pastoral/i
  const PRIORITY = /hospital|maternidade|pronto[- ]socorro|\bupa\b|\bubs\b|unidade b[aá]sica|posto de sa[uú]de|unidade de sa[uú]de|cl[ií]nica|policl[ií]nica|\bcaps\b|psicossocial|ambulat[oó]rio|laborat[oó]rio|escola|col[eé]gio|creche|cemei|pr[eé]-escola|instituto federal|universidade|faculdade|biblioteca|centro cultural|lar de idosos|asilo|apae/i
  const services = (await loadServices())[c.slug] ?? []
  const seen: string[] = []
  const list: Poi[] = []
  for (const p of [...services, ...local, ...(poiCache[c.slug] ?? [])]) {
    const k = norm(p.name)
    if (!k || SKIP.test(k)) continue
    // Placas repetidas do Caminho da Fe (Aguas da Prata tem duas, com grafias diferentes)
    // entram como um ponto so: nome quase igual e o mesmo lugar, fica o de maior peso.
    if (seen.some((s) => s === k || (k.length >= 12 && Math.abs(s.length - k.length) <= 3 && editDist(s, k) <= 2))) continue
    seen.push(k)
    // Saude, educacao e assistencia viram marcador principal; o resto fica secundario.
    list.push(PRIORITY.test(p.name) ? { ...p, rank: 100 } : { ...p, rank: Math.min(p.rank ?? 50, 45) })
  }
  if (!list.length) {
    for (const p of pois.value) {
      if (Math.abs(p.lat - c.lat) < 0.09 && Math.abs(p.lon - c.lon) < 0.09) list.push(p)
    }
  }
  poiList = list.slice(0, 24)
  poiKey = ''
  drawPois()
  poiCount.value = poiList.length
}

function cityView(zoom: number, pitch = 62) {
  const c = city.value
  if (c) fly({ center: [c.lon, c.lat], zoom, pitch, bearing: -28 }, 1800)
}

// Imagem de 2 m por cidade (CBERS-4A/WPM, INPE, CC BY 4.0), gerada por
// scripts/vulcan/bake-city-cbers.py. Entra so quando existe: o meta.json e a prova
// de que os tiles daquela cidade foram gerados.
let citySatId = ''
// Camada de 2 m do miolo (z16), separada da de 4 m. Motivo (30/12): os tiles de z16 so
// existem dentro do nucleo de 2,5 km; com uma camada unica, tudo o que ficava fora dele no
// zoom 15,6 caia no mosaico base de 10 m — borrao com telhado flutuando e uma aresta
// diagonal no limite do nucleo. Agora a camada de 4 m cobre o quadro inteiro e o z16 entra
// por cima, dissolvendo em alfa na borda.
let cityHiId = ''
async function loadCitySat(c: City) {
  if (!map) return
  for (const id of [citySatId, cityHiId]) {
    if (!id) continue
    if (map.getLayer(id)) map.removeLayer(id)
    if (map.getSource(id)) map.removeSource(id)
  }
  citySatId = ''
  cityHiId = ''
  const meta = await fetch(`${base}data/vulcan/s2c/${c.slug}/meta.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)
  if (!meta || !map) return
  citySatId = 's2c-' + c.slug
  if (!map.getSource(citySatId)) {
    map.addSource(citySatId, { type: 'raster', tiles: [`${base}data/vulcan/s2c/${c.slug}/{z}/{x}/{y}.${meta.ext ?? 'jpg'}`], tileSize: 256, minzoom: meta.minzoom ?? 14, maxzoom: Math.min(meta.maxzoom ?? 15, 15) })
  }
  map.addLayer({ id: citySatId, type: 'raster', source: citySatId, paint: { 'raster-opacity': 0 } }, 'buildings-flat')
  // Miolo nitido: mesmos tiles, so o z16, por cima da camada de 4 m e so a partir do zoom em
  // que ele agrega (15,4). O alfa do fade vem cozido no proprio tile.
  cityHiId = 's2c-hi-' + c.slug
  if (!map.getSource(cityHiId)) {
    map.addSource(cityHiId, { type: 'raster', tiles: [`${base}data/vulcan/s2c/${c.slug}/{z}/{x}/{y}.${meta.ext ?? 'jpg'}`], tileSize: 256, minzoom: 16, maxzoom: 16 })
  }
  map.addLayer({ id: cityHiId, type: 'raster', source: cityHiId, minzoom: 15.4, paint: { 'raster-opacity': 0 } }, 'buildings-flat')
  // A imagem de 2 m entra em fade durante o voo (Tupa, 20:43 'improve merge morph'): antes ela
  // aparecia de corte, com o miolo nitido batendo na base de uma vez.
  const fadeIds = [citySatId, cityHiId]
  const tf = performance.now()
  const fadeIn = () => {
    if (!map || !map.getLayer(fadeIds[0])) return
    const k = Math.min(1, (performance.now() - tf) / 1800)
    for (const id of fadeIds) if (map.getLayer(id)) map.setPaintProperty(id, 'raster-opacity', k < 1 ? k * k * (3 - 2 * k) : 1)
    if (k < 1) requestAnimationFrame(fadeIn)
  }
  requestAnimationFrame(fadeIn)
  // A imagem de 2 m entra antes das camadas de UC no estilo, entao ela cobria a borda das
  // unidades de conservacao (o parque de Aguas da Prata ficava invisivel). Sobe as tres
  // camadas para logo acima da imagem da cidade, mantendo-as abaixo das edificacoes.
  for (const id of ['protected-hl', 'protected-line', 'protected-label']) {
    if (map.getLayer(id) && map.getLayer('buildings-flat')) map.moveLayer(id, 'buildings-flat')
  }
}

// Morfose planalto -> cidade (pedido do Tupa, 11:47): voo em duas etapas, a imagem de
// 2 m entra em fade no fim do voo e os pontos estrategicos pulsam quando ela chega.
let poiPulse = 0
function pulsePois() {
  if (!map) return
  cancelAnimationFrame(poiPulse)
  const t0 = performance.now()
  const tick = () => {
    if (!map) return
    const k = (performance.now() - t0) / 1000
    const phase = (k * 0.8) % 1
    map.setPaintProperty('poi-halo', 'circle-radius', 6 + 26 * phase)
    map.setPaintProperty('poi-halo', 'circle-opacity', 0.55 * (1 - phase))
    if (k < 3.5) poiPulse = requestAnimationFrame(tick)
    else map.setPaintProperty('poi-halo', 'circle-opacity', 0)
  }
  poiPulse = requestAnimationFrame(tick)
}

let cityToken = 0
let rampToken = 0
async function goCity(c: City) {
  map?.setMaxZoom(17)
  const token = ++cityToken
  active.value = c.slug
  activeView.value = ''
  // Um voo so, continuo, do planalto inteiro ate a cidade (pedido do Tupa, 11:54:
  // "from whole vulcan to city merge"). A imagem de 2 m entra em fade durante o voo,
  // entao a cidade nasce dentro da caldeira em vez de aparecer de corte.
  const D = 3800
  const t0 = performance.now()
  // Enquadra a cidade inteira (Main, 16:18: no preview a camera entrava tao perto que a
  // cidade nao cabia no quadro). O raio de 1,15 km cobre a mancha urbana das treze cidades e
  // o padding deixa o painel de texto fora do que precisa aparecer.
  const kmLat = 0.95 / 110.57
  const kmLon = 0.95 / (111.32 * Math.cos((c.lat * Math.PI) / 180))
  const W = map?.getCanvas().clientWidth ?? 1200
  const H = map?.getCanvas().clientHeight ?? 800
  const padL = Math.min(360, Math.round(W * 0.34))
  const pad = { top: Math.round(H * 0.06), bottom: Math.round(H * 0.06), left: padL, right: Math.round(W * 0.05) }
  map?.fitBounds([[c.lon - kmLon, c.lat - kmLat], [c.lon + kmLon, c.lat + kmLat]], { padding: pad, pitch: 55, bearing: -28, duration: reduceMotion() ? 0 : D, essential: true })
  const myRamp = ++rampToken
  const ramp = () => {
    if (!map || myRamp !== rampToken) return
    const k = Math.min(1, (performance.now() - t0) / D)
    if (map.getLayer('sat')) map.setPaintProperty('sat', 'raster-opacity', 0.5 + 0.5 * k)
    if (k < 1) requestAnimationFrame(ramp)
  }
  requestAnimationFrame(ramp)
  pulsePois()
  // A camada assentada (base na cota do terreno) ainda nao pinta nada no navegador, entao a
  // pegada que aparece no modo cidade continua sendo a do OpenFreeMap, como no preview de hoje.
  map?.setLayoutProperty('buildings-osm', 'visibility', 'visible')
  map?.setLayoutProperty('buildings-flat', 'visibility', 'visible')
  for (const id of ['forest-hl', 'protected-hl', 'protected-line', 'protected-label']) map?.setLayoutProperty(id, 'visibility', 'visible')
  map?.setPaintProperty('water', 'fill-opacity', 0.55)
  void loadTerritories()
  setTerritoryFocus(c.slug)
  void loadMining()
  void loadMineMarkers()
  for (const id of ['mining-fill', 'mining-line']) map?.setLayoutProperty(id, 'visibility', 'visible')
  // Poligono recortado na divisa do municipio (Tupa, 30/12: "os poligonos dentro de cada
  // municipio"). O mining.geojson traz uma feicao por pedaco, com o slug do municipio;
  // aqui so entra o pedaco da cidade aberta, entao processo que atravessa a divisa nao
  // invade o vizinho.
  map?.setFilter('mining-fill', ['==', ['get', 'slug'], c.slug] as any)
  map?.setFilter('mining-line', ['==', ['get', 'slug'], c.slug] as any)
  // A mascara do disco (o preto fora da caldeira) atravessava o quadro das cidades que ficam
  // perto da borda, em Pocos como uma cunha preta de aresta reta (Tupa, 30/12: nenhuma aresta
  // dura em nenhuma altitude). No modo cidade ela sai: o mosaico largo cobre o entorno.
  for (const id of ['outside', 'outside-fade']) map?.setLayoutProperty(id, 'visibility', 'none')
  await Promise.all([loadPois(c), loadProtected(), loadCitySat(c), loadBuildings(c)])
  // Se outra cidade foi pedida no meio desta, o que chegou atrasado nao entra.
  if (token !== cityToken) return
}

// Rotulo de cidade que cai em cima da borda do quadro sai cortado (acontecia com
// "Aguas da Prata" em 390). Esconde o rotulo quando o ponto encosta na borda; o ponto
// da cidade continua no lugar. Recalcula no fim de cada movimento, nao a cada frame.
// O mesmo vale para o painel de texto: ele e HTML por cima do canvas, entao o mapa nao sabe
// que ele esta ali (Main, 15:39). Aqui os rotulos e os pontos que caem debaixo dele saem,
// em vez de o texto cobrir o rotulo.
let edgeKey = ''
let ucLabelKey = ''
function headRect() {
  if (!map || !headEl.value) return null
  const r = headEl.value.getBoundingClientRect()
  const m = map.getCanvas().getBoundingClientRect()
  const x0 = r.left - m.left, y0 = r.top - m.top, x1 = r.right - m.left, y1 = r.bottom - m.top
  if (x1 < 12 || y1 < 12) return null
  return { x0: x0 - 6, y0: y0 - 6, x1: x1 + 6, y1: y1 + 6 }
}
function drawPois() {
  if (!map) return
  const rect = headRect()
  // No enquadramento de entrada cabem poucos rotulos: os oito de maior peso e mais perto do
  // centro da cidade, e o resto so entra quando a camera desce.
  const c = city.value
  const z = map.getZoom()
  let pool = poiList
  if (c && z < 15) {
    const km = (p: Poi) => Math.hypot((p.lat - c.lat) * 110.57, (p.lon - c.lon) * 111.32 * Math.cos((c.lat * Math.PI) / 180))
    pool = [...poiList].sort((a, b) => ((b.rank ?? 50) - (a.rank ?? 50)) || (km(a) - km(b))).slice(0, 6)
  }
  const vis = pool.filter((p) => {
    if (!rect) return true
    const pt = map!.project([p.lon, p.lat])
    return !(pt.x > rect.x0 && pt.x < rect.x1 && pt.y > rect.y0 && pt.y < rect.y1)
  })
  const key = vis.map((p) => p.name).join('|')
  if (key === poiKey) return
  poiKey = key
  setPois(vis.map((p) => ({ type: 'Feature', properties: { name: p.name, type: p.type, url: p.url, rank: p.rank ?? 50 }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } })))
}
function updateEdgeLabels() {
  if (!map || !map.getLayer('city-label-core')) return
  const W = map.getCanvas().clientWidth
  const H = map.getCanvas().clientHeight
  const rect = headRect()
  const hidden: string[] = []
  for (const c of RING_CITIES) {
    const p = map.project([c.lon, c.lat])
    if (p.x < 46 || p.x > W - 46 || p.y < 18 || p.y > H - 30) hidden.push(c.slug)
    else if (rect && p.x > rect.x0 && p.x < rect.x1 && p.y > rect.y0 && p.y < rect.y1) hidden.push(c.slug)
  }
  drawPois()
  // Rotulo de unidade de conservacao tambem sai quando cai sob o painel de texto
  // (o "RPPN Paraiso" aparecia por cima da copy em Ibitiura) ou na borda do quadro.
  const ucHidden: string[] = []
  for (const f of ucData?.features ?? []) {
    const nome = f?.properties?.nome_uc
    if (!nome) continue
    const g = f.geometry
    const ring = g?.type === 'MultiPolygon' ? g.coordinates?.[0]?.[0] : g?.coordinates?.[0]
    if (!ring?.length) continue
    let sx = 0
    let sy = 0
    for (const c of ring) { const q = map.project([c[0], c[1]]); sx += q.x; sy += q.y }
    const px = sx / ring.length
    const py = sy / ring.length
    if (px < 60 || px > W - 60 || py < 30 || py > H - 30) ucHidden.push(nome)
    else if (rect && px > rect.x0 && px < rect.x1 && py > rect.y0 && py < rect.y1) ucHidden.push(nome)
  }
  const ucKey = ucHidden.join('|')
  if (ucKey !== ucLabelKey) {
    ucLabelKey = ucKey
    map.setFilter('protected-label', ucHidden.length ? ['!', ['in', ['get', 'nome_uc'], ['literal', ucHidden]]] as any : null as any)
  }
  const key = hidden.join(',')
  if (key === edgeKey) return
  edgeKey = key
  const keep = hidden.length ? ['!', ['in', ['get', 'slug'], ['literal', hidden]]] : true
  map.setFilter('city-label-core', ['all', ['==', ['get', 'core'], true], keep] as any)
  map.setFilter('city-label', ['all', ['!=', ['get', 'core'], true], keep] as any)
}

onMounted(async () => {
  ml = await import('maplibre-gl')
  map = new ml.Map({
    container: el.value!,
    style: style() as any,
    maxZoom: OVERVIEW_MAXZOOM,
    center: CALDERA_CAM.center,
    zoom: CALDERA_CAM.zoom,
    pitch: CALDERA_CAM.pitch,
    bearing: CALDERA_CAM.bearing,
    maxPitch: 85,
    canvasContextAttributes: { antialias: true },
    attributionControl: { compact: true },
  })
  map.addControl(new ml.NavigationControl({ visualizePitch: true }), 'bottom-right')
  // Revisor (19:59): canvas preto e camera "parada" em trocas rapidas de cidade. Sem quadro
  // novo, o painel muda e o mapa fica no ultimo desenho — sintoma de contexto WebGL perdido.
  // Aqui o evento e tratado: evita o preto e, quando o contexto volta, forca um repaint.
  map.getCanvas().addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    ctxLost.value = true
  })
  map.getCanvas().addEventListener('webglcontextrestored', () => {
    ctxLost.value = false
    try { map?.resize(); map?.triggerRepaint() } catch { /* mapa em reconstrucao */ }
  })
  map.on('load', () => {
    // So depois do estilo carregado: setLayoutProperty antes disso lanca e interrompe o onMounted.
    updateEdgeLabels()
    ready.value = true
    // UC tambem no panorama (Main, 19:00): borda sim, rotulo so no zoom de cidade.
    for (const id of ['protected-hl', 'protected-line']) map?.setLayoutProperty(id, 'visibility', 'visible')
    void loadProtected()
  })
  map.on('moveend', () => {
    updateEdgeLabels()
    // Depois do voo o terreno ja tem os tiles na cota certa: reassenta os predios, senao eles
    // ficam com a cota que o DEM devolveu no meio do voo (as vezes 60 m abaixo do chao).
    if (active.value) groundBuildings(true)
  })
  map.on('resize', updateEdgeLabels)
  map.on('idle', () => { if (active.value) groundBuildings() })
  map.on('click', 'city-pt', (e: MapMouseEvent & { features?: any[] }) => {
    const slug = e.features?.[0]?.properties?.slug
    const c = RING_CITIES.find((x) => x.slug === slug)
    if (c) goCity(c)
  })
  map.on('mouseenter', 'city-pt', () => { if (map) map.getCanvas().style.cursor = 'pointer' })
  map.on('mouseleave', 'city-pt', () => { if (map) map.getCanvas().style.cursor = '' })
  map.on('mousemove', (e) => { alt.value = map?.queryTerrainElevation(e.lngLat) ?? null })
  map.on('click', 'poi', (e: MapMouseEvent & { features?: any[] }) => {
    const url = e.features?.[0]?.properties?.url
    if (url) window.open(url, '_blank', 'noopener')
  })
})

onBeforeUnmount(() => { map?.remove(); map = undefined })

watch(exaggeration, (v) => {
  map?.setTerrain({ source: 'dem', exaggeration: v })
  if (active.value) groundBuildings(true)
})
watch(sun, (h) => {
  const a = (h / 24) * Math.PI * 2
  const night = h < 6 || h > 19
  map?.setLight({ anchor: 'viewport', color: night ? '#8fa6ff' : '#ffd6b0', intensity: night ? 0.32 : 0.58, position: [Math.cos(a) * 90, Math.sin(a) * 90, 42] })
})

function pickView(v: { id: string; cam: { center: [number, number]; zoom: number; pitch: number; bearing: number } }) {
  map?.setMaxZoom(OVERVIEW_MAXZOOM)
  activeView.value = v.id
  active.value = ''
  setPois([])
  setBuildings([])
  map?.setLayoutProperty('buildings-osm', 'visibility', 'visible')
  map?.setLayoutProperty('buildings-flat', 'visibility', 'none')
  fly(v.cam)
}
</script>

<style scoped>
.vc { position: fixed; inset: 0; z-index: 100; overflow: hidden; background: #0a0a0a }
.vc-map { position: absolute; inset: 0 }
.vc-head { position: absolute; top: 0; left: 0; padding: clamp(1rem, 2.6vw, 2rem) clamp(1.2rem, 3vw, 2.4rem) clamp(3rem, 8vw, 6rem); max-width: min(44ch, 56vw); pointer-events: none; z-index: 3; background: linear-gradient(180deg, rgba(6,9,12,.95) 0%, rgba(6,9,12,.86) 40%, rgba(6,9,12,.34) 74%, rgba(6,9,12,0) 100%) }
.vc-kicker { font-size: .56rem; letter-spacing: .2em; text-transform: uppercase; color: var(--acc, #ff5b00); margin: 0 0 .7rem }
.vc-title { font-family: var(--serif); font-weight: 400; font-size: clamp(1.7rem, 3.4vw, 2.9rem); line-height: .98; margin: 0 0 .6rem; color: #f5efe8 }
.vc-title i { color: var(--acc, #ff5b00); font-style: italic }
.vc-lede { margin: 0 0 .5rem; color: #ded7cd; font-size: .84rem; line-height: 1.5; max-width: 36ch }
.vc-note { margin: 0; color: #bdb3a8; font-size: .56rem; line-height: 1.5; letter-spacing: .04em; max-width: 40ch }
.vc-open { position: absolute; top: clamp(.8rem, 2vw, 1.6rem); right: clamp(1rem, 2.6vw, 2rem); z-index: 7; background: #0a0a0a; border: 1px solid var(--hair, rgba(255,255,255,.16)); border-radius: 99px; color: #efe8e0; font-size: .6rem; letter-spacing: .12em; text-transform: uppercase; padding: .5rem .85rem; cursor: pointer; backdrop-filter: blur(8px) }
.vc-open:hover, .vc-open.on { border-color: var(--acc, #ff5b00); color: var(--acc, #ff5b00) }
.vc-drawer { position: absolute; top: 0; right: 0; bottom: 0; z-index: 5; width: min(320px, 86vw); display: flex; flex-direction: column; gap: .8rem; padding: 4.4rem clamp(1rem, 2.6vw, 1.6rem) clamp(1rem, 2.4vw, 1.6rem); overflow: auto; scrollbar-width: none; background: linear-gradient(270deg, rgba(6,9,12,.97) 0%, rgba(6,9,12,.92) 72%, rgba(6,9,12,.6) 100%); backdrop-filter: blur(10px); transform: translateX(102%); transition: transform .3s ease; pointer-events: none }
.vc-drawer.on { transform: none; pointer-events: auto }
.vc-close { align-self: flex-end; background: none; border: 1px solid var(--hair, rgba(255,255,255,.16)); border-radius: 99px; color: #efe8e0; font-size: .58rem; letter-spacing: .12em; text-transform: uppercase; padding: .4rem .7rem; cursor: pointer }
.vc-close:hover { border-color: var(--acc, #ff5b00); color: var(--acc, #ff5b00) }
.vc-cities { display: flex; flex-direction: column; align-items: flex-end; gap: .1rem }
.vc-cities button { background: none; border: 0; border-right: 2px solid transparent; color: #f2ece4; font-size: .72rem; padding: .32rem .5rem .32rem 0; cursor: pointer; text-align: right; text-shadow: 0 1px 6px #000 }
.vc-cities button:hover, .vc-cities button.on { color: var(--acc, #ff5b00); border-right-color: var(--acc, #ff5b00) }
.vc-city-all { color: var(--acc, #ff5b00) !important; letter-spacing: .1em; text-transform: uppercase; font-size: .58rem !important; margin-bottom: .4rem }
.vc-panel { display: flex; flex-direction: column; gap: .6rem; align-items: stretch; border-top: 1px solid var(--hair, rgba(255,255,255,.16)); padding-top: .9rem }
.vc-toggle { align-self: flex-start; background: rgba(10,10,10,.72); border: 1px solid var(--hair, rgba(255,255,255,.16)); border-radius: 99px; color: #efe8e0; font-size: .6rem; letter-spacing: .1em; text-transform: uppercase; padding: .42rem .8rem; cursor: pointer }
.vc-toggle.on { border-color: var(--acc, #ff5b00); color: var(--acc, #ff5b00) }
.vc-views { display: flex; flex-wrap: wrap; gap: .3rem; justify-content: flex-end }
.vc-views button { background: rgba(10,10,10,.72); border: 1px solid var(--hair, rgba(255,255,255,.16)); border-radius: 99px; color: #efe8e0; font-size: .62rem; letter-spacing: .06em; text-transform: uppercase; padding: .45rem .7rem; cursor: pointer; backdrop-filter: blur(8px) }
.vc-views button:hover, .vc-views button.on { border-color: var(--acc, #ff5b00); color: var(--acc, #ff5b00) }
.vc-slider { display: flex; flex-direction: column; gap: .25rem; font-size: .54rem; letter-spacing: .14em; text-transform: uppercase; color: #a8a09a }
.vc-slider input { width: 100%; accent-color: var(--acc, #ff5b00) }
.vc-alt { margin: 0; font-size: .6rem; color: #a8a09a; text-align: right }
.vc-alt b { color: #f5efe8; font-weight: 500 }
.vc-citybox { background: rgba(10,10,10,.72); border: 1px solid var(--hair, rgba(255,255,255,.16)); border-radius: 14px; padding: .8rem .9rem; backdrop-filter: blur(8px) }
.vc-citybox b { display: block; color: #f5efe8; font-family: var(--serif); font-size: 1.1rem; font-weight: 400 }
.vc-citybox p { margin: .35rem 0 0; color: #a8a09a; font-size: .58rem; line-height: 1.5 }
.vc-citybox p span { color: var(--acc, #ff5b00) }
.vc-small { color: #8c827a !important; font-size: .55rem !important }
.vc-keys { color: #6f665e !important }
.vc-cityview { display: flex; gap: .3rem; margin-top: .5rem }
.vc-cityview button { flex: 1; background: rgba(255,75,31,.12); border: 1px solid var(--acc, #ff5b00); border-radius: 99px; color: var(--acc, #ff5b00); font-size: .58rem; letter-spacing: .06em; text-transform: uppercase; padding: .4rem .3rem; cursor: pointer }
.vc-map :deep(.maplibregl-ctrl-bottom-right) { display: none }
.vc-map :deep(.maplibregl-ctrl-bottom-left) { bottom: 2.2rem }
.vc-map :deep(.maplibregl-ctrl-attrib) { background: rgba(6,9,12,.86) !important; color: #cfc7bd; font-size: 10px; border-radius: 6px; padding: 2px 6px }
.vc-map :deep(.maplibregl-ctrl-attrib a) { color: #e9e2d8 }
.vc-src { margin: .2rem 0 0; color: #8a8179; font-size: .52rem; line-height: 1.5; letter-spacing: .04em }
@media (max-width: 820px) {
  /* No celular a faixa de cidades atravessava o rotulo CALDEIRA: ela virou folha
     inferior dentro da gaveta, que so abre no botao do canto. */
  .vc-head { max-width: 100%; max-height: 42dvh; overflow: hidden }
  .vc-note { display: none }
  .vc-drawer { top: auto; left: 0; right: 0; bottom: 0; width: 100%; height: min(76dvh, 32rem); border-radius: 18px 18px 0 0; padding: 3.4rem clamp(1rem, 3vw, 1.4rem) calc(env(safe-area-inset-bottom) + 1rem); background: rgba(6,9,12,.97); transform: translateY(103%) }
  .vc-cities { flex-direction: row; flex-wrap: wrap; justify-content: flex-start; align-items: baseline; gap: .45rem .8rem }
  .vc-cities button { border-right: 0; border-bottom: 2px solid transparent; white-space: nowrap; padding: .25rem .1rem; font-size: .7rem; text-align: left }
  .vc-cities button.on { border-bottom-color: var(--acc, #ff5b00) }
  .vc-slider, .vc-alt { display: none }
  .vc-views { justify-content: flex-start }
}
</style>

<style>
html.vulcan-pg body { overflow: hidden }
html.vulcan-pg :is(.vh, .orn, .dock, .vdock, .fab, .foot, .sn-wrap) { display: none }
</style>