<template>
  <figure class="hm" v-if="d">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="t('Mapa hidrográfico do município')" class="hm-svg">
      <defs>
        <clipPath id="hm-clip"><path :d="pathOf(d.boundary)" /></clipPath>
      </defs>
      <!-- micro-bacias (ottobacias refinadas) -->
      <g clip-path="url(#hm-clip)">
        <path v-for="b in microBasins" :key="b.code" :d="pathOf(b.geometry)" class="hm-micro" />
      </g>
      <!-- ottobacias nivel 6 -->
      <g clip-path="url(#hm-clip)">
        <path v-for="b in bigBasins" :key="b.code" :d="pathOf(b.geometry)" class="hm-basin" />
      </g>
      <!-- rivers (ANA BHO) -->
      <g clip-path="url(#hm-clip)">
        <path v-for="(r, i) in d.rivers" :key="i" :d="pathOf(r.geometry)" class="hm-river" :class="{ named: r.name }" />
      </g>
      <!-- springs -->
      <g v-if="d.springs_official" clip-path="url(#hm-clip)">
        <circle v-for="(p, i) in d.springs_official.points" :key="i" :cx="X(p[0])" :cy="Y(p[1])" r="1.7" class="hm-spring" />
      </g>
      <g v-for="s in d.springs_osm" :key="s.url">
        <path :d="`M ${X(s.lon)} ${Y(s.lat) - 3.4} L ${X(s.lon) + 3.4} ${Y(s.lat)} L ${X(s.lon)} ${Y(s.lat) + 3.4} L ${X(s.lon) - 3.4} ${Y(s.lat)} Z`" class="hm-spring-osm" />
        <text :x="X(s.lon) + 5" :y="Y(s.lat) + 3" class="hm-lbl hm-lbl-spring">{{ s.name }}</text>
      </g>
      <!-- boundary -->
      <path :d="pathOf(d.boundary)" class="hm-bound" />
      <!-- labels: basins -->
      <text v-for="b in labeledBasins" :key="'l' + b.code" :x="b.x" :y="b.y" class="hm-lbl hm-lbl-basin" text-anchor="middle">{{ b.label }}</text>
      <!-- labels: rivers -->
      <text v-for="r in labeledRivers" :key="'r' + r.code + r.i" :x="r.x" :y="r.y" :transform="`rotate(${r.a} ${r.x} ${r.y})`" class="hm-lbl hm-lbl-river" text-anchor="middle">{{ r.name }}</text>
      <!-- locator -->
      <g v-if="region" :transform="`translate(${W - 128}, 10)`" class="hm-loc">
        <rect x="-6" y="-6" width="124" height="124" class="hm-loc-bg" />
        <path v-for="(g, s) in region.bounds" :key="s" :d="locPath(g)" class="hm-loc-city" :class="{ me: String(s) === slug }" />
        <text x="56" y="130" text-anchor="middle" class="hm-lbl">{{ t('região') }}</text>
      </g>
      <!-- scale -->
      <g :transform="`translate(12, ${H - 16})`" class="hm-scale">
        <line x1="0" y1="0" :x2="scalePx" y2="0" /><line x1="0" y1="-3" x2="0" y2="3" /><line :x1="scalePx" y1="-3" :x2="scalePx" y2="3" />
        <text :x="scalePx / 2" y="-5" text-anchor="middle" class="hm-lbl">{{ scaleKm }} km</text>
      </g>
      <text :x="W - 8" :y="H - 8" text-anchor="end" class="hm-lbl hm-n">N ↑</text>
    </svg>
    <figcaption class="mono hm-cap">
      <span v-if="d.springs_official"><i class="hm-dot" /> {{ n(d.springs_official.count) }} {{ t('nascentes (FBDS/IDE-Sisema)') }} · </span>
      <span v-if="d.springs_osm?.length"><i class="hm-dia" /> {{ d.springs_osm.length }} {{ t('nascentes mapeadas no OpenStreetMap (complemento)') }} · </span>
      <span><i class="hm-line" /> {{ t('cursos d’água (ANA, BHO 2017)') }} · </span>
      <span v-if="d.basins?.length"><i class="hm-box" /> {{ t('microbacias ottocodificadas (ANA via IDE-Sisema)') }}</span>
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
const props = defineProps<{ slug: string }>()
const { t } = useLocale()
const base = useRuntimeConfig().app.baseURL
const W = 1000
const H = 620
const nf = new Intl.NumberFormat('pt-BR')
const n = (v: number) => nf.format(v)

const { data: d } = await useFetch<any>(() => `${base}data/municipios/hydro/${props.slug}.json`, { server: false, default: () => null })
const { data: region } = await useFetch<any>(() => `${base}data/municipios/hydro/region.json`, { server: false, default: () => null })

// projection: equirectangular adjusted, fit boundary bbox with padding
const proj = computed(() => {
  if (!d.value) return null
  const [w, s, e, nn] = d.value.bbox
  const lat0 = ((s + nn) / 2) * Math.PI / 180
  const kx = Math.cos(lat0)
  const padX = (e - w) * 0.08, padY = (nn - s) * 0.08
  const x0 = (w - padX) * kx, x1 = (e + padX) * kx, y0 = s - padY, y1 = nn + padY
  const sc = Math.min(W / (x1 - x0), H / (y1 - y0))
  const ox = (W - (x1 - x0) * sc) / 2, oy = (H - (y1 - y0) * sc) / 2
  return { x0, y0, sc, ox, oy, kx, lat0: (s + nn) / 2 }
})
const X = (lon: number) => proj.value ? proj.value.ox + (lon * proj.value.kx - proj.value.x0) * proj.value.sc : 0
const Y = (lat: number) => proj.value ? H - (proj.value.oy + (lat - proj.value.y0) * proj.value.sc) : 0

function ring(pts: number[][]) {
  return pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ') + ' Z'
}
function pathOf(g: any): string {
  if (!g) return ''
  if (g.type === 'Polygon') return g.coordinates.map(ring).join(' ')
  if (g.type === 'MultiPolygon') return g.coordinates.flatMap((p: any) => p.map(ring)).join(' ')
  if (g.type === 'LineString') return g.coordinates.map((p: number[], i: number) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ')
  if (g.type === 'MultiLineString') return g.coordinates.map((l: number[][]) => l.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ')).join(' ')
  return ''
}
function centroidOf(g: any): [number, number] {
  let sx = 0, sy = 0, c = 0
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates ?? []
  for (const poly of polys) for (const p of poly[0] ?? []) { sx += p[0]; sy += p[1]; c++ }
  return c ? [sx / c, sy / c] : [0, 0]
}

const bigBasins = computed(() => (d.value?.basins ?? []).filter((b: any) => !b.micro))
const microBasins = computed(() => (d.value?.basins ?? []).filter((b: any) => b.micro))
const labeledBasins = computed(() => {
  const out: any[] = []
  for (const b of d.value?.basins ?? []) {
    const label = b.name ?? (b.micro ? null : `${t('ottobacia')} ${b.code}`)
    if (!label) continue
    if (b.micro && (b.share < 0.06 || !b.name)) continue
    const [lon, lat] = centroidOf(b.geometry)
    out.push({ code: b.code, label, x: X(lon), y: Y(lat) })
  }
  return out
})
const labeledRivers = computed(() => {
  const byName = new Map<string, any>()
  for (const [i, r] of (d.value?.rivers ?? []).entries()) {
    if (!r.name) continue
    const lines = r.geometry.type === 'LineString' ? [r.geometry.coordinates] : r.geometry.coordinates
    const longest = lines.reduce((a: number[][], b: number[][]) => (b.length > a.length ? b : a), [])
    if (longest.length < 6) continue
    if ((byName.get(r.name)?.len ?? -1) >= longest.length) continue
    const m = longest[Math.floor(longest.length / 2)], m2 = longest[Math.floor(longest.length / 2) + 1] ?? m
    const a = Math.atan2(Y(m2[1]) - Y(m[1]), X(m2[0]) - X(m[0])) * 180 / Math.PI
    byName.set(r.name, { i, code: r.code, name: r.name, len: longest.length, x: X(m[0]), y: Y(m[1]) - 3, a: Math.abs(a) > 90 ? a + 180 : a })
  }
  return [...byName.values()]
})
const scaleKm = computed(() => {
  if (!d.value) return 0
  const [w, , e] = d.value.bbox
  const km = (e - w) * 111.32 * Math.cos(d.value.bbox[1] * Math.PI / 180)
  const raw = km / 5
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const nice = [1, 2, 5, 10].map((m) => m * mag).find((v) => v >= raw) ?? 10 * mag
  return nice
})
const scalePx = computed(() => {
  if (!proj.value) return 0
  const kmPerDeg = 111.32 * proj.value.kx
  return (scaleKm.value / kmPerDeg) * proj.value.kx * proj.value.sc
})
// locator
const loc = computed(() => {
  if (!region.value) return null
  const all: number[][] = []
  for (const g of Object.values<any>(region.value.bounds)) {
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
    for (const poly of polys) for (const p of poly[0]) all.push(p)
  }
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1])
  const w = Math.min(...xs), e = Math.max(...xs), s = Math.min(...ys), nn = Math.max(...ys)
  const lat0 = ((s + nn) / 2) * Math.PI / 180, kx = Math.cos(lat0)
  const sc = Math.min(112 / ((e - w) * kx), 112 / (nn - s))
  return { w, s, sc, kx }
})
function locPath(g: any): string {
  if (!loc.value || !g) return ''
  const L = loc.value
  const px = (p: number[]) => `${((p[0] - L.w) * L.kx * L.sc).toFixed(1)} ${(112 - (p[1] - L.s) * L.sc).toFixed(1)}`
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
  return polys.map((poly: any) => poly[0].map((p: number[], i: number) => (i ? 'L' : 'M') + px(p)).join(' ') + ' Z').join(' ')
}
</script>

<style scoped>
.hm { margin: 1.2rem 0 }
.hm-svg { width: 100%; height: auto; display: block; border: 1px solid var(--hair); border-radius: var(--r); background: var(--surface) }
.hm-micro { fill: color-mix(in srgb, var(--acc) 7%, transparent); stroke: color-mix(in srgb, var(--acc) 22%, transparent); stroke-width: .6 }
.hm-basin { fill: none; stroke: color-mix(in srgb, var(--acc) 45%, transparent); stroke-width: 1.1; stroke-dasharray: 5 3 }
.hm-river { fill: none; stroke: var(--acc-t); stroke-width: .9; opacity: .75 }
.hm-river.named { stroke-width: 1.5; opacity: 1 }
.hm-spring { fill: var(--acc) }
.hm-spring-osm { fill: var(--bg); stroke: var(--acc); stroke-width: 1.2 }
.hm-bound { fill: none; stroke: var(--ink); stroke-width: 1.6 }
.hm-lbl { font-size: 0.8125rem; fill: var(--mut); font-family: var(--mono, monospace) }
.hm-lbl-basin { font-size: 0.8125rem; fill: var(--ink); font-style: italic; paint-order: stroke; stroke: var(--surface); stroke-width: 3px }
.hm-lbl-river { font-size: 0.7812rem; fill: var(--acc-t); font-style: italic; paint-order: stroke; stroke: var(--surface); stroke-width: 3px }
.hm-lbl-spring { font-size: 0.7812rem; fill: var(--ink) }
.hm-loc-bg { fill: var(--bg); stroke: var(--hair) }
.hm-loc-city { fill: color-mix(in srgb, var(--ink) 8%, transparent); stroke: var(--hair); stroke-width: .7 }
.hm-loc-city.me { fill: color-mix(in srgb, var(--acc) 45%, transparent); stroke: var(--acc) }
.hm-scale line { stroke: var(--ink); stroke-width: 1.2 }
.hm-n { fill: var(--ink) }
.hm-cap { margin-top: .5rem; font-size: .72rem; color: var(--mut); display: flex; flex-wrap: wrap; gap: .2rem .6rem; align-items: center }
.hm-cap i { display: inline-block; vertical-align: middle; margin-right: .25rem }
.hm-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--acc) }
.hm-dia { width: 7px; height: 7px; background: var(--bg); border: 1.2px solid var(--acc); transform: rotate(45deg) }
.hm-line { width: 14px; height: 2px; background: var(--acc-t) }
.hm-box { width: 9px; height: 9px; border: 1px dashed color-mix(in srgb, var(--acc) 45%, transparent); background: color-mix(in srgb, var(--acc) 7%, transparent) }
</style>
