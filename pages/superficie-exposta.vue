<template>
  <main class="se">
    <PageHead
      :kicker="L('Radiografia · internet da região do vulcão', 'X-ray · the volcano region internet')"
      :title="L('Superfície exposta', 'Exposed surface')"
      :lede="L('Quantos equipamentos das 13 cidades do planalto aparecem na internet aberta: roteadores, câmeras, portas e serviços visíveis para qualquer pessoa, em qualquer lugar do mundo. Os números vêm de um catálogo público de dispositivos conectados, que varre a internet continuamente e registra o que responde. Nada aqui foi varrido ou acessado por nós.', 'How many devices across the plateau\'s 13 cities show up on the open internet: routers, cameras, ports and services visible to anyone, anywhere in the world. The numbers come from a public catalog of connected devices, which scans the internet continuously and records what answers. Nothing here was scanned or accessed by us.')" />

    <section class="se-s" :aria-label="L('Totais da região', 'Region totals')">
      <ul class="se-stats">
        <li><b class="display">{{ fmt(reg.hosts) }}</b><span>{{ L('dispositivos respondendo na internet', 'devices answering on the internet') }}</span></li>
        <li><b class="display">{{ fmt(totalCams) }}</b><span>{{ L('câmeras e DVRs de videomonitoramento', 'surveillance cameras and DVRs') }}</span></li>
        <li><b class="display">{{ fmt(reg.rtsp554) }}</b><span>{{ L('portas de vídeo (RTSP) abertas', 'open video ports (RTSP)') }}</span></li>
        <li><b class="display">{{ fmt(reg.tr069_7547) }}</b><span>{{ L('painéis de provedor (TR-069) expostos', 'exposed ISP panels (TR-069)') }}</span></li>
        <li><b class="display">{{ fmt(reg.telnet23) }}</b><span>{{ L('equipamentos com telnet aberto', 'devices with open telnet') }}</span></li>
      </ul>
      <p class="se-note mono">{{ L('Leitura de', 'Reading from') }} {{ dataLeitura }} · {{ L('raio de', 'radius of') }} {{ reg.raio_km }} km {{ L('a partir de Poços de Caldas', 'from Poços de Caldas') }} · {{ L('fonte', 'source') }}: {{ L('censo passivo da internet, catálogo público', 'passive internet census, public catalog') }}</p>
    </section>

    <section class="se-s" aria-labelledby="se-h-cidades">
      <h2 id="se-h-cidades">{{ L('Por cidade', 'By city') }}</h2>
      <div class="se-mapwrap">
        <ExposicaoMap />
        <p class="se-cap mono">{{ L('Localização aproximada: cada ponto é o centro da cidade. O calor mostra câmeras, DVRs e portas de vídeo expostos na cidade; o observatório não tem nem publica a posição de dispositivos individuais.', 'Approximate location: each dot is the city center. Heat shows exposed cameras, DVRs and video ports in that city; the observatory does not have or publish individual device locations.') }}</p>
      </div>
      <ul class="se-cities">
        <li v-for="c in cidadesOrd" :key="c.nome" :class="{ zero: !c.hosts }">
          <div class="se-cl">
            <span class="se-cn serif">{{ c.nome }} <small class="mono">{{ c.uf }}</small></span>
            <b class="display">{{ c.hosts ? fmt(c.hosts) : '—' }}</b>
          </div>
          <div class="se-track" aria-hidden="true"><i :style="{ width: barW(c.hosts) }" /></div>
          <p v-if="c.hosts" class="se-cd mono">
            {{ L('câmeras/DVRs', 'cameras/DVRs') }}: {{ c.hikvision + c.dahua }} · RTSP: {{ c.rtsp }}<template v-if="c.govbr"> · gov.br: {{ c.govbr }}</template>
          </p>
          <p v-else class="se-cd mono">{{ L('sem IPs identificados separadamente no catálogo', 'no IPs separately identified in the catalog') }}</p>
        </li>
      </ul>
      <p class="se-viz mono">{{ L('Também dentro do raio de 40 km, fora das 13 cidades do planalto:', 'Also inside the 40 km radius, outside the 13 plateau cities:') }} {{ vizinhosTxt }}</p>
    </section>

    <section class="se-s" aria-labelledby="se-h-brasil">
      <h2 id="se-h-brasil">{{ L('E no Brasil inteiro', 'And across Brazil') }}</h2>
      <p class="se-p">{{ L('O mesmo censo, no país todo, agregado por estado. A régua muda de escala: o país tem centenas de vezes mais dispositivos expostos que a nossa região, e os mesmos problemas se repetem.', 'The same census, countrywide, aggregated by state. The scale changes: the country has hundreds of times more exposed devices than our region, and the same problems repeat.') }}</p>
      <ul class="se-stats">
        <li><b class="display">{{ fmt(br.hosts) }}</b><span>{{ L('dispositivos respondendo na internet', 'devices answering on the internet') }}</span></li>
        <li><b class="display">{{ fmt(brCams) }}</b><span>{{ L('câmeras e DVRs de videomonitoramento', 'surveillance cameras and DVRs') }}</span></li>
        <li><b class="display">{{ fmt(br.rtsp554) }}</b><span>{{ L('portas de vídeo (RTSP) abertas', 'open video ports (RTSP)') }}</span></li>
        <li><b class="display">{{ fmt(br.tr069_7547) }}</b><span>{{ L('painéis de provedor (TR-069) expostos', 'exposed ISP panels (TR-069)') }}</span></li>
        <li><b class="display">{{ fmt(br.telnet23) }}</b><span>{{ L('equipamentos com telnet aberto', 'devices with open telnet') }}</span></li>
      </ul>
      <h3 class="se-h3">{{ L('Por estado', 'By state') }}</h3>
      <ul class="se-bars">
        <li v-for="e in br.estados" :key="e.uf">
          <div class="se-bl"><span>{{ UF_NOME[e.uf] || e.uf }} <small class="mono">{{ e.uf }}</small></span><b class="display">{{ fmt(e.hosts) }}</b></div>
          <div class="se-track" aria-hidden="true"><i :style="{ width: barP(e.hosts, br.estados[0].hosts) }" /></div>
          <p class="se-cd mono">{{ L('câmeras/DVRs', 'cameras/DVRs') }}: {{ fmt(e.hikvision + e.dahua) }} · RTSP: {{ fmt(e.rtsp) }} · TR-069: {{ fmt(e.tr069) }}<template v-if="e.govbr"> · gov.br: {{ fmt(e.govbr) }}</template></p>
        </li>
      </ul>
      <p class="se-viz mono">{{ L('Cidades com mais dispositivos no catálogo:', 'Cities with the most devices in the catalog:') }} {{ brCidadesTxt }}</p>
      <p class="se-viz mono">{{ L('Recorte que chama atenção: Minas Gerais é o estado com mais câmeras e DVRs Hikvision respondendo na internet no país inteiro.', 'One cut stands out: Minas Gerais is the state with the most Hikvision cameras and DVRs answering on the internet in the whole country.') }}</p>
    </section>

    <section class="se-s" aria-labelledby="se-h-chk">
      <h2 id="se-h-chk">{{ L('Os números batem?', 'Do the numbers check out?') }}</h2>
      <p class="se-p">{{ L('Outros quatro censos passivos da internet, mantidos por organizações diferentes e cada um varrendo do seu jeito, medem a mesma coisa. Conferimos os totais desta página contra todos eles.', 'Four other passive internet censuses, run by different organizations and each scanning in its own way, measure the same thing. We checked this page\'s totals against all of them.') }}</p>
      <ul class="se-stats se-chkstats">
        <li><b class="display">{{ chkBrFaixa }}</b><span>{{ L('dispositivos no Brasil inteiro, conforme o censo', 'devices across Brazil, depending on the census') }}</span></li>
        <li><b class="display">{{ chkPcFaixa }}</b><span>{{ L('só em Poços de Caldas, na convergência de três censos', 'in Poços de Caldas alone, where three censuses converge') }}</span></li>
      </ul>
      <p class="se-p">{{ L('No país todo, os quatro censos independentes encontram entre', 'Countrywide, the four independent censuses find between') }} <b>{{ mi(chk.brasil[3]) }}</b> {{ L('e', 'and') }} <b>{{ mi(chk.brasil[0]) }}</b> {{ L('dispositivos respondendo; o censo de referência desta página, o mais abrangente deles, encontra', 'answering devices; this page\'s reference census, the most comprehensive of them, finds') }} <b>{{ mi(br.hosts) }}</b>. {{ L('Em Poços de Caldas, três censos convergem para a faixa de 7 a 9 mil dispositivos (', 'In Poços de Caldas, three censuses converge on a 7-9 thousand device range (') }}{{ fmt(chk.pocos[2]) }}, {{ fmt(chk.pocos[1]) }} {{ L('e', 'and') }} {{ fmt(chk.pocos[0]) }} {{ L('em leituras recentes); o quarto, mais conservador, conta', 'in recent readings); the fourth, more conservative one, counts') }} {{ fmt(chk.pocos[3]) }}. {{ L('A cidade sozinha: os 21 mil do topo da página cobrem as 13 cidades e vizinhas num raio de 40 km.', 'That is the city alone: the 21 thousand at the top of the page cover the 13 cities and neighbors within a 40 km radius.') }}</p>
      <p class="se-p">{{ L('Cada censo cobre portas diferentes, atualiza em ritmos diferentes e rotula cidades com precisões diferentes; alguns contam observações de ativos, outros hosts únicos. Os números não são intercambiáveis um a um, e a checagem valida a ordem de grandeza, não fecha a conta. Em todos eles, porém, a conclusão se repete: há milhares de equipamentos da região, e milhões no país, visíveis para a internet inteira.', 'Each census covers different ports, updates at different rhythms and labels cities with different precision; some count asset observations, others unique hosts. The numbers are not one-to-one interchangeable, and the check validates the order of magnitude rather than closing the account. In all of them, though, the conclusion repeats: there are thousands of devices in the region, and millions in the country, visible to the whole internet.') }}</p>
      <p class="se-note mono">{{ L('Checagem cruzada de', 'Cross-check from') }} {{ chkData }} · {{ L('quatro censos passivos independentes da internet', 'four independent passive internet censuses') }}</p>
    </section>

    <section class="se-s" aria-labelledby="se-h-oq">
      <h2 id="se-h-oq">{{ L('O que mais aparece', 'What shows up the most') }}</h2>
      <ul class="se-bars">
        <li v-for="[nome, n] in reg.top_produtos.slice(0, 8)" :key="nome">
          <div class="se-bl"><span>{{ nome }}</span><b class="display">{{ fmt(n) }}</b></div>
          <div class="se-track" aria-hidden="true"><i :style="{ width: barP(n, reg.top_produtos[0][1]) }" /></div>
        </li>
      </ul>
      <h3 class="se-h3">{{ L('Vulnerabilidades conhecidas mais vistas', 'Most seen known vulnerabilities') }}</h3>
      <ul class="se-vulns">
        <li v-for="[cve, n] in reg.top_vulns" :key="cve" class="mono">
          <b>{{ cve.toUpperCase() }}</b> · {{ fmt(n) }} {{ L('dispositivos', 'devices') }}
          <span class="muted">{{ VULN_NOTA[cve] ? L(VULN_NOTA[cve][0], VULN_NOTA[cve][1]) : '' }}</span>
        </li>
      </ul>
    </section>

    <section class="se-s" aria-labelledby="se-h-prot">
      <h2 id="se-h-prot">{{ L('O que isso significa (e como se proteger)', 'What this means (and how to protect yourself)') }}</h2>
      <p class="se-p">{{ L('Aparecer nessa lista não quer dizer que alguém invadiu nada: quer dizer que o equipamento responde para a internet inteira. Câmera, DVR ou roteador com senha de fábrica e painel aberto é o caminho mais comum de invasão em cidades pequenas.', 'Showing up on this list does not mean anything was hacked: it means the device answers to the whole internet. A camera, DVR or router with a factory password and an open panel is the most common way in for break-ins in small towns.') }}</p>
      <ul class="se-tips">
        <li>{{ L('Troque a senha padrão de câmeras, DVRs e roteadores.', 'Change the factory password on cameras, DVRs and routers.') }}</li>
        <li>{{ L('Atualize o firmware dos equipamentos; as falhas mais vistas acima têm correção há anos.', 'Update device firmware; the most seen flaws above have had fixes for years.') }}</li>
        <li>{{ L('Não exponha câmera nem painel direto na internet: prefira o aplicativo do fabricante ou uma VPN.', 'Do not expose cameras or panels directly to the internet: prefer the maker\'s app or a VPN.') }}</li>
        <li>{{ L('Desligue telnet e o painel TR-069 se você não usa.', 'Turn off telnet and the TR-069 panel if you do not use them.') }}</li>
        <li>{{ L('Empresa, escola ou órgão público: peça ao provedor uma revisão do firewall e feche o que não precisa estar aberto.', 'Business, school or public office: ask your provider for a firewall review and close what does not need to be open.') }}</li>
      </ul>
    </section>

    <section class="se-s" aria-labelledby="se-h-met">
      <details class="se-d">
        <summary class="mono">{{ L('Metodologia e limites', 'Methodology and limits') }}</summary>
        <ul class="se-list">
          <li>{{ L('Fonte: um censo passivo e contínuo da internet, mantido por um catálogo público de dispositivos conectados. Nós só consultamos o catálogo; nenhum equipamento da região foi acessado ou varrido pelo observatório.', 'Source: a passive and continuous census of the internet, kept by a public catalog of connected devices. We only queried the catalog; no device in the region was accessed or scanned by the observatory.') }}</li>
          <li>{{ L('Os números por cidade usam os rótulos de cidade do catálogo dentro do raio de 40 km. Rótulos cujos IPs caem fisicamente fora da cidade (ex.: \'Caldas\', \'Divinolândia\') foram descartados: o catálogo registra blocos de provedores com nomes que nem sempre batem com a localização.', 'Per-city numbers use the catalog\'s city labels within the 40 km radius. Labels whose IPs fall physically outside the city (e.g. \'Caldas\', \'Divinolândia\') were discarded: the catalog registers provider blocks under names that do not always match the location.') }}</li>
          <li>{{ L('Seis cidades do planalto não têm IPs identificados separadamente no catálogo: Águas da Prata, Caldas, Santa Rita de Caldas, Divinolândia, Santo Antônio do Jardim e São Sebastião da Grama. Isso não quer dizer que não haja nada nelas; quer dizer que o catálogo não as separa.', 'Six plateau cities have no IPs separately identified in the catalog: Águas da Prata, Caldas, Santa Rita de Caldas, Divinolândia, Santo Antônio do Jardim and São Sebastião da Grama. That does not mean there is nothing there; it means the catalog does not tell them apart.') }}</li>
          <li>{{ L('A soma das cidades não fecha com o total da região: o raio de 40 km também cobre cidades vizinhas fora do planalto, listadas abaixo da tabela.', 'The city rows do not add up to the region total: the 40 km radius also covers neighboring towns off the plateau, listed below the table.') }}</li>
          <li>{{ L('Os totais mudam um pouco entre leituras, conforme o catálogo é atualizado. Esta leitura é de', 'Totals shift slightly between readings as the catalog is updated. This reading is from') }} {{ dataLeitura }}.</li>
          <li>{{ L('A camada Brasil usa o mesmo censo no país inteiro, agregado por estado (os rótulos de estado do catálogo). São Paulo lidera em volume absoluto por concentrar data centers e provedores.', 'The Brazil layer uses the same census across the whole country, aggregated by state (the catalog\'s state labels). São Paulo leads in absolute volume because it concentrates data centers and providers.') }}</li>
          <li>{{ L('A checagem cruzada ("Os números batem?") consultou quatro outros censos passivos e independentes da internet na mesma data da leitura principal. Cada um tem cobertura, cadência e unidade próprias; usamos os totais para validar a ordem de grandeza, não para fechar a conta.', 'The cross-check ("Do the numbers check out?") queried four other passive and independent internet censuses on the same date as the main reading. Each has its own coverage, cadence and unit; we use the totals to validate the order of magnitude, not to close the account.') }}</li>
          <li>{{ L('Não publicamos endereços IP nem equipamentos individuais. Esta página mostra só agregados: informar sem expor ninguém.', 'We do not publish IP addresses or individual devices. This page shows aggregates only: to inform without exposing anyone.') }}</li>
        </ul>
      </details>
      <p class="se-more">
        <NuxtLink to="/cameras" class="se-b">{{ L('Ver as câmeras públicas ao vivo', 'See the public live cameras') }}</NuxtLink>
        <NuxtLink to="/fontes" class="se-b">{{ L('Todas as fontes do site', 'All site sources') }}</NuxtLink>
      </p>
    </section>
  </main>
</template>

<script setup lang="ts">
// /superficie-exposta — "exposed surface" x-ray of the plateau's internet.
// Why: how visible the region's devices are from the open internet is part of
// documenting the territory, and nudges residents and city halls to close what
// should not be open. How: renders the Shodan snapshot in content/exposicao.ts
// (aggregates only, never individual IPs or devices — informing must not expose
// anyone). Adding a new reading means regenerating that file.
import { EXPOSICAO } from '~/content/exposicao'

const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('Superfície exposta · Vulcan Observatory', 'Exposed surface · Vulcan Observatory') }))

const reg = EXPOSICAO.regiao
const br = EXPOSICAO.brasil
const chk = EXPOSICAO.checagem
const brCams = br.hikvision + br.dahua
const UF_NOME: Record<string, string> = {
  AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal',
  ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais',
  PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte',
  RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins',
}
const brCidadesTxt = computed(() =>
  br.top_cidades.map((c) => `${c.nome} ${fmt(c.hosts)}`).join(locale.value === 'en' ? ', ' : ' · '))
const cidadesOrd = [...EXPOSICAO.cidades].sort((a, b) => b.hosts - a.hosts)
const totalCams = EXPOSICAO.cidades.reduce((s, c) => s + c.hikvision + c.dahua, 0)
const maxHosts = Math.max(...EXPOSICAO.cidades.map((c) => c.hosts))
const nf = () => (locale.value === 'en' ? 'en-US' : 'pt-BR')
const fmt = (n: number) => Math.round(n).toLocaleString(nf())
// Compact million-scale label for the census cross-check ("16,7 mi" / "16.7 M").
const mi = (n: number) =>
  (n / 1e6).toLocaleString(nf(), { maximumFractionDigits: 1 }) + (locale.value === 'en' ? ' M' : ' mi')
const chkBrFaixa = computed(() => `${mi(chk.brasil[3])}–${mi(br.hosts)}`)
const chkPcFaixa = computed(() => (locale.value === 'en' ? '7–9 thousand' : '7–9 mil'))
const chkData = computed(() => {
  const [y, m, d] = chk.lido_em.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(nf(), { day: 'numeric', month: 'long', year: 'numeric' })
})
const barW = (n: number) => Math.max(1, (n / maxHosts) * 100) + '%'
const barP = (n: number, max: number) => Math.max(1, (n / max) * 100) + '%'
const dataLeitura = computed(() => {
  const [y, m, d] = EXPOSICAO.gerado_em.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(nf(), { day: 'numeric', month: 'long', year: 'numeric' })
})
// The map itself lives in components/ExposicaoMap.vue (MapLibre + OSM basemap).
const vizinhosTxt = computed(() =>
  EXPOSICAO.vizinhas.map((v) => `${v.nome} ${fmt(v.hosts)}`).join(locale.value === 'en' ? ', ' : ' · '))

// Plain-language notes for the CVEs Shodan reports most in the region.
const VULN_NOTA: Record<string, [string, string]> = {
  'cve-2020-11022': ['jQuery antiga em sites e portais', 'old jQuery on sites and portals'],
  'cve-2020-11023': ['jQuery antiga em sites e portais', 'old jQuery on sites and portals'],
  'cve-2019-11358': ['jQuery antiga em sites e portais', 'old jQuery on sites and portals'],
  'cve-2015-9251': ['jQuery antiga em sites e portais', 'old jQuery on sites and portals'],
  'cve-2019-11072': ['servidor lighttpd desatualizado', 'outdated lighttpd server'],
}

// Heat map: components/ExposicaoMap.vue renders the real map (MapLibre GL,
// OSM-based basemap) with city-centroid heat — the only honest precision, since
// the source data is per-city aggregates, never individual device locations.
</script>

<style scoped>
main.se .se-s { padding-top: clamp(2.5rem, 6vw, 5rem) }
main.se h2 { font-size: clamp(1.9rem, 4.5vw, 3.2rem); font-weight: 400; line-height: 1.04; margin: .4rem 0 1.4rem; max-width: 24ch }
main.se .se-h3 { font-size: 1.6rem; font-weight: 400; margin: 2.2rem 0 .8rem }
main.se .se-p { max-width: 70ch; font-size: 1.02rem; line-height: 1.5 }

main.se .se-stats { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem }
main.se .se-stats li { border: 2px solid var(--ink); border-radius: 16px; padding: .9rem 1rem; display: grid; gap: .3rem; align-content: start }
main.se .se-stats b { font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 400; color: var(--acc-t) }
main.se .se-stats span { font-size: .85rem; color: var(--mut) }
main.se .se-note { font-size: .72rem; color: var(--mut); margin: 1rem 0 0 }

main.se .se-mapwrap { margin: 0 0 2.2rem; max-width: 60rem }
main.se .se-cap { margin: .6rem 0 0; font-size: .72rem; color: var(--mut); max-width: 80ch }
main.se .se-viz { margin: 1.2rem 0 0; font-size: .72rem; color: var(--mut); max-width: 80ch }

main.se .se-cities { list-style: none; margin: 0; padding: 0; display: grid; gap: 1.3rem; max-width: 60rem }
main.se .se-cities li { min-width: 0; display: grid; gap: .35rem }
main.se .se-cl { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .2rem .8rem; align-items: baseline }
main.se .se-cn { font-size: 1.05rem } main.se .se-cn small { color: var(--mut); font-size: .7rem }
main.se .se-cl b { font-weight: 400; font-size: 1.5rem }
main.se .se-cities li.zero .se-cl { opacity: .55 }
main.se .se-track { height: 22px; border: 2px solid var(--ink); border-radius: 99px; overflow: hidden }
main.se .se-track i { display: block; height: 100%; background: var(--acc) }
main.se .se-cities li.zero .se-track i { background: transparent }
main.se .se-cd { margin: 0; font-size: .72rem; color: var(--mut) }

main.se .se-bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 1.1rem; max-width: 60rem }
main.se .se-bars li { display: grid; gap: .3rem }
main.se .se-bl { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .2rem .8rem; align-items: baseline }
main.se .se-bl span { font-size: .95rem; overflow-wrap: anywhere } main.se .se-bl b { font-weight: 400; font-size: 1.3rem }
main.se .se-vulns { list-style: none; margin: 0; padding: 0; display: grid; gap: .5rem; max-width: 70ch; font-size: .82rem }
main.se .se-vulns b { color: var(--acc-t) }
main.se .se-vulns .muted { color: var(--mut); display: block }

main.se .se-tips { list-style: none; margin: 1rem 0 0; padding: 0; display: grid; gap: .8rem; max-width: 70ch }
main.se .se-tips li { border-top: 2px solid var(--ink); padding-top: .6rem; font-size: .95rem }

main.se .se-d { border: 2px solid var(--ink); border-radius: 16px; padding: .4rem 1rem; max-width: 80ch }
main.se .se-d summary { min-height: 44px; display: flex; align-items: center; cursor: pointer; font-size: .78rem }
main.se .se-list { list-style: none; margin: .6rem 0 1rem; padding: 0; display: grid; gap: .8rem; max-width: 70ch }
main.se .se-list li { border-top: 2px solid var(--ink); padding-top: .6rem; font-size: .92rem }
main.se .se-more { margin: 1.4rem 0 0; display: flex; gap: .8rem; flex-wrap: wrap; padding-bottom: 4rem }
main.se .se-b { display: inline-flex; align-items: center; min-height: 44px; padding: 0 1.1rem; border: 2px solid var(--ink); border-radius: 99px; color: var(--ink); text-decoration: none; font-size: .8rem; font-weight: 600 }
main.se .se-b:hover { border-color: var(--acc); color: var(--acc-t) }
</style>
