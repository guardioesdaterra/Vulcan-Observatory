<template>
  <main class="sob">
    <PageHead :kicker="t('Soberania local comunitária')" :title="t('Soberania do vulcão')" :lede="t('Este observatório junta o que é público no vulcão, para a água ser defendida. Aqui estão o motivo, o jeito de trabalhar, como o conteúdo entra no site e onde os dados aparecem.')" />
    <div class="fs-row fs-pg fs-r"><FaunaSil id="lobo" /></div>

    <VoBranch class="sob-nav" :label="t('Nesta página')" :items="NAV" />
    <section class="sob-s" aria-labelledby="sob-why">
      <p class="mono sob-n"><b>01</b><i /><span>{{ t('Por que existe') }}</span></p>
      <h2 id="sob-why" class="display">{{ t('Hoje a pergunta é séria') }}</h2>
      <p class="sob-q display">{{ t('Seremos “Zona de Sacrifício” colonial ou “Reserva Federal” com institutos de pesquisa e meio ambiente?') }}</p>
      <p class="sob-p">{{ t('Num vulcão milenar colapsado de 33 km, a 1.300 metros de altitude, estão águas medicinais e riquezas do futuro. O observatório existe para que o que é público sobre esse território esteja num só lugar, com fonte e data, e a água possa ser defendida.') }} <NuxtLink to="/explorar#xp-prata" class="mono">{{ t('Fonte das medidas') }} →</NuxtLink></p>
    </section>

    <section class="sob-s" aria-labelledby="sob-val">
      <p class="mono sob-n"><b>02</b><i /><span>{{ t('Valores') }}</span></p>
      <h2 id="sob-val" class="display">{{ t('No que a gente acredita') }}</h2>
      <ul class="sob-g">
        <li v-for="v in VALUES" :key="v.l" class="sob-c sob-v"><b class="display">{{ t(v.l) }}</b><span>{{ t(v.d) }}</span></li>
      </ul>
    </section>

    <section class="sob-s" aria-labelledby="sob-obj">
      <p class="mono sob-n"><b>03</b><i /><span>{{ t('Objetivos') }}</span></p>
      <h2 id="sob-obj" class="display">{{ t('O que o projeto se compromete a fazer') }}</h2>
      <ul class="sob-l">
        <li v-for="o in OBJ" :key="o">{{ t(o) }}</li>
      </ul>
    </section>

    <section class="sob-s" aria-labelledby="sob-how">
      <p class="mono sob-n"><b>04</b><i /><span>{{ t('Como trabalhamos') }}</span></p>
      <h2 id="sob-how" class="display">{{ t('Regras que o site já cumpre') }}</h2>
      <ul class="sob-l">
        <li>{{ t('Só fontes públicas e permitidas. Não coletamos Facebook, Instagram nem Google Maps.') }}</li>
        <li>{{ t('Cada item mostra a fonte, a licença quando existe e a data da coleta.') }}</li>
        <li>{{ t('Dados de pessoas físicas só quando publicados por fonte pública e sem contatos pessoais.') }}</li>
        <li>{{ t('O que ainda não foi checado pela equipe aparece marcado como tal.') }}</li>
      </ul>
    </section>

    <section class="sob-s" aria-labelledby="sob-gov">
      <p class="mono sob-n"><b>05</b><i /><span>{{ t('Governança') }}</span></p>
      <h2 id="sob-gov" class="display">{{ t('Quem decide o que entra') }}</h2>
      <h3 class="mono sob-h">{{ t('Como funciona hoje') }}</h3>
      <ul class="sob-l">
        <li>{{ t('Qualquer pessoa pode enviar. Um administrador revisa antes de aparecer no site e no mapa.') }}</li>
        <li>{{ t('Só aparecem pessoas com fonte pública ou aprovação de um editor.') }}</li>
        <li>{{ t('Viu um erro ou tem uma fonte melhor? Use o botão de correção, que está no rodapé de todas as páginas.') }}</li>
      </ul>
      <h3 class="mono sob-h">{{ t('Princípios para a participação da comunidade') }}</h3>
      <ul class="sob-l">
        <li v-for="g in GOV" :key="g">{{ t(g) }}</li>
      </ul>
    </section>

    <section class="sob-s" aria-labelledby="sob-use">
      <p class="mono sob-n"><b>06</b><i /><span>{{ t('Uso dos dados') }}</span></p>
      <h2 id="sob-use" class="display">{{ t('Para onde vão os dados') }}</h2>
      <p class="sob-p">{{ t('A intenção do projeto é que os dados sirvam à defesa da água e ao debate público sobre o território: que a comunidade, pesquisadores, a imprensa e os órgãos públicos possam consultar o mesmo conjunto, com fonte e data. Se surgir um uso novo, ele será descrito nesta página.') }}</p>
      <h3 class="mono sob-h">{{ t('Onde aparecem hoje') }}</h3>
      <ul class="sob-g">
        <li v-for="u in USES" :key="u.to"><NuxtLink :to="u.to" class="sob-c" data-cursor="ver"><b class="display">{{ t(u.l) }}</b><span>{{ t(u.d) }}</span></NuxtLink></li>
      </ul>
    </section>

    <section class="sob-s" aria-labelledby="sob-fix">
      <p class="mono sob-n"><b>07</b><i /><span>{{ t('Correção e remoção') }}</span></p>
      <h2 id="sob-fix" class="display">{{ t('Algo errado, ou quer que saia?') }}</h2>
      <p class="sob-p">{{ t('Se um dado sobre você, seu espaço ou seu coletivo estiver errado, ou se você quer que ele seja retirado, envie o pedido pelos botões abaixo. Um administrador revisa cada pedido, e o projeto se compromete a analisar os pedidos de retirada de dados de pessoas.') }}</p>
      <p class="sob-p sob-b"><ContributeBtn kind="noticia" note="Correção de dado" :text="t('Sugerir correção')" sm /> <ContributeBtn kind="noticia" note="Pedido de retirada de dado" :text="t('Pedir retirada de um dado')" sm /></p>
    </section>
  </main>
</template>

<script setup lang="ts">
const { t } = useLocale()
const NAV = [
  { label: t('Por quê e no que acreditamos'), children: [{ value: 'sob-why', label: t('Hoje a pergunta é séria') }, { value: 'sob-val', label: t('No que a gente acredita') }, { value: 'sob-obj', label: t('O que o projeto se compromete a fazer') }] },
  { label: t('Como funciona'), children: [{ value: 'sob-how', label: t('Regras que o site já cumpre') }, { value: 'sob-gov', label: t('Quem decide o que entra') }, { value: 'sob-use', label: t('Para onde vão os dados') }, { value: 'sob-fix', label: t('Algo errado, ou quer que saia?') }] }
]
useHead({ title: 'Soberania · Vulcan Observatory' })
const VALUES = [
  { l: 'Água é bem comum', d: 'A água do planalto é de todo mundo que vive dela, e a defesa dela é um trabalho coletivo.' },
  { l: 'Evidência da comunidade', d: 'O conhecimento de quem vive no território conta, junto com os estudos e as bases públicas.' },
  { l: 'Fonte antes de afirmação', d: 'O site só mostra o que pode ser sustentado por uma fonte. O que não foi checado fica marcado.' },
  { l: 'Respeito às pessoas', d: 'Dados de pessoas só entram quando já são públicos, sem contatos pessoais, e podem ser corrigidos ou retirados.' },
  { l: 'Transparência', d: 'As regras do projeto, o código e a origem de cada dado ficam abertos para quem quiser conferir.' },
]
const OBJ = [
  'Reunir num só lugar o que é público sobre o Planalto Alcalino, com fonte e data em cada item.',
  'Manter a informação clara e acessível para a comunidade, em português e em inglês.',
  'Marcar o que ainda não foi verificado, em vez de afirmar sem fonte.',
  'Abrir caminhos para a comunidade enviar, corrigir e cuidar do que é sobre ela.',
  'Apoiar a defesa das nascentes e do território com evidência que qualquer pessoa pode conferir.',
]
const GOV = [
  'Quem vive no território pode propor correções e novos itens.',
  'Cada pessoa cuida do próprio perfil. Quem cuida de um espaço, coletivo ou ponto de cultura pede o vínculo, e um administrador confirma manualmente.',
  'A publicação é decidida por pessoas, não de forma automática.',
  'Mudanças nas regras do projeto serão registradas nesta página.',
]
const USES = [
  { to: '/mapa', l: 'Mapa', d: 'Território, áreas protegidas e processos minerários, cada camada com fonte.' },
  { to: '/explorar', l: 'Explorar', d: 'Painéis e diretório de notícias, pesquisas e órgãos, com fonte e data.' },
  { to: '/pessoas', l: 'Pessoas', d: 'Perfis de quem faz cultura, ciência e ativismo no planalto.' },
  { to: '/projetos', l: 'Projetos', d: 'Iniciativas de pessoas e lugares do planalto.' },
  { to: '/oportunidades', l: 'Oportunidades', d: 'Chamadas, editais e oficinas, cada uma com o link oficial.' },
  { to: '/fontes', l: 'Fontes', d: 'A lista das fontes citadas no site.' },
]
</script>

<style scoped>
.sob-nav { margin:1.5rem 0 }
.sob-s { max-width: 1100px; margin: clamp(3rem, 8vw, 6rem) 0 }
.sob-n { display:flex; gap:1rem; align-items:center; margin:0 0 1.2rem } .sob-n b { color:var(--acc-t); font-weight:500 } .sob-n i { width:clamp(2rem,8vw,5rem); height:1px; background:currentColor; opacity:.5 }
.sob-s h2 { font-size:clamp(2.2rem, 6vw, 4.6rem); line-height:.98; margin:0 0 1.4rem; font-weight:400 }
.sob-q { font-size:clamp(1.7rem, 4vw, 3rem); line-height:1.08; margin:0 0 1.6rem; max-width:24ch; font-style:italic; color:var(--acc-t) }
.sob-p { max-width:62ch; line-height:1.65 } .sob-b { display:flex; flex-wrap:wrap; gap:.6rem; margin-top:1.2rem }
.sob-h { margin:1.8rem 0 .8rem; font-weight:500; letter-spacing:.1em; text-transform:uppercase; color:var(--mut) }
.sob-v { cursor:default } .sob-v:hover { transform:none; border-color:var(--hair) }
.sob-l { list-style:none; padding:0; margin:0; display:grid; gap:.8rem; max-width:64ch }
.sob-l li { position:relative; padding:1rem 1.2rem 1rem 2.6rem; border:1px solid var(--hair); border-radius:20px; background:var(--surface); line-height:1.55 }
.sob-l li::before { content:''; position:absolute; left:1.1rem; top:1.45rem; width:.55rem; height:.55rem; border-radius:50%; background:var(--acc) }
.sob-g { list-style:none; padding:0; margin:0; display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 17rem), 1fr)); gap:.8rem }
.sob-c { display:grid; gap:.4rem; height:100%; padding:1.2rem 1.3rem; border:1px solid var(--hair); border-radius:22px; background:var(--surface); color:inherit; text-decoration:none; transition:transform .25s var(--ease), border-color .25s }
.sob-c:hover { transform:translateY(-3px); border-color:var(--acc) }
.sob-c b { font-size:1.7rem; font-weight:400 } .sob-c span { color:var(--mut); font-size:.95rem; line-height:1.5 }
</style>
