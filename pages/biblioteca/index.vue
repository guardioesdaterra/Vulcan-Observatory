<template>
  <main class="lib">
    <PageHead :kicker="t('Acervo do Observatório')" :title="t('Biblioteca do Vulcão')" :lede="t('Documentário, pessoas e instituições, pesquisas e registros sobre o território, com links para as fontes.')" />
    <p class="lib-note mono">{{ note }}</p>

    <!-- A biblioteca passa a carregar tambem o que a home mostrava: a introducao com a contagem de
         cada acervo e o painel de cultura, para nada ficar so na home. -->
    <section class="lib-home">
      <HomeLibrary :counts="libCounts" />
      <div class="lib-culture"><Defer><LazyCulturePanel hydrate-on-idle /></Defer></div>
    </section>

    <section class="lib-hero gl gl-panel">
      <div>
        <p class="mono lib-k">{{ t('Documentário') }}</p>
        <h2 class="display lib-film">{{ FILM.title }}</h2>
        <p class="lib-meta mono">{{ t(FILM.source) }} · {{ t('transcrito em') }} {{ FILM.captured }}</p>
        <p class="lib-p">{{ en ? FILM.noteEn : FILM.notePt }}</p>
        <div class="lib-actions">
          <a class="btn" :href="FILM.url" target="_blank" rel="noopener">{{ t('Ver no YouTube') }}</a>
          <NuxtLink class="btn line" to="/biblioteca/documentarios/prata-ativa">{{ t('Abrir a ficha completa') }}</NuxtLink>
        </div>
      </div>
    </section>

    <section aria-labelledby="lib-reels">
      <div class="lib-head">
        <h2 id="lib-reels" class="display">{{ en ? 'Collection reels' : 'Reels do acervo' }}</h2>
        <p class="mono mut">{{ en ? 'Where the reels live. Each collection links to its own page; a reel is only tied to a record when that record says so.' : 'Onde ficam os reels. Cada coleção leva à sua página; um reel só é ligado a uma ficha quando a própria ficha diz isso.' }}</p>
      </div>
      <div class="lib-grid">
        <article v-for="r in reels" :key="r.to" class="lib-card gl gl-panel">
          <p class="mono lib-role">{{ en ? r.kindEn : r.kindPt }}</p>
          <h3 class="display lib-rt">{{ en ? r.titleEn : r.titlePt }}</h3>
          <p class="lib-p">{{ en ? r.noteEn : r.notePt }}</p>
          <ul class="lib-src mono"><li><NuxtLink :to="r.to">{{ en ? r.linkEn : r.linkPt }}</NuxtLink></li></ul>
        </article>
      </div>
    </section>

    <section aria-labelledby="lib-people">
      <div class="lib-head">
        <h2 id="lib-people" class="display">{{ en ? 'People and organizations in the film' : 'Pessoas e organizações no filme' }}</h2>
        <p class="mono mut">{{ people.length }} {{ t('fichas iniciais') }}</p>
      </div>
      <div class="lib-grid">
        <article v-for="p in people" :key="p.id" class="lib-card gl gl-panel">
          <h3 class="display">{{ en ? p.en : p.pt }}</h3>
          <p class="mono lib-role">{{ en ? p.roleEn : p.rolePt }}</p>
          <p v-if="p.notePt" class="lib-p">{{ en ? p.noteEn : p.notePt }}</p>
          <p class="mono mut">{{ en ? 'Related topics' : 'Temas relacionados' }}: <template v-for="(id, i) in p.groupIds" :key="id">{{ i ? ', ' : '' }}<NuxtLink :to="'/explorar/#film-' + id">{{ groupTitle(id) }}</NuxtLink></template><span v-if="!p.groupIds.length">{{ en ? 'Film credits' : 'Créditos do filme' }}</span></p>
          <ul class="lib-src mono">
            <li v-for="s in p.sources" :key="s.name"><a v-if="s.url" :href="abs(s.url)" :target="external(s.url) ? '_blank' : undefined" :rel="external(s.url) ? 'noopener' : undefined">{{ t(s.name) }}</a><span v-else>{{ t(s.name) }}</span></li>
          </ul>
        </article>
      </div>
    </section>

    <section aria-labelledby="lib-research">
      <div class="lib-head">
        <h2 id="lib-research" class="display">{{ t('Pesquisas') }}</h2>
        <p class="mono mut">{{ t('Tema, vínculo acadêmico e local de execução são evidências distintas. Esta seleção ainda não confirma nenhum local de execução no planalto.') }}</p>
      </div>
      <div class="lib-grid">
        <article v-for="r in previewResearch" :key="r.id" class="lib-card gl gl-panel">
          <p class="mono lib-role">{{ r.kind === 'masters_dissertation' ? t('Dissertação de mestrado') : t('Artigo') }}<template v-if="r.year"> · {{ r.year }}</template></p>
          <h3 class="display lib-rt">{{ r.title }}</h3>
          <p class="mono mut">{{ r.authors.join(', ') }}</p>
          <div class="lib-axes mono">
            <span :class="['lib-axis', r.aboutPlateau.status]">{{ en ? 'About the plateau' : 'Sobre o planalto' }}: {{ status(r.aboutPlateau.status) }}</span>
            <span :class="['lib-axis', r.producedInPlateau.status]">{{ en ? 'Research location on the plateau' : 'Execução da pesquisa no planalto' }}: {{ status(r.producedInPlateau.status) }}</span>
            <span v-if="r.localAcademicLink?.status === 'confirmed'" class="lib-axis confirmed">{{ en ? 'Degree awarded at a local campus' : 'Título concedido em campus local' }}</span>
          </div>
          <p v-if="axisNote(r)" class="lib-p lib-note2">{{ axisNote(r) }}</p>
          <p class="mono mut lib-rights">{{ t('Só metadados e link da fonte; acesso e PDF seguem a fonte.') }}</p>
          <ul class="lib-src mono">
            <li><a :href="r.url" target="_blank" rel="noopener">{{ t('Fonte verificada') }}</a></li>
            <li v-if="r.doi"><a :href="'https://doi.org/' + r.doi" target="_blank" rel="noopener">DOI</a></li>
          </ul>
        </article>
      </div>

    </section>

    <section aria-labelledby="lib-culture">
      <div class="lib-head">
        <h2 id="lib-culture" class="display">{{ t('Território, cultura e história') }}</h2>
        <p class="mono mut">{{ cultureData?.records?.length || 0 }} {{ t('fichas selecionadas') }}</p>
      </div>
      <div v-for="g in previewGroups" :key="g.id" class="lib-cat">
        <h3 class="display lib-cat-h">{{ g.title }}</h3>
        <div class="lib-grid">
          <article v-for="c in g.records" :key="c.id" class="lib-card gl gl-panel">
            <p class="mono lib-role">{{ c.municipality || t('Região') }} · {{ previewStatus(c.status) }}</p>
            <h3 class="display lib-rt">{{ en ? c.title.en : c.title.pt }}</h3>
            <p class="lib-p">{{ en ? c.summary.en : c.summary.pt }}</p>
            <p v-if="c.attribution" class="mono mut lib-note2">{{ en ? c.attribution.en : c.attribution.pt }}</p>
            <ul class="lib-src mono">
              <li v-for="src in c.sources || []" :key="src.url"><a :href="src.url" target="_blank" rel="noopener">{{ src.publisher }}<template v-if="src.date"> · {{ src.date }}</template></a></li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
// Counts for the library intro, the same numbers the home shows.
const { data: libCanais } = await useFetch<any>(`${useRuntimeConfig().app.baseURL}data/canais.json`, { server: false, default: () => ({ items: [] }) })
const { data: libAgents } = await useFetch<any[]>(`${useRuntimeConfig().app.baseURL}data/eg-agents.json`, { server: false, default: () => [] })
const libEnts = await useEntities()
const libPosts = await usePosts()
const libCounts = computed(() => {
  const ents = (ty: string) => libEnts.value.entities.filter((e) => e.type === ty).length
  return {
    manchetes: ents('noticia'),
    posts: (libPosts.value as any[])?.length ?? 0,
    agentes: (libAgents.value ?? []).length,
    canais: libCanais.value?.items?.length ?? 0,
    espacos: ents('espaco_cultural'),
    nascentes: ents('nascente'),
  }
})

import { FILM, PEOPLE, SOURCES_NOTE } from '~/content/library'
// Diretório dos reels: aponta para as páginas que já existem. Nenhum vínculo
// reel→ficha é afirmado aqui além do que a própria ficha publica.
const reels = [
  { to: '/biblioteca/documentarios/prata-ativa', kindPt: 'Documentário', kindEn: 'Documentary', titlePt: 'Prata Ativa', titleEn: 'Prata Ativa', notePt: 'A ficha reúne os cortes do filme, com minuto e fonte de cada fala.', noteEn: 'The record gathers the film cuts, each with its timestamp and source.', linkPt: 'Abrir a ficha e os cortes', linkEn: 'Open the record and the cuts' },
  { to: '/videos/almg', kindPt: 'Arquivo', kindEn: 'Archive', titlePt: 'Assembleia Legislativa', titleEn: 'State assembly', notePt: 'Sessões e falas em vídeo do arquivo da ALMG.', noteEn: 'Sessions and statements from the ALMG video archive.', linkPt: 'Ver o arquivo da ALMG', linkEn: 'Open the ALMG archive' },
  { to: '/videos/10.12', kindPt: 'Sessão', kindEn: 'Session', titlePt: 'Câmara · 10.12', titleEn: 'City council · 10.12', notePt: 'Falas da sessão da Câmara, separadas por tema.', noteEn: 'Statements from the council session, split by topic.', linkPt: 'Ver os reels da sessão', linkEn: 'Open the session reels' },
  { to: '/videos', kindPt: 'Acervo', kindEn: 'Collection', titlePt: 'Todos os vídeos', titleEn: 'All videos', notePt: 'O acervo completo de vídeos publicados pelo Observatório.', noteEn: 'The full collection of videos published by the Observatory.', linkPt: 'Abrir o acervo', linkEn: 'Open the collection' },
]

import researchData from '~/content/library-research-preview.json'
import territorialData from '~/content/library-culture-preview.json'
import { FILM_GROUPS } from '~/content/film'
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const english: Record<string,string> = {
  'Acervo do Observatório': 'Observatory collections',
  'Biblioteca do Vulcão': 'Vulcan Library',
  'Documentário, pessoas e instituições, pesquisas e registros sobre o território, com links para as fontes.': 'Browse the documentary, people and organizations, research and records about the region, with links to their sources.',
  'Documentário': 'Documentary',
  'Bhumisparsha School, publicado no YouTube': 'Bhumisparsha School, published on YouTube',
  'transcrito em': 'transcribed on',
  'Ver no YouTube': 'Watch on YouTube',
  'Abrir a ficha completa': 'Open the full record',
  'fichas iniciais': 'initial records',
  'Fala no documentário, 32:09': 'Statement in the film, 32:09',
  'Falas no documentário': 'Statements in the film',
  'Documentário Prata Ativa': 'Prata Ativa documentary',
  'Seção Barragem do site': 'Dams section on the Observatory site',
  'Fonte ANM usada pelo boletim de barragens': 'ANM source used for the dam bulletin',
  'Publicação original no YouTube': 'Original publication on YouTube',
  'Pesquisas': 'Research',
  'Tema, vínculo acadêmico e local de execução são evidências distintas. Esta seleção ainda não confirma nenhum local de execução no planalto.': 'Study subject, academic links and where the work took place are separate. None of these records verifies that the research was carried out on the plateau.',
  'Dissertação de mestrado': "Master's dissertation",
  'Artigo': 'Article',
  'Só metadados e link da fonte; acesso e PDF seguem a fonte.': 'Metadata and source link only. Check the original source for access and any PDF.',
  'Fonte verificada': 'Verified source',
  'Território, cultura e história': 'Territory, culture and history',
  'fichas selecionadas': 'selected records',
  'Região': 'Region',
  'fonte pública': 'public source',
  'ficha técnica': 'credits',
  'proposta editorial': 'editorial proposal',
  'lenda atribuída': 'attributed legend',
  'em curadoria': 'under review',
  'Geografia': 'Geography',
  'História': 'History',
  'Cachoeiras': 'Waterfalls',
  'Locais emblemáticos': 'Landmarks',
  'Cultura viva': 'Living culture',
  'Lenda atribuída': 'Attributed legend',
  'Registros documentais': 'Documentary records',
}
const t = (pt: string) => en.value ? (english[pt] ?? pt) : pt
const degreeNote = 'The institutional citation records a UNIFAL-MG chemical engineering dissertation in Poços de Caldas.'
const researchNotesEn: Record<string,string> = {
  'pesquisa-plantas-campos-altitude': 'The abstract identifies high-altitude vegetation on the Poços de Caldas plateau as the subject of the study.',
  'pesquisa-agua-osamu-utsumi-morro-do-ferro': 'The USGS record identifies both study areas and three years of sampling. This is a historical study, not current monitoring or evidence that the water is safe to drink.',
  'pesquisa-evolucao-do-relevo-dois-planaltos': 'The abstract compares two distinct plateaus, which should not be treated as one area.',
  'pesquisa-analise-espacial-macico-alcalino': 'The abstract identifies the alkaline complex as the study area. The year shown on the site and in Crossref is the publication year, not the year of data collection.',
  'pesquisa-flora-ameacada-herbarios': 'The abstract identifies the plateau as the area covered by the herbarium records. A local affiliation does not show where the analysis took place.',
  'pesquisa-membranas-microporosas-fibras-vegetais': degreeNote + ' It does not establish where each experiment took place.',
  'pesquisa-lipideos-estruturados-acidolise': degreeNote + ' It does not establish where each experiment took place.',
  'pesquisa-leveduras-cerveja-ale': degreeNote + ' It does not establish where each stage took place.',
}
const people = PEOPLE
definePageMeta({ dedicatedContribution: true, quietLibraryOrnaments: true })
const previewStatus = (s: string) => ({ documentado: t('fonte pública'), ficha_tecnica: t('ficha técnica'), proposta_editorial: t('proposta editorial'), lenda_atribuida: t('lenda atribuída'), em_curadoria: t('em curadoria') } as Record<string,string>)[s] || s
const previewResearch = researchData.records
const cultureData = territorialData
const previewGroups = computed(() => {
  const order = ['geografia','historia','cachoeira','local_emblematico','cultura_viva','lenda','documental']
  const labels: Record<string,string> = { geografia: t('Geografia'), historia: t('História'), cachoeira: t('Cachoeiras'), local_emblematico: t('Locais emblemáticos'), cultura_viva: t('Cultura viva'), lenda: t('Lenda atribuída'), documental: t('Registros documentais') }
  return order.map(id => ({ id, title: labels[id], records: (cultureData.records).filter((r:any)=>r.category===id) })).filter(g=>g.records.length)
})
const status = (s: string) => (s === 'confirmed' ? (en.value ? 'confirmed' : 'confirmado') : (en.value ? 'unverified' : 'não verificado'))
const axisNote = (r: typeof previewResearch[number]) => en.value ? researchNotesEn[r.id] : [r.aboutPlateau?.note, ("note" in r.producedInPlateau ? r.producedInPlateau.note : undefined), r.localAcademicLink?.note].filter(Boolean).join(' ')
const note = computed(() => (en.value ? SOURCES_NOTE.en : SOURCES_NOTE.pt))
usePageTitle(() => t('Biblioteca do Vulcão'), 'Vulcan Library')
useHead({ meta: [{ name: 'robots', content: 'noindex' }] })
const groupTitle = (id: string) => {
  const g = FILM_GROUPS.find((x) => x.id === id)
  return g ? (en.value ? g.titleEn : g.title) : id
}
const external = (url: string) => /^https?:/.test(url)
const abs = (url: string) => (url.startsWith('/') && !url.startsWith('//') ? useRuntimeConfig().app.baseURL.replace(/\/$/, '') + url : url)
</script>

<style scoped>
.lib :deep(.page-head h1) { overflow-wrap:anywhere }
@media (max-width: 600px) {
  .lib :deep(.page-head h1) { font-size:clamp(2.8rem, 12vw, 4rem); line-height:.96; text-wrap:balance }
}
.lib { color: var(--ink) }
.lib-note { max-width:64ch; color:var(--mut); margin:-1rem 0 2rem }
.lib-hero { border:1px solid var(--hair); border-radius:var(--r); padding:clamp(1.2rem,3vw,2.2rem); margin-bottom:clamp(3rem,7vw,5rem) }
.lib-k { color:var(--acc-t); letter-spacing:.14em; text-transform:uppercase; font-size:.78rem; margin:0 0 .7rem }
.lib-film { font-size:clamp(2.4rem,6vw,5rem); line-height:.94; margin:0; max-width:min(12ch, 100%); overflow-wrap:anywhere }
@media (max-width: 480px) {
  .lib-film { font-size:clamp(1.65rem, 7.5vw, 2.4rem); line-height:1.02; max-width:100% }
}
.lib-meta { color:var(--mut); margin:1rem 0 0 }
.lib-p { line-height:1.55; max-width:68ch }
.lib-actions { display:flex; flex-wrap:wrap; gap:.7rem; margin-top:1.4rem }
section { margin-bottom:clamp(3rem,7vw,5.5rem) }
.lib-head { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:end; gap:1rem; margin-bottom:1.5rem }
.lib-head h2 { font-size:clamp(2.2rem,5vw,4rem); line-height:1; margin:0 }
.lib-cat { margin-top:2rem }
.lib-cat-h { font-size:clamp(1.5rem,3vw,2.4rem); margin:0 0 1rem }
.lib-subhead { margin-top:1.8rem; margin-bottom:1rem }
.lib-subhead h3 { font-size:clamp(1.5rem,3vw,2.2rem); margin:0 }
.lib-rt { font-size:clamp(1.15rem,2vw,1.5rem) !important; line-height:1.15 !important }
.lib-axes { display:grid; gap:.35rem }
.lib-axis { border:1px solid var(--hair); border-radius:99px; padding:.25rem .6rem; width:fit-content; font-size:.75rem }
.lib-axis.confirmed { color:var(--acc-t); border-color:currentColor }
.lib-axis.unverified { color:var(--mut) }
.lib-rights { font-size:.75rem }
.lib-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr)); gap:1rem }
.lib-card { border:1px solid var(--hair); border-radius:var(--r); padding:1.25rem; display:grid; gap:.65rem; align-content:start }
.lib-card h3 { font-size:clamp(1.5rem,2.8vw,2.2rem); line-height:1.02; margin:0 }
.lib-role { color:var(--acc-t); text-transform:uppercase; letter-spacing:.1em; font-size:.78rem; margin:0 }
.lib-src { list-style:none; margin:.4rem 0 0; padding:0; display:grid; gap:.3rem; font-size:.8rem }
.lib-src a { color:var(--acc-t); text-decoration:underline; text-underline-offset:3px }
.mut { color:var(--mut) }
.lib-home { margin: clamp(1.5rem, 3vw, 2.5rem) 0 0 }
.lib-culture { margin-top: clamp(1.5rem, 3vw, 2.5rem) }
</style>
