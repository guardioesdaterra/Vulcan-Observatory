<template>
  <main class="ev">
    <PageHead :kicker="L('Evento · 12 de dezembro de 2026', 'Event · 12 December 2026')" :title="L('Em defesa do nosso futuro', 'In defense of our future')" :lede="L('Passeata contra a mineração de terras raras em Poços de Caldas. Segundo os organizadores.', 'March against rare earth mining in Poços de Caldas. According to the organizers.')" />
    <p class="mono ev-note">{{ L('Página baseada no release dos organizadores, que ainda está em construção. O que não tem fonte própria está atribuído a eles.', 'Page based on the organizers’ release, which is still being built. Anything without its own source is attributed to them.') }}</p>
    <VoBranch class="ev-nav" :label="L('Nesta página', 'On this page')" :items="NAV" />

    <section id="quando" class="ev-s" aria-labelledby="ev-h-q">
      <p class="mono ev-n"><b>01</b><i /><span>{{ L('Quando e onde', 'When and where') }}</span></p>
      <h2 id="ev-h-q" class="display">{{ L('Sábado, 12 de dezembro, 16h30', 'Saturday, 12 December, 4:30 pm') }}</h2>
      <p class="ev-cd display" role="timer" aria-live="off">{{ countdown }}</p>
      <ul class="ev-info">
        <li><span class="mono">{{ L('Concentração', 'Meeting point') }}</span><b>{{ L('16h30, Alameda Poços', '4:30 pm, Alameda Poços') }}</b></li>
        <li><span class="mono">{{ L('Trajeto', 'Route') }}</span><b>Alameda Poços → Arena Cascatinha</b></li>
        <li><span class="mono">{{ L('Organização', 'Organized by') }}</span><b>Rara é a Vida Zona Sul, Terra Viva Água Rara</b></li>
        <li><span class="mono">{{ L('Em parceria com', 'In partnership with') }}</span><b>Minas Ninja</b></li>
      </ul>
      <p class="ev-links">
        <a class="ev-b" href="https://www.instagram.com/rara_e_a_vida/" target="_blank" rel="noopener noreferrer">@rara_e_a_vida</a>
        <a class="ev-b" href="https://www.instagram.com/terraviva_aguarara/" target="_blank" rel="noopener noreferrer">@terraviva_aguarara</a>
        <a class="ev-b" href="https://www.openstreetmap.org/search?query=Alameda%20Po%C3%A7os%2C%20Po%C3%A7os%20de%20Caldas" target="_blank" rel="noopener noreferrer">{{ L('Ver a concentração no mapa', 'See the meeting point on the map') }}</a>
        <a class="ev-b" href="https://www.openstreetmap.org/search?query=Arena%20Cascatinha%2C%20Po%C3%A7os%20de%20Caldas" target="_blank" rel="noopener noreferrer">{{ L('Ver a Arena Cascatinha no mapa', 'See Arena Cascatinha on the map') }}</a>
      </p>
      <p class="mono ev-src">{{ L('Fonte: release dos organizadores (Rara é a Vida Zona Sul e Terra Viva Água Rara), em construção.', 'Source: organizers’ release (Rara é a Vida Zona Sul and Terra Viva Água Rara), in progress.') }}</p>
    </section>

    <section id="pedidos" class="ev-s" aria-labelledby="ev-h-p">
      <p class="mono ev-n"><b>02</b><i /><span>{{ L('O que pedem', 'What they ask') }}</span></p>
      <h2 id="ev-h-p" class="display">{{ L('Duas reivindicações centrais', 'Two central demands') }}</h2>
      <ol class="ev-d">
        <li><b class="display">{{ L('Anular a Certidão de Regularidade nº 025/2024', 'Annul Certificate of Regularity no. 025/2024') }}</b><span>{{ L('Certidão de Regularidade de Atividade quanto ao Uso e Ocupação do Solo Municipal, da Prefeitura à Viridis.', 'Certificate of Regularity of Activity regarding Municipal Land Use and Occupation, from the City Hall to Viridis.') }}</span></li>
        <li><b class="display">{{ L('Suspender o licenciamento ambiental de Colossus e Caldeira', 'Suspend environmental licensing of Colossus and Caldeira') }}</b><span>{{ L('Licenças prévias concedidas desde dezembro de 2025.', 'Preliminary licenses granted since December 2025.') }}</span></li>
      </ol>
      <p class="mono ev-src">{{ L('Fonte: release dos organizadores.', 'Source: organizers’ release.') }}</p>
    </section>

    <section id="por-que" class="ev-s" aria-labelledby="ev-h-w">
      <p class="mono ev-n"><b>03</b><i /><span>{{ L('Por que marchar', 'Why march') }}</span></p>
      <h2 id="ev-h-w" class="display">{{ L('O que os organizadores citam', 'What the organizers cite') }}</h2>
      <ul class="ev-c">
        <li v-for="c in WHY" :key="c.k"><b class="display">{{ L(c.pt, c.en) }}</b><span>{{ L(c.dpt, c.den) }}</span><em class="mono">{{ L('Segundo os organizadores', 'According to the organizers') }}<template v-if="c.url"> · <a :href="c.url" target="_blank" rel="noopener noreferrer">{{ c.src }}</a></template></em></li>
      </ul>
      <p class="ev-more"><NuxtLink to="/#terras-raras" class="ev-b">{{ L('Ver a corrida das terras raras, com fontes', 'See the rare earth race, with sources') }}</NuxtLink></p>
    </section>

    <section id="cartaz" class="ev-s" aria-labelledby="ev-h-c">
      <p class="mono ev-n"><b>04</b><i /><span>{{ L('Cartaz e lambes', 'Flyer and posters') }}</span></p>
      <h2 id="ev-h-c" class="display">{{ L('Material dos movimentos', 'Movement material') }}</h2>
      <figure class="ev-fl"><img src="/img/evento/flyer.jpg" width="900" height="1272" loading="lazy" decoding="async" :alt="L('Cartaz da passeata de 12 de dezembro: quem fica com o lucro, quem paga a conta. Concentração 16h30 na Alameda Poços.', 'Flyer for the 12 December march: who keeps the profit, who pays the bill. Meeting 4:30 pm at Alameda Poços.')" /><figcaption class="mono">{{ L('Cartaz: movimentos da Zona Sul (Rara é a Vida Zona Sul e Terra Viva Água Rara). Usado com autorização.', 'Flyer: Zona Sul movements (Rara é a Vida Zona Sul and Terra Viva Água Rara). Used with permission.') }}</figcaption></figure>
      <h3 class="display ev-h3">{{ L('Lambes da Zona Sul', 'Zona Sul posters') }}</h3>
      <ul class="ev-l"><li v-for="n in LAMBES" :key="n"><img :src="`/img/evento/lambe-${String(n).padStart(2, '0')}.jpg`" width="800" height="1130" loading="lazy" decoding="async" :alt="L('Lambe-lambe da Zona Sul, página ' + n, 'Zona Sul poster, page ' + n)" /></li></ul>
      <p class="mono ev-src">{{ L('Lambes: pacote dos movimentos da Zona Sul, de 1 de dezembro de 2026. Crédito: Rara é a Vida Zona Sul e Terra Viva Água Rara, usado com autorização.', 'Posters: Zona Sul movements pack, 1 December 2026. Credit: Rara é a Vida Zona Sul and Terra Viva Água Rara, used with permission.') }}</p>
    </section>

    <section id="cobertura" class="ev-s" aria-labelledby="ev-h-v">
      <p class="mono ev-n"><b>05</b><i /><span>{{ L('Cobertura colaborativa', 'Collaborative coverage') }}</span></p>
      <h2 id="ev-h-v" class="display">{{ L('O dia visto por quem esteve lá', 'The day seen by those who were there') }}</h2>
      <CoverageForm event="evento-12-dez" />
    </section>

    <section id="relacionados" class="ev-s" aria-labelledby="ev-h-r">
      <p class="mono ev-n"><b>06</b><i /><span>{{ L('Relacionados', 'Related') }}</span></p>
      <h2 id="ev-h-r" class="display">{{ L('Para ler mais neste site', 'More on this site') }}</h2>
      <ul class="ev-rel">
        <li v-for="r in REL" :key="r.to"><NuxtLink :to="r.to"><b class="display">{{ L(r.pt, r.en) }}</b><span>{{ L(r.dpt, r.den) }}</span></NuxtLink></li>
      </ul>
    </section>
  </main>
</template>

<script setup lang="ts">
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('Passeata de 12 de dezembro · Vulcan Observatory', '12 December march · Vulcan Observatory') }))
const NAV = computed(() => [
  { label: L('Informações', 'Information'), children: [{ value: 'quando', label: L('Quando e onde', 'When and where') }, { value: 'pedidos', label: L('O que pedem', 'What they ask') }, { value: 'por-que', label: L('Por que marchar', 'Why march') }] },
  { label: L('Material e participação', 'Material and participation'), children: [{ value: 'cartaz', label: L('Cartaz e lambes', 'Flyer and posters') }, { value: 'cobertura', label: L('Cobertura', 'Coverage') }, { value: 'relacionados', label: L('Relacionados', 'Related') }] },
])
const WHY = [
  { k: 'ibama', pt: 'Ibama: lacunas nos estudos', en: 'Ibama: gaps in the studies', dpt: 'A Informação Técnica 2/2026 (Supes-MG) aponta lacunas e recomenda Avaliação Ambiental Integrada ou Estratégica.', den: 'Technical Information 2/2026 (Supes-MG) points to gaps and recommends an Integrated or Strategic Environmental Assessment.', url: '', src: '' },
  { k: 'mpf', pt: 'MPF pediu suspensão', en: 'MPF asked for suspension', dpt: 'Em setembro de 2026, o MPF pediu a suspensão até o parecer da ANSN sobre os aspectos radiológicos.', den: 'In September 2026, MPF asked for suspension until the ANSN opinion on radiological aspects.', url: 'https://www.mpf.mp.br/o-mpf/unidades/pr-mg/noticias/mpf-recomenda-a-retirada-de-pauta-de-votacao-de-processos-de-licenciamento-sobre-terras-raras-em-mg', src: 'MPF' },
  { k: 'comitiva', pt: 'Comitiva Interministerial', en: 'Interministerial delegation', dpt: 'Em junho de 2026, recomendou estudos em escala regional.', den: 'In June 2026, it recommended regional-scale studies.', url: '', src: '' },
  { k: 'oficio', pt: 'Ofício 17/2026 sem resposta', en: 'Letter 17/2026 unanswered', dpt: 'Protocolado em 23 de outubro pela Rara é a Vida. O abaixo-assinado, com mais de 4 mil assinaturas, também segue sem resposta.', den: 'Filed on 23 October by Rara é a Vida. The petition, with 4,000+ signatures, is also unanswered.', url: '', src: '' },
  { k: 'lp', pt: 'Licenças prévias desde dezembro de 2025', en: 'Preliminary licenses since December 2025', dpt: 'Colossus e Caldeira receberam licenças prévias. Colossus é Classe 6.', den: 'Colossus and Caldeira received preliminary licenses. Colossus is Class 6.', url: 'https://g1.globo.com/mg/sul-de-minas/noticia/2025/12/19/copam-aprova-licenciamento-ambiental-para-exploracao-de-terras-raras-em-mg.ghtml', src: 'g1' },
  { k: 'perto', pt: 'Cavas perto de casas', en: 'Pits near homes', dpt: 'Cavas a cerca de 300 m de áreas residenciais da Zona Sul, onde vivem cerca de 60 mil pessoas.', den: 'Pits about 300 m from residential areas of the Zona Sul, home to about 60,000 people.', url: '', src: '' },
  { k: 'agua', pt: 'Risco hídrico e barragens', en: 'Water risk and dams', dpt: 'Os organizadores citam risco hídrico e o Jardim Kennedy II, perto de barragens da INB.', den: 'The organizers cite water risk and Jardim Kennedy II, near INB dams.', url: '', src: '' },
]
const REL = [
  { to: '/#terras-raras', pt: 'A corrida das terras raras', en: 'The rare earth race', dpt: 'Processos, etapas do licenciamento e demandas, com fontes.', den: 'Mining processes, licensing steps and demands, with sources.' },
  { to: '/soberania', pt: 'Soberania do vulcão', en: 'Volcano sovereignty', dpt: 'Por que este observatório existe e como participar.', den: 'Why this observatory exists and how to take part.' },
  { to: '/explorar', pt: 'Explorar o território', en: 'Explore the territory', dpt: 'Áreas protegidas, água, direitos minerários e municípios.', den: 'Protected areas, water, mining rights and municipalities.' },
  { to: '/municipio/pocos-de-caldas', pt: 'Poços de Caldas', en: 'Poços de Caldas', dpt: 'Página da cidade, com notícias e fontes.', den: 'City page, with news and sources.' },
  { to: '/posts', pt: 'Posts', en: 'Posts', dpt: 'Textos e registros do observatório.', den: 'Texts and records from the observatory.' },
  { to: '/fontes', pt: 'Fontes', en: 'Sources', dpt: 'Tudo o que é citado, com data de leitura.', den: 'Everything cited, with read dates.' },
]
const LAMBES = [1, 2, 3, 4, 5, 6, 9, 12, 14, 15, 16, 19, 20, 21, 22, 24, 25, 29, 30, 31, 32, 33, 34, 36, 41]
const now = ref(0)
let tm: any
onMounted(() => { now.value = Date.now(); tm = setInterval(() => { now.value = Date.now() }, 1000) })
onBeforeUnmount(() => clearInterval(tm))
const TARGET = new Date('2026-12-12T16:30:00-03:00').getTime()
const countdown = computed(() => {
  if (!now.value) return ' '
  const ms = TARGET - now.value
  if (ms <= 0) return ms > -86400000 ? L('É hoje. Agora.', 'It is today. Now.') : L('O ato aconteceu em 12 de dezembro.', 'The march took place on 12 December.')
  const d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24, m = Math.floor(ms / 60000) % 60
  return L(`Faltam ${d} d ${h} h ${m} min`, `${d} d ${h} h ${m} min to go`)
})
</script>

<style scoped>
main.ev .ev-note { max-width:70ch; margin:.4rem 0 1rem; padding:.6rem .9rem; border:2px solid var(--acc); border-radius:14px }
main.ev .ev-s { padding-top:clamp(2.5rem,6vw,5rem); scroll-margin-top:120px }
main.ev .ev-n { display:flex; align-items:center; gap:.8rem } main.ev .ev-n b { color:var(--acc-t) } main.ev .ev-n i { flex:0 0 3rem; border-top:1px solid var(--ink) }
main.ev h2 { font-size:clamp(1.9rem,4.5vw,3.2rem); font-weight:400; line-height:1.04; margin:.4rem 0 1rem; max-width:22ch }
main.ev .ev-cd { font-size:clamp(2.2rem,7vw,4.6rem); margin:.2rem 0 1rem; color:var(--acc-t); line-height:1 }
main.ev .ev-info { list-style:none; margin:0 0 1rem; padding:0; display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr)); gap:1rem }
main.ev .ev-info li { min-width:0; border-top:2px solid var(--ink); padding-top:.6rem; display:grid; gap:.2rem } main.ev .ev-info b { font-weight:600; overflow-wrap:anywhere }
main.ev .ev-links { display:flex; flex-wrap:wrap; gap:.6rem; margin:1rem 0 }
main.ev .ev-b { display:inline-flex; align-items:center; min-height:44px; padding:0 1.1rem; border:2px solid var(--ink); border-radius:99px; color:var(--ink); text-decoration:none; font-size:.8rem; font-weight:600 }
main.ev .ev-b:hover { border-color:var(--acc); color:var(--acc-t) }
main.ev .ev-src { font-size:.7rem; color:var(--mut); max-width:70ch; margin:.6rem 0 }
main.ev .ev-d { margin:0; padding:0; list-style:none; display:grid; gap:1rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr)); counter-reset:d }
main.ev .ev-d li { min-width:0; border:2px solid var(--ink); border-radius:18px; padding:1.2rem; display:grid; gap:.6rem; align-content:start; counter-increment:d }
main.ev .ev-d li::before { content:counter(d); font-size:2.6rem; line-height:1; color:var(--acc-t) }
main.ev .ev-d b { font-size:1.4rem; font-weight:400; line-height:1.1 }
main.ev .ev-c { list-style:none; margin:0; padding:0; display:grid; gap:1rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr)) }
main.ev .ev-c li { min-width:0; border:2px solid var(--ink); border-radius:16px; padding:1rem; display:grid; gap:.5rem; align-content:start } main.ev .ev-c b { font-size:1.25rem; font-weight:400; line-height:1.1 } main.ev .ev-c em { font-style:normal; font-size:.68rem; color:var(--mut) } main.ev .ev-c a { color:var(--acc-t) }
main.ev .ev-more { margin:1.2rem 0 0 }
main.ev .ev-fl { margin:1rem 0; max-width:34rem } main.ev .ev-fl img { width:100%; height:auto; display:block; border:2px solid var(--ink); border-radius:12px } main.ev .ev-fl figcaption { font-size:.7rem; margin-top:.4rem; color:var(--mut) }
main.ev .ev-h3 { font-size:1.6rem; font-weight:400; margin:2rem 0 .8rem }
main.ev .ev-l { list-style:none; margin:0; padding:0; display:grid; gap:.8rem; grid-template-columns:repeat(auto-fill,minmax(min(100%,11rem),1fr)) } main.ev .ev-l li { min-width:0 } main.ev .ev-l img { width:100%; height:auto; display:block; border:2px solid var(--ink); border-radius:8px }
main.ev .ev-rel { list-style:none; margin:0; padding:0; display:grid; gap:1rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr)) }
main.ev .ev-rel a { display:grid; gap:.3rem; border:2px solid var(--ink); border-radius:16px; padding:1rem; color:var(--ink); text-decoration:none; min-height:6rem; min-width:0 } main.ev .ev-rel a:hover { border-color:var(--acc) } main.ev .ev-rel b { font-size:1.25rem; font-weight:400 }
</style>
