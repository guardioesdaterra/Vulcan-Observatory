<template>
  <section class="cr" aria-labelledby="cr-h">
    <p class="mono cr-k">{{ L('Distâncias', 'Distances') }}</p>
    <h2 id="cr-h" class="display cr-h">{{ L('As treze cidades ao redor do centro da caldeira', 'The thirteen cities around the caldera center') }}</h2>
    <p class="cr-l">{{ L('Distância em linha reta e direção, do centro da caldeira até o centro de cada cidade. O anel laranja tem 33 km de diâmetro, o tamanho da caldeira.', 'Straight-line distance and direction from the caldera center to each city center. The orange ring is 33 km across, the size of the caldera.') }}</p>
    <div class="cr-grid">
      <figure class="cr-fig">
        <svg viewBox="-310 -310 620 620" role="img" :aria-label="L('Mapa radial: treze cidades ao redor do centro da caldeira, com anel de 33 km de diâmetro', 'Radial map: thirteen cities around the caldera center, with a 33 km diameter ring')">
          <g class="cr-grid-l">
            <circle v-for="r in [10, 20, 30]" :key="r" :r="r * S" /><line x1="-300" x2="300" y1="0" y2="0" /><line y1="-300" y2="300" x1="0" x2="0" />
            <text v-for="r in [10, 20, 30]" :key="'t' + r" :x="4" :y="-r * S - 3" class="cr-sc">{{ r }} km</text>
          </g>
          <circle class="cr-ring" :r="RING_KM * S" />
          <text class="cr-rl" y="-6" text-anchor="middle" :transform="`translate(0 ${RING_KM * S + 22})`">{{ L('CALDEIRA · 33 km', 'CALDERA · 33 km') }}</text>
          <text class="cr-cd" x="0" y="-292" text-anchor="middle">N</text><text class="cr-cd" x="0" y="298" text-anchor="middle">S</text><text class="cr-cd" x="-300" y="-8" text-anchor="middle">{{ L('O', 'W') }}</text><text class="cr-cd" x="300" y="-8" text-anchor="middle">{{ L('L', 'E') }}</text>
          <circle class="cr-c" r="5" />
          <g v-for="(c, i) in rows" :key="c.slug">
            <circle class="cr-p" :cx="c.dx * S" :cy="-c.dy * S" r="8" />
            <text class="cr-t" :x="c.dx * S + (c.dx >= 0 ? 13 : -13)" :y="-c.dy * S + 7" :text-anchor="c.dx >= 0 ? 'start' : 'end'"><tspan class="cr-no">{{ String(i + 1).padStart(2, '0') }}</tspan></text>
          </g>
        </svg>
      </figure>
      <table class="cr-tb">
        <caption class="mono">{{ L('Do centro da caldeira até o centro de cada cidade', 'From the caldera center to each city center') }}</caption>
        <thead><tr><th scope="col">#</th><th scope="col">{{ L('Cidade', 'City') }}</th><th scope="col" class="cr-uc">UF</th><th scope="col">{{ L('Distância', 'Distance') }}</th><th scope="col">{{ L('Direção', 'Direction') }}</th></tr></thead>
        <tbody>
          <tr v-for="(c, i) in rows" :key="c.slug">
            <td class="mono">{{ String(i + 1).padStart(2, '0') }}</td>
            <th scope="row"><NuxtLink :to="'/municipio/' + c.slug">{{ c.name }}</NuxtLink><small class="cr-uf mono">{{ c.uf }}</small></th>
            <td class="mono cr-uc">{{ c.uf }}</td>
            <td class="mono">{{ f(c.km) }} km</td>
            <td class="mono">{{ en ? c.dirEn : c.dir }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="mono cr-s">{{ L('Coordenadas: páginas de município deste site. Centro de referência: 21,867° S, 46,572° O.', 'Coordinates: municipality pages on this site. Reference center: 21.867° S, 46.572° W.') }}</p>
  </section>
</template>
<script setup lang="ts">
import { RING_KM, ringRows } from '~/content/city-ring'
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const L = (pt: string, e: string) => (en.value ? e : pt)
const S = 8.2
const rows = ringRows()
const f = (n: number) => n.toLocaleString(en.value ? 'en-US' : 'pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
</script>
<style scoped>
.cr { margin:3rem 0 }
.cr-k { color:var(--acc-t); letter-spacing:.14em; text-transform:uppercase; font-size:.8rem; margin:0 0 .5rem }
.cr-h { font-size:clamp(1.9rem,4.5vw,3.4rem); line-height:1.02; margin:0 0 1rem; max-width:20ch }
.cr-l { max-width:62ch; margin:0 0 1.6rem; line-height:1.5 }
.cr-grid { display:grid; gap:2rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr)); align-items:start }
.cr-uf { display:none; margin-left:.4rem; opacity:.7 } .cr-fig { margin:0; min-width:0; max-width:640px } .cr-fig svg { width:100%; height:auto; display:block }
.cr-grid-l circle, .cr-grid-l line { fill:none; stroke:currentColor; opacity:.28; stroke-width:1; stroke-dasharray:3 5 }
.cr-sc { fill:currentColor; opacity:.7; font:500 13px var(--mono, monospace) }
.cr-ring { fill:rgba(255,90,40,.1); stroke:var(--acc); stroke-width:3 }
.cr-rl { fill:var(--acc-t); font:700 14px var(--sans, sans-serif); letter-spacing:.14em }
.cr-cd { fill:currentColor; font:700 18px var(--sans, sans-serif) }
.cr-c { fill:var(--acc) } .cr-p { fill:currentColor; stroke:var(--bg, #000); stroke-width:2 }
.cr-t { fill:currentColor; font:700 20px var(--sans, sans-serif); letter-spacing:.02em } .cr-no { font-size:20px }
@media (max-width:640px) { .cr-tb { table-layout:fixed } .cr-tb th:nth-child(1), .cr-tb td:nth-child(1) { width:2.4rem } .cr-tb thead th { font-size:.62rem } .cr-tb th, .cr-tb td { padding-left:.2rem; padding-right:.2rem } .cr-uc { display:none } .cr-uf { display:block; margin:.15rem 0 0 } .cr-tb td.mono, .cr-tb thead th { font-size:.7rem; letter-spacing:.02em } .cr-tb th, .cr-tb td { padding:.6rem .3rem } .cr-tb tbody th { font-size:1.05rem; width:42% } }
.cr-tb { width:100%; border-collapse:collapse; min-width:0 }
.cr-tb caption { text-align:left; font-size:.75rem; letter-spacing:.1em; text-transform:uppercase; padding-bottom:.6rem; opacity:.75 }
.cr-tb th, .cr-tb td { text-align:left; padding:.7rem .5rem; border-bottom:1px solid var(--hair); font-weight:400 }
.cr-tb thead th { font:600 .75rem var(--mono, monospace); letter-spacing:.1em; text-transform:uppercase; border-bottom:2px solid currentColor }
.cr-tb tbody th { font:400 1.25rem/1.1 var(--serif, serif) } .cr-tb tbody th a { color:inherit; text-decoration:none } .cr-tb tbody th a:hover { color:var(--acc-t); text-decoration:underline }
.cr-s { font-size:.72rem; margin:1rem 0 0; opacity:.75 }
@media (max-width:480px) {
 .cr-tb th,.cr-tb td {padding-inline:.2rem;overflow-wrap:anywhere}
 .cr-tb :is(th,td):first-child { width:32px; white-space:nowrap }
 .cr-tb thead th { font-size:.6rem; letter-spacing:0; text-transform:none; overflow-wrap:normal }
 .cr-tb thead th:nth-child(2) { width:35% }
 .cr-tb :is(th,td):last-child { padding-inline-start:.55rem }
 .cr-tb tbody th { font-size:.95rem }
 .cr-tb tbody td:nth-last-child(-n+2) { font-size:.64rem; letter-spacing:0; white-space:nowrap }
}
</style>
