<template>
  <main class="ima">
    <PageHead :kicker="L('Ferramenta', 'Tool')" :title="L('Isso me afeta?', 'Does this affect me?')" :lede="L('Marque um ponto no mapa, busque uma rua ou use a sua localização. O site mostra, com fonte e data, quais processos minerários da ANM estão por perto e se o ponto fica numa zona de autossalvamento de barragem.', 'Pick a point on the map, search a street or use your location. The site shows, with source and date, which ANM mining processes are nearby and whether the point lies inside a dam self-rescue zone.')" />

    <section class="ima-priv" aria-labelledby="ima-priv-h">
      <h2 id="ima-priv-h" class="mono ima-h">{{ L('Privacidade', 'Privacy') }}</h2>
      <p>{{ L('A busca roda no seu aparelho, com uma lista de ruas que o site já carrega. Nenhum endereço é enviado a um serviço de geocodificação, salvo ou registrado. A localização do aparelho, se você permitir, também fica só no navegador. O mapa de fundo vem do OpenStreetMap: ele recebe os pedidos de imagens da área que você está vendo, não o texto da sua busca.', 'The search runs on your device, using a street list the site already loads. No address is sent to a geocoding service, stored or logged. Your device location, if you allow it, also stays in the browser. The base map comes from OpenStreetMap: it receives requests for the map images of the area you are viewing, not the text you searched.') }}</p>
    </section>

    <section class="ima-ctl" aria-label="Local">
      <form class="ima-f" role="search" @submit.prevent="pickFirst">
        <label class="mono" for="ima-q">{{ L('Rua ou bairro', 'Street or neighborhood') }}</label>
        <div class="ima-row">
          <input id="ima-q" v-model="raw" type="search" autocomplete="off" :placeholder="L('Ex.: Rua Paraíba', 'E.g. Rua Paraíba')" aria-controls="ima-sug" />
          <button type="button" class="ima-b" @click="locate">{{ L('Usar minha localização', 'Use my location') }}</button>
        </div>
        <ul v-if="sug.length" id="ima-sug" class="ima-sug">
          <li v-for="s in sug" :key="s[0] + s[1]"><button type="button" @click="pick(s)">{{ s[0] }}<small class="mono">{{ s[3] === 'b' ? L('bairro ou localidade', 'neighborhood or locality') : L('rua', 'street') }}</small></button></li>
        </ul>
        <p v-else-if="raw.length > 2 && raw !== picked && !streets.length" class="mono ima-m">{{ L('Carregando a lista de ruas…', 'Loading the street list…') }}</p>
        <p v-else-if="raw.length > 2 && raw !== picked" class="mono ima-m">{{ L('Nenhuma rua encontrada na lista. Toque no mapa para marcar o ponto.', 'No street found in the list. Tap the map to place the point.') }}</p>
      </form>
      <p v-if="geoErr" class="ima-err" role="status">{{ geoErr }}</p>
      <p class="mono ima-m">{{ L('Toque no mapa ou arraste o marcador para ajustar. Ruas aparecem no ponto central do trecho: ajuste para a sua casa.', 'Tap the map or drag the marker to adjust. Streets appear at the central point of the street: adjust to your home.') }}</p>
    </section>

    <div class="ima-map"><div ref="el" class="ima-canvas" role="img" :aria-label="L('Mapa com processos minerários e zonas de autossalvamento', 'Map of mining processes and self-rescue zones')" /></div>
    <p class="mono ima-leg"><i class="k1" />{{ L('Processo ANM', 'ANM process') }} <i class="k2" />{{ L('Terras raras e associadas', 'Rare earths and associated') }} <i class="k3" />{{ L('Zona de autossalvamento', 'Self-rescue zone') }}</p>

    <section v-if="res" class="ima-res" aria-live="polite" aria-labelledby="ima-res-h">
      <h2 id="ima-res-h" class="display">{{ L('O que há perto do ponto', 'What is near the point') }}</h2>

      <article class="ima-c">
        <h3 class="mono ima-h">{{ L('Processos minerários da ANM', 'ANM mining processes') }}</h3>
        <p class="ima-big"><b>{{ res.in }}</b> {{ L('com o ponto dentro da área', 'with the point inside the area') }} · <b>{{ res.r1 }}</b> {{ L('a até 1 km', 'within 1 km') }} · <b>{{ res.r5 }}</b> {{ L('a até 5 km', 'within 5 km') }} · <b>{{ res.ree5 }}</b> {{ L('de terras raras ou associadas a até 5 km', 'rare earth or associated within 5 km') }}</p>
        <ul class="ima-l">
          <li v-for="p in res.near" :key="p.n"><b class="mono">{{ p.n }}</b><span>{{ p.who }}</span><span class="mono">{{ p.subs }} · {{ p.fase }}</span><span class="mono ima-d">{{ p.m === 0 ? L('o ponto está dentro', 'point is inside') : fmt(p.m) }}</span></li>
        </ul>
        <p v-if="!res.near.length" class="mono ima-m">{{ L('Nenhum processo a até 5 km deste ponto na consulta da ANM.', 'No process within 5 km of this point in the ANM query.') }}</p>
        <p class="ima-n">{{ L('Um processo é um direito ou pedido de pesquisa ou lavra, não uma licença ambiental. Estar perto de um processo não indica que haverá mineração nem irregularidade.', 'A process is a right or an application for research or mining, not an environmental license. Being near a process does not mean mining will happen or that anything is irregular.') }}</p>
        <p class="mono ima-s">{{ L('Fonte', 'Source') }}: <a href="https://geo.anm.gov.br/arcgis/rest/services/SIGMINE/dados_anm/MapServer/0" target="_blank" rel="noopener">ANM/SIGMINE</a> · {{ L('consulta em', 'queried on') }} {{ anmDate }}</p>
      </article>

      <article class="ima-c">
        <h3 class="mono ima-h">{{ L('Zona de autossalvamento (ZAS)', 'Self-rescue zone (ZAS)') }}</h3>
        <p v-if="res.zas.length" class="ima-big"><b>{{ L('O ponto está dentro de', 'The point is inside') }}</b> {{ res.zas.length }} {{ res.zas.length === 1 ? L('zona', 'zone') : L('zonas', 'zones') }}:</p>
        <ul v-if="res.zas.length" class="ima-l">
          <li v-for="z in res.zas" :key="z.estrutura"><b>{{ z.estrutura }}</b><span>{{ z.empreended }}</span><span class="mono">PAE: {{ z.status_pae.toLowerCase() }}</span></li>
        </ul>
        <p v-else class="ima-big">{{ L('O ponto não está dentro de nenhuma das 9 zonas da camada oficial de Poços de Caldas.', 'The point is not inside any of the 9 zones of the official layer for Poços de Caldas.') }}<template v-if="res.zasNear">{{ ' ' }}{{ L('A zona mais próxima é', 'The nearest zone is') }} <b>{{ res.zasNear.estrutura }}</b>, {{ L('a', 'at') }} {{ fmt(res.zasNear.m) }}.</template></p>
        <p class="ima-n"><b>{{ L('O que a camada não cobre', 'What the layer does not cover') }}:</b> {{ L('ela traz as 9 áreas de resíduos de bauxita da Alcoa em Poços de Caldas, do Plano de Ação de Emergência estadual. Não traz as barragens da INB em Caldas nem os reservatórios do DME (Bortolan, Cipó e Saturnino de Brito). Para esses, a prefeitura e o DME dizem que os mapas de inundação estão nos anexos dos ofícios, sem camada digital publicada que encontramos. Estar fora da zona aqui não é garantia de estar fora de todas as zonas.', 'it holds the 9 Alcoa bauxite residue areas in Poços de Caldas, from the state Emergency Action Plan. It does not hold the INB dams in Caldas or the DME reservoirs (Bortolan, Cipó and Saturnino de Brito). For those, the city and DME say the flood maps are in the annexes to their letters; we found no published digital layer. Being outside a zone here does not guarantee being outside every zone.') }}</p>
        <p class="mono ima-s">{{ L('Fonte', 'Source') }}: <a href="https://idesisema.meioambiente.mg.gov.br/geonetwork/srv/api/records/1d2e7b81-f729-454d-bf7f-035266599d52" target="_blank" rel="noopener">Feam/NUGEO, IDE-Sisema</a> (CC BY 4.0), {{ L('publicada em 12/02/2025, coletada em 07/12/2026; geometria simplificada para a web', 'published on 2025-02-12, collected on 2026-12-07; geometry simplified for the web') }} · <a href="https://siave.pocosdecaldas.mg.leg.br/arquivo?Id=324859" target="_blank" rel="noopener">Of. 351/2026-SMSEGMU</a></p>
      </article>

      <article class="ima-c">
        <h3 class="mono ima-h">{{ L('Sirene mais próxima', 'Nearest siren') }}</h3>
        <p class="ima-big">{{ L('Sem dado: não encontramos fonte oficial com a localização das sirenes.', 'No data: we found no official source with the siren locations.') }}</p>
        <p class="ima-n">{{ L('O DME informou à Câmara, em 25/06/2026, que o sistema tem 22 sirenes nas barragens Bortolan, Cipó e Saturnino de Brito, e que uma delas, na ZAS do Cipó, estava em manutenção. O ofício não traz coordenadas. Sobre as sirenes da Alcoa e da INB não achamos número nem local público.', 'DME told the City Council, on 2026-06-25, that the system has 22 sirens at the Bortolan, Cipó and Saturnino de Brito dams, and that one of them, in the Cipó ZAS, was under maintenance. The letter gives no coordinates. For the Alcoa and INB sirens we found no public number or location.') }}</p>
        <p class="mono ima-s">{{ L('Fonte', 'Source') }}: <a href="https://siave.pocosdecaldas.mg.leg.br/arquivo?Id=318123" target="_blank" rel="noopener">Of. 029/2026/DE/DME</a> · <a href="https://pocosja.com.br/noticia/cidade/2026/07/06/pocos-tem-22-sirenes-nas-barragens-rotas-de-fuga-sinalizadas-e-sistema-monitorado/" target="_blank" rel="noopener">Poços Já, 06/07/2026</a></p>
      </article>

      <article class="ima-c">
        <h3 class="mono ima-h">{{ L('Bacia do Ribeirão das Antas', 'Ribeirão das Antas basin') }}</h3>
        <p class="ima-big">{{ L('Sem dado: ainda não temos o limite oficial da bacia no site.', 'No data: we do not yet have the official basin boundary on the site.') }}</p>
        <p class="ima-n">{{ L('A Mongabay (02/12/2026) relata que a cachoeira das Sete Quedas fica na bacia do ribeirão das Antas, a cerca de 2 km da área diretamente afetada pelo Projeto Colossus. A base de ottobacias do Igam existe, mas não identificamos nela um limite publicado com o nome da bacia, e preferimos não desenhar um.', 'Mongabay (2026-12-02) reports that the Sete Quedas waterfall is in the ribeirão das Antas basin, about 2 km from the area directly affected by the Colossus Project. The Igam ottobasin base exists, but we did not find a published boundary in it labeled with the basin name, and we chose not to draw one.') }}</p>
        <p class="mono ima-s">{{ L('Fonte', 'Source') }}: <a href="https://geoserver.meioambiente.mg.gov.br/ows?service=WFS&version=2.0.0&request=GetCapabilities" target="_blank" rel="noopener">IDE-Sisema (Igam)</a></p>
      </article>
    </section>
    <p v-else class="ima-empty mono" role="status">{{ L('Escolha um ponto para ver o resultado.', 'Choose a point to see the result.') }}</p>
    <p class="mono ima-s ima-foot">{{ L('Ruas', 'Streets') }}: © OpenStreetMap contributors (ODbL), {{ L('coletadas em 07/12/2026', 'collected on 2026-12-07') }}. {{ L('Mapa de fundo', 'Base map') }}: © OpenStreetMap contributors.</p>
  </main>
</template>

<script setup lang="ts">
import type { Map as MlMap, Marker } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { bbox, distToBox, distToGeom, norm, type LL } from '~/composables/afetaGeo'

const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const base = useRuntimeConfig().app.baseURL
const eg = await useEgSummary()
const anmDate = computed(() => eg.value?.anm ? new Date(eg.value.anm.fetched_at).toLocaleDateString(locale.value === 'en' ? 'en-GB' : 'pt-BR') : '')
const el = ref<HTMLElement>()
const raw = ref('')
const q = refDebounced(raw, 120)
const picked = ref('')
const geoErr = ref('')
type Street = [string, number, number, string, string?]
const streets = ref<Street[]>([])
const idx = computed(() => streets.value.map((s) => [norm(s[0]), s] as const))
const sug = computed(() => {
  const toks = norm(q.value).split(' ').filter(Boolean)
  if (q.value.trim().length < 3 || q.value === picked.value) return []
  return idx.value.filter(([n]) => toks.every((t) => n.includes(t))).slice(0, 8).map(([, s]) => s)
})
interface Res { in: number; r1: number; r5: number; ree5: number; near: { n: string; who: string; subs: string; fase: string; m: number }[]; zas: any[]; zasNear: { estrutura: string; m: number } | null }
const res = ref<Res | null>(null)
const fmt = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toLocaleString(locale.value === 'en' ? 'en-GB' : 'pt-BR', { maximumFractionDigits: 1 })} km`)
let claims: any[] = [], zas: any[] = [], map: MlMap | undefined, marker: Marker | undefined, ml: typeof import('maplibre-gl') | undefined
const fetchJson = (p: string) => fetch(base + 'data/' + p).then((r) => r.json())

function compute(pt: LL) {
  const cand: { f: any; m: number; inside: boolean }[] = []
  for (const f of claims) {
    if (distToBox(pt, f._b) > 5000) continue
    const d = distToGeom(pt, f.geometry)
    if (d.m <= 5000) cand.push({ f, m: d.m, inside: d.inside })
  }
  cand.sort((a, b) => a.m - b.m)
  const seen = new Map<string, number>()
  const near = cand.filter((c) => { const k = c.f.properties.PROCESSO; if (seen.has(k)) return false; seen.set(k, 1); return true })
  const zin: any[] = []; let zn: { estrutura: string; m: number } | null = null
  for (const z of zas) {
    const d = distToGeom(pt, z.geometry)
    if (d.inside) zin.push(z.properties)
    else if (!zn || d.m < zn.m) zn = { estrutura: z.properties.estrutura, m: d.m }
  }
  res.value = {
    in: near.filter((c) => c.inside).length, r1: near.filter((c) => c.m <= 1000).length, r5: near.length, ree5: near.filter((c) => c.f.properties.ree).length,
    near: near.slice(0, 8).map((c) => ({ n: c.f.properties.PROCESSO, who: c.f.properties.NOME, subs: c.f.properties.SUBS, fase: String(c.f.properties.FASE).toLowerCase(), m: c.m })),
    zas: zin, zasNear: zin.length ? null : zn && zn.m < 30000 ? zn : null,
  }
}
function setPoint(pt: LL, fly = true) {
  if (!map || !ml) return
  if (!marker) {
    marker = new ml.Marker({ draggable: true, color: '#d03608' }).setLngLat(pt).addTo(map)
    marker.on('dragend', () => { const p = marker!.getLngLat(); compute([p.lng, p.lat]) })
  } else marker.setLngLat(pt)
  if (fly) map.easeTo({ center: pt, zoom: Math.max(map.getZoom(), 13.5) })
  compute(pt)
}
function pick(s: Street) { picked.value = s[0]; raw.value = s[0]; setPoint([s[2], s[1]]) }
function pickFirst() { const s = sug.value[0]; if (s) pick(s) }
function locate() {
  geoErr.value = ''
  if (!navigator.geolocation) { geoErr.value = L('Este navegador não oferece localização. Toque no mapa.', 'This browser has no location service. Tap the map.'); return }
  navigator.geolocation.getCurrentPosition((p) => setPoint([p.coords.longitude, p.coords.latitude]), () => { geoErr.value = L('Não foi possível obter a localização. Toque no mapa para marcar o ponto.', 'Could not get the location. Tap the map to place the point.') }, { timeout: 10000, maximumAge: 60000 })
}
const OSM = ['https://tile.openstreetmap.org/{z}/{x}/{y}.png']
onMounted(async () => {
  ml = await import('maplibre-gl')
  if (!el.value) return
  map = new ml.Map({ container: el.value!, center: [-46.56, -21.8], zoom: 10.2, attributionControl: { compact: true },
    style: { version: 8, sources: { osm: { type: 'raster', tiles: OSM, tileSize: 256, maxzoom: 19, attribution: '© OpenStreetMap contributors' } }, layers: [{ id: 'osm', type: 'raster', source: 'osm' }] } })
  map.on('click', (e) => setPoint([e.lngLat.lng, e.lngLat.lat], false))
  const [c, z, s] = await Promise.all([fetchJson('eg-claims.geojson'), fetchJson('afeta-zas.geojson'), fetchJson('afeta-ruas.json').catch(() => [])])
  claims = c.features.map((f: any) => Object.assign(f, { _b: bbox(f.geometry) })); zas = z.features; streets.value = s
  const add = () => {
    const m = map!
    m.addSource('claims', { type: 'geojson', data: c }); m.addSource('zas', { type: 'geojson', data: z })
    m.addLayer({ id: 'claims-fill', type: 'fill', source: 'claims', paint: { 'fill-color': ['case', ['get', 'ree'], '#ff3b1d', '#c98b4a'], 'fill-opacity': ['case', ['get', 'ree'], 0.4, 0.2] } })
    m.addLayer({ id: 'claims-line', type: 'line', source: 'claims', paint: { 'line-color': ['case', ['get', 'ree'], '#ff3b1d', '#c98b4a'], 'line-width': 0.9 } })
    m.addLayer({ id: 'zas-fill', type: 'fill', source: 'zas', paint: { 'fill-color': '#1d8fff', 'fill-opacity': 0.25 } })
    m.addLayer({ id: 'zas-line', type: 'line', source: 'zas', paint: { 'line-color': '#1d8fff', 'line-width': 1.5 } })
  }
  map.loaded() ? add() : map.on('load', add)
})
onBeforeUnmount(() => map?.remove())
useHead({ title: 'Isso me afeta? · Vulcan Observatory' })
</script>

<style scoped>
.ima { padding-bottom:4rem }
.ima-priv, .ima-ctl, .ima-res { max-width:60rem }
.ima-priv { margin-top:2rem; padding:1rem 1.2rem; border:1px solid var(--hair); border-radius:14px; background:var(--surface) }
.ima-priv p, .ima-n { color:var(--mut); max-width:70ch; margin:.4rem 0 }
.ima-h { margin:0 0 .6rem; color:var(--acc-t); font-weight:500; letter-spacing:.08em; text-transform:uppercase; font-size:.8125rem }
.ima-ctl { margin-top:2rem }
.ima-f label { display:block; margin-bottom:.5rem }
.ima-row { display:flex; flex-wrap:wrap; gap:.6rem }
.ima-row input { flex:1 1 min(100%,240px); min-width:0; box-sizing:border-box; min-height:44px; padding:0 1rem; border-radius:99px; border:1px solid var(--hair); background:var(--surface); color:var(--ink); font:inherit }
.ima-b { min-height:44px; padding:0 1.2rem; border-radius:99px; border:1px solid #d03608; background:#d03608; color:#fff; font:600 .8125rem var(--sans); cursor:pointer }
.ima-sug { list-style:none; margin:.6rem 0 0; padding:0; border:1px solid var(--hair); border-radius:14px; overflow:hidden; background:var(--surface) }
.ima-sug button { display:flex; justify-content:space-between; gap:1rem; width:100%; min-height:44px; padding:.5rem 1rem; border:0; border-top:1px solid var(--hair); background:transparent; color:var(--ink); font:inherit; text-align:left; cursor:pointer }
.ima-sug li:first-child button { border-top:0 }
.ima-sug small { color:var(--mut) }
.ima-m, .ima-s, .ima-empty { color:var(--mut); max-width:70ch; margin:.6rem 0 }
.ima-s a { color:var(--acc-t) }
.ima-err { color:var(--acc-t) }
.ima-map { position:relative; margin-top:1.4rem; height:clamp(320px,55vh,560px); border:1px solid var(--hair); border-radius:14px; overflow:hidden }
.ima-canvas { position:absolute; inset:0 }
.ima-leg { display:flex; flex-wrap:wrap; align-items:center; gap:.4rem 1rem; color:var(--mut); margin:.6rem 0 }
.ima-leg i { display:inline-block; width:.8rem; height:.8rem; border-radius:3px; margin-right:.3rem } .k1 { background:#c98b4a } .k2 { background:#ff3b1d } .k3 { background:#1d8fff }
.ima-res { margin-top:2rem }
.ima-res h2 { font-size:clamp(2rem,5vw,3.5rem); line-height:1; margin:0 0 1.2rem }
.ima-c { padding:1.2rem 0; border-top:1px solid var(--hair) }
.ima-big { font-size:1.05rem; margin:.3rem 0 .8rem; max-width:70ch } .ima-big b { color:var(--acc-t) }
.ima-l { list-style:none; margin:0 0 .8rem; padding:0 }
.ima-l li { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) minmax(0,1.5fr) auto; gap:1rem; padding:.7rem 0; border-top:1px solid var(--hair); font-size:.95rem }
.ima-l li span:nth-child(3), .ima-d { color:var(--mut); font-size:.8rem }
.ima-foot { margin-top:2rem }
@media (max-width:800px) { .ima-l li { grid-template-columns:1fr; gap:.2rem } }
</style>
