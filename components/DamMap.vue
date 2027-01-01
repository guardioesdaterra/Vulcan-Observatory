<template>
  <div class="dm">
    <div class="dm-bar">
      <div class="dm-layers" role="group" :aria-label="en ? 'Map scale' : 'Escala do mapa'">
        <button v-for="l in LAYERS" :key="l.id" type="button" class="dm-chip" :class="{ on: layer === l.id }" :aria-pressed="layer === l.id" @click="setLayer(l.id)">{{ l.label }}</button>
      </div>
      <p class="dm-hint mono">{{ hint }}</p>
    </div>
    <div class="dm-body">
      <div class="dm-canvas-wrap">
        <canvas ref="cv" class="dm-canvas" role="img" :aria-label="ariaLabel" @click="pick" />
        <ul class="dm-legend">
          <li><i style="background:#ff3b12" />{{ L('Emergência 3', 'Emergency 3') }} · {{ counts.NE3 }}</li>
          <li><i style="background:#ff6a2a" />{{ L('Emergência 2', 'Emergency 2') }} · {{ counts.NE2 }}</li>
          <li><i style="background:#ffb020" />{{ L('Emergência 1', 'Emergency 1') }} · {{ counts.NE1 }}</li>
          <li><i style="background:#8f7a3a" />{{ L('Alerta', 'Alert') }} · {{ counts.AL }}</li>
          <li><i style="background:#5fd08f" />{{ L('Com PAE, sem nível', 'With emergency plan, no level') }} · 12</li>
        </ul>
      </div>
      <aside v-if="selected" class="dm-ficha" aria-live="polite">
        <span class="dm-lvl" :class="levelKey.toLowerCase()">{{ levelLabel }}</span>
        <h3 class="display">{{ selected.name }}</h3>
        <p class="dm-who">{{ ownerName(selected.owner) }} · {{ title(selected.municipality || '') }} ({{ selected.uf }})</p>
        <dl class="dm-kv">
          <dt>{{ L('Empreendedor', 'Operator') }}</dt><dd>{{ selected.owner || '—' }}</dd>
          <dt><DamTerm term="cri">{{ L('CRI · risco', 'CRI · risk') }}</DamTerm></dt><dd>{{ damValue(selected.cri, en) || '—' }}</dd>
          <dt><DamTerm term="dpa">{{ L('DPA · dano potencial', 'DPA · potential damage') }}</DamTerm></dt><dd>{{ damValue(selected.dpa, en) || '—' }}</dd>
          <dt>{{ L('Volume', 'Volume') }}</dt><dd>{{ damVolume(selected.volume_m3, en) }}</dd>
          <dt>{{ L('Tipo · estrutura', 'Type · structure') }}</dt><dd>{{ [damValue(selected.type, en), damValue(selected.structure, en)].filter(Boolean).join(' · ') || '—' }}</dd>
          <dt><DamTerm term="paebm">PAEBM</DamTerm></dt><dd>{{ selected.paebm == null ? '—' : selected.paebm ? (en ? 'Yes' : 'Sim') : (en ? 'No' : 'Não') }}</dd>
          <dt><DamTerm term="dce">DCE</DamTerm></dt><dd>{{ selected.dce_at || '—' }}</dd>
          <dt><DamTerm term="jusante">{{ L('Pessoas a jusante', 'People downstream') }}</DamTerm></dt><dd>{{ selected.people_downstream || L('não declarado', 'not declared') }}</dd>
          <dt>{{ L('Precisão da geo', 'Geo precision') }}</dt><dd>{{ damValue(selected.geo_precision, en) || L('município', 'municipality') }}</dd>
        </dl>
        <p class="dm-src mono">{{ selected.geo_source || 'SIGBM/ANM' }} · {{ en ? 'record of' : 'registro de' }} {{ generatedAt }}</p>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Dam, DamGeo } from '~/composables/useDamRegistry'
import { DAM_LEVEL_COLOR, damLevelKey, damLevelLabel, damVolume } from '~/composables/useDamRegistry'
import { damValue } from '~/composables/useDamGlossary'

const props = defineProps<{
  country: Dam[]
  region: Dam[]
  towns: { name: string; lat: number; lon: number }[]
  geo: DamGeo | null
  generatedAt: string
}>()

type LayerId = 'pais' | 'regiao' | 'caldeira'
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const L = (pt: string, enTxt: string) => (en.value ? enTxt : pt)
const LAYERS = computed<{ id: LayerId; label: string }[]>(() => [
  { id: 'pais', label: L('País · 75', 'Country · 75') },
  { id: 'regiao', label: L('Planalto · 16', 'Plateau · 16') },
  { id: 'caldeira', label: L('Caldeira · 3', 'Caldera · 3') },
])
const layer = ref<LayerId>('pais')
const cv = ref<HTMLCanvasElement | null>(null)
const selected = ref<Dam | null>(null)
const HINT = () => L('clique numa marca', 'tap a marker')
const hint = ref(HINT())
watch(locale, () => { hint.value = HINT() })
const counts = computed(() => {
  const acc: Record<string, number> = { NE3: 0, NE2: 0, NE1: 0, AL: 0 }
  for (const d of props.country) acc[damLevelKey(d)] = (acc[damLevelKey(d)] || 0) + 1
  return acc
})
const levelKey = computed(() => damLevelKey(selected.value))
const LEVEL_EN: Record<string, string> = { NE3: 'Emergency 3', NE2: 'Emergency 2', NE1: 'Emergency 1', AL: 'Alert' }
const levelLabel = computed(() => (en.value ? LEVEL_EN[levelKey.value] || damLevelLabel(selected.value) : damLevelLabel(selected.value)))
const ariaLabel = computed(() =>
  en.value
    ? `ASCII map with the ${props.country.length} dams at alert or emergency level in Brazil`
    : `Mapa em ASCII com as ${props.country.length} barragens em nível de alerta ou emergência no Brasil`,
)

const BBOX: Record<LayerId, { w: number; e: number; n: number; s: number }> = {
  pais: { w: -74, e: -32, n: 5.6, s: -34.5 },
  regiao: { w: -48.1, e: -45.2, n: -20.85, s: -22.95 },
  caldeira: { w: -46.775, e: -46.655, n: -21.905, s: -21.985 },
}

let ctx: CanvasRenderingContext2D | null = null
let W = 0
let H = 0
let CW = 7
let CH = 12
let F = 11
let hits: { x: number; y: number; d: Dam; items: Dam[] }[] = []

const ownerName = (o: string) => (o && o === o.toUpperCase() ? o.toLowerCase().replace(/(^|\s)\S/g, (s) => s.toUpperCase()) : o || '')
const title = (s: string) => (s || '').toLowerCase().replace(/(^|\s)\S/g, (x) => x.toUpperCase())

let SX = 1
let SY = 1
let OX = 0
let OY = 0
// enquadra mantendo a proporção real (1° lat ≈ 1° lon · cos), centralizado
function fit(b: typeof BBOX.pais) {
  const pad = 10
  const lonSpan = b.e - b.w
  const latSpan = b.n - b.s
  const k = Math.min((W - 2 * pad) / lonSpan, (H - 2 * pad) / latSpan)
  SX = k
  SY = k
  OX = pad + (W - 2 * pad - lonSpan * k) / 2
  OY = pad + (H - 2 * pad - latSpan * k) / 2
}
function proj(lat: number, lon: number, b: typeof BBOX.pais) {
  return [OX + (lon - b.w) * SX, OY + (b.n - lat) * SY] as [number, number]
}
function inPoly(lat: number, lon: number, poly: number[][]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const inBrazil = (lat: number, lon: number) => !!props.geo?.brazil.some((p) => inPoly(lat, lon, p))

function size() {
  const el = cv.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  W = r.width
  H = r.height
  el.width = Math.round(W * dpr)
  el.height = Math.round(H * dpr)
  ctx = el.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  F = W < 520 ? 10 : W < 760 ? 10.5 : 11
  CW = F * 0.62
  CH = F * 1.06
  draw()
}

function drawRivers(keys: string[], color: string, b: typeof BBOX.pais) {
  if (!ctx || !props.geo) return
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  ctx.lineJoin = 'round'
  for (const key of keys) {
    const segs = props.geo.rivers[key]
    if (!segs) continue
    for (const seg of segs) {
      if (!seg || seg.length < 2) continue
      ctx.beginPath()
      for (let n = 0; n < seg.length; n += 1) {
        const [x, y] = proj(seg[n][1], seg[n][0], b)
        if (n === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }
}

// contorno do país em traço contínuo: os pontos de ASCII sozinhos somem em tela pequena
function drawCoast(b: typeof BBOX.pais) {
  if (!ctx || !props.geo) return
  ctx.strokeStyle = 'rgba(245,239,232,.5)'
  ctx.lineWidth = 1
  ctx.lineJoin = 'round'
  for (const poly of props.geo.brazil) {
    if (!poly || poly.length < 3) continue
    ctx.beginPath()
    for (let n = 0; n < poly.length; n += 1) {
      const [x, y] = proj(poly[n][1], poly[n][0], b)
      if (n === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.stroke()
  }
}

function draw() {
  if (!ctx) return
  const b = BBOX[layer.value]
  fit(b)
  ctx.clearRect(0, 0, W, H)
  ctx.font = `${F}px 'Space Mono', ui-monospace, monospace`
  ctx.textBaseline = 'top'
  hits = []

  if (layer.value === 'pais') {
    const cols = Math.floor(W / CW)
    const rows = Math.floor(H / CH)
    const dLon = CW / SX
    const dLat = CH / SY
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const lon = b.w + (i * CW + CW / 2 - OX) / SX
        const lat = b.n - (j * CH + CH / 2 - OY) / SY
        if (!inBrazil(lat, lon)) continue
        const edge = !inBrazil(lat + dLat, lon) || !inBrazil(lat - dLat, lon) || !inBrazil(lat, lon + dLon) || !inBrazil(lat, lon - dLon)
        const r = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1
        if (edge) {
          if (r > 0.35) {
            ctx.fillStyle = 'rgba(245,239,232,.3)'
            ctx.fillText('·', i * CW, j * CH)
          }
          continue
        }
        if (r > 0.3) {
          ctx.fillStyle = 'rgba(245,239,232,.16)'
          ctx.fillText(r > 0.86 ? ':' : '·', i * CW, j * CH)
        }
      }
    }
    drawCoast(b)
    drawRivers(['Paraná', 'Paranaíba', 'Grande', 'Pardo', 'São  Francisco', 'Doce', 'Tietê'], 'rgba(95,208,143,.55)', b)
  } else {
    const cols = Math.floor(W / CW)
    const rows = Math.floor(H / CH)
    for (let j = 0; j < rows; j += 4) {
      for (let i = 0; i < cols; i += 8) {
        ctx.fillStyle = 'rgba(245,239,232,.05)'
        ctx.fillText('+', i * CW, j * CH)
      }
    }
    drawRivers(['Pardo', 'Grande', 'Verde'], 'rgba(95,208,143,.6)', b)
    if (layer.value === 'regiao') {
      const [cx, cy] = proj(-21.925, -46.72, b)
      const ry = (150 / 111) * SY
      const rx = (150 / (111 * Math.cos((21.9 * Math.PI) / 180))) * SX
      ctx.strokeStyle = 'rgba(255,75,31,.22)'
      ctx.setLineDash([2, 5])
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(255,75,31,.45)'
      ctx.font = `${F - 2}px 'Space Mono', ui-monospace, monospace`
      ctx.fillText('150 km', cx + rx * 0.7, cy - 6)
    }
    ctx.fillStyle = 'rgba(245,239,232,.5)'
    for (const m of props.towns) {
      const [x, y] = proj(m.lat, m.lon, b)
      ctx.fillText('+', x - CW / 2, y - CH / 2)
    }
  }

  const marks = layer.value === 'pais' ? props.country : layer.value === 'regiao' ? props.region : props.region.filter((d) => (d.municipality || '').toUpperCase() === 'CALDAS')
  const groups: { x: number; y: number; items: Dam[] }[] = []
  for (const d of marks) {
    if (d.lat == null || d.lon == null) continue
    const [x, y] = proj(d.lat, d.lon, b)
    if (x < 6 || x > W - 6 || y < 6 || y > H - 6) continue
    const g = groups.find((q) => Math.abs(q.x - x) < CW * 2.4 && Math.abs(q.y - y) < CH * 0.9)
    if (g) g.items.push(d)
    else groups.push({ x, y, items: [d] })
  }
  const rank: Record<string, number> = { NE3: 3, NE2: 2, NE1: 1, AL: 0, PAE: -1 }
  let selGroup: { g: (typeof groups)[number]; d: Dam } | null = null
  for (const g of groups) {
    const d = g.items.slice().sort((a, b2) => rank[damLevelKey(b2)] - rank[damLevelKey(a)])[0]
    const key = damLevelKey(d)
    const sel = !!selected.value && g.items.some((q) => q.name === selected.value!.name)
    ctx.fillStyle = 'rgba(6,6,6,.9)'
    ctx.fillRect(g.x - CW * 0.8, g.y - CH * 0.62, CW * 1.7, CH * 1.24)
    ctx.font = `700 ${F + (sel ? 3 : 1)}px 'Space Mono', ui-monospace, monospace`
    ctx.fillStyle = sel ? '#fff' : DAM_LEVEL_COLOR[key] || '#5fd08f'
    const glyph = key === 'NE3' ? '◉' : key === 'NE2' ? '●' : key === 'NE1' ? '◆' : key === 'AL' ? '◇' : '○'
    ctx.fillText(glyph, g.x - CW / 2, g.y - CH / 2)
    if (g.items.length > 1) {
      ctx.font = `700 ${F - 2}px 'Space Mono', ui-monospace, monospace`
      ctx.fillText(String(g.items.length), g.x + CW * 0.85, g.y - CH * 0.95)
    }
    hits.push({ x: g.x, y: g.y, d, items: g.items })
    if (sel) selGroup = { g, d }
  }

  if (selGroup) {
    const { g, d } = selGroup
    {
      ctx.strokeStyle = 'rgba(255,255,255,.5)'
      ctx.beginPath()
      ctx.arc(g.x, g.y, 9, 0, Math.PI * 2)
      ctx.stroke()
      const lbl = d.name.toUpperCase().slice(0, 26) + (g.items.length > 1 ? ` +${g.items.length - 1}` : '')
      ctx.font = `${F - 1}px 'Space Mono', ui-monospace, monospace`
      const tw = ctx.measureText(lbl).width
      let lx = g.x + 13
      let ly = g.y - CH * 1.7
      if (g.items.length > 1 || lx + tw > W - 6) lx = Math.max(6, g.x - 13 - tw)
      if (ly < 4) ly = g.y + CH / 2 + 3
      ly = Math.min(ly, H - CH - 4)
      ctx.fillStyle = 'rgba(6,6,6,.82)'
      ctx.fillRect(lx - 3, ly - 2, tw + 6, CH + 2)
      ctx.fillStyle = '#f5efe8'
      ctx.fillText(lbl, lx, ly)
    }
  }

  if (layer.value !== 'pais') {
    ctx.font = `${F - 1}px 'Space Mono', ui-monospace, monospace`
    const placed: { x0: number; x1: number; y0: number; y1: number }[] = []
    for (const m of props.towns) {
      const [x, y] = proj(m.lat, m.lon, b)
      const t = m.name.toUpperCase()
      const tw = ctx.measureText(t).width
      let lx = x + 8
      if (lx + tw > W - 6) lx = Math.max(6, x - 8 - tw)
      let ly = Math.min(y - 2, H - CH - 2)
      const box = { x0: lx - 2, x1: lx + tw + 2, y0: ly - 1, y1: ly + CH + 1 }
      if (placed.some((p) => !(box.x1 < p.x0 || box.x0 > p.x1 || box.y1 < p.y0 || box.y0 > p.y1))) continue
      placed.push(box)
      ctx.fillStyle = 'rgba(245,239,232,.42)'
      ctx.fillText(t, lx, ly)
    }
  }
}

function setLayer(id: LayerId) {
  layer.value = id
  const pool = id === 'pais' ? props.country : id === 'regiao' ? props.region : props.region.filter((d) => (d.municipality || '').toUpperCase() === 'CALDAS')
  if (!selected.value || !pool.some((d) => d.name === selected.value!.name)) selected.value = pool[0] || null
  hint.value = HINT()
  draw()
}

function pick(e: MouseEvent) {
  const el = cv.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const x = e.clientX - r.left
  const y = e.clientY - r.top
  let best: (typeof hits)[number] | null = null
  let bd = Infinity
  for (const h of hits) {
    const d = (h.x - x) ** 2 + (h.y - y) ** 2
    if (d < bd) {
      bd = d
      best = h
    }
  }
  if (!best || bd > (W < 620 ? 2400 : 900)) return
  const i = best.items.findIndex((q) => q.name === selected.value?.name)
  selected.value = best.items.length > 1 ? best.items[(i + 1) % best.items.length] : best.d
  hint.value = best.items.length > 1 ? L(`grupo de ${best.items.length} · clique para o próximo`, `${best.items.length} in this group · tap for the next`) : HINT()
  draw()
}

onMounted(() => {
  selected.value = props.country.find((d) => damLevelKey(d) === 'NE3') || props.country[0] || null
  size()
  window.addEventListener('resize', size)
})
onBeforeUnmount(() => window.removeEventListener('resize', size))
// o geo chega depois do primeiro paint (fetch do dam-geo.json) e o idioma/camada mudam os rótulos:
// sem este watch o contorno do país e os rios ficavam de fora até um resize da janela.
watch(
  () => [props.geo, props.country.length, props.region.length, locale.value, layer.value],
  () => nextTick(size),
)
</script>

<style scoped>
.dm-bar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; margin-bottom: 12px }
.dm-layers { display: flex; gap: 8px; flex-wrap: wrap }
.dm-chip { display: inline-flex; align-items: center; min-height: 44px; font: 500 0.8125rem/1 var(--sans); letter-spacing: 0.06em; text-transform: uppercase; padding: 10px 15px; border: 1px solid var(--hair); border-radius: 99px; background: none; color: var(--ink); cursor: pointer; transition: background 0.2s, color 0.2s, border-color 0.2s }
.dm-chip:hover { border-color: var(--ink) }
.dm-chip.on { background: var(--ink); color: var(--bg); border-color: var(--ink) }
.dm-hint { font: 400 0.6875rem/1 var(--sans); letter-spacing: 0.1em; text-transform: uppercase; color: var(--mut); margin: 0 }
.dm-body { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.8fr); gap: clamp(16px, 2.4vw, 32px); align-items: start }
.dm-canvas-wrap { border: 1px solid var(--hair); border-radius: var(--r); overflow: hidden; background: #060606; padding-bottom: 14px }
.dm-canvas { display: block; width: 100%; height: clamp(360px, 50vh, 520px); cursor: crosshair }
.dm-legend { list-style: none; display: flex; flex-wrap: wrap; gap: 12px 16px; margin: 12px 0 0; padding: 0 14px; font-size: 0.8125rem; color: var(--mut) }
.dm-legend li { display: flex; align-items: center; gap: 6px }
.dm-legend i { width: 9px; height: 9px; border-radius: 2px; display: inline-block }
.dm-ficha { border: 1px solid var(--hair); background: var(--surface); border-radius: var(--r); padding: 22px }
.dm-lvl { display: inline-block; font: 500 0.6875rem/1 var(--sans); letter-spacing: 0.12em; text-transform: uppercase; padding: 6px 10px; border-radius: 99px; margin-bottom: 0.9rem }
.dm-lvl.ne3 { background: #ff3b12; color: #1a0a04 }
.dm-lvl.ne2 { background: #ff6a2a; color: #1a0d06 }
.dm-lvl.ne1 { background: #ffb020; color: #1a1405 }
.dm-lvl.al { background: #8f7a3a; color: #0f0d08 }
.dm-lvl.pae { background: #5fd08f; color: #04180d }
.dm-ficha h3 { font-size: clamp(22px, 2.6vw, 28px); margin: 0 0 0.35rem; line-height: 1.1 }
.dm-who { font-size: 0.9375rem; color: var(--mut); margin: 0 0 1rem }
.dm-kv { display: grid; grid-template-columns: auto 1fr; gap: 0.4rem 1rem; font-size: 0.875rem; border-top: 1px solid var(--hair); padding-top: 0.9rem; margin: 0 }
.dm-kv dt { color: var(--mut); text-transform: uppercase; font-size: 0.6875rem; letter-spacing: 0.1em; padding-top: 0.18rem }
.dm-kv dd { margin: 0 }
.dm-src { font-size: 0.6875rem; line-height: 1.5; color: var(--mut); margin: 1rem 0 0; text-transform: uppercase; letter-spacing: 0.06em }
@media (min-width: 901px) {
  .dm-canvas-wrap { max-width: 760px }
}
@media (max-width: 900px) {
  .dm-body { grid-template-columns: 1fr }
  .dm-canvas { height: clamp(330px, 46vh, 400px) }
  .dm-legend { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; font-size: 0.8125rem }
  .dm-legend li:last-child { grid-column: 1 / -1 }
  .dm-legend i { width: 10px; height: 10px }
  .dm-chip { padding: 9px 13px; font-size: 0.75rem }
}
</style>
