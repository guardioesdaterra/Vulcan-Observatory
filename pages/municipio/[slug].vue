<template>
  <main class="mp">
    <PageHead :kicker="t('Município')" :title="doc?.name ?? name" :lede="lede" />
    <div class="fs-row fs-pg fs-r"><FaunaSil id="libelula" /></div>
    <div class="mp-cap" :class="{ on: stuck }" aria-hidden="true" />
    <nav ref="navEl" class="mp-nav" :aria-label="t('Seções desta cidade')">
      <NuxtLink to="/explorar#xp-municipios" class="mono mp-back">{{ t('Por município') }}</NuxtLink>
      <a v-for="s in sections" :key="s.id" :href="'#' + s.id" class="mono" :class="{ on: active === s.id }" :aria-current="active === s.id ? 'location' : undefined" @click.prevent="go(s.id)">{{ t(s.l) }}</a>
    </nav>

    <p class="mp-like"><VoLike kind="profile" :id="'municipio:' + slug" :label="t('Curtir esta cidade')" /><span class="mono">{{ t('Curtir esta cidade') }}</span></p>

    <p v-if="pending" class="mono mut" role="status">{{ t('Carregando…') }}</p>
    <p v-else-if="!doc" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>

    <template v-else>
      <section id="mp-resumo" class="mp-s" aria-labelledby="mp-h-resumo">
        <div class="chap mono"><b>01</b><i /><span>{{ t('Resumo') }}</span></div>
        <h2 id="mp-h-resumo" class="display mp-h">{{ t('Quem é a cidade, em números e em texto') }}</h2>
        <ul class="mp-facts">
          <li v-if="B.ibge?.population"><b class="display">{{ n(B.ibge.population.value) }}</b><p>{{ t('habitantes no Censo') }} {{ B.ibge.population.year }} <a :href="B.ibge.url" target="_blank" rel="noopener" class="mono">IBGE</a></p></li>
          <li v-if="B.ibge?.estimate"><b class="display">{{ n(B.ibge.estimate.value) }}</b><p>{{ t('habitantes, estimativa de') }} {{ B.ibge.estimate.year }} <a :href="B.ibge.estimate_url" target="_blank" rel="noopener" class="mono">IBGE</a></p></li>
          <li v-if="B.ibge?.area_km2"><b class="display">{{ n(Math.round(B.ibge.area_km2.value)) }} km²</b><p>{{ t('área do município') }} ({{ B.ibge.area_km2.year }}) <a :href="B.ibge.url" target="_blank" rel="noopener" class="mono">IBGE</a></p></li>
          <li v-if="B.ibge?.density"><b class="display">{{ n(Math.round(B.ibge.density.value * 10) / 10) }}</b><p>{{ t('habitantes por km²') }} ({{ B.ibge.density.year }}) <a :href="B.ibge.url" target="_blank" rel="noopener" class="mono">IBGE</a></p></li>
          <li v-if="!B.ibge?.population && B.wikidata?.population"><b class="display">{{ n(B.wikidata.population.value) }}</b><p>{{ t('habitantes') }} ({{ B.wikidata.population.year }}) <a :href="B.wikidata.url" target="_blank" rel="noopener" class="mono">Wikidata</a></p></li>
          <li v-if="!B.ibge?.area_km2 && B.wikidata?.area_km2"><b class="display">{{ n(Math.round(B.wikidata.area_km2)) }} km²</b><p>{{ t('área do município') }} <a :href="B.wikidata.url" target="_blank" rel="noopener" class="mono">Wikidata</a></p></li>
          <li v-if="B.wikidata?.elevation_m"><b class="display">{{ n(Math.round(B.wikidata.elevation_m)) }} m</b><p>{{ t('altitude registrada') }} <a :href="B.wikidata.url" target="_blank" rel="noopener" class="mono">Wikidata</a></p></li>
          <li v-if="B.inat"><b class="display">{{ n(B.inat.species_total) }}</b><p>{{ t('espécies com registro confirmado no iNaturalist') }} <a :href="B.inat.species_url" target="_blank" rel="noopener" class="mono">iNaturalist</a></p></li>
        </ul>
        <InmetAlerts variant="city" :city="doc.name" />
        <template v-if="B.wikipedia">
          <p class="mp-extract">{{ locale === 'en' && B.wikipedia.en ? B.wikipedia.en.extract : B.wikipedia.extract }}</p>
          <p class="mono mp-src">{{ t('Fonte') }}: <a :href="locale === 'en' && B.wikipedia.en ? B.wikipedia.en.url : B.wikipedia.url" target="_blank" rel="noopener">Wikipédia</a> · {{ B.wikipedia.license }} · {{ t('última edição do artigo') }} {{ d(B.wikipedia.revised) }} · {{ t('coletado em') }} {{ d(B.wikipedia.fetched_at) }}</p>
        </template>
        <template v-if="B.wikisections?.items?.length">
          <h3 class="display mp-h3">{{ t('Do artigo da Wikipédia') }}</h3>
          <VoGlassList :n="3">
            <li v-for="x in B.wikisections.items" :key="x.url"><b>{{ x.title }}</b><span class="mp-sub">{{ x.text }}</span><figure v-if="x.photo" class="mp-sph"><a :href="x.photo.page" target="_blank" rel="noopener"><img :src="x.photo.url" :alt="x.photo.title.replace(/\.[a-z]+$/i, '').replace(/_/g, ' ')" loading="lazy" decoding="async" /></a><figcaption class="mono mut">{{ x.photo.author }} · <a :href="x.photo.license_url || x.photo.page" target="_blank" rel="noopener">{{ x.photo.license }}</a> · Wikimedia Commons</figcaption></figure><a class="mono" :href="x.url" target="_blank" rel="noopener">{{ t('ver mais na Wikipédia') }}</a></li>
          </VoGlassList>
          <p class="mono mp-src">{{ t('Fonte') }}: <a :href="B.wikisections.url" target="_blank" rel="noopener">Wikipédia</a> · <a :href="B.wikisections.license_url" target="_blank" rel="noopener">{{ B.wikisections.license }}</a> · {{ t('autoria: colaboradores da Wikipédia') }} · {{ t('coletado em') }} {{ d(B.wikisections.fetched_at) }}</p>
        </template>
        <template v-if="B.geopark">
          <h3 class="display mp-h3" id="mp-geopark">{{ t('Geologia e projeto de geoparque') }}</h3>
          <p class="mp-lede">{{ locale === 'en' ? B.geopark.intro_en : B.geopark.intro_pt }}</p>
          <VoGlassList :n="3">
            <li v-for="x in B.geopark.facts" :key="x.pt"><span class="mp-sub">{{ locale === 'en' ? x.en : x.pt }}</span><span class="mono mut">{{ t('p.') }} {{ x.page }}</span></li>
          </VoGlassList>
          <template v-if="B.geopark.sites?.length">
            <h4 class="display mp-h4">{{ t('Geossítios') }}</h4>
            <VoGlassList :n="3">
              <li v-for="x in B.geopark.sites" :key="x.name"><b>{{ x.name }}</b><span class="mp-sub">{{ locale === 'en' ? x.en : x.pt }}</span><span class="mono mut">{{ t('p.') }} {{ x.page }}</span></li>
            </VoGlassList>
          </template>
          <figure v-for="f in B.geopark.figures" :key="f.src" class="mp-fig">
            <img :src="f.src" :alt="locale === 'en' ? f.en : f.pt" loading="lazy" decoding="async" />
            <figcaption class="mono mp-src">{{ locale === 'en' ? f.en : f.pt }} {{ B.geopark.paper.author }} ({{ B.geopark.paper.year }}), {{ t('p.') }} {{ f.page }}. <a :href="B.geopark.paper.license_url" target="_blank" rel="noopener">{{ B.geopark.paper.license }}</a></figcaption>
          </figure>
          <p class="mono mp-src">{{ t('Fonte') }}: {{ B.geopark.paper.author }}, {{ B.geopark.paper.year }}. <a :href="B.geopark.paper.url" target="_blank" rel="noopener">{{ B.geopark.paper.title }}</a>. {{ B.geopark.paper.journal }}. doi:{{ B.geopark.paper.doi }} · <a :href="B.geopark.paper.license_url" target="_blank" rel="noopener">{{ B.geopark.paper.license }}</a> · {{ t('traduzido e resumido do inglês') }} · {{ t('coletado em') }} {{ d(B.geopark.fetched_at) }}</p>
        </template>
        <p v-if="B.wikidata?.website" class="mono mp-src">{{ t('Site da prefeitura') }}: <a :href="B.wikidata.website" target="_blank" rel="noopener">{{ B.wikidata.website }}</a> (Wikidata)</p>
        <ContributeBtn kind="noticia" :city="cityKey" :note="'Dado sobre ' + doc.name" :text="t('Sugerir correção')" sm />
      </section>

      <section id="mp-noticias" class="mp-s" aria-labelledby="mp-h-noticias">
        <div class="chap mono"><b>02</b><i /><span>{{ t('Últimas notícias') }}</span></div>
        <h2 id="mp-h-noticias" class="display mp-h">{{ t('O que a imprensa publicou sobre a cidade') }}</h2>
        <p class="mp-lede">{{ t('Só entram manchetes que citam a cidade e um tema do observatório (água, território, mineração, radioatividade, cultura). Mostramos título, veículo e data, e o link leva à matéria original.') }}</p>
        <VoGlassList v-if="B.news?.items?.length" :n="5">
          <li v-for="i in B.news.items" :key="i.url"><a :href="i.url" target="_blank" rel="noopener">{{ i.title }}</a><span class="mono mut">{{ i.source }} · {{ i.collected ? t('coletado em') + ' ' : '' }}{{ d(i.date) }}</span></li>
        </VoGlassList>
        <p v-else class="mut" role="status">{{ t('Nenhuma manchete relevante encontrada nesta coleta.') }}</p>
        <p class="mono mp-src">{{ t('Fonte') }}: Google News, Bing News {{ t('e feeds das prefeituras') }} · {{ t('coletado em') }} {{ d(B.news?.fetched_at) }}</p>
        <ContributeBtn kind="noticia" :city="cityKey" :note="'Notícia sobre ' + doc.name" :text="t('Sugerir fonte')" sm />
      </section>

      <section id="mp-camara" class="mp-s" aria-labelledby="mp-h-camara">
        <div class="chap mono"><b>03</b><i /><span>{{ t('Câmara municipal') }}</span></div>
        <h2 id="mp-h-camara" class="display mp-h">{{ B.camara?.name ?? t('Câmara municipal') }}</h2>
        <p v-if="B.camara?.items?.length" class="mp-lede">{{ B.camara?.what ? t(B.camara.what) : '' }}</p>
        <VoGlassList v-if="B.camara?.items?.length" :n="5">
          <li v-for="i in B.camara.items" :key="i.url"><a :href="i.url" target="_blank" rel="noopener">{{ i.title }}</a><span v-if="i.text" class="mp-sub">{{ i.text }}</span><span class="mono mut">{{ i.type ? i.type + ' · ' : '' }}{{ d(i.date) }}</span></li>
        </VoGlassList>
        <p v-else class="mut" role="status">{{ t('Sem coleta automática para esta Câmara. Use o site oficial.') }}</p>
        <p class="mono mp-src">{{ t('Fonte') }}: <a :href="B.camara?.site" target="_blank" rel="noopener">{{ B.camara?.site }}</a> · {{ t('coletado em') }} {{ d(B.camara?.fetched_at) }}</p>
        <ContributeBtn kind="noticia" :city="cityKey" :note="'Câmara de ' + doc.name" :text="t('Sugerir fonte')" sm />
      </section>

      <section id="mp-geral" v-if="hasGeral" class="mp-s" aria-labelledby="mp-h-geral">
        <div class="chap mono"><b>04</b><i /><span>{{ t('Geral da região') }}</span></div>
        <h2 id="mp-h-geral" class="display mp-h">{{ t('Relatórios e boletins oficiais') }}</h2>
        <p class="mp-lede">{{ t('Uma anomalia na região afeta as 13 cidades. Aqui ficam os relatórios, comunicados e páginas oficiais de órgãos como INB, CNEN, LAPOC, ANSN e ANM. Cada item mostra órgão, data e o link para o original.') }}</p>
        <div v-if="dams.length" class="mp-dam">
          <h3 class="mono mp-gh">{{ t('Barragens da região em alerta ou emergência') }} · ANM</h3>
          <ul class="mp-daml">
            <li v-for="x in dams" :key="x.name"><span class="mp-damn">{{ x.name }} · {{ x.city }}</span><span class="mono mp-lvl" :class="'l' + x.lvl">{{ x.level }}</span></li>
          </ul>
          <p class="mono mp-src">{{ t('Boletim mensal de barragens da ANM') }} · {{ t('dados até') }} {{ d(damBoard?.data_until) }} · <a :href="damBoard?.source?.url" target="_blank" rel="noopener">{{ t('PDF do boletim') }}</a></p>
        </div>
        <template v-if="gReports.length">
          <h3 class="mono mp-gh">{{ t('Relatórios') }}</h3>
          <VoGlassList :n="5">
            <li v-for="i in gReports" :key="i.id"><a :href="i.url" target="_blank" rel="noopener">{{ i.title }}</a><span class="mono mut">{{ i.org }} · {{ d(i.date) }}<template v-if="i.link_label"> · {{ i.link_label }}</template></span></li>
          </VoGlassList>
        </template>
        <template v-if="gNews.length">
          <h3 class="mono mp-gh">{{ t('Notícias e comunicados') }}</h3>
          <VoGlassList :n="5">
            <li v-for="i in gNewsShown" :key="i.id"><a :href="i.url" target="_blank" rel="noopener">{{ i.title }}</a><span class="mono mut">{{ i.org }} · {{ d(i.date) }}</span></li>
          </VoGlassList>
          <p v-if="gNews.length > 5"><button type="button" class="btn line" @click="gNewsAll = !gNewsAll">{{ gNewsAll ? t('Ver menos') : t('Ver mais') + ' (' + (gNews.length - 5) + ')' }}</button></p>
        </template>
        <template v-if="gRefs.length">
          <h3 class="mono mp-gh">{{ t('Páginas oficiais') }}</h3>
          <ul class="mp-refs">
            <li v-for="r in gRefs" :key="r.url"><a :href="r.url" target="_blank" rel="noopener">{{ r.org }} · {{ r.title }}</a></li>
          </ul>
        </template>
        <p class="mono mp-src">{{ t('A INB não publica os resultados do monitoramento de Caldas e não há dados de radiação em tempo real. Quando um órgão publicar, entra aqui com data e link.') }} {{ t('Páginas verificadas em') }} {{ d(gChecked) }}.</p>
        <ContributeBtn kind="noticia" :city="cityKey" :note="'Publicação oficial sobre a região'" :text="t('Sugerir fonte')" sm />
      </section>

      <section id="mp-fotos" class="mp-s" aria-labelledby="mp-h-fotos">
        <div class="chap mono"><b>05</b><i /><span>{{ t('Fotos') }}</span></div>
        <h2 id="mp-h-fotos" class="display mp-h">{{ t('Fotos do Wikimedia Commons perto da cidade') }}</h2>
        <p class="mp-lede">{{ t('Fotos com licença livre feitas num raio de 10 km do centro. Cada foto mostra autor e licença e leva à página original. Podem ser de um município vizinho.') }}</p>
        <MoreList v-if="B.photos?.items?.length" tag="ul" :n="4" lazy class="mp-photos">
          <li v-for="p in B.photos.items" :key="p.page"><a :href="p.page" target="_blank" rel="noopener"><img :src="p.url" :alt="p.description || p.title" loading="lazy" /></a><span class="mono">{{ p.author }} · {{ p.license }}<template v-if="p.date"> · {{ p.date }}</template></span></li>
        </MoreList>
        <p v-else class="mut" role="status">{{ t('Nenhuma foto com licença livre encontrada perto da cidade.') }}</p>
        <p class="mono mp-src">{{ t('Fonte') }}: <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">Wikimedia Commons</a> · {{ t('coletado em') }} {{ d(B.photos?.fetched_at) }}</p>
        <ContributeBtn kind="noticia" :city="cityKey" :note="'Foto de ' + doc.name" :text="t('Contribuir com foto')" sm />
      </section>

      <section id="mp-vida" class="mp-s" aria-labelledby="mp-h-vida">
        <div class="chap mono"><b>06</b><i /><span>{{ t('Biodiversidade') }}</span></div>
        <h2 id="mp-h-vida" class="display mp-h">{{ t('Espécies registradas no iNaturalist') }}</h2>
        <template v-if="B.inat">
          <p class="mp-lede">{{ n(B.inat.species_total) }} {{ t('espécies e') }} {{ n(B.inat.observations_total ?? 0) }} {{ t('observações em') }} {{ B.inat.place }}. {{ t('Só entram registros de grau pesquisa, com identificação confirmada pela comunidade. Isso é registro de observação, não inventário científico completo.') }}</p>
          <ul class="mp-groups mono"><li v-for="(v, k) in B.inat.by_group" :key="k"><b>{{ n(v) }}</b> {{ t(GROUP[k] ?? k) }}</li></ul>
          <ul class="mp-spp">
            <li v-for="s in spShown" :key="s.name"><img v-if="s.photo" :src="s.photo" :alt="s.common || s.name" loading="lazy" /><div><a :href="s.url" target="_blank" rel="noopener">{{ s.common || s.name }}</a><i class="mut"> {{ s.name }}</i><span class="mono mut">{{ n(s.count) }} {{ t('observações') }}<template v-if="s.photo_credit"> · {{ s.photo_credit }}</template></span></div></li>
          </ul>
          <p v-if="spCan" class="mp-more"><button type="button" class="btn line" :disabled="spBusy" @click="spMore">{{ spBusy ? t('Carregando…') : t('Ver mais') }}</button><span class="mono mut"> {{ n(spShown.length) }} / {{ n(B.inat.species_total) }}</span></p>
          <p v-if="spErr" class="mono mp-src" role="status">{{ t('Não consegui carregar mais espécies agora (sem conexão com o iNaturalist). Tente de novo ou veja a lista completa no iNaturalist.') }} <a :href="B.inat.species_url" target="_blank" rel="noopener">iNaturalist</a></p>
          <p class="mono mp-src">{{ t('Fonte') }}: <a :href="B.inat.url" target="_blank" rel="noopener">iNaturalist</a> · {{ t('coletado em') }} {{ d(B.inat.fetched_at) }}</p>
        </template>
        <p v-else class="mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>
        <ContributeBtn kind="noticia" :city="cityKey" :note="'Registro de espécie em ' + doc.name" :text="t('Enviar um estudo ou registro')" sm />
      </section>

      <section id="mp-cultura" class="mp-s" aria-labelledby="mp-h-cultura">
        <div class="chap mono"><b>07</b><i /><span>{{ t('Cultura') }}</span></div>
        <h2 id="mp-h-cultura" class="display mp-h">{{ t('Artistas, espaços culturais e pontos') }}</h2>
        <p class="mp-lede">{{ cultureRows.length }} {{ t('lugares no banco do Vulcan para esta cidade') }} ({{ cultureSummary }}). {{ t('O Observatório é um agregador: reúne dados do Mapa da Cultura (MinC), da Floresta Ativista, do Fora do Eixo e da Mídia Ninja, além do OpenStreetMap. Cada item mostra a fonte e a data. Não são verificados um a um.') }}</p>
        <VoGlassList v-if="cultureRows.length" :n="5">
          <li v-for="p in cultureRows" :key="p.key" class="mp-cul"><img v-if="p.cover" :src="mediaUrl(p.cover) || ''" :alt="''" :title="p.cover_credit || undefined" class="mp-av" loading="lazy" decoding="async" width="40" height="40" @error="hideImg" /><div class="mp-cul-b"><NuxtLink v-if="p.page" :to="placeProfileLink(p.key)">{{ p.name }}</NuxtLink><a v-else-if="p.url" :href="p.url" target="_blank" rel="noopener">{{ p.name }}</a><span v-else>{{ p.name }}</span><NuxtLink v-if="p.comitiva" to="/evento-12-dez" class="mp-com mono">{{ t('Comitiva do Vulcão') }} · 12/12</NuxtLink><span class="mono mut">{{ t(KIND[p.kind] ?? p.kind) }}<template v-if="p.source"> · {{ p.source }}</template><template v-if="p.license"> · {{ p.license }}</template></span></div></li>
        </VoGlassList>
        <p v-else class="mut" role="status">{{ t('Nenhum agente ou espaço cultural cadastrado ainda. Ajude a cadastrar.') }}</p>
        <p class="mono mp-src">{{ t('Fonte') }}: {{ t('banco de lugares do Vulcan') }} · {{ t('coletado em') }} {{ d(B.culture?.fetched_at) }}</p>
        <ContributeBtn :city="cityKey" kind="agente_cultural" :note="'Agente ou espaço em ' + doc.name" :text="t('Contribuir')" sm />

        <template v-if="B.spots?.items?.length">
          <h3 class="display mp-h3" id="mp-spots">{{ t('Pontos turísticos e situação') }}</h3>
          <p class="mp-lede">{{ t(B.spots.note) }}</p>
          <article v-for="sp in B.spots.items" :key="sp.slug" class="mp-spot">
            <h4 class="display mp-h4">{{ sp.name }} <span class="mp-badge mono">{{ sp.status.label }}</span></h4>
            <p class="mp-sub">{{ locale === 'en' ? sp.status.en : sp.status.pt }}</p>
            <p class="mono mut"><a :href="sp.status.url" target="_blank" rel="noopener">{{ sp.status.source }}</a> · {{ sp.status.when }}</p>
            <MoreList tag="ul" :n="3" class="mp-list">
              <li v-for="x in sp.facts" :key="x.pt"><span class="mp-sub">{{ locale === 'en' ? x.en : x.pt }}</span><span class="mono mut"><a :href="x.url" target="_blank" rel="noopener">{{ x.source }}</a> · {{ x.when }}</span></li>
            </MoreList>
            <template v-if="sp.issues?.length">
              <h5 class="mp-h5 mono">{{ locale === 'en' ? sp.issues_title_en : sp.issues_title_pt }}</h5>
              <ul class="mp-list">
                <li v-for="x in sp.issues" :key="x.pt"><span class="mp-sub">{{ locale === 'en' ? x.en : x.pt }}</span><span class="mono mut"><a :href="x.url" target="_blank" rel="noopener">{{ x.source }}</a> · {{ x.when }}</span></li>
              </ul>
            </template>
            <template v-if="sp.ideas?.length">
              <h5 class="mp-h5 mono">{{ locale === 'en' ? sp.ideas_title_en : sp.ideas_title_pt }}</h5>
              <p class="mp-sub">{{ locale === 'en' ? sp.ideas_note_en : sp.ideas_note_pt }}</p>
              <MoreList tag="ul" :n="3" class="mp-list mp-ideas">
                <li v-for="x in sp.ideas" :key="x.pt"><span class="mp-sub">{{ locale === 'en' ? x.en : x.pt }}</span></li>
              </MoreList>
            </template>
          </article>
          <p class="mono mp-src">{{ t('coletado em') }} {{ d(B.spots.fetched_at) }}</p>
          <ContributeBtn kind="noticia" :city="cityKey" :note="'Ponto turístico em ' + doc.name" :text="t('Sugerir fonte')" sm />
        </template>
        <template v-if="B.heritage?.items?.length">
          <h3 class="display mp-h3">{{ t('Patrimônio e lugares') }}</h3>
          <VoGlassList :n="5">
            <li v-for="i in B.heritage.items" :key="i.url"><a :href="i.url" target="_blank" rel="noopener">{{ i.title }}</a><span class="mono mut">{{ i.source }}<template v-if="i.date"> · {{ d(i.date) }}</template></span></li>
          </VoGlassList>
          <p class="mono mp-src">{{ t('coletado em') }} {{ d(B.heritage.fetched_at) }}</p>
        </template>
        <template v-if="B.osmplaces?.see?.length || B.osmplaces?.stay?.length">
          <h3 class="display mp-h3">{{ t('Atrações e hospedagem no mapa') }}</h3>
          <template v-if="B.osmplaces.see.length">
            <h4 class="display mp-h4">{{ t('O que ver') }}</h4>
            <VoGlassList :n="5">
              <li v-for="i in B.osmplaces.see" :key="i.url"><a :href="i.url" target="_blank" rel="noopener">{{ i.name }}</a><span class="mono mut">{{ i.category }}<template v-if="i.aliases?.length"> · {{ t('também') }}: {{ i.aliases.join(', ') }}</template><template v-if="i.verified_by"> · {{ t('verificado pelo editor em') }} {{ d(i.verified_at) }} ({{ i.verified_basis }})</template></span></li>
            </VoGlassList>
          </template>
          <template v-if="B.osmplaces.stay.length">
            <h4 class="display mp-h4">{{ t('Onde ficar') }}</h4>
            <VoGlassList variant="tiles" :n="5">
              <li v-for="i in B.osmplaces.stay" :key="i.url"><a :href="i.url" target="_blank" rel="noopener">{{ i.name }}</a><span class="mono mut">{{ i.category }}<template v-if="i.verified_by"> · {{ t('verificado pelo editor em') }} {{ d(i.verified_at) }} ({{ i.verified_basis }})</template></span></li>
            </VoGlassList>
          </template>
          <p class="mono mp-src">{{ t('Fonte') }}: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · <a :href="B.osmplaces.license_url" target="_blank" rel="noopener">{{ B.osmplaces.license }}</a> · {{ t('dados colaborativos, podem estar incompletos') }} · {{ t('coletado em') }} {{ d(B.osmplaces.fetched_at) }}</p>
          <ContributeBtn kind="agente_cultural" :city="cityKey" :note="'Atração ou hospedagem em ' + doc.name" :text="t('Contribuir')" sm />
        </template>
        <template v-if="B.falls?.items?.length">
          <h3 class="display mp-h3">{{ t('Cachoeiras') }}</h3>
          <VoGlassList :n="6">
            <li v-for="i in B.falls.items" :key="i.url"><a :href="i.url" target="_blank" rel="noopener">{{ i.name }}</a><span class="mono mut">{{ i.source }} · {{ t('coletado em') }} {{ d(i.collected_at || B.falls.fetched_at) }}<template v-if="i.verified_by"> · {{ t('verificado pelo editor em') }} {{ d(i.verified_at) }} ({{ i.verified_basis }})</template></span></li>
          </VoGlassList>
          <p class="mono mp-src">{{ t('Fonte') }}: OpenStreetMap (ODbL), Google Maps · {{ t('dados colaborativos, podem estar incompletos') }}</p>
        </template>
        <template v-if="B.gmapsplaces?.items?.length">
          <h3 class="display mp-h3">{{ t('Mais lugares e comunidades') }}</h3>
          <VoGlassList :n="6">
            <li v-for="i in B.gmapsplaces.items" :key="i.place_id || i.name"><a v-if="i.url" :href="i.url" target="_blank" rel="noopener">{{ i.name }}</a><span v-else>{{ i.name }}</span><span class="mono mut">{{ i.category }}<template v-if="i.place"> · {{ i.place }}</template> · {{ i.source || 'Google Maps' }} · {{ t('coletado em') }} {{ d(i.collected_at || B.gmapsplaces.fetched_at) }}</span></li>
          </VoGlassList>
          <p class="mono mp-src">{{ t('Fonte') }}: Google Maps, G1 Sul de Minas · {{ t('só nome, categoria, coordenada e link') }} · {{ t('o que já está no OpenStreetMap não se repete') }}</p>
        </template>
        <template v-if="B.visit?.items?.length">
          <h3 class="display mp-h3">{{ t('Visitar e hospedar') }}</h3>
          <p class="mp-lede">{{ t('Atalhos para a fonte original. Não copiamos fotos, textos ou avaliações de sites comerciais.') }}</p>
          <VoGlassList :n="5">
            <li v-for="i in B.visit.items" :key="i.url"><a :href="i.url" target="_blank" rel="noopener">{{ i.label }}</a><span class="mono mut">{{ i.source }}<template v-if="i.license"> · {{ i.license }}</template></span><span class="mp-sub">{{ i.note }}</span></li>
          </VoGlassList>
        </template>
        <h3 class="display mp-h3" id="mp-pnab">{{ t('PNAB e instrumentos de cultura') }}</h3>
        <p class="mp-lede">{{ t('A PNAB (Política Nacional Aldir Blanc) repassa recursos federais à cultura local. Abaixo, os links oficiais e de imprensa levantados para a cidade e o que o IBGE registrou em 2021 sobre plano, fundo e conferência de cultura.') }}</p>
        <VoGlassList v-if="B.pnab?.links?.length" :n="5">
          <li v-for="l in B.pnab.links" :key="l.url"><a :href="l.url" target="_blank" rel="noopener">{{ l.status }}</a><span class="mono mut">{{ host(l.url) }}</span></li>
        </VoGlassList>
        <p v-else class="mut" role="status">{{ t('Nenhum link de PNAB levantado para esta cidade ainda.') }}</p>
        <VoGlassList :n="5" class="mp-munic">
          <li v-for="m in B.munic?.items ?? []" :key="m.table"><b>{{ t(m.label) }}</b>
            <span v-if="m.error" class="mut">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</span>
            <span v-else-if="m.answers?.length">{{ m.answers.flatMap((a: any) => a.cats).join('; ') }}</span>
            <span v-else class="mut">{{ t('Sem resposta registrada.') }}</span>
            <span class="mono mut"><a :href="m.url" target="_blank" rel="noopener">IBGE, MUNIC {{ m.year }}</a></span></li>
        </VoGlassList>
        <p class="mono mp-src"><a v-if="B.pnab?.snc" :href="B.pnab.snc.url" target="_blank" rel="noopener">{{ t(B.pnab.snc.name) }}</a> · {{ t('links levantados em') }} {{ d(B.pnab?.checked) }}</p>
        <ContributeBtn kind="noticia" :city="cityKey" :note="'PNAB em ' + doc.name" :text="t('Sugerir fonte')" sm />
      </section>

      <section id="mp-aguas" class="mp-s" aria-labelledby="mp-h-aguas">
        <div class="chap mono"><b>08</b><i /><span>{{ t('Águas') }}</span></div>
        <h2 id="mp-h-aguas" class="display mp-h">{{ t('Rios, nascentes e microbacias') }}</h2>
        <p class="mp-lede">{{ t('Mapa montado a partir de bases oficiais abertas: limites do IBGE, cursos d’água e ottobacias da ANA (BHO 2017) e, em Minas Gerais, nascentes da base estadual (FBDS/IDE-Sisema). O que não tem fonte oficial aparece marcado como complemento.') }}</p>
        <template v-if="hydro">
          <p v-if="hydro.ugrh" class="mp-lede">{{ t('Pela divisão hidrográfica de Minas Gerais, o município está na') }} <b>{{ hydro.ugrh.sigla }} — {{ hydro.ugrh.nome }}</b><template v-if="hydro.ugrh.sede"> ({{ t('sede do comitê') }}: {{ hydro.ugrh.sede }})</template>.</p>
          <Defer><LazyHydroMap hydrate-on-visible :slug="slug" /></Defer>
          <p v-if="hydro.rivers_named?.length" class="mp-lede">{{ t('Cursos d’água com nome na base oficial da ANA') }}: {{ hydro.rivers_named.join(', ') }}.</p>
          <p v-if="hydro.springs_official" class="mp-lede">{{ n(hydro.springs_official.count) }} {{ t('nascentes registradas na base estadual (FBDS/IDE-Sisema, posições aproximadas)') }}.</p>
          <p v-else-if="doc?.uf === 'SP' || hydro.otto_note" class="mp-lede mut">{{ t(hydro.otto_note ?? 'Sem base oficial de nascentes em pontos para este município nesta coleta.') }}</p>
          <ul v-if="hydro.facts?.length" class="mp-list gl">
            <li v-for="f in hydro.facts" :key="f.url + f.pt.slice(0, 12)"><span>{{ locale === 'en' && f.en ? f.en : f.pt }}</span><span class="mono mut"><a :href="f.url" target="_blank" rel="noopener">{{ f.source }}</a><template v-if="f.date"> · {{ f.date }}</template></span></li>
          </ul>
          <p class="mono mp-src">{{ t('Fontes do mapa') }}: <template v-for="(s, k) in hydro.sources" :key="s.id"><a :href="s.url" target="_blank" rel="noopener">{{ s.label }}</a> ({{ s.license }})<template v-if="k < hydro.sources.length - 1"> · </template></template> · {{ t('montado em') }} {{ d(hydro.generated_at) }}</p>
        </template>
        <p v-else class="mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>
        <ContributeBtn kind="noticia" :city="cityKey" :note="'Hidrografia em ' + doc.name" :text="t('Sugerir fonte')" sm />
      </section>

      <section id="mp-protegidas" class="mp-s" aria-labelledby="mp-h-protegidas">
        <div class="chap mono"><b>09</b><i /><span>{{ t('Áreas protegidas') }}</span></div>
        <h2 id="mp-h-protegidas" class="display mp-h">{{ t('Unidades de conservação, áreas mapeadas e APPs') }}</h2>
        <h3 class="display mp-h3">{{ t('Unidades de conservação (CNUC)') }}</h3>
        <VoGlassList v-if="B.cnuc?.items?.length" :n="5">
          <li v-for="u in B.cnuc.items" :key="u.name"><b>{{ u.name }}</b><span class="mono mut">{{ u.category }} · {{ u.sphere }}<template v-if="u.year"> · {{ u.year }}</template></span></li>
        </VoGlassList>
        <p v-else class="mut">{{ t('O cadastro nacional (CNUC) não lista unidade de conservação que abranja este município.') }}</p>
        <p class="mono mp-src">{{ t('Fonte') }}: <a :href="B.cnuc?.source_url" target="_blank" rel="noopener">{{ B.cnuc?.source }}</a> · {{ t('coletado em') }} {{ d(B.cnuc?.fetched_at) }}</p>
        <template v-if="B.cnuc?.extra?.length">
          <h3 class="display mp-h3">{{ t('Criadas por lei municipal e fora do CNUC') }}</h3>
          <ul class="mp-list gl">
            <li v-for="u in B.cnuc.extra" :key="u.name"><a :href="u.url" target="_blank" rel="noopener">{{ u.name }}</a><span class="mono mut">{{ u.category }} · {{ u.sphere }} · {{ u.act }}</span><span class="mp-sub">{{ u.covers }}</span><span class="mono mp-src"><template v-for="(a, k) in u.also" :key="a.url"><a :href="a.url" target="_blank" rel="noopener">{{ a.label }}</a></template> · {{ t('lei de') }} {{ d(u.date) }}</span></li>
          </ul>
        </template>
        <template v-if="B.osm">
          <h3 class="display mp-h3">{{ t('Mapeado no OpenStreetMap') }}</h3>
          <p class="mp-lede">{{ n(B.osm.waterways) }} {{ t('trechos de rios e córregos e') }} {{ n(B.osm.water_bodies) }} {{ t('represas, lagos ou lagoas mapeados. É contagem de elementos do mapa colaborativo, não medição oficial.') }}</p>
          <p v-if="B.osm.rivers?.length" class="mp-lede">{{ t('Rios com nome no mapa') }}: {{ B.osm.rivers.map((r: any) => r.name).join(', ') }}.</p>
          <p class="mp-lede">{{ B.osm.springs_total ? n(B.osm.springs_total) + ' ' + t('nascentes mapeadas (posição aproximada)') : t('Nenhuma nascente está mapeada no OpenStreetMap para este município.') }}</p>
          <VoGlassList v-if="B.osm.springs?.length || B.osm.places_springs?.length" :n="5"><li v-for="x in [...(B.osm.springs ?? []), ...(B.osm.places_springs ?? [])]" :key="x.name + x.lat"><a v-if="x.url" :href="x.url" target="_blank" rel="noopener">{{ x.name }}</a><b v-else>{{ x.name }}</b><span class="mono mut">{{ t('nascente') }}</span></li></VoGlassList>
          <VoGlassList v-if="B.osm.areas?.length" :n="5"><li v-for="a in B.osm.areas" :key="a.url"><a :href="a.url" target="_blank" rel="noopener">{{ a.name }}</a><span class="mono mut">{{ a.designation ?? '' }}</span></li></VoGlassList>
          <p class="mono mp-src">{{ t('Fonte') }}: <a href="https://www.openstreetmap.org/" target="_blank" rel="noopener">OpenStreetMap</a> · ODbL · {{ t('coletado em') }} {{ d(B.osm.fetched_at) }}</p>
        </template>
        <p v-else class="mut mp-note">{{ t('A leitura do OpenStreetMap (áreas protegidas, rios e represas) falhou na última coleta e será tentada de novo na próxima.') }}</p>
        <h3 class="display mp-h3">{{ t('APPs (Áreas de Preservação Permanente)') }}</h3>
        <p class="mp-lede">{{ t('As APPs de margem de rio, nascente e topo de morro são definidas pelo Código Florestal (Lei 12.651/2012, art. 4º) e registradas propriedade a propriedade no CAR. Não há polígono municipal aberto de APP que possamos coletar com segurança, então não mostramos área em hectares. Consulte o CAR da propriedade.') }}</p>
        <p class="mono mp-src"><a href="https://www.car.gov.br/publico/imoveis/index" target="_blank" rel="noopener">{{ t('Consulta pública do CAR (SICAR)') }}</a> · <a href="https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12651.htm" target="_blank" rel="noopener">Lei 12.651/2012</a></p>
        <ContributeBtn kind="noticia" :city="cityKey" :note="'Área protegida em ' + doc.name" :text="t('Sugerir fonte')" sm />
      </section>

      <section id="mp-jornal" class="mp-s" aria-labelledby="mp-h-jornal">
        <div class="chap mono"><b>10</b><i /><span>{{ t('Jornal') }}</span></div>
        <h2 id="mp-h-jornal" class="display mp-h">{{ t('Jornal da cidade: edição semanal e mensal') }}</h2>
        <p class="mp-lede">{{ t('Toda semana (domingo) e todo dia 1º, o Jornal do Vulcão fecha uma edição só desta cidade, com o que saiu na imprensa, na Câmara e nos dados públicos do período. Aberta para qualquer pessoa ler, sem login.') }}</p>
        <p v-if="jrPending" class="mono mut" role="status">{{ t('Carregando…') }}</p>
        <p v-else-if="!jrIssues.length" class="mut" role="status">{{ t('Ainda não há edições publicadas.') }}</p>
        <VoGlassList v-else :n="4">
          <li v-for="i in jrIssues" :key="i.id">
            <span class="mono mp-jk">{{ t(i.kind === 'weekly' ? 'Semanal' : 'Mensal') }} · nº {{ i.number }}</span>
            <b>{{ i.label }}</b>
            <span class="mp-jb">
              <a class="mono" :href="base + 'jornal/cidades/' + slug + '/' + i.file" target="_blank" rel="noopener">{{ t('Ler PDF') }}</a>
              <a class="mono" :href="base + 'jornal/cidades/' + slug + '/' + i.html" target="_blank" rel="noopener">{{ t('Ler na web') }}</a>
            </span>
          </li>
        </VoGlassList>
        <p class="mono mp-src">{{ t('Fonte') }}: Jornal do Vulcão · {{ t('só fontes públicas, cada item com fonte e data') }} · <NuxtLink to="/jornal">{{ t('Todas as edições') }}</NuxtLink></p>
      </section>

      <section id="mp-escolas" class="mp-s" aria-labelledby="mp-h-escolas">
        <div class="chap mono"><b>11</b><i /><span>{{ t('Escolas') }}</span></div>
        <h2 id="mp-h-escolas" class="display mp-h">{{ t('As escolas da educação básica na cidade') }}</h2>
        <p class="mp-lede">{{ t('Quem atende, em que rede e com quantos alunos. Cada escola vem do Censo Escolar, com o código oficial do INEP para conferência.') }}</p>
        <template v-if="escolas?.escolas?.length">
          <ul class="mp-facts">
            <li><b class="display">{{ n(escolas.totais.escolas) }}</b><p>{{ t('escolas em atividade') }}</p></li>
            <li><b class="display">{{ n(escolas.totais.matriculas.total) }}</b><p>{{ t('matrículas na educação básica') }}</p></li>
            <li v-for="(v, k) in escolas.totais.por_rede" :key="k"><b class="display">{{ n(v) }}</b><p>{{ t(String(k)) }}</p></li>
          </ul>
          <VoGlassList :n="6">
            <li v-for="e in escolas.escolas" :key="e.co_entidade">
              <b>{{ e.nome }}</b>
              <span class="mp-sub">{{ t(e.rede) }} · {{ t(e.localizacao) }}<template v-if="e.bairro"> · {{ e.bairro }}</template></span>
              <span class="mono mut">{{ n(e.matriculas.total) }} {{ t('matrículas') }} · {{ t('código INEP') }} {{ e.co_entidade }}</span>
            </li>
          </VoGlassList>
          <p v-if="escolas2023" class="mono mut">{{ escolas2023 }}</p>
          <p class="mono mp-src">{{ t('Fonte') }}: <a :href="escolas.fonte.url" target="_blank" rel="noopener">INEP — Censo Escolar da Educação Básica {{ escolas.fonte.edicao }}</a> · {{ t('só escolas em atividade') }} · {{ t('coletado em') }} {{ d(escolas.fonte.coletado_em) }}</p>
        </template>
        <p v-else class="mut" role="status">{{ t('Sem dados de escolas para esta cidade.') }}</p>
      </section>

      <section id="mp-fontes" class="mp-s">
        <div class="chap mono"><b>12</b><i /><span>{{ t('Coleta') }}</span></div>
        <p class="mp-lede">{{ t('Esta página é montada por uma coleta automática diária (GitHub Actions) que lê fontes públicas e grava um arquivo por cidade. Fontes que falham mantêm o dado anterior, marcado.') }} {{ t('Última coleta') }}: {{ d(doc.generated_at) }}.</p>
        <ul class="mp-status mono"><li v-for="s in doc.status" :key="s.id" :class="{ bad: !s.ok }">{{ s.id }}: {{ s.ok ? 'ok' : (s.kept_previous ? t('falhou, dado anterior mantido') : t('falhou')) }}</li></ul>
      </section>
    </template>

    <nav class="mp-others" :aria-label="t('Outras cidades')">
      <NuxtLink v-for="c in MUN_SLUGS.filter((x) => x.slug !== slug)" :key="c.slug" :to="'/municipio/' + c.slug" class="mono">{{ c.name }}</NuxtLink>
    </nav>
  </main>
    <div class="fs-row fs-pg fs-r"><FaunaSil id="graxaim" /></div>
</template>

<script setup lang="ts">
import { placeProfileLink } from '~/composables/culturalAgentRoutes'
const navEl = ref<HTMLElement | null>(null), stuck = ref(false), active = ref('')
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const centerChip = (id: string) => {
  const nav = navEl.value; if (!nav) return
  const a = nav.querySelector<HTMLElement>(`a[href="#${id}"]`); if (!a) return
  nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: reduced() ? 'auto' : 'smooth' })
}
watch(active, (id) => { if (id) nextTick(() => centerChip(id)) })
let io: IntersectionObserver | null = null
function spy() {
  io?.disconnect()
  io = new IntersectionObserver((es) => {
    const hit = es.filter((e) => e.isIntersecting).sort((a, b) => b.boundingClientRect.top - a.boundingClientRect.top)[0]
    if (hit) active.value = hit.target.id
  }, { rootMargin: '-140px 0px -55% 0px' })
  for (const sec of sections.value) { const el = document.getElementById(sec.id); if (el) io.observe(el) }
}
const updateScroll = () => {
  const r = navEl.value?.getBoundingClientRect(); stuck.value = !!r && r.top <= 73 && r.bottom > 0
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 8) {
    const last = sections.value.slice().reverse().find((x) => document.getElementById(x.id))
    if (last) active.value = last.id
  }
}
let scrollFrame = 0
const onScroll = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; updateScroll() }) }
onMounted(() => { window.addEventListener('scroll', onScroll, { passive: true }); updateScroll(); spy() })
onBeforeUnmount(() => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(scrollFrame); io?.disconnect() })
import { MUN_SLUGS } from '~/content/municipios'
const route = useRoute()
const { t, locale } = useLocale()
const { places, loaded } = usePlaces()
const { placeById: comitivaPlaces } = useComitiva()
const slug = computed(() => String(route.params.slug))
const base = useRuntimeConfig().app.baseURL
const name = computed(() => MUN_SLUGS.find((c) => c.slug === slug.value)?.name ?? '')
const { data: doc, pending } = await useFetch<any>(() => `${base}data/municipios/${slug.value}.json`, { server: false, default: () => null })
const { data: hydro } = await useFetch<any>(() => `${base}data/municipios/hydro/${slug.value}.json`, { server: false, default: () => null })
// Escolas: sempre do JSON publicado pelo coletor do Censo Escolar, nunca escrito na página.
// 2025 é a edição que a página mostra; 2023 entra só como nota quando o número mudou.
const { data: escolas } = await useFetch<any>(() => `${base}data/escolas/2025/${slug.value}.json`, { server: false, default: () => null })
const { data: escolasAntigas } = await useFetch<any>(() => `${base}data/escolas/2023/${slug.value}.json`, { server: false, default: () => null })
const escolas2023 = computed(() => {
  const a = escolasAntigas.value, b = escolas.value
  if (!a?.totais || !b?.totais) return ''
  const ea = a.totais.escolas, ma = a.totais.matriculas.total
  if (ea === b.totais.escolas && ma === b.totais.matriculas.total) return ''
  return locale.value === 'en'
    ? `In the 2023 census the city had ${ea} schools and ${ma} enrolments.`
    : `No Censo de 2023 a cidade tinha ${ea} escolas e ${ma} matrículas.`
})
const B = computed<any>(() => doc.value?.blocks ?? {})
const cityKey = computed(() => (doc.value?.name === 'Ibitiúra de Minas' ? 'Ibitiura de Minas' : doc.value?.name ?? name.value))
const lede = computed(() => t('Notícias, Câmara, fotos, biodiversidade, cultura e áreas protegidas, cada item com fonte e data.'))
const nf = new Intl.NumberFormat('pt-BR')
const n = (v: number) => nf.format(v)
// iNaturalist species: the stored top 12 render first; "Ver mais" loads the next species live (species_counts, research grade, 12 per page) and keeps them for the session.
const SP_PAGE = 12
const spCache: Map<string, any[]> = ((globalThis as any).__spCache ??= new Map())
const spExtra = ref<any[]>([])
const spPage = ref(1)
const spBusy = ref(false)
const spErr = ref(false)
const spShownN = ref(4)
const spList = computed<any[]>(() => [...(B.value.inat?.top ?? []), ...spExtra.value])
const spShown = computed(() => spList.value.slice(0, spShownN.value))
const spTotal = computed(() => B.value.inat?.species_total ?? 0)
const spCan = computed(() => !!B.value.inat && (spShownN.value < spList.value.length || (spList.value.length < spTotal.value && !spTotalCap.value)))
const spNorm = (r: any) => ({ name: r.taxon.name, common: r.taxon.preferred_common_name ?? null, count: r.count, url: `https://www.inaturalist.org/taxa/${r.taxon.id}`, photo: r.taxon.default_photo?.square_url ?? null, photo_credit: r.taxon.default_photo?.attribution ?? null })
async function spFetch() {
  // Some municipalities have no place record on iNaturalist; the collector then sends a box around the centre.
  const it = B.value.inat
  const area = it.place_id ? `place_id=${it.place_id}` : `swlat=${it.box?.swlat}&swlng=${it.box?.swlng}&nelat=${it.box?.nelat}&nelng=${it.box?.nelng}`
  const key = `${it.place_id ?? `box:${it.box?.swlat},${it.box?.swlng}`}:${spPage.value + 1}`
  const hit = spCache.get(key)
  const rows = hit ?? (await $fetch<any>(`https://api.inaturalist.org/v1/observations/species_counts?${area}&quality_grade=research&locale=pt-BR&rank=species&per_page=${SP_PAGE}&page=${spPage.value + 1}`, { timeout: 15000 })).results.map(spNorm)
  if (!hit) spCache.set(key, rows)
  const seen = new Set(spList.value.map((x: any) => x.name))
  spExtra.value = [...spExtra.value, ...rows.filter((x: any) => !seen.has(x.name))]
  spPage.value++
  if (!rows.length) spTotalCap.value = true
}
const spTotalCap = ref(false)
async function spMore() {
  if (spBusy.value) return
  spErr.value = false
  const want = spShownN.value + 8
  spBusy.value = true
  try {
    while (spList.value.length < want && spList.value.length < spTotal.value && !spTotalCap.value) await spFetch()
  } catch { spErr.value = true } finally { spBusy.value = false }
  spShownN.value = Math.min(want, spList.value.length) || spShownN.value
  // fetch the next batch in the background so the next click is instant and the counter keeps moving
  if (!spErr.value && spList.value.length - spShownN.value < SP_PAGE && spList.value.length < spTotal.value && !spTotalCap.value) {
    spBusy.value = true
    try { await spFetch() } catch { /* the next click retries and reports */ } finally { spBusy.value = false }
  }
}
const d = (s?: string | null) => (s ? s.slice(0, 10).split('-').reverse().join('/') : '')
const host = (u: string) => { try { return new URL(u).hostname } catch { return '' } }
const GROUP: Record<string, string> = { Aves: 'aves', Mammalia: 'mamíferos', Reptilia: 'répteis', Amphibia: 'anfíbios', Insecta: 'insetos', Plantae: 'plantas', Fungi: 'fungos', Arachnida: 'aracnídeos', Actinopterygii: 'peixes' }
const KIND: Record<string, string> = { agente_cultural: 'Agente cultural', espaco_cultural: 'Espaço cultural', ponto_turistico: 'Ponto turístico', nascente: 'Nascente' }
const sections = computed(() => [
  { id: 'mp-resumo', l: 'Resumo' }, { id: 'mp-noticias', l: 'Notícias' }, { id: 'mp-camara', l: 'Câmara' }, ...(hasGeral.value ? [{ id: 'mp-geral', l: 'Geral da região' }] : []), { id: 'mp-fotos', l: 'Fotos' },
  { id: 'mp-vida', l: 'Biodiversidade' }, { id: 'mp-cultura', l: 'Cultura' }, { id: 'mp-pnab', l: 'PNAB' }, { id: 'mp-aguas', l: 'Águas' }, { id: 'mp-protegidas', l: 'Áreas protegidas' },
  { id: 'mp-jornal', l: 'Jornal' }, { id: 'mp-escolas', l: 'Escolas' },
])
const { data: inst } = await useFetch<any>(() => `${base}data/institucional.json`, { server: false, default: () => null })
const { data: damBoard } = await useFetch<any>(() => `${base}data/dam-board.json`, { server: false, default: () => null })
const gNewsAll = ref(false)
const gByDate = (a: any, b: any) => String(b.date || '').localeCompare(String(a.date || ''))
const gReports = computed(() => (inst.value?.items ?? []).filter((i: any) => i && i.kind === 'relatorio' && i.title && i.url).sort(gByDate))
const gNews = computed(() => (inst.value?.items ?? []).filter((i: any) => i && i.kind === 'noticia' && i.title && i.url).sort(gByDate))
const gNewsShown = computed(() => (gNewsAll.value ? gNews.value : gNews.value.slice(0, 5)))
const gRefs = computed(() => (inst.value?.references ?? []).filter((r: any) => r && r.url && r.title))
const dams = computed(() => damBoard.value?.region_dams ?? [])
const hasGeral = computed(() => !!(gReports.value.length || gNews.value.length || gRefs.value.length || dams.value.length))
const gChecked = computed(() => (gRefs.value[0]?.checked_at) || String(inst.value?.generated_at ?? '').slice(0, 10))
const { data: jr, pending: jrPending } = await useFetch<any>(() => `${base}jornal/cidades/${slug.value}/index.json`, { server: false, default: () => null })
const jrIssues = computed(() => (jr.value?.issues ?? []).slice().sort((a: any, b: any) => String(b.end).localeCompare(String(a.end)) || String(a.kind).localeCompare(String(b.kind))))
watch(doc, (v) => { if (v) nextTick(spy) })
watch(hasGeral, (v) => { if (v) nextTick(spy) })
const go = (id: string) => { active.value = id; history.replaceState(null, '', '#' + id); document.getElementById(id)?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }) }
const cityNames = computed(() => [doc.value?.name, cityKey.value])
// Live rows from the Vulcan API replace the static snapshot when the API answers.
const cultureRows = computed(() => {
  if (loaded.value) return places.value.filter((p) => p.city && cityNames.value.includes(p.city) && !isUnnamed(p.name)).map((p) => ({ key: p.id, page: true, name: p.name, kind: p.kind, url: p.url, source: p.sources?.[0]?.system ?? null, license: p.sources?.[0]?.license ?? null, cover: p.cover ?? null, cover_credit: p.cover_credit ?? null, comitiva: comitivaPlaces.value.has(p.id) }))
  return (B.value.culture?.items ?? []).filter((p: any) => !isUnnamed(p.name)).map((p: any, i: number) => ({ key: i + p.name, name: p.name, kind: p.kind, url: p.url, source: p.source, license: p.license }))
})
const cultureSummary = computed(() => Object.entries(cultureRows.value.reduce((a: Record<string, number>, p: any) => ({ ...a, [p.kind]: (a[p.kind] ?? 0) + 1 }), {})).map(([k, v]) => `${v} ${t(KIND[k] ?? k).toLowerCase()}`).join(', '))
usePageTitle(() => doc.value?.name ?? name.value, () => doc.value?.name ?? name.value)
</script>

<style scoped>
.mp-nav, main.mp .mp-nav { position:sticky; top:var(--stk-top, 82px); z-index:20; transition:top .45s var(--ease); display:flex; gap:.5rem; overflow-x:auto; padding:.4rem .5rem; margin:.4rem 0; background:var(--bg); border:1.5px solid var(--ink); border-radius:99px; scrollbar-width:none; -webkit-overflow-scrolling:touch }
:global(html.dark) .mp-nav, :global(html.dark) main.mp .mp-nav { background:#000; border-color:var(--acc) }
.mp-nav::-webkit-scrollbar { display:none }
.mp-cap { display:none; position:fixed; top:0; left:0; right:0; height:var(--stk-top, 82px); transition:height .45s var(--ease); background:var(--bg); z-index:19; pointer-events:none } .mp-cap.on { display:block }
@media (prefers-reduced-motion:reduce) { .mp-nav, .mp-cap { transition:none } }
:global(html.dark) .mp-cap { background:#000 }
.mp-nav a { flex:none; display:inline-flex; align-items:center; min-height:40px; padding:0 1rem; border:1px solid var(--ink); border-radius:99px; font-size:.72rem; letter-spacing:.08em; text-transform:uppercase; color:var(--ink); text-decoration:none }
.mp-nav a:hover { border-color:var(--acc) }
.mp-nav a.on { border-color:var(--acc); color:var(--acc-t) }
@media (prefers-reduced-motion: reduce) { .mp-nav a { transition:none } }
.mp-nav .mp-back { color:var(--acc-t) }
.mp-s { padding-top:clamp(2.5rem,6vw,5rem); scroll-margin-top:calc(var(--stk-top, 82px) + 48px) }
.mp-h { font-size:clamp(1.9rem,4.5vw,3.4rem); font-weight:400; line-height:1.02; margin:0 0 1rem; max-width:22ch }
.mp-h3 { font-size:clamp(1.4rem,2.6vw,2rem); font-weight:400; margin:2.4rem 0 .6rem; scroll-margin-top:calc(var(--stk-top, 82px) + 48px) }
.mp-lede, .mp-src, .mp-note { color:var(--mut); max-width:70ch; margin:.4rem 0 }
.mp-sph { margin:.6rem 0 .4rem; max-width:420px } .mp-sph img { width:100%; height:auto; display:block; border-radius:6px } .mp-sph figcaption { font-size:.68rem; margin-top:.3rem; overflow-wrap:anywhere } .mp-sph a { color:inherit }
.mp-spot { margin:1.2rem 0 2rem; padding-top:.4rem; border-top:1px solid var(--line,#8884) } .mp-badge { display:inline-block; font-size:.7rem; letter-spacing:.08em; padding:.15rem .55rem; border:1px solid var(--acc-t); color:var(--acc-t); border-radius:999px; vertical-align:middle; margin-left:.4rem } .mp-h5 { font-size:.72rem; letter-spacing:.08em; text-transform:uppercase; color:var(--mut); margin:1.2rem 0 .4rem; font-weight:400 } .mp-spot a { color:inherit; overflow-wrap:anywhere }
.mp-h4 { font-size:1.15rem; font-weight:400; margin:1.4rem 0 .4rem }
.mp-fig { margin:1.4rem 0; max-width:100% } .mp-fig img { width:100%; height:auto; display:block; background:#fff; border:1px solid var(--line,#8884) } .mp-fig figcaption { margin-top:.4rem }
.mp-extract { max-width:70ch; font-size:1.05rem; line-height:1.55 }
.mp-src { font-size:.75rem } .mp-src a { color:var(--acc-t); display:inline-block; padding-block:6px }
.mp-facts { list-style:none; margin:1.6rem 0; padding:0; display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr)); gap:1.6rem 2rem }
.mp-facts li { border-top:1px solid var(--hair); padding-top:.8rem } .mp-facts b { font-size:clamp(2.2rem,4.5vw,3.4rem); font-weight:400; line-height:1; color:var(--acc-t); display:block } .mp-facts p { margin:.4rem 0 0; font-size:.92rem } .mp-facts a { color:var(--acc-t); font-size:.7rem }
.mp-sub { font-size:.85rem; color:var(--mut) } .mut { color:var(--mut) } .mp-photos .mono { font-size:.7rem }
.mp-photos { list-style:none; margin:1rem 0; padding:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr)); gap:1rem }
.mp-photos li { display:grid; gap:.4rem; align-content:start } .mp-photos img { width:100%; aspect-ratio:4/3; object-fit:cover; border-radius:var(--r); display:block; background:var(--surface) }
.mp-groups { list-style:none; margin:1rem 0; padding:0; display:flex; flex-wrap:wrap; gap:.4rem 1.2rem; font-size:.75rem } .mp-groups b { color:var(--acc-t); font-weight:500 }
.mp-more { margin:.4rem 0 1.2rem; display:flex; align-items:center; gap:.8rem } .mp-spp { list-style:none; margin:1rem 0; padding:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr)); gap:.8rem 1.4rem }
.mp-spp li { display:flex; gap:.8rem; align-items:center; border-top:1px solid var(--hair); padding-top:.6rem } .mp-spp img { width:56px; height:56px; object-fit:cover; border-radius:8px; flex:none } .mp-spp div { display:grid; gap:.1rem; font-size:.9rem } .mp-spp a { color:var(--ink) } .mp-spp .mono { font-size:.68rem }
.mp-cul { display:flex; gap:.7rem; align-items:flex-start } .mp-cul-b { display:grid; gap:.1rem } .mp-av { width:40px; height:40px; object-fit:cover; border-radius:50%; flex:none; background:var(--surface); margin-top:2px }
.mp-com { color:var(--acc-t); font-size:.68rem; letter-spacing:.06em; text-transform:uppercase; text-decoration:none; width:max-content; border-bottom:1px solid currentColor; padding-bottom:4px }
.mp-munic li { display:grid; gap:.15rem } .mp-munic b { font-size:.72rem; letter-spacing:.06em; text-transform:uppercase; color:var(--mut); font-weight:500 }
.mp-status { list-style:none; display:flex; flex-wrap:wrap; gap:.4rem 1.2rem; padding:0; font-size:.72rem } .mp-status .bad { color:var(--acc-t) }
.mp-others { display:flex; flex-wrap:wrap; gap:.5rem; margin:clamp(3rem,7vw,6rem) 0 2rem }
.mp-others a { display:inline-flex; align-items:center; min-height:44px; padding:0 1rem; border:1px solid var(--hair); border-radius:99px; font-size:.72rem; letter-spacing:.06em; text-transform:uppercase; color:var(--ink); text-decoration:none } .mp-others a:hover { border-color:var(--acc) }
.mp-src a { overflow-wrap: anywhere; }
.mp-like { display:flex; align-items:center; gap:.6rem; margin:1rem 0 0; min-height:44px } .mp-like .mono { font-size:.78rem; letter-spacing:.1em; text-transform:uppercase; opacity:.8 }
.mp-jk { font-size:.68rem; letter-spacing:.1em; text-transform:uppercase; color:var(--acc-t) }
.mp-jb { display:flex; flex-wrap:wrap; gap:.4rem 1.1rem; margin-top:.3rem } .mp-jb a { color:var(--acc-t); font-size:.75rem; display:inline-block; padding-block:6px; text-underline-offset:3px }
.mp-gh { margin:1.8rem 0 .8rem; font-size:.72rem; letter-spacing:.14em; text-transform:uppercase; color:var(--acc-t) }
.mp-dam { border:1.5px solid var(--ink); border-radius:14px; padding:1.1rem 1.2rem; margin:1.4rem 0 .4rem } .mp-dam .mp-gh { margin-top:0 }
:global(html.dark) .mp-dam { border-color:var(--acc) }
.mp-daml { list-style:none; margin:0 0 .8rem; padding:0; display:grid; gap:.5rem } .mp-daml li { display:flex; flex-wrap:wrap; align-items:baseline; gap:.4rem .8rem; justify-content:space-between }
.mp-damn { font-weight:600 }
.mp-lvl { font-size:.68rem; letter-spacing:.1em; text-transform:uppercase; border:1px solid var(--acc-t); color:var(--acc-t); border-radius:99px; padding:.18rem .6rem; white-space:nowrap }
/* Branco sobre o laranja dava 3,34:1 no selo de nível 2; a tinta escura do resto do site dá 5,76:1. */
.mp-lvl.l2 { background:var(--acc); border-color:var(--acc); color:#1a0a04 }
.mp-dam .mp-src { margin-bottom:0 }
@media (max-width:600px) { .mp-daml li { display:grid; gap:.3rem; justify-items:start } }
.mp-refs { list-style:none; margin:0 0 1rem; padding:0; display:grid; gap:.4rem } .mp-refs a { color:var(--ink); text-decoration:underline; text-underline-offset:3px; overflow-wrap:anywhere } .mp-refs a:hover { color:var(--acc-t) }
</style>
