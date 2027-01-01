<template>
  <div class="hlib">
    <span class="hl-k"><i aria-hidden="true" /> {{ t('Biblioteca do Vulcão') }}</span>
    <h3 class="hl-h">{{ t('Tudo o que existe') }}<br /><i>{{ t('sobre o planalto') }}</i>.</h3>
    <p class="hl-d">{{ t('Tudo o que o observatório já reuniu sobre o planalto, com a contagem de cada acervo e o caminho para abrir: vídeos, textos, ciência, cultura e dados abertos.') }}</p>

    <label class="hl-search">
      <span class="hlib-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m16 16 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span>
      <input v-model="q" type="search" :placeholder="t('Busque por cidade, acervo, pessoa ou assunto')" :aria-label="t('Buscar na biblioteca')" />
      <button v-if="q" type="button" class="hl-clear" :aria-label="t('Limpar a busca')" @click.prevent="q = ''">
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
      <kbd v-else>/</kbd>
    </label>

    <div class="hl-tabs" role="group" :aria-label="t('Filtrar por tipo')">
      <button v-for="f in FILTERS" :key="f.k" type="button" class="hl-chip" :class="{ on: tag === f.k }" :aria-pressed="tag === f.k" @click="tag = tag === f.k ? '' : f.k">{{ t(f.label) }}</button>
    </div>

    <template v-if="shownPaths.length">
    <div class="hl-sub"><h4>{{ t('Explore por caminho') }}</h4><span>{{ shownPaths.length }} {{ t('de') }} {{ PATHS.length }} {{ t('entradas') }}</span></div>
    <div class="hl-paths">
      <NuxtLink v-for="p in shownPaths" :key="p.n" :to="p.to" class="hl-path">
        <b>{{ p.n }}</b>
        <strong>{{ t(p.title) }}</strong>
        <small>{{ t(p.desc) }}</small>
        <span class="hlib-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      </NuxtLink>
    </div>
    </template>

    <div class="hl-sub"><h4>{{ t('Explore por acervo') }}</h4><span>{{ shownAcervos.length }} {{ t('de') }} {{ ACERVOS.length }} {{ t('coleções') }}</span></div>
    <div class="hl-acervos">
      <NuxtLink v-for="a in shownAcervos" :key="a.title" :to="a.to" class="hl-acv" :class="{ warm: a.warm }">
        <span class="hl-row"><strong>{{ t(a.title) }}</strong><em v-if="count(a)">{{ count(a) }}</em></span>
        <small>{{ t(a.desc) }}</small>
        <span class="hl-go">{{ t(a.go) }}</span>
      </NuxtLink>
    </div>
    <p v-if="!shownAcervos.length && !shownPaths.length" class="hl-empty">{{ t('Nada com esse nome. Tente uma cidade, um acervo ou um assunto.') }}</p>

    <div class="hl-sum">
      <span v-for="s in summary" :key="s.k"><b>{{ s.n }}</b> {{ t(s.k) }}</span>
      <span>{{ t('fonte e data em cada item') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
// The library that the home opens onto: search, type filters, the five ways in and the fourteen
// collections. Counts come from the page (news, posts, channels, agents, places) and only appear
// when there is a number behind them.
const props = defineProps<{ counts?: Record<string, number> }>()
const { t } = useLocale()
const q = ref('')
const tag = ref('')

const FILTERS = [
  { k: 'video', label: 'Vídeos' },
  { k: 'texto', label: 'Textos' },
  { k: 'ciencia', label: 'Ciência' },
  { k: 'cultura', label: 'Cultura' },
  { k: 'dados', label: 'Dados' },
]

const PATHS = [
  { n: '01', title: 'Pelo mapa', desc: 'As 13 cidades e as camadas da ANM', to: '/mapa' },
  { n: '02', title: 'Pelas camadas', desc: 'Território, água, cultura, ciência', to: '/explorar' },
  { n: '03', title: 'Pelo tempo', desc: 'Cinco séculos de história da água', to: '/#historia' },
  { n: '04', title: 'Pelas edições', desc: 'Jornal semanal e mensal', to: '/jornal' },
  { n: '05', title: 'Pela Rede', desc: 'Perfis, posts e conversas', to: '/rede' },
]

const ACERVOS = [
  { title: 'Vídeos', desc: 'Prata Ativa, câmara, ALMG e reels', go: 'Abrir a videoteca', to: '/videos', tag: 'video', count: 'videos', warm: true },
  { title: 'Documentário', desc: 'Prata Ativa em 11 cenas, com legendas', go: 'Assistir', to: '/videos/prata-ativa', tag: 'video', warm: true },
  { title: 'Posts', desc: 'O que o Observatório publicou', go: 'Ler', to: '/posts', tag: 'texto', count: 'posts' },
  { title: 'Jornal', desc: 'Edições semanais e mensais', go: 'Abrir', to: '/jornal', tag: 'texto' },
  { title: 'Pesquisas e fontes', desc: 'Estudos sobre a caldeira, com link', go: 'Abrir', to: '/fontes', tag: 'ciencia' },
  { title: 'Fichas da biblioteca', desc: 'Pessoas e instituições do filme', go: 'Ver as fichas', to: '/biblioteca', tag: 'ciencia' },
  { title: 'Manchetes', desc: 'Notícias dos 13, coletadas todo dia', go: 'Ver', to: '/#agora', tag: 'dados', count: 'manchetes' },
  { title: 'Pessoas', desc: 'Quem cuida do território', go: 'Ver', to: '/pessoas', tag: 'cultura' },
  { title: 'Cultura', desc: 'Espaços, pontos e agentes do mapa', go: 'Explorar', to: '/explorar', tag: 'cultura', count: 'agentes' },
  { title: 'Nascentes e água', desc: 'Onde a água nasce no planalto', go: 'Abrir', to: '/explorar?tipo=nascente#dir', tag: 'dados', count: 'nascentes' },
  { title: 'Projetos', desc: 'Iniciativas e editais do Observatório', go: 'Abrir', to: '/projetos', tag: 'texto' },
  { title: 'Editais', desc: 'Chamadas abertas para o território', go: 'Ver', to: '/editais', tag: 'texto' },
  { title: 'Canais oficiais', desc: 'Onde denunciar e pedir acesso', go: 'Ver', to: '/#canais', tag: 'dados', count: 'canais' },
  { title: 'Boletim', desc: 'Receba o que muda, por e-mail', go: 'Assinar', to: '/boletim', tag: 'texto' },
]

const count = (a: { count?: string }) => {
  const n = a.count ? props.counts?.[a.count] : undefined
  return typeof n === 'number' && n > 0 ? n.toLocaleString('pt-BR') : ''
}
const hit = (text: string) => !q.value.trim() || text.toLowerCase().includes(q.value.trim().toLowerCase())
const shownPaths = computed(() => PATHS.filter((p) => hit(t(p.title) + ' ' + t(p.desc))))
const shownAcervos = computed(() => ACERVOS.filter((a) => (!tag.value || a.tag === tag.value) && hit(t(a.title) + ' ' + t(a.desc))))

const summary = computed(() => {
  const c = props.counts ?? {}
  return [
    { k: 'coleções', n: ACERVOS.length },
    ...(c.manchetes ? [{ k: 'manchetes', n: c.manchetes.toLocaleString('pt-BR') }] : []),
    ...(c.posts ? [{ k: 'posts', n: c.posts.toLocaleString('pt-BR') }] : []),
    ...(c.agentes ? [{ k: 'agentes culturais', n: c.agentes.toLocaleString('pt-BR') }] : []),
    ...(c.canais ? [{ k: 'canais oficiais', n: c.canais.toLocaleString('pt-BR') }] : []),
  ]
})
</script>

<style scoped>
.hlib { position:relative; z-index:3; margin-top:clamp(18px,3vw,34px) }
.hl-k { display:inline-flex; align-items:center; gap:9px; font:600 .66rem/1 var(--sans); letter-spacing:.18em; text-transform:uppercase; color:var(--acc-t, var(--acc)) }
.hl-k i { width:7px; height:7px; border-radius:99px; background:var(--acc) }
.hl-h { margin:12px 0 0; font-family:var(--serif); font-size:clamp(30px,4.6vw,64px); line-height:.92; letter-spacing:-.03em }
.hl-h i { font-style:italic; color:var(--acc) }
.hl-d { margin:12px 0 0; max-width:56ch; font-size:15px; line-height:1.5; color:var(--mut) }
.hl-search { display:flex; align-items:center; gap:12px; margin-top:clamp(16px,2.4vw,26px); padding:14px 16px; border-radius:16px; border:1px solid var(--hair); background:rgba(255,255,255,.03); cursor:text }
.hl-search span { color:var(--acc-t, var(--acc)); font-size:17px }
.hl-search input { flex:1 1 auto; min-width:0; border:0; background:transparent; color:var(--ink); font:400 15px/1.3 var(--sans); outline:none }
.hl-search input::placeholder { color:var(--mut) }
.hl-search input[type=search]::-webkit-search-cancel-button, .hl-search input[type=search]::-webkit-search-decoration { -webkit-appearance:none; appearance:none; display:none }
.hl-clear { flex:0 0 auto; display:grid; place-items:center; width:26px; height:26px; padding:0; border-radius:99px; border:1px solid var(--hair); background:rgba(255,255,255,.05); color:var(--ink); cursor:pointer }
.hl-clear:hover { border-color:rgba(255,75,31,.55); color:var(--acc-t, var(--acc)) }
.hl-search kbd { font:600 .56rem/1 var(--sans); letter-spacing:.1em; color:var(--mut); border:1px solid var(--hair); padding:5px 8px; border-radius:6px }
.hl-tabs { display:flex; flex-wrap:wrap; gap:7px; margin-top:12px }
.hl-chip { position:relative; padding:9px 14px; border-radius:99px; border:1px solid var(--hair); background:transparent; color:var(--ink); font:600 .6rem/1 var(--sans); letter-spacing:.12em; text-transform:uppercase; cursor:pointer }
/* Chip de 32 px: o ::after invisível dá ~44 px de alvo sem mexer na altura da fileira. */
.hl-chip::after { content:""; position:absolute; inset:-6px -2px; border-radius:99px }
.hl-chip.on { background:var(--acc); border-color:var(--acc); color:#1a0a04 }
.hl-sub { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin:clamp(20px,2.6vw,32px) 0 10px }
.hl-sub h4 { margin:0; font-family:var(--serif); font-size:clamp(19px,2vw,26px); font-weight:400 }
.hl-sub span { font:600 .54rem/1 var(--sans); letter-spacing:.16em; text-transform:uppercase; color:var(--mut) }
.hl-paths { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:9px }
.hl-path { display:flex; flex-direction:column; gap:5px; padding:15px; border-radius:16px; border:1px solid var(--hair); background:linear-gradient(165deg,rgba(255,75,31,.1),rgba(255,255,255,.015) 62%); text-decoration:none; color:inherit; min-height:120px }
.hl-path b { font:700 .54rem/1 var(--sans); letter-spacing:.18em; color:#ffb59c }
.hl-path strong { font-family:var(--serif); font-size:21px; font-weight:400; line-height:1 }
.hl-path small { font-size:11.5px; line-height:1.35; color:var(--mut) }
.hl-path span { margin-top:auto; color:#ffb59c }
.hl-path:hover { border-color:rgba(255,75,31,.5) }
.hl-acervos { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:9px }
.hl-acv { display:flex; flex-direction:column; gap:5px; padding:13px; border-radius:15px; border:1px solid var(--hair); background:rgba(255,255,255,.02); text-decoration:none; color:inherit; min-height:112px }
.hl-acv:hover { border-color:rgba(255,75,31,.45) }
.hl-acv.warm { border-color:rgba(255,75,31,.4); background:rgba(255,75,31,.08) }
.hl-row { display:flex; align-items:baseline; justify-content:space-between; gap:8px }
.hl-row strong { font-family:var(--serif); font-size:18px; font-weight:400; line-height:1.05 }
.hl-row em { font-family:var(--serif); font-style:normal; font-size:22px; line-height:1; color:var(--acc) }
.hl-acv small { font-size:11.5px; line-height:1.35; color:var(--mut) }
.hl-go { margin-top:auto; font:700 .5rem/1 var(--sans); letter-spacing:.13em; text-transform:uppercase; color:#ffb59c }
/* No tema claro o pêssego do tema escuro fica ilegível sobre o creme (1,54:1). */
html.light .hl-go { color:var(--acc-t) }
/* O resto do bloco continuava com as cores do tema escuro sobre o branco: os passos (pêssego,
   1,70:1), as contagens em laranja (3,34:1) e a seta do cartão. O acento do tema claro resolve. */
html.light .hl-path b { color:#9f2c08 }
html.light .hl-path span { color:#9f2c08 }
html.light .hl-row em { color:#9f2c08 }
.hl-empty { margin:14px 0 0; font-size:14px; color:var(--mut) }
.hl-sum { display:flex; flex-wrap:wrap; gap:8px 22px; margin-top:clamp(16px,2.2vw,24px); padding-top:14px; border-top:1px solid var(--hair); font:600 .54rem/1.6 var(--sans); letter-spacing:.13em; text-transform:uppercase; color:var(--mut) }
.hl-sum b { color:var(--ink) }
@media (max-width:1100px) { .hl-paths { grid-template-columns:repeat(3,minmax(0,1fr)) } .hl-acervos { grid-template-columns:repeat(3,minmax(0,1fr)) } }
@media (max-width:720px) {
  .hl-paths { grid-template-columns:1fr 1fr }
  .hl-acervos { grid-template-columns:1fr 1fr }
  .hl-path, .hl-acv { min-height:0 }
  .hl-path strong { font-size:18px }
}
</style>
