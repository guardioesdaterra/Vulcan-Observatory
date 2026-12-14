<template>
  <div class="xp">
    
    <section v-for="id in order" :id="'xp-' + id" :key="id" class="xp-s" :aria-labelledby="'xp-h-' + id">
      <template v-if="id === 'regiao'">
        <div class="chap mono"><b>{{ num('regiao') }}</b><i /><span>{{ t(`A região`) }}</span></div>
        <h2 :id="'xp-h-' + id" class="display xp-h">{{ t(`Treze cidades, quem vive em cada uma`) }}</h2>
        <div class="fs-row" :class="(order.indexOf(id) + 0) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 0) % 7]" /></div>
        <ul v-if="pop" class="xp-bars">
          <li v-for="r in popRows" :key="r.city"><span>{{ cityLabel(r.city) }}</span><span class="xp-bar"><i :style="{ width: r.w + '%' }" /></span><b class="mono">{{ n(r.population) }}</b></li>
        </ul>
        <p v-else class="mono mut" role="status">{{ popDone ? t(`Dado indisponível no momento. Tente recarregar a página.`) : t(`Carregando…`) }}</p>
        <div class="fs-row" :class="(order.indexOf(id) + 1) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 1) % 7]" /></div>
        <p v-if="pop" class="mono xp-src">{{ t(`Fonte`) }}: <a :href="pop.source_url" target="_blank" rel="noopener">{{ pop.source }}</a> · {{ t(`coleta em`) }} {{ d(pop.fetched_at) }}</p>
        <ContributeBtn kind="noticia" :note="'Dado sobre a região'" :text="t('Sugerir fonte')" sm />
      </template>

      <template v-else-if="id === 'minerio'">
        <div class="chap mono"><b>{{ num('minerio') }}</b><i /><span>{{ t(`Direitos minerários`) }}</span></div>
        <h2 :id="'xp-h-' + id" class="display xp-h">{{ t(`O que se quer tirar do planalto`) }}</h2>
        <div class="fs-row" :class="(order.indexOf(id) + 0) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 0) % 7]" /></div>
        <p class="xp-lede">{{ t(`Processos da ANM por substância. Um processo pode listar mais de uma substância. Um processo é um direito ou pedido, não uma licença ambiental.`) }}</p>
        <MoreList v-if="subs.length" tag="ul" class="xp-bars" :n="6">
          <li v-for="r in subs" :key="r.name"><span>{{ r.name }}</span><span class="xp-bar"><i :style="{ width: r.w + '%' }" /></span><b class="mono">{{ n(r.n) }}</b></li>
        </MoreList>
        <p v-else class="mono mut" role="status">{{ procDone ? t(`Dado indisponível no momento. Tente recarregar a página.`) : t(`Carregando…`) }}</p>
        <div class="fs-row" :class="(order.indexOf(id) + 1) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 1) % 7]" /></div>
        <div v-if="water" class="xp-water">
          <b class="display">{{ n(water.total) }}</b>
          <p>{{ t(`processos com água mineral na lista. Por fase:`) }} <span v-for="(c, k) in water.phases" :key="k" class="mono">{{ k }} {{ n(c) }}; </span></p>
        </div>
        <p class="mono xp-src">{{ t(`Fonte`) }}: <a href="https://geo.anm.gov.br/arcgis/rest/services/SIGMINE/dados_anm/MapServer/0" target="_blank" rel="noopener">ANM/SIGMINE</a> · {{ t(`mesmo registro da seção abaixo`) }}</p>
        <NuxtLink to="/boatos" class="mun-open mono">{{ locale === 'en' ? 'Rumors and facts: who confirms, who disputes' : 'Boatos e fatos: quem confirma, quem contesta' }}</NuxtLink>
      </template>

      <template v-else-if="id === 'agua'">
        <div class="chap mono"><b>{{ num('agua') }}</b><i /><span>{{ t(`Reservatórios do Rio Grande`) }}</span></div>
        <h2 :id="'xp-h-' + id" class="display xp-h">{{ t(`O nível da água, dia a dia`) }}</h2>
        <div class="fs-row" :class="(order.indexOf(id) + 0) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 0) % 7]" /></div>
        <p class="xp-lede">{{ t(`Furnas e Caconde ficam na bacia do Rio Grande. O Rio Pardo, que nasce no planalto, deságua nele. O gráfico mostra a energia armazenada em cada reservatório, em porcentagem da capacidade, nos últimos 120 dias. O eixo vertical mostra só a faixa dos dados, indicada embaixo.`) }}</p>
        <div v-if="res" class="xp-res">
          <figure v-for="r in res.items" :key="r.reservoir">
            <figcaption><b class="display">{{ r.reservoir }}</b><span class="mono">{{ r.latest[1].toLocaleString(locale === 'en' ? 'en-GB' : 'pt-BR') }}% · {{ d(r.latest[0]) }}</span></figcaption>
            <svg viewBox="0 0 300 90" role="img" :aria-label="r.reservoir + ' ' + r.latest[1] + '%'" preserveAspectRatio="none">
              <path :d="line(r.series, rng(r.series))" fill="none" stroke="var(--acc)" stroke-width="2" vector-effect="non-scaling-stroke" />
              <line x1="0" y1="89" x2="300" y2="89" stroke="var(--hair)" /><line x1="0" y1="1" x2="300" y2="1" stroke="var(--hair)" stroke-dasharray="3 4" />
            </svg>
            <div class="mono xp-ax"><span>{{ d(r.series[0][0]) }}</span><span>{{ rng(r.series)[0] }}% - {{ rng(r.series)[1] }}%</span><span>{{ d(r.series.at(-1)[0]) }}</span></div>
          </figure>
        </div>
        <p v-else class="mono mut" role="status">{{ uniDone ? t(`Dado indisponível no momento. Tente recarregar a página.`) : t(`Carregando…`) }}</p>
        <div class="fs-row" :class="(order.indexOf(id) + 1) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 1) % 7]" /></div>
        <p v-if="res" class="mono xp-src">{{ t(`Fonte`) }}: <a :href="res.source_url" target="_blank" rel="noopener">{{ res.source }}</a> · {{ t(`coleta em`) }} {{ d(res.fetched_at) }}</p>
        <p class="xp-note">{{ t(`Sem dado público legível por máquina sobre nascentes, outorgas de água, licenças ambientais da SEMAD e dados do DMAE. Se você tem um, use o botão.`) }}</p>
        <NuxtLink to="/agua-em-numeros" class="mun-open mono">{{ t('Água em números: projetos e abastecimento') }}</NuxtLink>
        <ContributeBtn kind="noticia" note="Dado sobre água e nascentes" :text="t('Enviar dado sobre nascentes')" sm />
      </template>

      <template v-else-if="id === 'unidades'">
        <div class="chap mono"><b>{{ num('unidades') }}</b><i /><span>{{ t(`Áreas protegidas`) }}</span></div>
        <h2 :id="'xp-h-' + id" class="display xp-h">{{ t(`Unidades de conservação: registradas, em processo e propostas`) }}</h2>
        <div class="fs-row" :class="(order.indexOf(id) + 0) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 0) % 7]" /></div>
        <p class="xp-stats"><LiveStat :value="Number(liveEg?.protected_areas || 0)" :label="t(`áreas protegidas`)" :stale="liveStale" /></p>
        <p class="xp-lede">{{ t(`Cada área mostra se está registrada, em processo ou só proposta, com a base legal e a fonte. Propostas e recomendações são identificadas como tal e não valem como proteção.`) }}</p>
        <ProtectedAreas />
        <h3 class="display xp-h3">{{ t(`Cadastro nacional (CNUC)`) }}</h3>
        <VoGlassList variant="panel" tag="ul" v-if="uni" class="xp-list" :n="6">
          <li v-for="u in uni.items" :key="u.name"><b>{{ u.name }}</b><span class="mono">{{ u.sphere }} · {{ u.category }} · {{ u.year }} · {{ u.municipalities }}</span></li>
        </VoGlassList>
        <p v-else class="mono mut" role="status">{{ resDone ? t(`Dado indisponível no momento. Tente recarregar a página.`) : t(`Carregando…`) }}</p>
        <div class="fs-row" :class="(order.indexOf(id) + 1) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 1) % 7]" /></div>
        <p v-if="uni" class="mono xp-src">{{ t(`Fonte`) }}: <a :href="uni.source_url" target="_blank" rel="noopener">{{ uni.source }}</a> · {{ uni.note }}</p>
        <p class="xp-note">{{ t(`Lista do cadastro nacional, que pode não incluir áreas ainda não registradas nele.`) }} {{ t(`Segundo Neves et al. (2018), apenas uma pequena área do planalto é protegida pelo Jardim Botânico de Poços de Caldas, com espécies criticamente ameaçadas.`) }} <a href="#xp-bio" class="mono">{{ t(`Ver biodiversidade`) }}</a></p>
        <ContributeBtn kind="noticia" note="Área protegida" :text="t('Sugerir fonte')" sm />
      </template>

      <template v-else-if="id === 'bio'">
        <div class="chap mono"><b>{{ num('bio') }}</b><i /><span>{{ t(`Biodiversidade`) }}</span></div>
        <h2 :id="'xp-h-' + id" class="display xp-h">{{ t(`Espécies endêmicas e riqueza do planalto`) }}</h2>
        <div class="fs-row" :class="(order.indexOf(id) + 0) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 0) % 7]" /></div>
        <p class="xp-lede">{{ t(`Os números abaixo vêm de artigos científicos sobre o planalto, citados em cada item. Endêmica quer dizer que só foi registrada na área indicada.`) }}</p>
        <VoGlassList variant="panel" tag="ul" class="xp-facts" :n="6">
          <li v-for="f in BIO_FACTS" :key="f.big + f.ref"><b class="display">{{ locale === 'en' ? f.big.replace('.', ',') : f.big }}</b><p><span v-html="ital(locale === 'en' ? f.en : f.pt)" /> <a :href="'#ref-' + f.ref" class="mono">{{ refOf(f.ref).cite }}</a></p></li>
        </VoGlassList>
        <div class="xp-note" id="ayeaye-conservacao">
          <template v-if="locale === 'en'">
            <p><i>Pithecopus ayeaye</i> (formerly <i>Phyllomedusa ayeaye</i>) was described by Bertha Lutz in 1966 from Morro do Ferro, on the Poços de Caldas Plateau. Once treated as endemic to the plateau and Critically Endangered, it was listed as Least Concern (LC) in the IUCN assessment published in 2023. Its known range now includes the Espinhaço, Mantiqueira and Canastra ranges and Pedregulho, São Paulo; the assessment also recognizes <i>Phyllomedusa itacolomi</i> as a synonym. The Brazilian ICMBio assessment also lists LC and cites mining and farming pressures.</p>
            <p>This global category does not remove the local concern. Magalhães and colleagues identified a distinct evolutionary unit at Morro do Ferro, with very low genetic diversity, and found that protected areas do not adequately safeguard the species' diversity. Mining, fire and pollution are among the threats cited for the species. IFSULDEMINAS Campus Poços de Caldas has studied the local population under Mireile Reis dos Santos, with Rufford Foundation funding; the institute reported completing the second stage in 2022.</p>
          </template>
          <template v-else>
            <p>A <i>Pithecopus ayeaye</i> (antes <i>Phyllomedusa ayeaye</i>) foi descrita por Bertha Lutz em 1966 a partir de material do Morro do Ferro, no Planalto de Poços de Caldas. Por muito tempo foi tratada como endêmica do planalto e Criticamente Ameaçada. A avaliação global da IUCN publicada em 2023 passou a classificá-la como Menos Preocupante (LC). A distribuição conhecida inclui hoje as serras do Espinhaço, da Mantiqueira e da Canastra, além de Pedregulho (SP); a avaliação também reconhece <i>Phyllomedusa itacolomi</i> como sinônimo. A ficha brasileira do ICMBio também indica LC, mas cita a mineração e a agropecuária como pressões.</p>
            <p>A classificação global não elimina o risco local. Magalhães e colaboradores identificaram no Morro do Ferro uma unidade evolutiva distinta, com diversidade genética muito baixa, e concluíram que as unidades de conservação não protegem adequadamente a diversidade da espécie. Mineração, queimadas e poluição estão entre as ameaças citadas para a espécie. No IFSULDEMINAS Campus Poços de Caldas, a equipe da professora Mireile Reis dos Santos estudou a população local com apoio da Fundação Rufford; o instituto anunciou a conclusão da segunda fase em 2022.</p>
          </template>
          <p class="mono">
            <a href="https://doi.org/10.2307/1441130" target="_blank" rel="noopener">Lutz, 1966</a> ·
            <a href="https://www.iucnredlist.org/species/88417239/107296013" target="_blank" rel="noopener">IUCN, 2023</a> ·
            <a href="https://doi.org/10.37002/salve.ficha.21421" target="_blank" rel="noopener">ICMBio / SALVE</a> ·
            <a href="https://doi.org/10.1002/ece3.3261" target="_blank" rel="noopener">Magalhães et al., 2017</a> ·
            <a href="https://portal.pcs.ifsuldeminas.edu.br/noticias/4057" target="_blank" rel="noopener">IFSULDEMINAS, 2022</a>
          </p>
        </div>
        <h3 class="display xp-h3">{{ t(`O que os autores dizem sobre pressão e proteção`) }}</h3>
        <div class="fs-row" :class="(order.indexOf(id) + 1) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 1) % 7]" /></div>
        <MoreList tag="ul" class="xp-notes" :n="4">
          <li v-for="f in BIO_NOTES" :key="f.ref + f.pt.slice(0, 12)"><span><span v-html="ital(locale === 'en' ? f.en : f.pt)" /> <a :href="'#ref-' + f.ref" class="mono">{{ refOf(f.ref).cite }}</a></span></li>
        </MoreList>
        <FaunaFotos />
        <MoreList tag="ol" class="xp-refs" :n="5"><li v-for="r in BIO_REFS" :id="'ref-' + r.id" :key="r.id"><b>{{ r.cite }}.</b> {{ r.title }} <a :href="'https://doi.org/' + r.doi" target="_blank" rel="noopener" class="mono">doi:{{ r.doi }}</a></li></MoreList>
        <ContributeBtn kind="noticia" note="Estudo ou registro de biodiversidade" :text="t('Enviar um estudo ou registro')" sm />
      </template>

      <template v-else-if="id === 'prata'">
        <div class="chap mono"><b>{{ num('prata') }}</b><i /><span>{{ t(`Águas da Prata`) }}</span></div>
        <h2 :id="'xp-h-' + id" class="display xp-h">{{ t(`Águas da Prata: perfil para estudo da região`) }}</h2>
        <div class="fs-row" :class="(order.indexOf(id) + 0) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 0) % 7]" /></div>
        <p class="xp-lede">{{ t(`Águas da Prata (SP) fica na borda do Maciço Alcalino de Poços de Caldas. Este perfil reúne o que artigos científicos dizem sobre geologia, relevo, as fontes minerais e a conservação da Mata Atlântica. Este resumo não traz inventário biológico específico de Águas da Prata.`) }}</p>
        <h3 class="display xp-h3">{{ t(`Geologia e relevo`) }}</h3>
        <VoGlassList variant="panel" tag="ul" class="xp-facts" :n="6"><li v-for="f in PRATA_GEO" :key="f.big"><b class="display">{{ en(f.big!) }}</b><p>{{ pl(f) }} <RefLinks :refs="f.ref" /></p></li></VoGlassList>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in PRATA_GEO_NOTES" :key="f.pt.slice(0, 20)"><span>{{ pl(f) }} <RefLinks :refs="f.ref" /></span></li></MoreList>
        <h3 class="display xp-h3">{{ t(`As fontes minerais`) }}</h3>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in PRATA_HYDRO" :key="f.pt.slice(0, 20)"><span>{{ pl(f) }} <RefLinks :refs="f.ref" /></span></li></MoreList>
        <div class="fs-row" :class="(order.indexOf(id) + 1) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 1) % 7]" /></div>
        <h3 class="display xp-h3">{{ t(`Mata Atlântica, mata ripária e geoconservação`) }}</h3>
        <VoGlassList variant="panel" tag="ul" class="xp-facts" :n="6"><li v-for="f in PRATA_CONS" :key="f.big"><b class="display">{{ en(f.big!) }}</b><p>{{ pl(f) }} <RefLinks :refs="f.ref" /></p></li></VoGlassList>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in PRATA_CONS_NOTES" :key="f.pt.slice(0, 20)"><span>{{ pl(f) }} <RefLinks :refs="f.ref" /></span></li></MoreList>
        <MoreList tag="ol" class="xp-refs" :n="5"><li v-for="r in PRATA_REFS" :id="'ref-' + r.id" :key="r.id"><b>{{ r.cite }}.</b> {{ r.title }} <a :href="'https://doi.org/' + r.doi" target="_blank" rel="noopener" class="mono">doi:{{ r.doi }}</a></li></MoreList>
        <ContributeBtn kind="noticia" city="Águas da Prata" note="Estudo sobre Águas da Prata" :text="t('Enviar um estudo ou registro')" sm />
      </template>

      <template v-else-if="id === 'municipios'">
        <div class="chap mono"><b>{{ num('municipios') }}</b><i /><span>{{ t(`Por município`) }}</span></div>
        <h2 :id="'xp-h-' + id" class="display xp-h">{{ t(`O que se sabe, cidade por cidade`) }}</h2>
        <div class="fs-row" :class="(order.indexOf(id) + 0) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 0) % 7]" /></div>
        <p class="xp-lede">{{ t(`Geologia, rios e vida de cada um dos treze municípios. "Sem estudo municipal específico" quer dizer que a revisão em que nos baseamos não achou um. Isso não prova que não exista. Cada cidade tem uma página própria com notícias, Câmara, fotos, biodiversidade, cultura e áreas protegidas.`) }}</p>
        <VoGlassList variant="panel" tag="ul" class="xp-facts" :n="6"><li v-for="f in MUN_MASSIF" :key="f.big"><b class="display">{{ en2(f.big!) }}</b><p>{{ pl(f) }} <RefLinks :refs="f.ref" /></p></li></VoGlassList>
        <MoreList tag="div" class="xp-mun" :n="4">
          <article v-for="r in MUN_ROWS" :key="r.city" :class="{ gap: !r.geo }">
            <h3 class="display">{{ cityLabel(r.city) }}</h3>
            <template v-if="r.geo && r.hid"><p><b class="mono">{{ t('Geologia') }}</b> {{ pl(r.geo) }} <RefLinks :refs="r.geo.ref!" /></p><p><b class="mono">{{ t('Hidrografia') }}</b> {{ pl(r.hid) }} <RefLinks :refs="r.hid.ref!" /></p></template>
            <p v-else class="mut">{{ t('Sem estudo municipal específico encontrado na revisão.') }}</p>
            <NuxtLink :to="'/municipio/' + munSlug(r.city)" class="mun-open mono">{{ t('Abrir a página da cidade') }}</NuxtLink>
            <ContributeBtn kind="noticia" :city="r.city === 'Ibitiúra de Minas' ? 'Ibitiura de Minas' : r.city" :note="'Estudo sobre ' + cityLabel(r.city)" :text="t('Enviar um estudo')" sm />
          </article>
        </MoreList>
        <h3 id="xp-municipios-biota" class="display xp-h3">{{ t(`Flora e fauna documentadas`) }}</h3>
        <div class="fs-row" :class="(order.indexOf(id) + 1) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 1) % 7]" /></div>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in MUN_BIOTA" :key="f.pt.slice(0, 20)"><span><span v-html="ital(pl(f))" /> <RefLinks :refs="f.ref" /></span></li></MoreList>
        <MoreList tag="ol" class="xp-refs" :n="5"><li v-for="r in MUN_REFS" :id="'ref-' + r.id" :key="r.id"><b>{{ r.cite }}.</b> {{ r.title }} <a :href="'https://doi.org/' + r.doi" target="_blank" rel="noopener" class="mono">doi:{{ r.doi }}</a></li></MoreList>
      </template>

      <template v-else-if="id === 'clima'">
        <div class="chap mono"><b>{{ num('clima') }}</b><i /><span>{{ t(`Clima`) }}</span></div>
        <h2 :id="'xp-h-' + id" class="display xp-h">{{ t(`Chuva média por mês no planalto`) }}</h2>
        <div class="fs-row" :class="(order.indexOf(id) + 0) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 0) % 7]" /></div>
        <p class="xp-lede">{{ t(`Dado modelado por satélite e reanálise para um ponto no planalto, não de estação meteorológica. Média dos últimos dez anos completos.`) }}</p>
        <div v-if="clim" class="xp-rain" role="img" :aria-label="t('Chuva média por mês')">
          <div v-for="m in clim" :key="m.m" class="xp-col"><i :style="{ height: (m.r / maxR) * 100 + '%' }" /><b class="mono">{{ m.r.toFixed(1) }}</b><span class="mono">{{ MES[m.m] }}</span></div>
        </div>
        <p v-else class="mono mut" role="status">{{ climDone ? t(`Dado indisponível no momento. Tente recarregar a página.`) : t(`Carregando…`) }}</p>
        <p v-if="climRaw" class="mono xp-src">{{ t(`Fonte`) }}: <a :href="climRaw.source_url" target="_blank" rel="noopener">{{ climRaw.source }}</a> · {{ t(`mm por dia`) }}</p>
        <h3 class="display xp-h3">{{ cl('annualH') }}</h3>
        <p class="xp-lede">{{ cl('annualP') }}</p>
        <div class="xp-yr" role="img" :aria-label="cl('annualH')">
          <div v-for="r in CLIMA_ANNUAL" :key="r.y" class="xp-ycol" :class="{ wet: r.mm > CLIMA_MEAN * 1.3, dry: r.mm < CLIMA_MEAN * 0.7 }" :title="r.y + ': ' + n(r.mm) + ' mm'"><i :style="{ height: 'calc((100% - 3.7rem) * ' + r.mm / maxY + ')' }" /><b class="mono">{{ n(Math.round(r.mm)) }}</b><span class="mono">{{ String(r.y).slice(2) }}</span></div>
          <u class="xp-mean" :style="{ bottom: 'calc(3.7rem + (100% - 3.7rem) * ' + CLIMA_MEAN / maxY + ')' }"><span class="mono">{{ n(CLIMA_MEAN) }}</span></u>
        </div>
        <p class="mono xp-src">{{ cl('annualSrc') }}: <a href="#ref-andrade">Andrade et al., 2021</a></p>
        <div class="fs-row" :class="(order.indexOf(id) + 1) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 1) % 7]" /></div>
        <h3 class="display xp-h3">{{ cl('factsH') }}</h3>
        <VoGlassList variant="panel" tag="ul" class="xp-facts" :n="6"><li v-for="f in CLIMA_FACTS" :key="f.big!.pt"><b class="display">{{ f.big![locale] }}</b><p>{{ pl(f) }} <CRefLinks :refs="f.ref" /></p></li></VoGlassList>
        <h3 class="display xp-h3">{{ cl('nino') }}</h3>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in CLIMA_NINO" :key="f.pt.slice(0, 24)"><span>{{ pl(f) }} <CRefLinks :refs="f.ref" /></span></li></MoreList>
        <h3 class="display xp-h3">{{ cl('flood') }}</h3>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in CLIMA_FLOOD" :key="f.pt.slice(0, 24)"><span>{{ pl(f) }} <CRefLinks :refs="f.ref" /></span></li></MoreList>
        <h3 class="display xp-h3">{{ cl('prata') }}</h3>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in CLIMA_PRATA" :key="f.pt.slice(0, 24)"><span>{{ pl(f) }} <CRefLinks :refs="f.ref" /></span></li></MoreList>
        <ContributeBtn kind="noticia" city="Águas da Prata" note="Registro de enchente em Águas da Prata" :text="t('Enviar um estudo ou registro')" sm />
        <h3 class="display xp-h3">{{ cl('dry') }}</h3>
        <div class="fs-row" :class="(order.indexOf(id) + 2) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 2) % 7]" /></div>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in CLIMA_DRY" :key="f.pt.slice(0, 24)"><span>{{ pl(f) }} <CRefLinks :refs="f.ref" /></span></li></MoreList>
        <h3 class="display xp-h3">{{ cl('caldas') }}</h3>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in CLIMA_CALDAS" :key="f.pt.slice(0, 24)"><span>{{ pl(f) }} <CRefLinks :refs="f.ref" /></span></li></MoreList>
        <ContributeBtn kind="noticia" city="Caldas" note="Estudo sobre água, solo e produção agrícola em Caldas" :text="t('Enviar um estudo ou registro')" sm />
        <h3 id="xp-clima-cop" class="display xp-h3">{{ cl('cop') }}</h3>
        <MoreList tag="ul" class="xp-notes" :n="4"><li v-for="f in CLIMA_COP" :key="f.pt.slice(0, 24)"><span>{{ pl(f) }} <CRefLinks :refs="f.ref" /></span></li></MoreList>
        <figure class="xp-fig"><img :src="base + 'img/cop31-uganda-pavilion.webp'" width="1000" height="719" loading="lazy" decoding="async" :alt="t('Grupo de pessoas posando com exemplares do livro Digging Holes in Tomorrow diante de uma tela com o cartaz do lançamento, no Pavilhão de Uganda.')" /><figcaption>{{ t('Sessão presencial no Pavilhão de Uganda, COP31, Antalya. Foto fornecida por Tupã Levi.') }}</figcaption></figure>
        <h4 class="display xp-h4">{{ CLIMA_COP_TXT.h[locale] }}</h4>
        <p class="xp-note">{{ CLIMA_COP_TXT.p[locale] }}</p>
        <div class="fs-row" :class="(order.indexOf(id) + 3) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 3) % 7]" /></div>
        <div v-for="ss in CLIMA_COP_SESSIONS" :key="ss.id" class="xp-sess">
          <h5 class="mono">{{ ss.title[locale] }}</h5>
          <MoreList tag="ul" class="xp-ppl" :n="4"><li v-for="q in ss.people" :key="q.name"><b><a v-if="q.url" :href="q.url" target="_blank" rel="noopener">{{ q.name }}</a><template v-else>{{ q.name }}</template></b><span>{{ q[locale] }}<em v-if="q.src" class="mono"> · {{ q.src }}</em></span></li></MoreList>
        </div>
        <ContributeBtn kind="noticia" note="Registro sobre o Observatório do Vulcão na COP31" :text="t('Enviar um estudo ou registro')" sm />
        <h3 class="display xp-h3">{{ cl('watch') }}</h3>
        <p class="xp-note">{{ cl('watchP') }} <a href="https://painelalertas.cemaden.gov.br/" target="_blank" rel="noopener" class="mono">CEMADEN</a> <a href="https://www.gov.br/inpe/pt-br/assuntos/ultimas-noticias/painel-el-nino-2026-2027-sexto-boletim-sobre-o-monitoramento-do-fenomeno-no-brasil-e-publicado/" target="_blank" rel="noopener" class="mono">INPE</a></p>
        <h3 class="display xp-h3">{{ cl('refsH') }}</h3>
        <MoreList tag="ol" class="xp-refs" :n="5"><li v-for="r in CLIMA_REFS" :id="'ref-' + r.id" :key="r.id"><b>{{ r.cite }}.</b> {{ r.title }} <a v-if="r.url" :href="r.url" target="_blank" rel="noopener" class="mono">{{ r.url.replace(/^https?:\/\//, '').slice(0, 48) }}</a></li></MoreList>
        <ContributeBtn kind="noticia" note="Dado sobre clima e desastres" :text="cl('contrib')" sm />
      </template>
      <div class="fs-row" :class="(order.indexOf(id) + 1) % 2 ? 'fs-l' : 'fs-r'"><FaunaSil :id="SPC[(5 * order.indexOf(id) + 4) % 7]" /></div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { BIO_FACTS, BIO_NOTES, BIO_REFS } from '~/content/bio'
import { MUN_BIOTA, MUN_MASSIF, MUN_REFS, MUN_ROWS, munSlug } from '~/content/municipios'
import { CLIMA_ANNUAL, CLIMA_CALDAS, CLIMA_COP, CLIMA_COP_SESSIONS, CLIMA_COP_TXT, CLIMA_DRY, CLIMA_FACTS, CLIMA_FLOOD, CLIMA_MEAN, CLIMA_NINO, CLIMA_PRATA, CLIMA_REFS, CLIMA_TXT } from '~/content/clima'
import { PRATA_CONS, PRATA_CONS_NOTES, PRATA_GEO, PRATA_GEO_NOTES, PRATA_HYDRO, PRATA_REFS } from '~/content/prata'
const en2 = (b: string) => (locale.value === 'en' ? b.replace(/(\d),(\d)/g, '$1.$2').replace(' e ', ' and ').replace('Maior', 'Largest').replace('Segundo', 'Second') : b)
const SCI = ['Bokermannohyla vulcaniae', 'Scinax caldarum', 'Scinax ranki', 'Proceratophrys palustris', 'Tropicoporus drechsleri', 'Eucalyptus']
const ital = (x: string) => SCI.reduce((a, n) => a.split(n).join('<em>' + n + '</em>'), x.replace(/&/g, '&amp;').replace(/</g, '&lt;'))
const pl = (f: { pt: string; en: string }) => (locale.value === 'en' ? f.en : f.pt)
const en = (b: string) => (locale.value === 'en' ? b.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\.(\d{3})/g, '$1,$2').replace(' e ', ' and ') : b)
const RefLinks = defineComponent({ props: { refs: { type: [String, Array], required: true } }, setup: (p) => () => h('span', {}, ((Array.isArray(p.refs) ? p.refs : [p.refs]) as string[]).flatMap((id: string, i: number) => [i ? ' ' : '', h('a', { href: '#ref-' + id, class: 'mono' }, [...PRATA_REFS, ...MUN_REFS].find((r) => r.id === id)?.cite)])) })
const cl = (k: string) => CLIMA_TXT[k][locale.value]
const maxY = Math.max(...CLIMA_ANNUAL.map((r) => r.mm))
const CRefLinks = defineComponent({ props: { refs: { type: [String, Array], required: true } }, setup: (p) => () => h("span", {}, ((Array.isArray(p.refs) ? p.refs : [p.refs]) as string[]).flatMap((id: string, i: number) => { const r = CLIMA_REFS.find((x) => x.id === id); return [i ? ' ' : '', r?.url ? h('a', { href: r.url, target: '_blank', rel: 'noopener', class: 'mono', title: r.title }, r.cite) : h('a', { href: '#ref-' + id, class: 'mono', title: r?.title }, r?.cite)] })) })
const refOf = (id: string) => BIO_REFS.find((r) => r.id === id)!
const props = defineProps<{ order?: string[] }>()
const hash = computed(() => useRoute().hash)
const EXTRA = [{ id: 'processos', l: 'Processos minerários' }, { id: 'filme', l: 'O filme' }, { id: 'dir', l: 'Diretório' }]
const SPC = ['puma', 'graxaim', 'sagui', 'perereca', 'scinax', 'libelula', 'vespa']
const order = computed(() => props.order ?? ['regiao', 'municipios', 'unidades', 'bio', 'agua', 'prata', 'clima', 'minerio'])
const { live: liveEg, stale: liveStale } = useLiveEg()
const NAME: Record<string, string> = { regiao: 'A região', minerio: 'Direitos minerários', agua: 'Reservatórios do Rio Grande', unidades: 'Áreas protegidas', bio: 'Biodiversidade', prata: 'Águas da Prata', municipios: 'Por município', clima: 'Clima' }
const num = (id: string) => String(order.value.indexOf(id) + 1).padStart(2, '0')
const { data: proc, status: procStatus } = useEgProcesses()
const procDone = computed(() => procStatus.value === 'success' || procStatus.value === 'error')
const subs = computed(() => { const c: Record<string, number> = {}; for (const r of proc.value) for (const x of String(r[2]).split(/[;,]/)) { const k = x.trim(); if (k && k !== 'DADO NÃO CADASTRADO') c[k] = (c[k] || 0) + 1 } const it = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10); const mx = it[0]?.[1] || 1; return it.map(([name, n]) => ({ name: name.charAt(0) + name.slice(1).toLowerCase(), n, w: Math.max(1.5, (n / mx) * 100) })) })
const water = computed(() => { const w = proc.value.filter((r) => String(r[2]).includes('ÁGUA MINERAL')); if (!w.length) return null; const phases: Record<string, number> = {}; for (const r of w) phases[r[3]] = (phases[r[3]] || 0) + 1; return { total: w.length, phases } })
const { t, locale } = useLocale()
const base = useRuntimeConfig().app.baseURL
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const popDone = ref(false), resDone = ref(false), uniDone = ref(false), climDone = ref(false)
const pop = shallowRef<any>(null), res = shallowRef<any>(null), uni = shallowRef<any>(null), climRaw = shallowRef<any>(null)
const n = (x: number) => x.toLocaleString(locale.value === 'en' ? 'en-GB' : 'pt-BR')
const d = (s: string) => new Date(s.length === 10 ? s + 'T12:00:00' : s).toLocaleDateString(locale.value === 'en' ? 'en-GB' : 'pt-BR')
const popRows = computed(() => { const it = [...(pop.value?.items ?? [])].sort((a, b) => b.population - a.population); const mx = it[0]?.population || 1; return it.map((r) => ({ ...r, w: Math.max(1.5, (r.population / mx) * 100) })) })
const rng = (s: [string, number][]) => { const v = s.map((p) => p[1]); return [Math.max(0, Math.floor(Math.min(...v) / 5) * 5 - 5), Math.min(100, Math.ceil(Math.max(...v) / 5) * 5 + 5)] }
const line = (s: [string, number][], r: number[]) => s.map((p, i) => `${i ? 'L' : 'M'}${((i / (s.length - 1)) * 300).toFixed(1)} ${(89 - ((p[1] - r[0]) / (r[1] - r[0])) * 88).toFixed(1)}`).join('')
const clim = computed(() => {
  if (!climRaw.value) return null
  const acc = Array.from({ length: 12 }, () => [0, 0])
  for (const r of climRaw.value.items) { const m = +r.ym.slice(4) - 1; if (r.rain_mm_day >= 0) { acc[m][0] += r.rain_mm_day; acc[m][1]++ } }
  return acc.map((a, m) => ({ m, r: a[1] ? a[0] / a[1] : 0 }))
})
const maxR = computed(() => Math.max(1, ...(clim.value ?? []).map((x) => x.r)))
onMounted(() => {
  const controller = new AbortController()
  const load = async (file: string, data: Ref<any>, done: Ref<boolean>) => {
    try { const value = await $fetch(base + 'data/explorar/' + file + '.json', { signal: controller.signal, timeout: 12_000, retry: 0 }); if (!controller.signal.aborted) data.value = value }
    catch { /* the matching panel shows its existing unavailable message */ }
    finally { if (!controller.signal.aborted) done.value = true }
  }
  void load('populacao', pop, popDone)
  void load('reservatorios', res, resDone)
  void load('unidades', uni, uniDone)
  void load('clima', climRaw, climDone)
  onBeforeUnmount(() => controller.abort())
})
</script>

<style scoped>
.mun-open { display:inline-flex; align-items:center; min-height:44px; margin-right:.8rem; color:var(--acc-t) !important; font-size:.75rem !important; letter-spacing:.06em; text-transform:uppercase; text-decoration:none }
.xp-idx { display:flex; flex-wrap:wrap; gap:.5rem; margin:1.5rem 0 0 } .xp-idx a { min-height:44px; display:inline-flex; align-items:center; padding:0 1rem; border:1px solid var(--hair); border-radius:99px; text-decoration:none; color:var(--ink); font-size:.75rem }
.xp-idx a:hover, .xp-idx a[aria-current] { border-color:var(--acc) }
.xp-water { display:flex; gap:1.2rem; align-items:baseline; margin:1.2rem 0; flex-wrap:wrap } .xp-water b { font-size:3rem; font-weight:400 } .xp-water p { margin:0; max-width:50ch; color:var(--mut) }
.xp-facts { list-style:none; margin:1.6rem 0; padding:0; display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr)); gap:1.6rem 2rem } .xp-facts li { border-top:1px solid var(--hair); padding-top:.8rem } .xp-facts b { font-size:clamp(2.6rem,5vw,4rem); font-weight:400; line-height:1; color:var(--acc-t); display:block } .xp-facts p { margin:.4rem 0 0; font-size:.95rem } .xp-facts a, .xp-notes a { color:var(--acc-t); font-size:.72rem; white-space:nowrap }
.xp-h3 { font-size:clamp(1.4rem,2.6vw,2rem); font-weight:400; margin:2.4rem 0 .6rem } .xp-notes { margin:0; padding-left:1.1rem; display:grid; gap:.7rem; max-width:75ch } .xp-refs { margin:1.2rem 0; padding-left:1.4rem; font-size:.8rem; color:var(--mut); display:grid; gap:.6rem; max-width:90ch } .xp-refs a { color:var(--acc-t); word-break:break-all }
.xp-mun { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr)); gap:1px; background:var(--hair); border:1px solid var(--hair); margin:1.6rem 0 } .xp-mun article { background:var(--bg); padding:1.2rem 1.2rem 1rem } .xp-mun h3 { font-size:1.6rem; font-weight:400; margin:0 0 .6rem } .xp-mun p { margin:.4rem 0; font-size:.92rem } .xp-mun p b { display:block; font-size:.68rem; color:var(--mut); text-transform:uppercase; letter-spacing:.06em } .xp-mun .gap p { color:var(--mut) } .xp-mun a { color:var(--acc-t); font-size:.72rem }
.xp-s { margin-top:clamp(3rem,7vw,6rem); padding-top:2rem; border-top:1px solid var(--hair) }
.xp-h { font-size:clamp(2rem,5vw,4rem); line-height:1.02; margin:0 0 1rem; max-width:20ch }
.xp-lede, .xp-note, .xp-src { color:var(--mut); max-width:70ch; margin:.4rem 0 }
.xp-src a { color:var(--acc-t) }
.xp-note { font-size:.9rem; margin-bottom:.9rem }
.xp-bars { list-style:none; margin:1.2rem 0; padding:0; display:grid; gap:.5rem }
.xp-bars li { display:grid; grid-template-columns:minmax(min(100%,7rem),12rem) 1fr 6rem; gap:1rem; align-items:center; font-size:.95rem }
.xp-bar { display:block; height:.7rem; background:var(--hair); border-radius:99px; overflow:hidden } .xp-bar i { display:block; height:100%; background:var(--acc); border-radius:99px }
.xp-bars b { text-align:right; font-weight:600 }
.xp-res { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr)); gap:2rem; margin:1.4rem 0 }
.xp-res figure { margin:0 } .xp-res figcaption { display:flex; justify-content:space-between; align-items:baseline; gap:1rem; margin-bottom:.4rem } .xp-res figcaption b { font-size:1.8rem; font-weight:400 }
.xp-res svg { width:100%; height:7rem; display:block }
.xp-ax { display:flex; justify-content:space-between; color:var(--mut); font-size:.7rem }
.xp-list { list-style:none; margin:1.2rem 0; padding:0 } .xp-list li { display:grid; gap:.2rem; padding:.9rem 0; border-top:1px solid var(--hair) } .xp-list span { color:var(--mut); font-size:.78rem }
.xp-rain { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); gap:.25rem; align-items:end; height:14rem; margin:1.6rem 0 1rem }
.xp-col { display:flex; flex-direction:column; justify-content:flex-end; align-items:center; height:100%; gap:.25rem } .xp-col i { display:block; width:100%; background:var(--acc); border-radius:4px 4px 0 0; min-height:2px } .xp-col b { font-size:.7rem; font-weight:500 } .xp-col span { font-size:.7rem; color:var(--mut) }
.xp-h4 { font-size:1.15rem; font-weight:400; margin:1.6rem 0 .3rem } .xp-sess { margin:1.2rem 0 } .xp-sess h5 { font-size:.72rem; font-weight:500; margin:0 0 .4rem; color:var(--mut); text-transform:uppercase; letter-spacing:.05em }
.xp-ppl { list-style:none; margin:0; padding:0 } .xp-ppl li { display:grid; gap:.1rem; padding:.7rem 0; border-top:1px solid var(--hair) } .xp-ppl b { font-weight:600 } .xp-ppl a { color:var(--acc-t) } .xp-ppl span { color:var(--mut); font-size:.88rem } .xp-ppl em { font-style:normal; font-size:.7rem }
.xp-yr { position:relative; display:grid; grid-template-columns:repeat(16,minmax(0,1fr)); gap:.2rem; align-items:end; height:15rem; margin:1.6rem 0 1rem }
.xp-ycol { display:flex; flex-direction:column; justify-content:flex-end; align-items:center; height:100%; gap:.25rem } .xp-ycol i { display:block; width:100%; background:var(--acc); border-radius:3px 3px 0 0; min-height:2px; opacity:.55 } .xp-ycol.wet i, .xp-ycol.dry i { opacity:1 } .xp-ycol.dry i { background:var(--ink) }
.xp-ycol b { font-size:.58rem; font-weight:500; writing-mode:vertical-rl; transform:rotate(180deg); color:var(--mut); height:2.2rem } .xp-ycol span { font-size:.62rem; color:var(--mut); height:1rem }
.xp-mean { position:absolute; left:0; right:0; border-top:1px dashed var(--mut); text-decoration:none; pointer-events:none } .xp-mean span { position:absolute; right:0; top:-1.1rem; font-size:.62rem; color:var(--mut); background:var(--bg); padding:0 .3rem }
.xp-facts a, .xp-notes a, .xp-mun a, .xp-src a { white-space:normal; overflow-wrap:anywhere }
.xp-fig { margin:1.6rem 0; max-width:56rem } .xp-fig img { display:block; width:100%; height:auto; aspect-ratio:1000/719; object-fit:cover; background:var(--hair) } .xp-fig figcaption { margin-top:.5rem; font-size:.78rem; color:var(--mut); line-height:1.45 }
@media (max-width:640px) {
.xp-h { text-align:left }
.xp-facts { gap:0; margin:1.2rem 0 } .xp-facts li { padding:1.3rem 0 1.4rem; text-align:center } .xp-facts b { font-size:clamp(2.3rem,12vw,3rem); line-height:1.05 } .xp-facts p { max-width:32ch; margin:.6rem auto 0; font-size:.95rem; line-height:1.5 } .xp-facts li > a { display:inline-flex; align-items:center; min-height:44px; margin-top:.2rem; line-height:1.3; font-size:.7rem; letter-spacing:.04em; text-transform:uppercase; max-width:30ch; text-align:center; justify-content:center; gap:.35rem }
.xp-water { flex-direction:column; align-items:center; text-align:center; gap:.4rem } .xp-water b { font-size:2.6rem } .xp-water p { max-width:32ch }
.xp-notes { padding-left:1rem; gap:1.1rem } .xp-notes li { line-height:1.55 } .xp-notes a { display:inline-flex; align-items:center; gap:.35rem; min-height:44px; font-size:.7rem; letter-spacing:.04em; text-transform:uppercase }
.xp-bars li { grid-template-columns:1fr auto; gap:.3rem .8rem } .xp-bars li .xp-bar { grid-column:1 / -1; grid-row:2 } .xp-bars li > b { grid-row:1; grid-column:2 }
.xp-src, .xp-note { font-size:.8rem; line-height:1.5 } .xp-src a { display:inline-block; padding:.8rem 0; line-height:1.4 }
.xp-res figcaption { flex-direction:column; align-items:center; text-align:center; gap:.1rem }
.xp-ax { font-size:.62rem }
.xp-yr { gap:.12rem } .xp-ycol b { font-size:.52rem } .xp-ycol span { font-size:.55rem }
.xp-rain { gap:.15rem } .xp-col b, .xp-col span { font-size:.6rem }
.xp-mun article { padding:1.2rem 1rem } .xp-mun a { display:inline-flex; align-items:center; min-height:44px }
.xp-refs { padding-left:1.1rem; font-size:.78rem } .xp-refs a { word-break:normal; overflow-wrap:anywhere; display:inline-block; padding:.2rem 0 }
.xp-h3, .xp-h4 { margin-top:2.2rem }
.xp-ppl li { padding:.9rem 0 } .xp-ppl a { display:inline-flex; min-height:44px; align-items:center }
.xp-sess h5 { line-height:1.4; margin-top:1.8rem }
}
@media (min-width:641px) and (max-width:900px) { .xp-facts { grid-template-columns:repeat(2,1fr) } .xp-facts li { text-align:left } }
@media (max-width:600px) { .xp-bars li { grid-template-columns:1fr 5rem } .xp-bar { grid-column:1 / -1; order:3 } }
.xp-stats { display:flex; flex-wrap:wrap; gap:.5rem; margin:.8rem 0 0 }
@media (max-width:480px) {
  .xp-s .chap { gap:.5rem }
  .xp-s .chap i { flex:0 1 2rem }
  .xp-s .chap span { min-width:0; overflow-wrap:anywhere }
}
</style>
