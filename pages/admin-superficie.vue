<template>
  <main class="as">
    <PageHead kicker="Admin" title="Superfície exposta" lede="Inventário de exposição da região no catálogo do Shodan. Só agregados: nenhum IP ou dispositivo individual aparece aqui." />
    <p v-if="state === 'out'" class="mono as-msg">Entre com uma conta de administrador para ver.</p>
    <p v-else-if="state === 'denied'" class="mono as-msg">Esta conta não é administradora.</p>
    <template v-else-if="state === 'ok'">
      <p class="mono as-note">Leitura de {{ dataLeitura }} · fonte: {{ EXPOSICAO.fonte }} · região: raio de {{ reg.raio_km }} km a partir de Poços de Caldas</p>

      <section aria-labelledby="as-h-totais">
        <h2 id="as-h-totais" class="as-h">Totais da região</h2>
        <ul class="as-stats">
          <li><b class="display">{{ fmt(reg.hosts) }}</b><span>hosts indexados</span></li>
          <li><b class="display">{{ fmt(totalCams) }}</b><span>câmeras/DVRs (Hikvision + Dahua)</span></li>
          <li><b class="display">{{ fmt(reg.rtsp554) }}</b><span>portas RTSP (554) abertas</span></li>
          <li><b class="display">{{ fmt(reg.tr069_7547) }}</b><span>TR-069 (7547) expostos</span></li>
          <li><b class="display">{{ fmt(reg.telnet23) }}</b><span>telnet (23) aberto</span></li>
          <li><b class="display">{{ fmt(reg.winbox8291) }}</b><span>MikroTik Winbox (8291)</span></li>
        </ul>
      </section>

      <section aria-labelledby="as-h-cam">
        <h2 id="as-h-cam" class="as-h">Câmeras e DVRs expostos, por cidade</h2>
        <table class="as-t">
          <thead><tr><th>Cidade</th><th>Hikvision</th><th>Dahua</th><th>RTSP 554</th><th>Hosts</th><th>gov.br</th></tr></thead>
          <tbody>
            <tr v-for="c in cidadesOrd" :key="c.nome" :class="{ zero: !c.hosts }">
              <td>{{ c.nome }} <small class="mono">{{ c.uf }}</small></td>
              <td>{{ c.hikvision || '—' }}</td><td>{{ c.dahua || '—' }}</td><td>{{ c.rtsp || '—' }}</td>
              <td>{{ c.hosts ? fmt(c.hosts) : '—' }}</td><td>{{ c.govbr || '—' }}</td>
            </tr>
          </tbody>
        </table>
        <p class="mono as-note">Cidades zeradas: sem IPs identificados separadamente no catálogo (não há evidência de sob qual cidade esses blocos são registrados). Rótulos do catálogo cujos IPs caem fora da cidade ('Caldas', 'Divinolândia') foram descartados. A soma das 13 cidades ({{ fmt(somaCidades) }}) + vizinhas no raio ({{ fmt(somaVizinhas) }}) = total da região ({{ fmt(reg.hosts) }}).</p>
      </section>

      <section aria-labelledby="as-h-prod">
        <h2 id="as-h-prod" class="as-h">Produtos e organizações mais vistos</h2>
        <div class="as-cols">
          <table class="as-t">
            <thead><tr><th>Produto</th><th>Hosts</th></tr></thead>
            <tbody><tr v-for="[nome, n] in reg.top_produtos" :key="nome"><td>{{ nome }}</td><td>{{ fmt(n) }}</td></tr></tbody>
          </table>
          <table class="as-t">
            <thead><tr><th>Organização</th><th>Hosts</th></tr></thead>
            <tbody><tr v-for="[nome, n] in reg.top_orgs" :key="nome"><td>{{ nome }}</td><td>{{ fmt(n) }}</td></tr></tbody>
          </table>
        </div>
        <h3 class="as-h3">CVEs mais vistas</h3>
        <table class="as-t as-tw">
          <thead><tr><th>CVE</th><th>Dispositivos</th></tr></thead>
          <tbody><tr v-for="[cve, n] in reg.top_vulns" :key="cve"><td class="mono">{{ cve.toUpperCase() }}</td><td>{{ fmt(n) }}</td></tr></tbody>
        </table>
      </section>

      <section aria-labelledby="as-h-renders">
        <h2 id="as-h-renders" class="as-h">Dispositivos individuais e renders</h2>
        <div class="as-card">
          <p>A listagem host-a-host (IP, organização, banners) e os renders/screenshots das telas das câmeras <b>não estão disponíveis na chave atual</b>. Diagnóstico da conta Shodan ({{ dataLeitura }}):</p>
          <ul class="as-list">
            <li>Plano <b>OSS</b> (gratuito), 0 créditos de consulta.</li>
            <li><b>Busca de hosts</b> (<span class="mono">/shodan/host/search</span>): bloqueada — exige Membership paga.</li>
            <li><b>Screenshots/renders</b>: vêm nos dados de host, que dependem da busca — também bloqueados.</li>
            <li><b>Detalhe por IP</b> (<span class="mono">/shodan/host/&lt;ip&gt;</span>): funciona no plano OSS, mas não temos IPs semente sem a busca.</li>
            <li><b>Agregados</b> (totais e facetas por cidade/produto/porta): funcionam — são o que alimenta esta página e a página pública.</li>
          </ul>
          <p>Com uma Membership (qualquer tier), a mesma varredura retorna a lista individual dos ~{{ fmt(totalCams) }} DVRs/câmeras e das {{ fmt(reg.rtsp554) }} portas RTSP da região, com capturas de tela quando o Shodan as tem. Decisão de upgrade e de como exibir (mesmo no admin, renders podem mostrar imagens de propriedades particulares) fica com o mantenedor.</p>
        </div>
      </section>

      <section aria-labelledby="as-h-atualizar">
        <h2 id="as-h-atualizar" class="as-h">Atualizar os dados</h2>
        <p class="mono as-note">Os números são um retrato estático em <span class="mono">content/exposicao.ts</span>, regenerado por uma varredura Shodan (host/count + facetas por cidade; nada é consultado ao vivo pelo site). Para atualizar, rodar a varredura de novo e commitar o arquivo.</p>
      </section>
    </template>
  </main>
</template>

<script setup lang="ts">
// /admin-superficie — admin view of the region's Shodan exposure snapshot.
// Why: the maintainer asked for an exposure inventory of the plateau's
// cameras/DVRs. The OSS key only yields aggregates (host search and renders
// need a paid Membership), so this page shows the aggregates and records the
// exact limitation and what an upgrade would unlock, instead of pretending.
// How: same snapshot file as the public page (content/exposicao.ts); admin
// gate mirrors pages/admin-interface.vue. PT-only: internal tool.
import { EXPOSICAO } from '~/content/exposicao'

useHead({ title: 'Superfície exposta · Admin', meta: [{ name: 'robots', content: 'noindex' }] })
const state = ref<'load' | 'ok' | 'out' | 'denied'>('load')
const reg = EXPOSICAO.regiao
const cidadesOrd = [...EXPOSICAO.cidades].sort((a, b) => b.hosts - a.hosts)
const totalCams = EXPOSICAO.cidades.reduce((s, c) => s + c.hikvision + c.dahua, 0)
const somaCidades = EXPOSICAO.cidades.reduce((s, c) => s + c.hosts, 0)
const somaVizinhas = EXPOSICAO.vizinhas.reduce((s, v) => s + v.hosts, 0)
const fmt = (n: number) => Math.round(n).toLocaleString('pt-BR')
const dataLeitura = computed(() => {
  const [y, m, d] = EXPOSICAO.gerado_em.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
})

onMounted(async () => {
  const me = await fetchVulcanMe()
  if (me.kind !== 'me') { state.value = 'out'; return }
  if (!me.me.isAdmin) { state.value = 'denied'; return }
  state.value = 'ok'
})
</script>

<style scoped>
.as { max-width: 980px; padding-bottom: 5rem }
.as-msg, .as-note { color: var(--mut); margin: 1rem 0 }
.as-note { font-size: .74rem }
.as-h { font-size: 1.5rem; font-weight: 400; margin: 2.4rem 0 .9rem }
.as-h3 { font-size: 1.1rem; font-weight: 500; margin: 1.6rem 0 .6rem }
.as-stats { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: .8rem }
.as-stats li { border: 1px solid var(--hair); border-radius: 14px; padding: .8rem .9rem; display: grid; gap: .2rem; align-content: start }
.as-stats b { font-size: 1.7rem; font-weight: 400; color: var(--acc-t) }
.as-stats span { font-size: .78rem; color: var(--mut) }
.as-t { width: 100%; border-collapse: collapse; font-size: .88rem }
.as-t th, .as-t td { text-align: left; padding: .45rem .6rem; border-bottom: 1px solid var(--hair) }
.as-t th { font-size: .72rem; text-transform: uppercase; letter-spacing: .04em; color: var(--mut) }
.as-t td small { color: var(--mut) }
.as-t tr.zero td { opacity: .5 }
.as-t td:nth-child(n+2), .as-t th:nth-child(n+2) { text-align: right }
.as-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.4rem }
.as-tw { max-width: 420px }
.as-card { border: 1px solid var(--hair); border-radius: 16px; padding: 1.1rem; max-width: 75ch; display: grid; gap: .7rem }
.as-card p { margin: 0; font-size: .94rem; line-height: 1.5 }
.as-list { margin: 0; padding-left: 1.2rem; display: grid; gap: .35rem; font-size: .9rem }
</style>
