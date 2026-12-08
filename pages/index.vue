<template>
  <main ref="root" class="home">
    <!-- HERO -->
    <section class="hero">
      <HeroSlider :slides="slides" />
      <div class="hero-in">
        <p class="mono hero-meta"><span>{{ t(`PLANALTO VULCÂNICO`) }}</span><span>{{ t(`21°47′S 46°33′O`) }} · {{ t(`ALT. 1300 M`) }}</span></p>
        <h1 class="display hero-h">{{ t(`Observatório do Vulcão`) }}</h1>
        <p class="hero-p">{{ t(`Uma caldera, sete cidades e a água que sai dela.`) }}<span class="hero-p2"> {{ t(`Evidência pública para defender`) }} <VoRotatingText :words="[t(`as nascentes`), t(`a água`), t(`o território`)]" suffix="." /></span></p>
        <div class="fs-row fs-hero"><FaunaSil id="lobo" big /></div>
      </div>
    </section>

    <Marquee class="band display" :speed="90"><span>{{ t(`Água é bem comum`) }}</span><i class="dot" aria-hidden="true" /><span>{{ t(`Evidência da comunidade`) }}</span><i class="dot" aria-hidden="true" /><span>{{ t(`Planalto Vulcânico`) }}</span><i class="dot" aria-hidden="true" /></Marquee>

    <section class="sec bl-cta" aria-labelledby="bl-cta-h">
      <p class="mono bl-cta-k">{{ t(`Boletim por cidade`) }}</p>
      <h2 id="bl-cta-h" class="display">{{ t(`Receba o que acontece na sua cidade`) }}</h2>
      <p class="bl-cta-p">{{ t(`Entre, diga onde você mora e quais cidades frequenta. Toda semana ou todo mês, um boletim com notícias, Câmara e pedidos da população, cada item com fonte e data.`) }}</p>
      <div class="bl-cta-a"><NuxtLink to="/conta" class="btn lava">{{ t(`Entrar e montar o meu boletim`) }}</NuxtLink><NuxtLink to="/boletim" class="btn line">{{ t(`Ver um boletim`) }}</NuxtLink></div>
    </section>

    <!-- 01 MANIFESTO -->
    <section id="manifesto" class="vbg sec manifesto">
      <BgVideo clip="scene-01" bg="bg-01" :bubble="false" />
      <div class="fs-row fs-r"><FaunaSil id="puma" /></div>
      <div class="chap mono"><b>01</b><i /><span>{{ t(`Manifesto`) }}</span></div>
      <div ref="manifesto" class="man-beats">
        <div v-for="(b, i) in MAN" :key="i" class="man-b">
          <span class="mono man-k">{{ locale === 'en' ? b.ken : b.kpt }}</span>
          <p class="man-t display">
            <span v-for="(l, j) in b.lines" :key="j" class="man-l" :class="[`c${(i + j) % 4}`, (i + j) % 2 ? 'r' : 'l', { big: l.big }]" v-html="manLine(l)" />
          </p>
          <NuxtLink v-if="b.src" class="mono man-src" to="/explorar#xp-prata">{{ t(`Fonte das medidas`) }}</NuxtLink>
        </div>
      </div>
      <div class="fs-row fs-l"><FaunaSil id="perereca" /></div>
    </section>

    <!-- 06 CALDERA -->
    <section id="caldera" class="vbg sec descent">
      <BgVideo clip="scene-10" bg="bg-10" :bubble="false" />
      <div class="chap mono"><b>02</b><i /><span>{{ t(`A caldera`) }}</span></div>
      <div class="fs-row fs-l"><FaunaSil id="scinax" /></div>
      <div ref="dWrap" class="d-wrap" :style="{ '--di': dActive }">
        <figure class="d-fig"><div class="d-frame"><img :src="img('fig-dem-3d')" :alt="t(`Relevo 3D do maciço de Poços de Caldas, visto do sul para o norte`)" loading="lazy" decoding="async" width="1600" height="1100" /></div><figcaption class="mono cap">{{ t(`Relevo SRTM em 3D, exagero vertical de 3,5×. Fonte: Grohmann, Riccomini e Alves, Computers & Geosciences 33 (2007)`) }}</figcaption>
          <p class="mono d-prog" aria-hidden="true"><b>{{ String(dActive + 1).padStart(2, '0') }}</b> / {{ String(CALDERA_STEPS.length).padStart(2, '0') }}<span class="d-bar"><i :style="{ transform: `scaleX(${(dActive + 1) / CALDERA_STEPS.length})` }" /></span></p>
        </figure>
        <ol class="d-steps">
          <li v-for="(s, i) in CALDERA_STEPS" :key="s.n" class="d-step" :class="{ on: i === dActive }" :data-i="i"><div class="display d-n">{{ s.n }}<small>{{ s.u }}</small></div><p>{{ t(s.t) }}</p></li>
        </ol>
      </div>
      <div class="fs-row fs-r"><FaunaSil id="puma" /></div>
    </section>

    <!-- 07 CAMADAS -->
    <section id="camadas" class="vbg sec gcol">
      <BgVideo clip="scene-02" bg="bg-02" :bubble="false" />
      <div class="fs-row fs-l"><FaunaSil id="perereca" /></div>
      <div class="chap mono"><b>03</b><i /><span>{{ t(`Camadas do vulcão`) }}</span></div>
      <h2 class="display big">{{ t(`Um vulcão,`) }}<br /><i class="o">{{ t(`cinco camadas`) }}</i></h2>
      <div class="fs-row fs-r"><FaunaSil id="vespa" /></div>
      <div class="layers" @mouseleave="lActive = lActive">
        <NuxtLink v-for="(p, i) in LAYERS" :key="p.n" :to="p.to" class="layer" :class="{ on: i === lActive }" data-cursor="ver" @mouseenter="lActive = i" @focus="lActive = i">
          <span class="display ly-n">{{ p.n }}</span>
          <figure class="ly-img"><img :src="img(p.img)" :alt="t(p.y)" loading="lazy" width="1200" height="800" /></figure>
          <span class="ly-b"><span class="display ly-h">{{ t(p.y) }}</span><span class="ly-t">{{ t(p.t) }}</span><span class="mono ly-go">{{ t(`Abrir camada`) }}</span></span>
        </NuxtLink>
      </div>
      <div class="fs-row fs-l"><FaunaSil id="sagui" /></div>
    </section>

    <!-- 08 TERRAS RARAS -->
    <section id="terras-raras" class="vbg sec dark rush">
      <BgVideo clip="scene-09" bg="bg-09" :bubble="false" />
      <div class="chap mono"><b>04</b><i /><span>{{ t(`A corrida das terras raras`) }}</span></div>
      <Defer><LazyRushDeep hydrate-on-visible /></Defer>
      <div class="rush-cases">
        <div class="r-blk rv"><div class="mono">{{ t(`Poços de Caldas · Viridis`) }}</div><h3 class="display">Colossus</h3><p>{{ t(`Licença prévia aprovada pela Câmara de Atividades Minerárias do Copam em 19 de dezembro de 2025, por 10 votos a favor e nenhum contra. O MPF aponta que a área é de recarga do Aquífero Alcalino de Poços de Caldas e que o projeto prevê a supressão de 98 nascentes.`) }}</p><p class="mono rush-src"><a href="https://g1.globo.com/mg/sul-de-minas/noticia/2025/12/19/copam-aprova-licenciamento-ambiental-para-exploracao-de-terras-raras-em-mg.ghtml" target="_blank" rel="noopener">g1, 19/12/2025</a> · <a href="https://www.mpf.mp.br/o-mpf/unidades/pr-mg/noticias/mpf-recomenda-a-retirada-de-pauta-de-votacao-de-processos-de-licenciamento-sobre-terras-raras-em-mg" target="_blank" rel="noopener">MPF, 25/11/2025</a></p></div>
        <div class="r-blk rv"><div class="mono">{{ t(`Caldas · Meteoric`) }}</div><h3 class="display">Caldeira</h3><p>{{ t(`Licença prévia aprovada em 19 de dezembro de 2025. Segundo o MPF, a mineração fica a 1,83 km da barragem de rejeitos da unidade da INB em Caldas, que trata minério de urânio e operou de 1982 a 1995.`) }}</p><p class="mono rush-src"><a href="https://g1.globo.com/mg/sul-de-minas/noticia/2025/12/19/copam-aprova-licenciamento-ambiental-para-exploracao-de-terras-raras-em-mg.ghtml" target="_blank" rel="noopener">g1, 19/12/2025</a> · <a href="https://www.mpf.mp.br/o-mpf/unidades/pr-mg/noticias/mpf-recomenda-a-retirada-de-pauta-de-votacao-de-processos-de-licenciamento-sobre-terras-raras-em-mg" target="_blank" rel="noopener">MPF, 25/11/2025</a> · <a href="https://www.inb.gov.br/Detalhe/Conteudo/-nota-de-esclarecimento/Origem/394" target="_blank" rel="noopener">INB</a></p></div>
        <div class="r-blk rv"><div class="mono">{{ t(`Na Justiça · setembro de 2026`) }}</div><h3 class="display">{{ t(`Ação civil pública`) }}</h3><p>{{ t(`Entidades civis questionam o licenciamento dos dois projetos. O MPF defende suspender o licenciamento até a ANSN concluir parecer sobre os riscos radiológicos. A juíza determinou que a ANSN reavalie os riscos.`) }}</p><p class="mono rush-src"><a href="https://pocosja.com.br/noticia/cidade/2026/09/10/acao-civil-publica-questiona-licenciamento-de-terras-raras-em-pocos-e-regiao/" target="_blank" rel="noopener">PoçosJá, 10/09/2026</a></p></div>
        <figure class="r-fig"><img :src="img('fig-rare-earth-map')" :alt="t(`Mapa de processos de terras raras ao redor do planalto, por titular`)" loading="lazy" width="1800" height="1300" /></figure>
      </div>
      <h3 id="demandas" class="display demands-h big">{{ t(`12 demandas`) }}</h3>
      <p class="mono mut dm-intro">{{ t(`Da Agenda de Reivindicações Terras Raras no Planalto Vulcânico, Terra Viva / Água Rara, Poços de Caldas, 25 de junho de 2026. Resumo do site, a íntegra está na fonte.`) }}</p>
      <ol class="demands">
        <li v-for="(d, i) in DEMANDS12" :key="i">
          <details :open="i === 0">
            <summary><span class="mono">{{ String(i + 1).padStart(2, '0') }}</span><b class="dm-t">{{ locale === 'en' ? d.en : d.pt }}</b><i class="dm-i" aria-hidden="true" /></summary>
            <p>{{ locale === 'en' ? d.den : d.dpt }}</p>
          </details>
        </li>
      </ol>
      <p class="mono mut cap">{{ t(`Fonte`) }}: <a :href="DEMANDS_SRC" target="_blank" rel="noopener">terravivaaguarara.org/reivindicacoes</a> · {{ t(`Agenda de Reivindicações, 25 de junho de 2026`) }} · {{ t(`acesso em`) }} 07/12/2026</p>
      <div class="fs-row fs-r"><FaunaSil id="libelula" /></div>
    </section>

    <!-- 09 BARRAGEM: um bloco só (manchete, trecho do filme, quadro oficial, detalhes) -->
    <section id="barragem" class="vbg sec dark dam">
      <BgVideo clip="scene-11" bg="bg-11" :bubble="false" />
      <div class="chap mono"><b>05</b><i /><span>{{ t(`Barragem`) }}</span></div>
      <h2 class="display big">{{ t(`Barragens em Caldas`) }}{{ damLevels ? ': ' + damLevels : '' }}</h2>
      <p class="dam-l">{{ damUntil ? t(`Boletim da ANM, dados até`) + ' ' + damUntil + '.' : t(`Boletim da ANM.`) }} {{ t(`Só o que tem fonte pública, com link e data. Nada aqui é acusação.`) }}</p>
      <Defer><LazyDamClip hydrate-on-visible /></Defer>
      <Defer><LazyDamBlock hydrate-on-visible /></Defer>
    </section>

    <!-- 03 CIDADES -->
    <section id="cidades" class="vbg sec cities">
      <BgVideo clip="scene-04" bg="bg-04" :bubble="false" />
      <div class="fs-row fs-l"><FaunaSil id="graxaim" /></div>
      <div class="chap mono"><b>06</b><i /><span>{{ t(`Sete cidades`) }}</span></div>
      <h2 class="display big">{{ t(`Sete cidades,`) }}<br /><i class="o">{{ t(`uma caldera`) }}</i></h2>
      <div class="fs-row fs-r"><FaunaSil id="scinax" /></div>
      <Defer><LazyCatRail hydrate-on-visible :kicker="t('Território')" :title="t('Escolha uma cidade')" to="/explorar#xp-regiao">
        <div v-for="(c, i) in CITY_ORDER" :key="c" class="city-w">
        <NuxtLink :to="'/municipio/' + munSlug(c)" class="city" data-cursor="ver">
          <img :src="img(CITY_PHOTOS[c]?.file || CITY_IMG[c]!)" :alt="t('Foto de') + ' ' + cityLabel(c)" :class="{ diagram: CITY_PHOTOS[c]?.diagram }" loading="lazy" decoding="async" width="900" height="1100" draggable="false" />
          <span class="mono city-n">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="city-b"><b class="display">{{ cityLabel(c) }}</b><span class="mono">{{ cityCount[c] ?? 0 }} {{ t('itens') }}</span></span>
        </NuxtLink>
        <p v-if="CITY_PHOTOS[c]" class="city-cr mono">
          {{ t('Foto') }}: {{ CITY_PHOTOS[c]!.author }} · <a :href="CITY_PHOTOS[c]!.licenseUrl || CITY_PHOTOS[c]!.commons" target="_blank" rel="noopener license">{{ CITY_PHOTOS[c]!.license }}</a> ·
          <a :href="CITY_PHOTOS[c]!.commons" target="_blank" rel="noopener">Wikimedia Commons</a> · <a :href="CITY_PHOTOS[c]!.wikipedia" target="_blank" rel="noopener">Wikipedia</a>
          <template v-if="CITY_PHOTOS[c]!.diagram"> · {{ t('mapa de localização: o artigo não tem foto') }}</template>
        </p>
        <ContributeBtn class="city-c" :city="c" kind="agente_cultural" :text="t('Contribuir em') + ' ' + cityLabel(c)" sm />
        </div>
      </LazyCatRail></Defer>
      <div class="fs-row fs-l"><FaunaSil id="puma" /></div>
    </section>

    <!-- 04 MAPA -->
    <section ref="mapSec" id="mapa-vivo" class="vbg sec mapsec">
      <BgVideo clip="scene-03" bg="bg-03" :bubble="false" />
      <div class="fs-row fs-r"><FaunaSil id="perereca" /></div>
      <div class="ms-split">
        <div class="ms-text">
          <div class="chap mono"><b>07</b><i /><span>{{ t(`Mapa vivo`) }}</span></div>
          <h2 class="display big ms-h">{{ t(`O território`) }}<br /><i class="o">{{ t(`em camadas`) }}</i></h2>
      <div class="fs-row fs-l"><FaunaSil id="vespa" /></div>
          <p class="ms-stats"><LiveStat :value="stClaims" :label="t(`processos minerários ativos na ANM`)" :stale="liveStale" /><LiveStat :value="stProt" :label="t(`áreas protegidas`)" :stale="liveStale" /></p>
          <p class="ms-lede">{{ t(`Um mapa só com processos minerários da ANM, áreas protegidas e agentes culturais do planalto.`) }}</p>
          <ol class="ms-steps">
            <li><b class="mono">01</b><span>{{ t(`Explore as camadas e aproxime a sua cidade.`) }}</span></li>
            <li><b class="mono">02</b><span>{{ t(`Viu algo que falta ou está errado? Envie um estudo, um registro ou uma correção.`) }}</span></li>
            <li><b class="mono">03</b><span>{{ t(`Uma pessoa da equipe revisa antes de qualquer coisa aparecer no mapa.`) }}</span></li>
          </ol>
          <div class="ms-cta"><ContributeBtn kind="mapa" solid :text="t('Contribuir com o mapa')" /><button type="button" class="btn line ms-fsb" @click="toggleMapFs">{{ t(`Ver em tela cheia`) }}</button></div>
          <p class="mono cap">{{ t(`Mapa do EG-Maps incorporado. Processos da ANM, áreas protegidas e agentes culturais.`) }}</p>
        </div>
        <div ref="msMap" class="ms-map" :class="{ act: mapAct, fsx: mapFx }" @mouseleave="mapAct = false" @keydown.esc="mapFx && toggleMapFs()">
          <Defer><LazyEgMapFrame hydrate-on-visible :gate="false" /></Defer>
          <button v-if="!mapAct" type="button" class="ms-act mono" @click="mapAct = true">{{ t(`Clique para mover o mapa`) }}</button>
          <button type="button" class="ms-x mono" :aria-label="mapFs ? t('Sair da tela cheia') : t('Ver em tela cheia')" @click="toggleMapFs">{{ mapFs ? t(`Sair`) : t(`Tela cheia`) }}</button>
        </div>
      </div>
      <div class="fs-row fs-r"><FaunaSil id="sagui" /></div>
    </section>

    <!-- 02 BIBLIOTECA / CATALOGO -->
    <section id="biblioteca" class="sec dark lib">
      <div class="chap mono"><b>08</b><i /><span>{{ t(`Biblioteca viva`) }}</span></div>
      <h2 class="display big">{{ t(`Tudo o que a gente`) }}<br /><i class="o">{{ t(`já mapeou`) }}</i></h2>
      <div class="fs-row fs-r"><FaunaSil id="vespa" /></div>
      <ul class="lib-rows">
        <li v-for="(r, i) in LIB" :key="r.l"><NuxtLink :to="r.to" class="lib-row" data-cursor="ver"><span class="mono">{{ String(i + 1).padStart(2, '0') }}</span><span class="display lib-n">{{ t(r.l) }}</span><span class="mono lib-c">{{ r.c }}</span></NuxtLink></li>
      </ul>

      <div class="lib-bento">
        <div class="lb-cell" :class="{ 'lb-full': railCells.espacos?.span === 6 }" :style="railCell('espacos')">
          <Defer><LazyCatRail hydrate-on-visible :kicker="t('Acervo')" :title="t('Espaços culturais')" to="/explorar?tipo=espaco_cultural#dir">
            <NuxtLink v-for="e in espacos" :key="e.id" to="/explorar#dir" class="cc"><span class="cc-ph" :style="{ '--h': hue(e.name) }"><b class="display">{{ initials(e.name) }}</b></span><span class="mono cc-k">{{ e.city }}</span><span class="cc-t display">{{ e.name }}</span></NuxtLink>
          </LazyCatRail></Defer>
        </div>
        <div class="lb-cell" :class="{ 'lb-full': railCells.pontos?.span === 6 }" :style="railCell('pontos')">
          <Defer><LazyCatRail hydrate-on-visible :kicker="t('Acervo')" :title="t('Pontos de cultura e turismo')" to="/explorar?tipo=ponto_turistico#dir">
            <NuxtLink v-for="e in pontos" :key="e.id" to="/explorar#dir" class="cc"><span class="cc-ph" :style="{ '--h': hue(e.name) }"><b class="display">{{ initials(e.name) }}</b></span><span class="mono cc-k">{{ e.city }}</span><span class="cc-t display">{{ e.name }}</span></NuxtLink>
          </LazyCatRail></Defer>
        </div>
        <div class="lb-cell" :class="{ 'lb-full': railCells.agentes?.span === 6 }" :style="railCell('agentes')">
          <Defer><LazyCatRail hydrate-on-visible :kicker="t('Acervo')" :title="t('Agentes culturais')" to="#diretorio">
            <a v-for="a in agentsRail" :key="a[4] + a[2]" :href="a[4]" target="_blank" rel="noopener" class="cc"><span class="cc-ph" :style="{ '--h': hue(a[2]) }"><b class="display">{{ initials(a[2]) }}</b></span><span class="mono cc-k">{{ t(labelOf(a[5])) }}</span><span class="cc-t display">{{ a[2] }}</span></a>
          </LazyCatRail></Defer>
        </div>
        <div class="fs-row fs-l lb-sep"><FaunaSil id="sagui" /></div>
        <div class="fs-row fs-r lb-sep"><FaunaSil id="libelula" /></div>
      </div>
    </section>

    <!-- 10 NEWS -->
    <section id="news" class="vbg sec news">
      <BgVideo clip="scene-05" bg="bg-05" :bubble="false" />
      <div class="chap mono"><b>09</b><i /><span>{{ t(`Agora na região`) }}</span></div>
      <h2 class="display big">{{ t(`Manchetes`) }}</h2>
      <div class="fs-row fs-l"><FaunaSil id="puma" /></div>
      <Defer><LazyVoGlassList hydrate-on-visible variant="panel" tag="ul" class="n-list" :n="4" :step="8" lazy>
        <li v-for="n in news" :key="n.id" class="n-item"><a :href="n.url" target="_blank" rel="noopener"><span class="mono">{{ (n.published_at || n.source.collected_at).slice(0, 10) }}</span><span class="n-t display">{{ n.title }}</span><span class="mono mut">{{ n.city }} · {{ n.source.name }}</span></a><ContributeBtn :city="n.city" kind="noticia" :note="n.title" :text="t('Sugerir fonte')" sm /></li>
      </LazyVoGlassList></Defer>
      <p class="mono mut cap">{{ t(`Só título e link, com cidade, fonte e data de publicação. Filtrado por município e tema (água, mineração, terras raras, radioatividade, ambiente). Coleta a cada 6 horas.`) }}</p>
      <div class="fs-row fs-r"><FaunaSil id="perereca" /></div>
    </section>

    <!-- 11 DIRETORIO -->
    <section id="diretorio" class="vbg sec dir">
      <BgVideo clip="scene-08" bg="bg-08" :bubble="false" />
      <div class="chap mono"><b>10</b><i /><span>{{ t(`Diretório vivo`) }}</span></div>
      <h2 class="display big">{{ t(`Coletivos, espaços`) }}<br /><i class="o">{{ t(`e movimentos`) }}</i></h2>
      <div class="fs-row fs-l"><FaunaSil id="vespa" /></div>
      <p class="dir-stats"><LiveStat :value="stAgents" :label="t(`agentes culturais no mapa`)" :stale="liveStale" /></p>
      <p class="dir-add"><ContributeBtn kind="agente_cultural" :text="t('Adicionar um coletivo ou espaço')" solid /> <AddPersonBtn solid /></p>
      <div class="dir-bar">
        <input v-model="q" class="dir-q" type="search" :placeholder="t(`Buscar por nome`)" :aria-label="t(`Buscar no diretório`)" />
        <button v-for="k in kinds" :key="k.k" class="chip" :class="{ on: kind === k.k }" @click="kind = kind === k.k ? '' : k.k">{{ t(k.label) }} <i>{{ k.n }}</i></button>
      </div>
      <ul class="dir-list gl gl-panel">
        <li v-for="a in shown" :key="a[4] + a[2]"><a :href="a[4]" target="_blank" rel="noopener"><span class="mono">{{ labelOf(a[5]) }}</span><span class="dir-n">{{ a[2] }}</span><span class="mono">{{ a[3] === 'f' ? 'Floresta Ativista' : 'Mapa Cultura Viva' }}</span></a></li>
      </ul>
      <p class="mono dir-c">{{ filtered.length }} {{ t('de') }} {{ agents.length }} {{ t('registros públicos. Fonte: Mapa Cultura Viva e Floresta Ativista, atualizados pela coleta diária.') }}</p>
      <div v-if="filtered.length > 8" class="ml-m"><button type="button" class="btn line ml-b" :aria-expanded="limit > 8" @click="filtered.length > limit ? (limit += 12) : (limit = 8)">{{ filtered.length > limit ? t(`Ver mais`) : t(`Ver menos`) }}<span class="mono ml-c">{{ filtered.length > limit ? ` +${filtered.length - limit}` : '' }}</span></button></div>
      <div v-if="hasIg" class="ig-sec">
        <h3 class="display ig-h">{{ t(`Posts de coletivos`) }}</h3>
        <p class="mono mut">{{ t(`Posts públicos do Instagram, incorporados pelo player oficial a partir de links curados. Sem raspagem.`) }}</p>
        <LazyInstagramGrid />
      </div>
      <div class="fs-row fs-r"><FaunaSil id="sagui" /></div>
    </section>

    <!-- 12 CIENCIA -->
    <section id="ciencia" class="vbg sec sci">
      <BgVideo clip="scene-06" bg="bg-06" :bubble="false" />
      <div class="chap mono"><b>11</b><i /><span>{{ t(`Ciência`) }}</span></div>
      <h2 class="display big">{{ t(`O chão tem memória`) }}</h2>
      <div class="fs-row fs-l"><FaunaSil id="libelula" /></div>
      <p class="lede">{{ t(`Falhas antigas ainda se movem sob o planalto. Cada furo, cava e pilha de rejeito está sobre um terreno que lembra, e vaza.`) }}</p>
      <Defer><LazyCatRail hydrate-on-visible :kicker="t('Figuras')" :title="t('Figuras científicas')" to="/fontes">
        <figure v-for="f in figs" :key="f" class="fig"><img :src="img(f)" :alt="'Figura científica ' + f" loading="lazy" height="520" width="780" /></figure>
      </LazyCatRail></Defer>
      <div class="fs-row fs-r"><FaunaSil id="graxaim" /></div>
    </section>

    <!-- 13 HISTORIA -->
    <section id="historia" class="vbg sec hist">
      <div class="chap mono"><b>12</b><i /><span>{{ t(`História das águas`) }}</span></div>
      <h2 class="display big">{{ t(`Um fio d'água,`) }}<br /><i class="o">{{ t(`cinco séculos`) }}</i></h2>
      <div class="fs-row fs-l"><FaunaSil id="scinax" /></div>
      <Defer><LazyMoreList hydrate-on-visible tag="ol" class="tl" :n="5" :step="5">
        <li class="rv"><span class="badge">{{ t(`Antes de Minas`) }}</span><p>{{ t(`Povos indígenas, como os Caiapó em Poços de Caldas, viviam neste território com outras ocupações e outras visões de mundo, muito antes do ouro e da mineração.`) }}</p></li>
        <li class="rv"><span class="badge">{{ t(`Séc. XV em diante`) }}</span><p>{{ t(`Bandeirantes paulistas descobrem ouro no território. Para escoar a riqueza nascem os caminhos do ouro, com postos militares e de controle fiscal — um deles entre o atual Bairro do Marco e o centro de Águas da Prata, com uma tranqueira de troncos documentada em registros da época.`) }}</p></li>
        <li class="rv"><span class="badge">1823</span><p>{{ t(`Nasce em Cabo Verde (MG) Rufino Luiz de Castro Gavião. Negro em tempo pré-Abolição, viveu e trabalhou em São João da Boa Vista como alfaiate, dentista, curador, secretário e vereador.`) }}</p></li>
        <li class="rv"><span class="badge">1876</span><p>{{ t(`Caçando na fazenda do coronel Gabriel Ferreira, Rufino nota um veio d'água às beiras do Ribeirão da Prata, procurado pelos animais. Ao beber, suas frequentes indisposições estomacais desaparecem — e ele espalha a notícia com a comunidade da Estrada de Ferro Mogiana.`) }}</p></li>
        <li class="rv"><span class="badge ok">1910</span><p>{{ t(`Um laboratório em São Paulo confirma: a água é alcalina e de alta mineralização, semelhante à de Vichy, na França. O reconhecimento chega mais de 20 anos após a morte de Rufino.`) }}</p></li>
        <li class="rv"><span class="badge">1913</span><p>{{ t(`As nascentes de Águas da Prata são arrendadas para a iniciativa privada.`) }}</p></li>
        <li class="rv"><span class="badge warn">1982–1995</span><p>{{ t(`A unidade da INB em Caldas tratou minério de urânio de 1982 a 1995 e está em descomissionamento. Segundo o MPF, o projeto Caldeira fica a 1,83 km da barragem de rejeitos.`) }}</p></li>
        <li class="rv"><span class="badge warn">2025</span><p>{{ t(`Copam aprova, em 19 de dezembro, as licenças prévias Colossus (Viridis, Poços de Caldas) e Caldeira (Meteoric, Caldas).`) }}</p></li>
      </LazyMoreList></Defer>
      <p class="mono mut cap">{{ t(`Fonte: documentário PRATA ATIVA (Bhumisparsha School, 2024), citando a pesquisa do historiador Rodrigo Falcone.`) }}</p>
      <div class="fs-row fs-r"><FaunaSil id="puma" /></div>
    </section>

    <!-- 14 CANAIS -->
    <section id="canais" class="vbg sec dir canais">
      <BgVideo clip="scene-07" bg="bg-07" :bubble="false" />
      <div class="chap mono"><b>13</b><i /><span>{{ t(`Quem pode resolver`) }}</span></div>
      <h2 class="display big">{{ t(`Canais de`) }}<br /><i class="o">{{ t(`denúncia e acesso`) }}</i></h2>
      <div class="fs-row fs-l"><FaunaSil id="perereca" /></div>
      <p class="dir-stats"><LiveStat :value="stChannels" :label="t(`canais oficiais`)" :stale="liveStale" /></p>
      <div class="dir-bar"><button v-for="k2 in ['', 'ambiental', 'social', 'criminal', 'comunitario', 'camara', 'prefeitura']" :key="k2" class="chip" :class="{ on: ctipo === k2 }" @click="ctipo = k2">{{ t(CHIP[k2] || 'todos') }}</button></div>
      <Defer><LazyVoGlassList hydrate-on-visible variant="panel" tag="ul" class="dir-list" :n="6" :step="12" lazy :key="ctipo">
        <li v-for="c in canaisShown" :key="c.url"><a :href="c.url" target="_blank" rel="noopener"><span class="mono">{{ t(c.tipo) }}<br />{{ c.ambito }}</span><span class="dir-n">{{ t(c.nome) }}<b v-if="c.tel" class="can-t mono">{{ c.tel }}</b><b v-if="c.app" class="can-t mono">APP</b><small class="can-q">{{ t(c.quem) }}</small></span><span class="mono">{{ t(c.status === 'ok' ? 'Site oficial' : 'Site oficial (confirmar)') }}</span></a></li>
      </LazyVoGlassList></Defer>
      <p class="mono dir-c">{{ t('Só canais institucionais públicos, sem telefones pessoais. Verificado em') }} {{ canais?.checked_at }}. {{ t('Números só quando publicados na página oficial.') }}</p>
      <div class="fs-row fs-r"><FaunaSil id="vespa" /></div>
    </section>
  </main>
</template>

<script setup lang="ts">
import type { HeroSlide } from '~/components/HeroSlider.vue'
import { applyHero } from '~/content/hero-defaults'
import { postTitle, postExcerpt } from '~/composables/usePosts'
import { DEMANDS12, DEMANDS_SRC } from '~/content/demands'
import { CALDERA_STEPS, LAYERS, CITY_ORDER, CITY_IMG, CITY_PHOTOS } from '~/content/home'
import { munSlug } from '~/content/municipios'
const KIND_LABEL: Record<string, string> = { artist_group: 'Coletivo artístico', cultural_center: 'Espaço cultural', rural: 'Rural e agroecologia' }
const { t, locale } = useLocale()
const { items: damItems, until: damUntil } = useDamBoard()
const damLevels = computed(() => [...new Set(damItems.value.map((b) => (locale.value === 'en' ? b.stEn : b.st).toLowerCase()))].join(locale.value === 'en' ? ' and ' : ' e '))
const img = useImg()
const igData = await useInstagramPosts()
const hasIg = computed(() => (igData.value?.posts?.length ?? 0) > 0)
const CHIP: Record<string, string> = { ambiental: 'ambiental', social: 'social', criminal: 'criminal', comunitario: 'comunitário', camara: 'câmara', prefeitura: 'prefeitura' }
const labelOf = (k: string) => KIND_LABEL[k] ?? k
const base0 = useRuntimeConfig().app.baseURL
const { data: agentsData } = await useFetch<any[]>(`${base0}data/eg-agents.json`, { server: false, default: () => [] })
const { places: apiPlaces, loaded: placesLoaded } = usePlaces()
// Cultural agents on the plateau: the published places when the API answers, otherwise the static list. Tuple: [lon, lat, name, source, url, subtype].
const agents = computed<any[]>(() => placesLoaded.value
  ? apiPlaces.value.filter((p) => p.kind === 'agente_cultural' && p.scope === 'plateau' && p.lat != null && p.lon != null).map((p) => [p.lon, p.lat, p.name, p.sources?.some((s) => s.system === 'floresta_ativista') ? 'f' : 'm', p.url || '', p.tags?.subtype || 'cultural_center'])
  : (agentsData.value ?? []))
const { data: canais } = await useFetch<any>(`${base0}data/canais.json`, { server: false, default: () => ({ items: [] }) })
const ctipo = ref('')
const canaisShown = computed(() => (canais.value?.items ?? []).filter((c: any) => !ctipo.value || c.tipo === ctipo.value))
const q = ref(''); const kind = ref(''); const limit = ref(8)
watch([q, kind], () => (limit.value = 8))
const kinds = computed(() => { const m: Record<string, number> = {}; agents.value.forEach((a) => (m[a[5]] = (m[a[5]] || 0) + 1)); return Object.entries(m).map(([k, n]) => ({ k, n, label: labelOf(k) })).sort((a, b) => b.n - a.n) })
const filtered = computed(() => agents.value.filter((a) => (!kind.value || a[5] === kind.value) && (!q.value || a[2].toLowerCase().includes(q.value.toLowerCase()))))
const shown = computed(() => filtered.value.slice(0, limit.value))
const agentsRail = computed(() => agents.value.slice(0, 24))
const entities = await useEntities()
const eg = await useEgSummary()
const ents = (ty: string) => entities.value.entities.filter((e) => e.type === ty)
const espacos = computed(() => ents('espaco_cultural').slice(0, 15))
const pontos = computed(() => ents('ponto_turistico').slice(0, 20))

// Acervo bento: built-in defaults, overridden per rail by the admin (order + width on the 6-column grid).
const RAIL_DEFS = [
  { id: 'espacos', position: 1, span: 6 },
  { id: 'pontos', position: 2, span: 3 },
  { id: 'agentes', position: 3, span: 3 },
]
const homeRails = useHomeRails()
const railCells = computed(() => {
  const rows = homeRails.value || {}
  const cells = RAIL_DEFS.map((d) => {
    const r = rows[d.id]
    return { id: d.id, position: r && r.position !== null ? r.position : d.position, span: r && r.span ? r.span : d.span }
  }).sort((a, b) => a.position - b.position)
  const out: Record<string, { order: number; span: number }> = {}
  cells.forEach((c, i) => { out[c.id] = { order: i + 1, span: c.span } })
  return out
})
function railCell(id: string) { const c = railCells.value[id] || { order: 0, span: 6 }; return { order: c.order, '--span': c.span } }
const cityCount = computed(() => entities.value.entities.reduce<Record<string, number>>((a, e) => ((a[e.city] = (a[e.city] ?? 0) + 1), a), {}))
// Newest first, at most two per city so one town does not fill the list.
const news = computed(() => {
  const per: Record<string, number> = {}
  return [...ents('noticia')].sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? '')).filter((n) => (per[n.city] = (per[n.city] ?? 0) + 1) <= 2).slice(0, 8)
})
const heroRows = useHeroRows()
const posts = await usePosts()
const slides = computed<HeroSlide[]>(() => applyHero(baseSlides.value, heroRows.value, locale.value === 'en'))
const baseSlides = computed<HeroSlide[]>(() => {
  const n0: any = news.value[0], c = eg.value?.claims
  const out: HeroSlide[] = [
    { id: 'agua', img: 'sc-03', kicker: t('Água'), title: t('Sete cidades, uma caldera'), text: t('As nascentes do planalto e as cidades que dependem delas.'), to: '#cidades', cta: t('Ver as cidades'), kind: 'ponto_cultural' },
    { id: 'barragem', img: 'sc-13', kicker: t('Barragem em nível alto'), title: t('Barragens em Caldas: alerta e emergência 1'), text: t('Boletim da ANM, dados até 02/12/2026: BAR em Alerta, D4 e BNF em Emergência 1.'), to: '#barragem', cta: t('Ver fontes'), kind: 'noticia', city: 'Caldas' },
  ]
  if (c) out.push({ id: 'anm', img: 'sc-05', kicker: t('Terras raras'), title: `${c.toLocaleString(locale.value === 'en' ? 'en-GB' : 'pt-BR')} ${t('processos minerários ativos')}`, text: `${eg.value?.claims_ree ?? ''} ${t('com substâncias de terras raras ou associadas. Fonte: ANM.')}`, to: '/explorar#processos', cta: t('Ver os processos'), kind: 'noticia' })
  out.push({ id: 'bio', img: 'field-sampling', kicker: t('Biodiversidade'), title: t('502 espécies de plantas na Serra da Pedra Branca'), text: t('6 endêmicas e 13 ameaçadas no estado, segundo De Rezende et al., 2013.'), to: '/explorar#xp-bio', cta: t('Ver a biodiversidade'), kind: 'noticia' })
  out.push({ id: 'mapa', img: 'sc-07', kicker: t('Mapa'), title: t('Território em camadas'), text: t('Processos da ANM, áreas protegidas e agentes culturais no mesmo mapa.'), to: '/mapa', cta: t('Abrir o mapa'), kind: 'ponto_cultural' })
  if (n0) out.push({ id: 'noticia', img: 'sc-06', kicker: t('Agora na região'), title: n0.title, text: `${t('Fonte')}: ${n0.source?.name ?? ''}`, to: n0.url, ext: true, cta: t('Ler a matéria'), kind: 'noticia', city: n0.city })
  const p0 = posts.value[0]
  if (p0) out.push({ id: 'post', img: p0.cover || 'sc-06', kicker: t('Do Observatório'), title: postTitle(p0, locale.value === 'en'), text: postExcerpt(p0, locale.value === 'en'), to: '/post?id=' + p0.slug, cta: t('Ler o post'), kind: 'noticia' })
  out.push({ id: 'pessoas', img: 'cheer-circle', kicker: t('Pessoas'), title: t('Coletivos, espaços e movimentos'), text: t('Quem já está cuidando do planalto, com link público.'), to: '#diretorio', cta: t('Ver o diretório'), kind: 'agente_cultural' })
  return out
})
const figs = ['fig-geology', 'fig-isobase-3d', 'fig-radial', 'fig-charts', 'fig-processos-map', 'fig-dem-3d']
const LIB = computed(() => [
  { l: 'Espaços Culturais', to: '/explorar?tipo=espaco_cultural#dir', c: String(ents('espaco_cultural').length) },
  { l: 'Agentes', to: '#diretorio', c: String(agents.value.length || eg.value?.agents || '') },
  { l: 'Pontos de Cultura', to: '/explorar?tipo=ponto_turistico#dir', c: String(ents('ponto_turistico').length) },
  { l: 'Nascentes', to: '/explorar?tipo=nascente#dir', c: String(ents('nascente').length) },
  { l: 'Manchetes', to: '#news', c: String(ents('noticia').length) },
  { l: 'Posts', to: '/posts', c: String(posts.value.length || '') },
  { l: 'Canais oficiais', to: '#canais', c: String(canais.value?.items?.length ?? '') },
])
const hue = (s: string) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h }
const initials = (s: string) => s.replace(/[^\p{L}\s]/gu, '').split(/\s+/).filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || s[0]

// Intro text in short beats. Wording is the original paragraph, split; emphasised parts are in k.
const MAN: { kpt: string; ken: string; src?: boolean; lines: { pt: string; en: string; k?: string[]; big?: boolean }[] }[] = [
  { kpt: 'Onde', ken: 'Where', src: true, lines: [
    { pt: 'Nos 1.300 metros de altitude,', en: 'At 1,300 meters of altitude,', k: ['1.300 metros', '1,300 meters'] },
    { pt: 'um vulcão milenar colapsado de 33 km', en: 'an ancient volcano, collapsed, 33 km wide,', k: ['33 km', '33 km'] },
    { pt: 'guarda águas medicinais e riquezas do futuro.', en: 'keeps medicinal waters and the riches of the future.', k: ['águas medicinais', 'medicinal waters'] } ] },
  { kpt: 'A pergunta', ken: 'The question', lines: [
    { pt: 'Hoje a pergunta é séria:', en: 'Today the question is serious:' },
    { pt: 'seremos “Zona de Sacrifício” colonial', en: 'will we be a colonial “Sacrifice Zone”', k: ['“Zona de Sacrifício”', '“Sacrifice Zone”'], big: true },
    { pt: 'ou “Reserva Federal”', en: 'or a “Federal Reserve”', k: ['“Reserva Federal”', '“Federal Reserve”'], big: true },
    { pt: 'com institutos de pesquisa e meio ambiente?', en: 'with research and environment institutes?' } ] },
  { kpt: 'O que é o Observatório', ken: 'What the Observatory is', lines: [
    { pt: 'Este observatório junta o que é público no vulcão,', en: 'This observatory gathers what is public about the volcano,' },
    { pt: 'para a água ser defendida, e o Vulcão inteiro federalizado.', en: 'so the water can be defended, and the whole Volcano made federal.', k: ['Vulcão inteiro federalizado', 'whole Volcano made federal'] } ] },
]
const manLine = (l: { pt: string; en: string; k?: string[]; big?: boolean }) => {
  const en = locale.value === 'en', txt = en ? l.en : l.pt, key = l.k ? l.k[en ? 1 : 0] : ''
  return key ? txt.replace(key, `<em>${key}</em>`) : txt
}
const msMap = ref<HTMLElement>(), mapAct = ref(false), mapFs = ref(false), mapFx = ref(false)
// Fullscreen API on the map box; if the browser refuses (iOS Safari), fall back to a fixed overlay.
async function toggleMapFs() {
  const el = msMap.value
  if (!el) return
  if (mapFs.value) { if (document.fullscreenElement) await document.exitFullscreen().catch(() => {}); mapFx.value = false; mapFs.value = false; document.documentElement.style.overflow = ''; return }
  mapAct.value = true; mapFs.value = true
  try { if (!el.requestFullscreen) throw new Error('nofs'); await el.requestFullscreen() } catch { mapFx.value = true; document.documentElement.style.overflow = 'hidden' }
}
onMounted(() => { const f = () => { if (!document.fullscreenElement && mapFs.value && !mapFx.value) mapFs.value = false }; document.addEventListener('fullscreenchange', f); onBeforeUnmount(() => document.removeEventListener('fullscreenchange', f)) })
const dWrap = ref<HTMLElement>(), dActive = ref(0), lActive = ref(0)
onMounted(() => {
  if (!dWrap.value || !('IntersectionObserver' in window)) return
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) dActive.value = Number((e.target as HTMLElement).dataset.i) }, { rootMargin: '-42% 0px -42% 0px' })
  dWrap.value.querySelectorAll('.d-step').forEach((el) => io.observe(el))
  onBeforeUnmount(() => io.disconnect())
})
const root = ref<HTMLElement>(), manifesto = ref<HTMLElement>(), mapSec = ref<HTMLElement>()
// Live numbers shown as inline chips inside the sections they belong to (shared 10-minute refresh).
const { live: liveEg, stale: liveStale } = useLiveEg()
const egNow = computed<any>(() => liveEg.value || eg.value)
const stAgents = computed(() => Number(egNow.value?.agents || agents.value.length || 0))
const stClaims = computed(() => Number(egNow.value?.claims || 0))
const stProt = computed(() => Number(egNow.value?.protected_areas || 0))
const stChannels = computed(() => Number(canais.value?.items?.length || 0))
useGsapScope(root, ({ gsap, SplitText, mm }) => {
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray<HTMLElement>('.man-b').forEach((b) => {
      gsap.fromTo(b.querySelectorAll('.man-k, .man-src'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 85%', once: true } })
      b.querySelectorAll('.man-l').forEach((l, n) => {
        const r = l.classList.contains('r')
        gsap.fromTo(l, { opacity: 0, xPercent: r ? 55 : -55 }, { opacity: 1, xPercent: 0, duration: 0.95, delay: n * 0.08, ease: 'power4.out', scrollTrigger: { trigger: l, start: 'top 90%', once: true } })
      })
    })
    gsap.utils.toArray<HTMLElement>('.rv').forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 0.9, startAt: { y: 40 }, scrollTrigger: { trigger: el, start: 'top 90%' } }))
  })
  mm.add('(prefers-reduced-motion: reduce)', () => { document.documentElement.classList.remove('gsap-ready') })
})
</script>

<style scoped>
.bl-cta { padding-block:clamp(2.5rem,6vw,4.5rem); display:grid; gap:1rem; justify-items:start }
.bl-cta h2 { font-size:clamp(2rem,5vw,3.8rem); line-height:1.03; margin:0; max-width:18ch }
.bl-cta-k { margin:0; letter-spacing:.14em; text-transform:uppercase; font-size:.8rem; color:var(--acc-t) }
.bl-cta-p { max-width:52ch; line-height:1.5; margin:0 }
.bl-cta-a { display:flex; flex-wrap:wrap; gap:.6rem }
.hero { position:relative; min-height:100svh; color:#fff; display:flex; align-items:flex-end; overflow:hidden; background:#000 }
.hero-img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; animation:kb 22s ease-out both }
@keyframes kb { from { transform:scale(1.08) } to { transform:scale(1) } }
.hero-shade { position:absolute; inset:0; background:linear-gradient(rgba(0,0,0,.35), rgba(0,0,0,.05) 35%, rgba(0,0,0,.7)) }
.hero-in { position:relative; z-index:2; pointer-events:none; width:100%; padding:0 var(--pad) clamp(1.5rem,4vw,3rem); animation:up 1s var(--ease) .15s both }
@keyframes up { from { opacity:0; transform:translateY(30px) } to { opacity:1; transform:none } }
.hero-meta { display:flex; gap:1.5rem; flex-wrap:wrap; justify-content:space-between; margin-bottom:1.2rem }
.hero-in a { pointer-events:auto } @media (min-width:1101px) { .hero:has(.hs-card.has-reel) .hero-h { font-size:clamp(3.4rem,6vw,6.2rem) } .hero:has(.hs-card.has-reel) .hero-p { max-width:24ch } } .hero-h { font-size:clamp(3.4rem,9.5vw,9rem); line-height:.88; margin:0; max-width:8ch }
.hero-p { font:400 clamp(1.1rem,1.8vw,1.5rem)/1.25 var(--serif); max-width:30ch; margin:1.2rem 0 1.5rem; opacity:.92 }
@media (max-width:800px) {
  .hero { min-height:100svh; min-height:100dvh; align-items:flex-start }
  .hero-in { display:flex; flex-direction:column; align-items:flex-start; padding:calc(var(--hh, 76px) + 10px) var(--pad) 1rem }
  .hero-in::before { content:''; position:absolute; inset:0; z-index:-1; background:linear-gradient(180deg, rgba(0,0,0,.52), rgba(0,0,0,.2) 60%, transparent); pointer-events:none }
  .hero-h { order:1; font-size:clamp(2.5rem,12vw,3.4rem); line-height:.94; max-width:100% }
  .hero-p { order:2; max-width:32ch; margin:.75rem 0 .85rem; font-size:clamp(1rem,4.4vw,1.25rem); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden }
  .hero-meta { order:3; margin:0; gap:.35rem 1.1rem; justify-content:flex-start; font-size:.8125rem; letter-spacing:.1em; opacity:.85 }
  .hero-p2 { display:none }
  .fs-row.fs-hero { order:4 }
  .hs:has(.reel.on) + .hero-in { padding-right:56px }
}
@media (max-width:800px) and (max-height:760px) { .fs-row.fs-hero { display:none } }
@media (max-width:800px) and (max-height:560px) { .hero { min-height:600px } .hero-h { font-size:clamp(2rem,10vw,2.6rem) } }
.hero-hl { list-style:none; margin:0; padding:0; border-top:1px solid rgba(255,255,255,.5) }
.hero-hl a { display:grid; grid-template-columns:3rem 1fr auto; align-items:baseline; gap:1rem; padding:.9rem 0; border-bottom:1px solid rgba(255,255,255,.5); color:#fff; text-decoration:none; transition:padding .4s var(--ease), color .3s }
.hero-hl a:hover { padding-left:1rem; color:var(--acc) }
.hero-hl b { font-weight:400; font-size:clamp(1.8rem,4vw,3.2rem); line-height:1 }
@media (max-width:700px) { .hero-hl a { grid-template-columns:2rem 1fr } .hero-hl a > span:last-child { display:none } }
.dir-stats, .ms-stats { display:flex; flex-wrap:wrap; gap:.5rem; margin:1rem 0 0 } .dir-add { margin:1.2rem 0 0 } @media (max-width:800px) { .dir-add { display:flex; flex-direction:column; align-items:center; gap:.7rem } .dir-add > * { width:min(100%, 21rem) } }
.band { padding:1.4rem 0; font-size:clamp(2.2rem,6vw,5rem); border-block:1px solid var(--hair); line-height:1 }
.band i { color:var(--acc); font-style:normal } .band .dot { display:inline-block; width:.3em; height:.3em; background:var(--acc); transform:rotate(45deg); margin:0 .7em; vertical-align:middle }
.manifesto .man-beats { display:grid; gap:clamp(3rem,8vw,6.5rem) }
.man-b { display:grid; gap:1rem; grid-template-columns:1fr; align-items:start } .man-k { color:var(--acc-t); padding-top:.9rem; letter-spacing:.14em; text-transform:uppercase; font-size:0.8125rem } .vbg .man-k { color:inherit }
.manifesto .man-t { font-size:clamp(1.6rem,3.8vw,3.4rem); line-height:1.08; margin:0; display:flex; flex-direction:column; gap:.28em; overflow:hidden; padding-block:.1em }
.man-l { display:block; width:fit-content; max-width:min(100%,38ch); padding:.28em 1.5em .3em .6em; color:var(--ink); background:var(--paper) }
.man-l.big { max-width:min(100%,24ch); font-size:1.12em }
.man-l.l { align-self:flex-start; padding:.28em 1.9em .3em .65em; clip-path:polygon(0 0,100% 0,calc(100% - .75em) 100%,0 100%) }
.man-l.r { align-self:flex-end; text-align:right; padding:.28em .65em .3em 1.9em; clip-path:polygon(.75em 0,100% 0,100% 100%,0 100%) }
.man-l.c0 { background:var(--acc); color:#0e0e0c }
.man-l.c1 { background:var(--ink); color:var(--bg) }
.man-l.c2 { background:var(--paper); color:var(--ink); box-shadow:inset 0 -3px 0 var(--acc) }
.man-l.c3 { background:var(--accent-2); color:#0e0e0c }
.man-t em { font-style:italic; text-decoration:underline; text-decoration-thickness:.05em; text-underline-offset:.12em }
.man-l.c1 em { color:var(--acc) } .man-l.c1 em { text-decoration:none }
.man-src { grid-column:1; font-size:0.8125rem; letter-spacing:.1em; text-transform:uppercase; text-decoration:underline; text-underline-offset:3px; width:fit-content }
@media (max-width:700px) { .man-l { max-width:92% } .man-k { padding-top:0 } .man-src { grid-column:1 } }
.dark { background:var(--dk); color:var(--dk-ink) }
.dark .mut, .dark .cap { color:var(--dk-mut) }
.big { font-size:clamp(3rem,9vw,8.5rem); margin:0 0 2rem; line-height:.9 }
.cap { margin-top:.9rem; color:var(--mut); display:block }
.cap a { margin-left:1rem }
.lib-rows { list-style:none; margin:2rem 0 0; padding:0; border-top:1px solid var(--dk-hair) }
.lib-row { display:grid; grid-template-columns:3rem 1fr auto; align-items:baseline; gap:1rem; padding:1.1rem 0; border-bottom:1px solid var(--dk-hair); color:inherit; text-decoration:none; transition:padding .4s var(--ease), color .3s }
.lib-row:hover { padding-left:1.2rem; color:var(--acc) }
.lib-n { font-size:clamp(2.2rem,6vw,5.5rem); line-height:1 }
.lib-bento { display:grid; grid-template-columns:repeat(6, 1fr); column-gap:clamp(.8rem, 2vw, 1.6rem); align-items:start }
.lb-cell { grid-column:span var(--span, 6); min-width:0 }
.lb-cell :deep(.rail-row) { margin:0; padding-left:0; padding-right:0; scroll-padding-left:0 }
.lb-cell.lb-full :deep(.rail-row) { margin:0 calc(var(--pad) * -1); padding-left:var(--pad); padding-right:var(--pad); scroll-padding-left:var(--pad) }
.lib-bento > .lb-sep { grid-column:1 / -1; order:10 }
@media (min-width:901px) { .lb-cell:not(.lb-full) :deep(.rail-h) { flex-wrap:wrap; row-gap:.6rem } .lb-cell:not(.lb-full) :deep(.rail-h h3) { font-size:clamp(1.7rem, 2.4vw, 2.5rem); line-height:1.05 } }
@media (max-width:900px) { .lb-cell { grid-column:1 / -1 } .lb-cell :deep(.rail-row) { margin:0 calc(var(--pad) * -1); padding-left:var(--pad); padding-right:var(--pad); scroll-padding-left:var(--pad) } }
.cc { width:clamp(190px,22vw,280px); text-decoration:none; color:inherit; display:flex; flex-direction:column; gap:.5rem }
.cc-ph { aspect-ratio:4/5; border-radius:var(--r); display:grid; place-items:center; background:hsl(var(--h) 28% 24%); color:hsl(var(--h) 60% 80%); transition:transform .5s var(--ease) }
.cc-ph b { font-weight:400; font-size:clamp(3rem,6vw,5rem) }
.cc:hover .cc-ph { transform:translateY(-6px) }
.cc-k { color:var(--acc-t) } .cc-t { font-size:1.5rem; line-height:1.05 }
.city-w { flex:0 0 auto; display:flex; flex-direction:column; gap:.6rem; align-items:flex-start } .city-w .city { width:clamp(240px,28vw,380px) } .city { position:relative; width:clamp(240px,28vw,380px); aspect-ratio:4/5; border-radius:var(--r); overflow:hidden; color:#fff; text-decoration:none }
.city img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:transform .8s var(--ease) } .city:hover img { transform:scale(1.07) }
.city img.diagram { object-fit:contain; background:#e8e4da; padding:8% }
.city-cr { max-width:clamp(240px,28vw,380px); font-size:0.7812rem; line-height:1.45; letter-spacing:.02em; opacity:.8; margin:0 } .city-cr a { color:inherit; text-decoration:underline; text-underline-offset:2px }
.city::after { content:''; position:absolute; inset:0; background:linear-gradient(transparent 50%, rgba(0,0,0,.75)) }
.city-n { position:absolute; top:16px; left:18px; z-index:2 } .city-b { position:absolute; left:18px; right:18px; bottom:16px; z-index:2; display:flex; flex-direction:column; gap:.4rem } .city-b b { font-weight:400; font-size:2.2rem; line-height:1 }
.mapsec { padding-block:0 }
.ms-split { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:clamp(1.5rem,4vw,4rem); align-items:center; min-height:100svh; padding-block:clamp(5rem,9vh,7rem) clamp(2rem,5vh,4rem) }
@media (max-width:800px) { .ms-split { padding-block:3rem 2rem } }
.ms-text { display:flex; flex-direction:column; gap:1.2rem; max-width:34rem }
.ms-text .ms-h { margin:0; font-size:clamp(2.6rem,5vw,5rem) }
.ms-lede { font:400 clamp(1.1rem,1.6vw,1.4rem)/1.3 var(--serif); margin:0 }
.ms-steps { list-style:none; margin:0; padding:0; display:grid; gap:.8rem; border-top:1px solid var(--hair) }
.ms-steps li { display:grid; grid-template-columns:2.2rem 1fr; gap:.6rem; padding:.8rem 0; border-bottom:1px solid var(--hair); font-size:0.9375rem; line-height:1.35 } .ms-steps b { color:var(--acc-t); font-weight:500 } .vbg .ms-steps b { color:var(--acc) }
.ms-cta { display:flex; flex-wrap:wrap; gap:.8rem; align-items:center } @media (max-width:800px) { .ms-cta { flex-direction:column; align-items:center; gap:.7rem } .ms-cta > * { width:min(100%, 21rem) } .ms-act, .ms-x { min-height:38px; padding:.4rem .8rem; font-size:0.7812rem } .ms-act { top:auto; bottom:1rem } }
.mapsec .ms-map { position:relative; height:min(78svh,calc(100svh - 9rem)); border-radius:var(--r); overflow:hidden; border:1px solid var(--hair); box-shadow:0 20px 60px var(--shadow) }
.mapsec .ms-map:not(.act) :deep(iframe) { pointer-events:none }
.ms-act, .ms-x { position:absolute; z-index:5; border:1px solid currentColor; background:color-mix(in srgb,var(--bg) 88%,transparent); color:var(--ink); border-radius:99px; padding:.6rem 1rem; min-height:44px; cursor:pointer; font-size:0.8125rem; letter-spacing:.1em; text-transform:uppercase; backdrop-filter:blur(8px) }
.ms-act { left:50%; top:1rem; transform:translateX(-50%) } .ms-x { right:1rem; top:1rem } .ms-act:hover, .ms-x:hover { background:var(--ink); color:var(--bg) }
.ms-map.fsx { position:fixed; inset:0; z-index:200; height:100svh !important; border-radius:0; border:0 }
.ms-map:fullscreen { height:100svh !important; border-radius:0; border:0; background:var(--bg) }
@media (max-width:900px) { .ms-split { grid-template-columns:1fr; min-height:0; align-items:start } .mapsec .ms-map { height:72svh } .ms-text { max-width:none } }
.st-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr)); gap:clamp(.8rem,2vw,1.4rem); padding-top:1rem }
.st-grid > div { position:relative; overflow:hidden; padding:clamp(1.2rem,2.4vw,2rem); border-radius:28px; border:1px solid color-mix(in srgb, var(--ink) 16%, transparent); background:color-mix(in srgb, var(--surface) 78%, transparent); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); box-shadow:0 10px 30px color-mix(in srgb, var(--ink) 8%, transparent), inset 0 1px 0 color-mix(in srgb, #fff 40%, transparent); transition:transform .3s, border-color .3s }
.st-grid > div::before { content:''; position:absolute; left:clamp(1.2rem,2.4vw,2rem); top:0; width:44px; height:4px; border-radius:0 0 4px 4px; background:var(--acc) }
.st-grid > div:hover { transform:translateY(-3px); border-color:var(--acc) }
.st-grid b { display:block; font-weight:400; font-size:clamp(3.6rem,7.5vw,6.6rem); line-height:.9; color:var(--acc); font-variant-numeric:tabular-nums; margin-top:.5rem } .st-grid span { display:block; margin-top:.8rem; max-width:20ch }
.d-wrap { display:grid; grid-template-columns:1.2fr 1fr; gap:clamp(1.5rem,4vw,4rem); align-items:start }
.d-fig { margin:0; position:sticky; top:calc(var(--stk-top, 82px) + 1.5rem); transition:top .45s var(--ease) } .d-frame { overflow:hidden; border-radius:var(--r); border:1px solid var(--hair) } .d-fig img { width:100%; height:auto; display:block; transform:scale(calc(1 + var(--di,0) * .05)); transform-origin:50% 60%; transition:transform 1.1s var(--ease) }
.d-prog { display:flex; align-items:center; gap:.7rem; margin:.9rem 0 0; font-size:0.8125rem; letter-spacing:.1em } .d-prog b { font-weight:500; color:var(--acc-t) } .d-bar { flex:1; height:2px; background:var(--hair); overflow:hidden } .d-bar i { display:block; height:100%; background:var(--acc); transform-origin:left; transition:transform .6s var(--ease) }
.d-steps { list-style:none; padding:0; margin:0; display:grid; gap:clamp(3rem,16vh,9rem); padding-block:4vh 12vh } .d-steps li { border-top:1px solid var(--hair); padding-top:1rem; opacity:.3; transition:opacity .5s var(--ease), border-color .5s } .d-steps li.on { opacity:1; border-color:var(--acc) }
.d-n { font-size:clamp(3.5rem,7vw,6rem); line-height:.9 } .d-n small { font:500 0.875rem var(--sans); margin-left:.4rem; color:var(--acc-t) } .d-steps p { font:400 1.25rem/1.25 var(--serif); margin:.5rem 0 0; max-width:34ch }
@media (max-width:800px) { .d-wrap { grid-template-columns:1fr } .d-fig { position:static } .d-steps { gap:1.6rem; padding-block:0 } .d-steps li { opacity:1 } .d-fig img { transform:none } }
@media (prefers-reduced-motion:reduce) { .d-fig, .d-fig img, .d-steps li, .d-bar i { transition:none } .d-fig img { transform:none } .d-steps li { opacity:1 } }
.layers { border-top:1px solid var(--ink); margin-top:2rem }
.layer { display:grid; grid-template-columns:5rem minmax(0,1fr) minmax(0,1.3fr); gap:clamp(1rem,3vw,3rem); align-items:center; padding:1.4rem 0; border-bottom:1px solid var(--hair); color:inherit; text-decoration:none }
.ly-n { font-size:clamp(2.5rem,5vw,4.5rem); color:var(--acc) } .ly-img { margin:0; aspect-ratio:3/2; overflow:hidden; border-radius:var(--r) } .ly-img img { width:100%; height:100%; object-fit:cover; transition:transform .8s var(--ease) } .layer:hover img { transform:scale(1.05) }
.ly-b { display:flex; flex-direction:column; gap:.8rem } .ly-h { font-size:clamp(2.2rem,4.5vw,4rem); line-height:.95 } .ly-t { font:400 1.2rem/1.3 var(--serif); max-width:40ch }
@media (max-width:800px) { .layer { grid-template-columns:2.5rem 1fr } .ly-b { grid-column:1 / -1 } .ly-img { grid-column:2 } }
@media (min-width:901px) {
  .layers { display:flex; gap:.6rem; height:clamp(28rem,72svh,42rem); border-top:0 }
  .layer { position:relative; display:block; flex:1 1 0; min-width:0; padding:0; border:0; border-radius:var(--r); overflow:hidden; color:#fff; transition:flex-grow .7s var(--ease) }
  .layer.on { flex-grow:5 }
  .ly-img { position:absolute; inset:0; aspect-ratio:auto; border-radius:0 } .ly-img::after { content:''; position:absolute; inset:0; background:linear-gradient(180deg,rgba(11,10,8,.35),rgba(11,10,8,.82)) }
  .layer:not(.on) .ly-img::after { background:linear-gradient(180deg,rgba(11,10,8,.55),rgba(11,10,8,.88)) }
  .ly-go { opacity:0 }
  .layer .ly-n { z-index:2; position:absolute; left:1.2rem; top:1rem; color:#fff; font-size:clamp(2rem,3.5vw,3.2rem) }
  .ly-b { z-index:2; position:absolute; inset:auto 1.2rem 1.4rem 1.2rem; gap:.7rem }
  .layer:not(.on) .ly-h { writing-mode:vertical-rl; transform:rotate(180deg); font-size:clamp(1.6rem,2.4vw,2.2rem); align-self:flex-start }
  .layer:not(.on) .ly-t, .layer:not(.on) .ly-go { display:none }
  .layer.on .ly-t { color:#f2eee7 } .layer.on .ly-go { opacity:1; transition:opacity .5s .3s }
  .layer:hover img, .layer.on img { transform:scale(1.04) }
  .layer:focus-visible { outline:2px solid var(--acc); outline-offset:3px }
}
@media (min-width:901px) and (max-width:1100px) { .layer:not(.on) .ly-h { font-size:1.3rem } }
@media (prefers-reduced-motion:reduce) { .layer, .ly-img img, .ly-go { transition:none !important } }
.rush-cases { min-width:0; display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr)); gap:1.25rem; margin-top:1.5rem } .rush-cases .r-fig { grid-column:1/-1; margin:0 }
.rush-grid { display:grid; grid-template-columns:1fr 1.2fr; gap:clamp(1.5rem,4vw,4rem); margin-top:1rem; align-items:start }
.rush-num { font-size:clamp(7rem,20vw,18rem); line-height:.8; color:var(--acc) } .rush-l p { max-width:30ch; color:var(--dk-mut) } .rush-src a { color:var(--acc-t) }
.r-blk { border-top:1px solid var(--dk-hair); padding:1.2rem 0 1.6rem } .r-blk h3 { font-size:clamp(2.5rem,5vw,4.5rem); margin:.3rem 0 .6rem } .r-blk p { font:400 1.15rem/1.35 var(--serif); max-width:46ch; color:var(--dk-ink) }
.r-fig { margin:1rem 0 0 } .r-fig img { width:100%; height:auto; border-radius:var(--r); display:block }
@media (max-width:800px) { .rush-grid { grid-template-columns:1fr } }
.two-vid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:clamp(1rem,3vw,3rem) } @media (max-width:800px) { .two-vid { grid-template-columns:1fr } }
.demands-h { margin-top:clamp(3rem,6vw,6rem) } .demands { list-style:none; padding:0; margin:0; border-top:1px solid var(--dk-hair) }
.demands li { border-bottom:1px solid var(--dk-hair) } .demands summary { display:grid; grid-template-columns:3rem 1fr 2.75rem; align-items:center; gap:.5rem; min-height:56px; padding:.7rem 0; cursor:pointer; list-style:none } .demands summary::-webkit-details-marker { display:none }
.dm-t { font:400 clamp(1.15rem,2vw,1.6rem)/1.2 var(--serif,Georgia,serif); font-weight:400 } .dm-i { width:1rem; height:1rem; justify-self:center; border-right:2px solid currentColor; border-bottom:2px solid currentColor; transform:rotate(45deg) scale(.7); transition:transform .25s } details[open] .dm-i { transform:rotate(225deg) scale(.7) } .demands summary:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.demands details p { margin:0 0 1.1rem 3.5rem; max-width:62ch; color:var(--dk-mut); line-height:1.55; font-size:.98rem } .dm-intro { max-width:70ch; margin:.5rem 0 1.25rem } .cap a { color:var(--acc-t) }
.sc { all:unset; box-sizing:border-box; cursor:pointer; width:clamp(220px,26vw,340px); display:flex; flex-direction:column; gap:.5rem } .sc img { width:100%; aspect-ratio:16/9; object-fit:cover; border-radius:16px; border:2px solid transparent; transition:transform .4s var(--ease) } .sc:hover img { transform:scale(1.03) } .sc.on img { border-color:var(--acc) } .sc b { font-weight:400; font-size:1.5rem; line-height:1.05 } .sc:focus-visible img { outline:2px solid var(--acc) }
.n-list { list-style:none; padding:0; margin:2rem 0 0; border-top:1px solid var(--ink) } .n-item a:not(.cb) { display:grid; grid-template-columns:7rem 1fr 12rem; gap:1rem; align-items:baseline; padding:1.1rem 0; border-bottom:1px solid var(--hair); color:inherit; text-decoration:none; transition:padding .4s var(--ease), color .3s } .n-item a:not(.cb):hover { padding-left:1rem; color:var(--acc) } .n-t { font-size:clamp(1.4rem,2.6vw,2.3rem); line-height:1.05 }
.n-item { display:flex; align-items:center; gap:1rem; border-bottom:1px solid var(--hair) } .n-item a:not(.cb) { flex:1; border-bottom:0 !important }
@media (max-width:800px) { .n-item a:not(.cb) { grid-template-columns:1fr } .n-item { flex-direction:column; align-items:stretch; gap:.2rem; padding-bottom:.9rem } .n-item .cb { align-self:flex-start } }
.dir-bar { display:flex; flex-wrap:wrap; gap:.5rem; margin:1.5rem 0 }
.dir-q { flex:1 1 16rem; background:transparent; border:1px solid var(--ink); color:var(--ink); padding:.8rem 1.2rem; font:inherit; border-radius:99px; outline:none } .dir-q:focus-visible { border-color:var(--acc) }
.dir-list { list-style:none; padding:0; margin:0; border-top:1px solid var(--ink) } .dir-list a:not(.cb) { display:grid; grid-template-columns:12rem 1fr 14rem; gap:1rem; padding:.9rem 0; border-bottom:1px solid var(--hair); color:inherit; text-decoration:none; align-items:baseline; transition:padding .4s var(--ease), color .3s } .dir-list a:not(.cb):hover { padding-left:1rem; color:var(--acc) }
.dir-n { font:400 clamp(1.3rem,2.2vw,1.9rem)/1.1 var(--serif) } .dir-n small { display:block; font:400 .95rem/1.3 var(--sans); color:var(--mut); margin-top:.3rem } .can-t { margin-left:.8rem; color:var(--acc) } .dir-c { margin:1.2rem 0; color:var(--mut) }
@media (max-width:800px) { .dir-list a:not(.cb) { grid-template-columns:1fr; gap:.2rem } }
.ig-sec { margin-top:4rem } .ig-h { font-size:clamp(2.5rem,5vw,4.5rem); margin:0 0 .5rem }
.fig { margin:0 } .fig img { height:clamp(220px,34vw,420px); width:auto; border-radius:var(--r); display:block; background:#fff }
.tl { list-style:none; padding:0; margin:2rem 0 0; border-top:1px solid var(--ink) } .tl li { display:grid; grid-template-columns:12rem 1fr; gap:1.5rem; padding:1.3rem 0; border-bottom:1px solid var(--hair) } .tl p { margin:0; font:400 clamp(1.15rem,1.8vw,1.55rem)/1.3 var(--serif); max-width:60ch }
@media (max-width:800px) { .tl li { grid-template-columns:1fr; gap:.6rem } }
.vbg { position:relative; overflow:hidden; overflow:clip }
.vbg.dark, .vbg.dam { background:#0c0912; color:#efeae2; --ink:#efeae2; --bg:#0c0912; --hair:rgba(239,234,226,.35); --mut:#d4cdc0; --surface:rgba(0,0,0,.35); --dk-hair:rgba(239,234,226,.3); --dk-mut:#d4cdc0 }
.vbg > :not(.bgv):not(.bgv-rail) { position:relative; z-index:1 }
/* Defer wrappers render with display:contents once on, so their slotted roots miss the rule above and would paint under the bg clip; lift them too. */
.vbg > .defer.on > * { position:relative; z-index:1 }
.vbg.dark .btn:hover, .vbg.dark .chip:hover, .vbg.dam .btn:hover { color:#0c0912; background:#efeae2 }
.dam { padding-bottom:0 }
.dam .big { font-size:clamp(2.6rem,8vw,7rem); max-width:16ch; margin-bottom:1rem } .dam-l { max-width:62ch; color:#d4cdc0; line-height:1.55; margin:0 0 clamp(1.6rem,4vw,2.6rem) }
.tl .badge { align-self:start; justify-self:start; white-space:nowrap }
.dam :deep(.bgv-scrim) { background:rgba(0,0,0,.74) }
@media (max-width:700px) { .hero-in { padding-bottom:23rem } }
@media (max-width:800px) { .mapsec .ms-act { top:auto; bottom:1rem; height:auto } }
</style>
