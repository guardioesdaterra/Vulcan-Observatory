<template>
  <main class="sob">
    <PageHead :kicker="t('Soberania local comunitária')" :title="t('Soberania do vulcão')" :lede="t('Este observatório junta o que é público no vulcão, para a água ser defendida. Aqui estão o motivo, o jeito de trabalhar, como o conteúdo entra no site e onde os dados aparecem.')" />
    <div class="fs-row fs-pg fs-r"><FaunaSil id="lobo" /></div>

    <section class="sob-s" aria-labelledby="sob-why">
      <p class="mono sob-n"><b>01</b><i /><span>{{ t('Por que existe') }}</span></p>
      <h2 id="sob-why" class="display">{{ t('Hoje a pergunta é séria') }}</h2>
      <p class="sob-q display">{{ t('Seremos “Zona de Sacrifício” colonial ou “Reserva Federal” com institutos de pesquisa e meio ambiente?') }}</p>
      <p class="sob-p">{{ t('Num vulcão milenar colapsado de 33 km, a 1.300 metros de altitude, estão águas medicinais e riquezas do futuro. O observatório existe para que o que é público sobre esse território esteja num só lugar, com fonte e data, e a água possa ser defendida.') }} <NuxtLink to="/explorar#xp-prata" class="mono">{{ t('Fonte das medidas') }} →</NuxtLink></p>
    </section>

    <section class="sob-s" aria-labelledby="sob-how">
      <p class="mono sob-n"><b>02</b><i /><span>{{ t('Como trabalhamos') }}</span></p>
      <h2 id="sob-how" class="display">{{ t('Regras que o site já cumpre') }}</h2>
      <ul class="sob-l">
        <li>{{ t('Só fontes públicas e permitidas. Não coletamos Facebook, Instagram nem Google Maps.') }}</li>
        <li>{{ t('Cada item mostra a fonte, a licença quando existe e a data da coleta.') }}</li>
        <li>{{ t('Dados de pessoas físicas só quando publicados por fonte pública e sem contatos pessoais.') }}</li>
        <li>{{ t('O que ainda não foi checado pela equipe aparece marcado como tal.') }}</li>
      </ul>
    </section>

    <section class="sob-s" aria-labelledby="sob-gov">
      <p class="mono sob-n"><b>03</b><i /><span>{{ t('Governança hoje') }}</span></p>
      <h2 id="sob-gov" class="display">{{ t('Quem decide o que entra') }}</h2>
      <ul class="sob-l">
        <li>{{ t('Qualquer pessoa pode enviar. Um administrador revisa antes de aparecer no site e no mapa.') }}</li>
        <li>{{ t('Só aparecem pessoas com fonte pública ou aprovação de um editor.') }}</li>
        <li>{{ t('Viu um erro ou tem uma fonte melhor? Use o botão de correção, que está no rodapé de todas as páginas.') }}</li>
      </ul>
      <p class="sob-p"><ContributeBtn kind="noticia" note="Correção de dado" :text="t('Sugerir correção')" sm /></p>
    </section>

    <section class="sob-s" aria-labelledby="sob-use">
      <p class="mono sob-n"><b>04</b><i /><span>{{ t('Onde os dados aparecem') }}</span></p>
      <h2 id="sob-use" class="display">{{ t('Para onde vão os dados') }}</h2>
      <ul class="sob-g">
        <li v-for="u in USES" :key="u.to"><NuxtLink :to="u.to" class="sob-c" data-cursor="ver"><b class="display">{{ t(u.l) }}</b><span>{{ t(u.d) }}</span></NuxtLink></li>
      </ul>
    </section>
  </main>
</template>

<script setup lang="ts">
const { t } = useLocale()
useHead({ title: 'Soberania · Vulcan Observatory' })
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
.sob-s { max-width: 1100px; margin: clamp(3rem, 8vw, 6rem) 0 }
.sob-n { display:flex; gap:1rem; align-items:center; margin:0 0 1.2rem } .sob-n b { color:var(--acc-t); font-weight:500 } .sob-n i { width:clamp(2rem,8vw,5rem); height:1px; background:currentColor; opacity:.5 }
.sob-s h2 { font-size:clamp(2.2rem, 6vw, 4.6rem); line-height:.98; margin:0 0 1.4rem; font-weight:400 }
.sob-q { font-size:clamp(1.7rem, 4vw, 3rem); line-height:1.08; margin:0 0 1.6rem; max-width:24ch; font-style:italic; color:var(--acc-t) }
.sob-p { max-width:62ch; line-height:1.65 }
.sob-l { list-style:none; padding:0; margin:0; display:grid; gap:.8rem; max-width:64ch }
.sob-l li { position:relative; padding:1rem 1.2rem 1rem 2.6rem; border:1px solid var(--hair); border-radius:20px; background:var(--surface); line-height:1.55 }
.sob-l li::before { content:''; position:absolute; left:1.1rem; top:1.45rem; width:.55rem; height:.55rem; border-radius:50%; background:var(--acc) }
.sob-g { list-style:none; padding:0; margin:0; display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 17rem), 1fr)); gap:.8rem }
.sob-c { display:grid; gap:.4rem; height:100%; padding:1.2rem 1.3rem; border:1px solid var(--hair); border-radius:22px; background:var(--surface); color:inherit; text-decoration:none; transition:transform .25s var(--ease), border-color .25s }
.sob-c:hover { transform:translateY(-3px); border-color:var(--acc) }
.sob-c b { font-size:1.7rem; font-weight:400 } .sob-c span { color:var(--mut); font-size:.95rem; line-height:1.5 }
</style>
