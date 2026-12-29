<template>
  <Teleport to="body">
    <div v-if="open" class="cs" @click="close">
      <div class="cs-panel" role="dialog" aria-modal="true" :aria-label="L('Busca do site','Site search')" @click.stop>
        <div class="cs-inrow">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" /></svg>
          <input ref="inp" v-model="q" class="cs-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" :placeholder="L('Buscar páginas, ferramentas, cidades, posts…','Search pages, tools, cities, posts…')" :aria-label="L('Buscar no site','Search the site')" role="combobox" aria-expanded="true" aria-controls="cs-list" :aria-activedescendant="cur >= 0 ? 'cs-o' + cur : undefined" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="go(cur)" />
          <kbd class="cs-kbd">esc</kbd>
        </div>
        <div id="cs-list" class="cs-list" role="listbox">
          <template v-for="g in groups" :key="g.g">
            <div class="cs-g">{{ g.g }}</div>
            <button v-for="it in g.items" :key="it.id" :id="'cs-o' + it.idx" type="button" class="cs-row" :class="{ on: it.idx === cur }" role="option" :aria-selected="it.idx === cur" @click="go(it.idx)" @pointermove="cur = it.idx">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="it.icon" /></svg>
              <span class="cs-l">{{ it.label }}</span>
              <span v-if="it.sub" class="cs-s">{{ it.sub }}</span>
            </button>
          </template>
          <div v-if="!groups.length" class="cs-empty">{{ L('Nada encontrado. Tente outro termo.','Nothing found. Try another term.') }}</div>
        </div>
        <div class="cs-foot"><kbd class="cs-kbd">Ctrl K</kbd><span>{{ L('abre esta busca em qualquer página','opens this search on any page') }}</span></div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
type Item = { id: string; g: string; label: string; sub?: string; to?: string; act?: () => void; icon: string; kw: string; idx: number }

const open = ref(false)
const q = ref('')
const cur = ref(-1)
const inp = ref<HTMLInputElement | null>(null)
const cities = ref<{ slug: string; name: string }[]>([])
const posts = ref<{ slug: string; title_pt: string; title_en?: string }[]>([])
let fetched = false

const { locale, setLocale } = useLocale()
const { choice, isDark } = useTheme()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)

const ICON = {
  home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1v-9z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5 5-2z',
  play: 'M6 4.5v15l13-7.5-13-7.5z',
  cam: 'M3 7h11v10H3zM14 10.5l7-3.5v11l-7-3.5',
  doc: 'M6 3h9l4 4v14H6V3zM14 3v5h5M9 12h7M9 15.5h7M9 19h4',
  link: 'M10 14a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1',
  flag: 'M5 21V4m0 1h12l-2.5 3.5L17 12H5',
  news: 'M4 5h13v14H6.5A2.5 2.5 0 0 1 4 16.5V5zM17 8h3v8.5a2.5 2.5 0 0 1-2.5 2.5M8 9h5M8 12.5h5M8 16h3',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
  mail: 'M4 6h16v12H4V6zM4 7l8 6 8-6',
  plus: 'M12 5v14M5 12h14',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12.5h.01',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11zM9.5 15a2.5 2.5 0 0 0 2.5 2.5',
  cup: 'M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8zM16 9h2a2.5 2.5 0 0 1 0 5h-2M7 4.5c.8.8.8 1.7 0 2.5M11 4.5c.8.8.8 1.7 0 2.5',
  shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3zM9 12l2 2 4-4',
  brief: 'M4 8h16v11H4V8zM9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 13h16',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 3.7M12 16.5h.01',
  city: 'M4 21V9l5-3v15M9 21V4l6 3v14M15 21v-9l5 2v7M3 21h18',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.4 3.8 5.6 3.8 9s-1.3 6.6-3.8 9c-2.5-2.4-3.8-5.6-3.8-9S9.5 5.4 12 3z',
  user: 'M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM4.8 20c1.2-3.5 4-5.2 7.2-5.2s6 1.7 7.2 5.2',
}

const base = computed<Item[]>(() => {
  const P = L('Páginas', 'Pages'), F = L('Ferramentas', 'Tools'), A = L('Ações', 'Actions')
  const rows: Omit<Item, 'idx'>[] = [
    { id: 'home', g: P, label: L('Início', 'Home'), to: '/', icon: ICON.home, kw: 'home inicio start' },
    { id: 'mapa', g: P, label: L('Mapa', 'Map'), to: '/mapa', icon: ICON.map, kw: 'map mapa territorio' },
    { id: 'explorar', g: P, label: L('Explorar', 'Explore'), to: '/explorar', icon: ICON.compass, kw: 'explore explorar dados data' },
    { id: 'posts', g: P, label: 'Posts', to: '/posts', icon: ICON.doc, kw: 'posts noticias news artigos' },
    { id: 'fontes', g: P, label: L('Fontes', 'Sources'), to: '/fontes', icon: ICON.link, kw: 'sources fontes dados abertos' },
    { id: 'soberania', g: P, label: L('Soberania', 'Sovereignty'), to: '/soberania', icon: ICON.flag, kw: 'soberania sovereignty federal' },
    { id: 'jornal', g: P, label: L('Jornal', 'Journal'), to: '/jornal', icon: ICON.news, kw: 'jornal journal edicoes editions' },
    { id: 'videos', g: P, label: L('Vídeos', 'Videos'), to: '/videos', icon: ICON.play, kw: 'videos reels sessao camara speakers assistir baixar watch download' },
    { id: 'cameras', g: P, label: L('Câmeras', 'Cameras'), to: '/cameras', icon: ICON.cam, kw: 'cameras camera ao vivo live webcam assistir watch pocos andradas pico gaviao clima tempo' },
    { id: 'sobre', g: P, label: L('Sobre', 'About'), to: '/sobre', icon: ICON.info, kw: 'sobre about projeto' },
    { id: 'afeta', g: F, label: L('Isso me afeta?', 'Does this affect me?'), to: '/isso-me-afeta', icon: ICON.target, kw: 'afeta affect mineracao perto rua localizacao near me' },
    { id: 'agua', g: F, label: L('Água em números', 'Water in numbers'), to: '/agua-em-numeros', icon: ICON.drop, kw: 'agua water numeros numbers reservatorio' },
    { id: 'quembebe', g: F, label: L('Quem bebe?', 'Who drinks?'), to: '/quem-bebe', icon: ICON.cup, kw: 'quem bebe who drinks agua captacao' },
    { id: 'boatos', g: F, label: L('Boatos', 'Rumors'), to: '/boatos', icon: ICON.shield, kw: 'boatos rumors fake checagem fact check' },
    { id: 'editais', g: F, label: L('Editais', 'Open calls'), to: '/editais', icon: ICON.brief, kw: 'edital editais grants open calls pnab proac icms fomento' },
    { id: 'oport', g: F, label: L('Oportunidades', 'Opportunities'), to: '/oportunidades', icon: ICON.brief, kw: 'oportunidades opportunities trabalho editais jobs' },
    { id: 'perguntas', g: F, label: L('Perguntas', 'Questions'), to: '/perguntas', icon: ICON.help, kw: 'perguntas questions respostas requerimentos camara' },
    { id: 'boletim', g: A, label: L('Montar meu boletim', 'Build my bulletin'), to: '/boletim', icon: ICON.mail, kw: 'boletim bulletin newsletter cidade' },
    { id: 'contribuir', g: A, label: L('Contribuir', 'Contribute'), to: '/contribuir', icon: ICON.plus, kw: 'contribuir contribute enviar ajudar' },
    { id: 'conta', g: A, label: L('Entrar na minha conta', 'Sign in to my account'), to: '/conta', icon: ICON.user, kw: 'conta account entrar login perfil' },
    { id: 'focous', g: A, label: 'FOCOUS FEDIVERSO', to: '/conta', icon: ICON.user, kw: 'focous fediverso rede social identidade chave npub nsec post publicar soberana' },
    { id: 'tema', g: A, label: L('Alternar tema claro/escuro', 'Toggle light/dark theme'), icon: ICON.moon, kw: 'tema theme dark light escuro claro', act: () => { choice.value = isDark.value ? 'light' : 'dark' } },
    { id: 'lang', g: A, label: L('Mudar para English', 'Mudar para Português'), icon: ICON.globe, kw: 'idioma language english portugues pt en', act: () => setLocale(locale.value === 'en' ? 'pt' : 'en') },
  ]
  return rows as Item[]
})

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const score = (it: { label: string; kw: string }, nq: string) => {
  const l = norm(it.label)
  if (l.startsWith(nq)) return 4
  if (l.split(/\s+/).some((w) => w.startsWith(nq))) return 3
  if (l.includes(nq)) return 2
  if (norm(it.kw).includes(nq)) return 1
  return 0
}

const groups = computed(() => {
  const nq = norm(q.value.trim())
  let pool: Omit<Item, 'idx'>[] = [...base.value]
  const Gc = L('Municípios', 'Cities'), Gp = 'Posts'
  for (const c of cities.value) pool.push({ id: 'c-' + c.slug, g: Gc, label: c.name, sub: 'MG', to: '/municipio/' + c.slug, icon: ICON.city, kw: 'cidade municipio city ' + c.slug })
  for (const p of posts.value) pool.push({ id: 'p-' + p.slug, g: Gp, label: locale.value === 'en' ? (p.title_en || p.title_pt) : p.title_pt, sub: 'Post', to: '/post?id=' + p.slug, icon: ICON.doc, kw: 'post' })
  let out: Omit<Item, 'idx'>[]
  if (!nq) out = pool.filter((i) => i.g !== Gp && i.g !== Gc)
  else {
    const scored = pool.map((i) => ({ i, s: score(i as Item, nq) })).filter((x) => x.s > 0)
    scored.sort((a, b) => b.s - a.s || (a.i.label > b.i.label ? 1 : -1))
    const cap = { [Gc]: 5, [Gp]: 5 } as Record<string, number>
    const seen: Record<string, number> = {}
    out = scored.filter((x) => { const g = x.i.g; const c = cap[g]; if (!c) return true; seen[g] = (seen[g] || 0) + 1; return seen[g] <= c }).map((x) => x.i)
  }
  const order = [L('Ações', 'Actions'), L('Páginas', 'Pages'), L('Ferramentas', 'Tools'), Gc, Gp]
  const gs: { g: string; items: Item[] }[] = []
  let idx = 0
  for (const g of order) {
    const items = out.filter((i) => i.g === g).map((i) => ({ ...i, idx: idx++ })) as Item[]
    if (items.length) gs.push({ g, items })
  }
  if (!nq) gs.sort((a, b) => (a.g === L('Páginas', 'Pages') ? -1 : b.g === L('Páginas', 'Pages') ? 1 : 0))
  return gs
})

const flat = computed(() => groups.value.flatMap((g) => g.items))
watch(groups, () => { cur.value = flat.value.length ? 0 : -1 })

const move = (d: number) => { const n = flat.value.length; if (n) cur.value = ((cur.value + d) % n + n) % n }
const router = useRouter()
// Builds que nao ficam na raiz do site (a Rede, em /rede/) precisam de navegacao
// absoluta: router.push('/mapa') cairia em /rede/mapa.
const appBase = useRuntimeConfig().app.baseURL || '/'
const go = (idx: number) => {
  const it = flat.value[idx]; if (!it) return
  close()
  if (it.act) it.act()
  else if (it.to) {
    if (appBase !== '/' && it.to.startsWith('/') && import.meta.client) location.assign(location.origin + it.to)
    else router.push(it.to)
  }
}

const { openReq, toggleReq } = useCommandSearch()
const openPalette = () => {
  open.value = true
  q.value = ''
  if (!fetched) {
    fetched = true
    const b = useRuntimeConfig().app.baseURL
    $fetch<{ cities: { slug: string; name: string }[] }>(`${b}data/municipios/index.json`).then((r) => { cities.value = r?.cities ?? [] }).catch(() => {})
    $fetch<{ posts: { slug: string; title_pt: string; title_en?: string }[] }>(`${b}data/posts.json`).then((r) => { posts.value = (r?.posts ?? []).slice(0, 40) }).catch(() => {})
  }
  nextTick(() => inp.value?.focus())
}
const close = () => { open.value = false }
watch(openReq, () => { if (!open.value) openPalette() })
watch(toggleReq, () => { open.value ? close() : openPalette() })

// The palette mounts only after the first request (render gate in app.vue); the global
// Cmd/Ctrl+K toggle lives there too, so it works before this component exists.
onMounted(() => {
  if (openReq.value > 0 || toggleReq.value > 0) openPalette()
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open.value) close() }
  addEventListener('keydown', onKey)
  onBeforeUnmount(() => removeEventListener('keydown', onKey))
})
</script>

<style>
.cs { position:fixed; inset:0; z-index:200; display:flex; align-items:flex-start; justify-content:center; padding:12vh 16px 16px; background:color-mix(in srgb, var(--bg) 42%, transparent); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); animation:csIn .16s ease-out }
@keyframes csIn { from { opacity:0 } to { opacity:1 } }
.cs-panel { width:min(560px, 100%); max-height:min(66vh, 560px); display:flex; flex-direction:column; border-radius:22px; background:var(--g-bg); border:1px solid var(--g-br); -webkit-backdrop-filter:blur(28px) saturate(1.6); backdrop-filter:blur(28px) saturate(1.6); box-shadow:var(--g-sh), inset 0 1px 0 rgba(255,255,255,.22); color:var(--g-ink); overflow:hidden; animation:csPop .18s var(--ease) }
@keyframes csPop { from { opacity:0; transform:translateY(-8px) scale(.99) } to { opacity:1; transform:none } }
.cs-inrow { display:flex; align-items:center; gap:.7rem; padding:.9rem 1.1rem; border-bottom:1px solid color-mix(in srgb, currentColor 10%, transparent) }
.cs-input { flex:1; min-width:0; background:none; border:0; outline:none; color:inherit; font:400 16px/1.3 var(--sans) }
.cs-input:focus-visible { outline:none }
.cs-input::placeholder { color:inherit; opacity:.5 }
.cs-kbd { flex:none; padding:.2rem .5rem; border-radius:8px; border:1px solid color-mix(in srgb, currentColor 22%, transparent); font:600 11px/1.4 var(--sans); opacity:.6 }
.cs-list { overflow-y:auto; overscroll-behavior:contain; padding:.5rem; -webkit-overflow-scrolling:touch }
.cs-g { padding:.55rem .7rem .3rem; font:600 11px/1 var(--sans); letter-spacing:.12em; text-transform:uppercase; opacity:.55 }
.cs-row { display:flex; align-items:center; gap:.7rem; width:100%; padding:.6rem .7rem; border:0; border-radius:13px; background:none; color:inherit; cursor:pointer; font:500 14.5px/1.2 var(--sans); text-align:left }
.cs-row svg { flex:none; opacity:.75 }
.cs-row.on { background:color-mix(in srgb, var(--acc) 16%, transparent) }
.cs-row.on svg { color:var(--acc-t); opacity:1 }
.cs-l { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.cs-s { margin-left:auto; flex:none; font:500 12px/1 var(--sans); opacity:.5 }
.cs-empty { padding:2rem 1rem; text-align:center; font:400 14px/1.5 var(--sans); opacity:.6 }
.cs-foot { display:flex; align-items:center; gap:.5rem; padding:.6rem 1.1rem; border-top:1px solid color-mix(in srgb, currentColor 10%, transparent); font:400 12px/1 var(--sans); opacity:.65 }
@media (max-width:520px) { .cs { padding-top:8vh } .cs-panel { max-height:76vh } .cs-foot { display:none } }
@media (prefers-reduced-motion:reduce) { .cs, .cs-panel { animation:none } }
</style>
