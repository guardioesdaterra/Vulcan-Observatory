<template>
  <div class="rush-cases">
          <div class="r-blk rv"><div class="mono">{{ t(`Poços de Caldas · Viridis`) }}</div><h3 class="display">Colossus</h3><p>{{ t(`Licença prévia aprovada pela Câmara de Atividades Minerárias do Copam em 19 de dezembro de 2025, por 10 votos a favor e nenhum contra. O MPF aponta que a área é de recarga do Aquífero Alcalino de Poços de Caldas e que o projeto prevê a supressão de 98 nascentes.`) }}</p><p class="mono rush-src"><a href="https://g1.globo.com/mg/sul-de-minas/noticia/2025/12/19/copam-aprova-licenciamento-ambiental-para-exploracao-de-terras-raras-em-mg.ghtml" target="_blank" rel="noopener">g1, 19/12/2025</a> · <a href="https://www.mpf.mp.br/o-mpf/unidades/pr-mg/noticias/mpf-recomenda-a-retirada-de-pauta-de-votacao-de-processos-de-licenciamento-sobre-terras-raras-em-mg" target="_blank" rel="noopener">MPF, 25/11/2025</a></p></div>
          <div class="r-blk rv"><div class="mono">{{ t(`Caldas · Meteoric`) }}</div><h3 class="display">Caldeira</h3><p>{{ t(`Licença prévia aprovada em 19 de dezembro de 2025. Segundo o MPF, a mineração fica a 1,83 km da barragem de rejeitos da unidade da INB em Caldas, que trata minério de urânio e operou de 1982 a 1995.`) }}</p><p class="mono rush-src"><a href="https://g1.globo.com/mg/sul-de-minas/noticia/2025/12/19/copam-aprova-licenciamento-ambiental-para-exploracao-de-terras-raras-em-mg.ghtml" target="_blank" rel="noopener">g1, 19/12/2025</a> · <a href="https://www.mpf.mp.br/o-mpf/unidades/pr-mg/noticias/mpf-recomenda-a-retirada-de-pauta-de-votacao-de-processos-de-licenciamento-sobre-terras-raras-em-mg" target="_blank" rel="noopener">MPF, 25/11/2025</a> · <a href="https://www.inb.gov.br/Detalhe/Conteudo/-nota-de-esclarecimento/Origem/394" target="_blank" rel="noopener">INB</a></p></div>
          <div class="r-blk rv"><div class="mono">{{ t(`Na Justiça · setembro de 2026`) }}</div><h3 class="display">{{ t(`Ação civil pública`) }}</h3><p>{{ t(`Entidades civis questionam o licenciamento dos dois projetos. O MPF defende suspender o licenciamento até a ANSN concluir parecer sobre os riscos radiológicos. A juíza determinou que a ANSN reavalie os riscos.`) }}</p><p class="mono rush-src"><a href="https://pocosja.com.br/noticia/cidade/2026/09/10/acao-civil-publica-questiona-licenciamento-de-terras-raras-em-pocos-e-regiao/" target="_blank" rel="noopener">PoçosJá, 10/09/2026</a></p></div>
          <figure class="r-fig"><img :src="img('fig-rare-earth-map')" :alt="t(`Mapa de processos de terras raras ao redor do planalto, por titular`)" loading="lazy" width="1800" height="1300" /></figure>
        </div>
</template>

<script setup lang="ts">
// The three rare-earth cases that used to live only inside the home. Shared by the home and by
// /terras-raras so the two can never drift apart.
const { t } = useLocale()
const img = useImg()
</script>

<style scoped>
.rush-cases { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); gap: 1rem }
.r-blk { padding: 1.35rem 1.35rem 1.2rem; border: 1px solid var(--hair); border-radius: 18px; background: linear-gradient(180deg, rgba(255,255,255,.05), rgba(0,0,0,.28)); backdrop-filter: blur(6px) }
.r-blk .mono:first-child { color: var(--acc-t, var(--acc)); letter-spacing: .16em; text-transform: uppercase; font-size: .54rem }
.r-blk h3 { font-family: var(--serif); font-weight: 400; font-size: clamp(1.6rem, 2.4vw, 2.3rem); margin: .5rem 0 .6rem; line-height: 1 }
.r-blk p { margin: 0 0 .7rem; font-size: .98rem; line-height: 1.45 }
.rush-src { font-size: .58rem; opacity: .85 }
.rush-src a { color: var(--acc-t, var(--acc)) }
.r-fig { grid-column: 1/-1; margin: 0 }
.r-fig img { display: block; width: 100%; height: auto; border-radius: 16px; border: 1px solid var(--hair) }
</style>
