<template>
  <div v-if="blocks.length" class="cpn">
    <section v-for="b in blocks" :key="b.key" class="cpn-b" :style="{ '--span': (b as any).span }">
      <header class="cpn-h">
        <p class="mono cpn-k">{{ t('Acervo') }} · {{ b.items.length }}</p>
        <h3 class="display cpn-t">{{ (b as any).rawTitle ? b.title : t(b.title) }}</h3>
        <div v-if="b.withImg.length" class="cpn-nav">
          <button type="button" class="cpn-btn" :aria-label="t('Anterior')" @click="slide(b.key, -1)">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>
          </button>
          <button type="button" class="cpn-btn" :aria-label="t('Próximo')" @click="slide(b.key, 1)">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5" /></svg>
          </button>
        </div>
        <NuxtLink v-if="b.more" :to="b.more" class="mono cpn-more">{{ t('Ver tudo') }}</NuxtLink>
      </header>

      <div v-if="b.withImg.length" class="cpn-slider">
        <div class="cpn-track" :ref="(el) => (tracks[b.key] = el as HTMLElement)">
          <component :is="linkTag(i)" v-for="i in b.withImg" :key="b.key + i.name" v-bind="linkProps(i)" class="cpn-card" data-cursor="ver" :style="cardStyle(b, i)">
            <span class="cpn-ph"><img :src="i.img ?? undefined" :alt="t('Foto de') + ' ' + i.name" loading="lazy" decoding="async" @error="hideImg" /></span>
            <span class="mono cpn-c">{{ i.city }}</span>
            <span class="display cpn-n">{{ i.name }}</span>
            <span v-if="i.credit" class="mono cpn-cr">{{ i.credit }}</span>
          </component>
        </div>
      </div>

      <ul class="cpn-grid">
        <li v-for="i in b.rest" :key="b.key + 'g' + i.name" :style="(i as any).size > 1 ? { gridColumn: 'span ' + (i as any).size } : undefined">
          <component :is="linkTag(i)" v-bind="linkProps(i)" class="cpn-gi">
            <b class="display">{{ i.name }}</b>
            <span class="mono">{{ i.city }}<template v-if="i.src === 'mapa'"> · Mapa Cultura BR</template></span>
          </component>
        </li>
      </ul>
    </section>
    <p class="mono mut cpn-src">{{ t('Fotos e cadastros: Mapa Cultura BR (dados abertos do MinC) e Wikimedia Commons (licença livre, crédito em cada foto).') }}</p>
  </div>
</template>

<script setup lang="ts">
// Regional culture panel: four blocks (pontos de cultura, espaços culturais, pontos turísticos, coletivos e pessoas),
// each with a photo slider first (items with photos rank first in the data) and a compact text grid for the rest.
// Data comes from public/data/culture-panel.json (scripts/collect-culture-panel.mjs): Mapa Cultura BR avatars and
// licensed Wikimedia Commons photos, every photo with its credit line. Blocks with no entries stay hidden.
type Item = { name: string; city: string; desc?: string; img?: string | null; credit?: string | null; href: string; src?: string }
type BlockDef = { key: string; title: string; items: Item[] }
const { t } = useLocale()
const base = useRuntimeConfig().app.baseURL
const { data } = await useFetch<{ blocks: Record<string, Item[]> }>(`${base}data/culture-panel.json`, { server: false, default: () => ({ blocks: {} }) })

const DEFS: { key: string; title: string; more?: string }[] = [
  { key: 'pontos_cultura', title: 'Pontos de cultura' },
  { key: 'espacos', title: 'Espaços culturais', more: '/explorar?tipo=espaco_cultural#dir' },
  { key: 'turismo', title: 'Pontos turísticos', more: '/explorar?tipo=ponto_turistico#dir' },
  { key: 'coletivos', title: 'Coletivos e pessoas', more: '#diretorio' },
]
const SLIDER_MAX = 12, GRID_MAX = 8
// Admin overrides (ui:culture-panel): block order/visibility/titles, per-item hide/order/photo/credit/description/link, and added items.
const site = useSiteConfig()
const { locale } = useLocale()
const blocks = computed<(BlockDef & { withImg: Item[]; rest: Item[]; more?: string })[]>(() => {
  const ov = new Map((site.value['culture-panel']?.blocks || []).map((b) => [b.key, b]))
  const out = DEFS.map((d, di) => {
    const o = ov.get(d.key)
    const per = new Map((o?.items || []).map((x) => [x.name, x]))
    let items: (Item & { _o: number })[] = (data.value.blocks[d.key] || []).map((i, n) => {
      const x = per.get(i.name)
      return { ...i, ...(x?.img ? { img: x.img } : {}), ...(x?.credit != null ? { credit: x.credit || null } : {}), ...(x?.desc ? { desc: x.desc } : {}), ...(x?.href ? { href: x.href } : {}), _h: x?.hidden === true, size: x?.size || 1, _o: x?.order ? x.order : n + 1 } as any
    }).filter((i: any) => !i._h)
    const extra = (o?.extra || []).map((e, n) => ({ name: e.name, city: e.city || '', desc: e.desc, href: e.href || '#', img: e.img || null, credit: e.credit || null, _o: (per.get(e.name)?.order) || 500 + n })) as any
    items = [...items, ...extra].filter((i) => !per.get(i.name)?.hidden).sort((a, b) => a._o - b._o)
    // photos first within the default ranking; an explicit admin order wins
    const hasOrder = (o?.items || []).some((x) => x.order)
    if (!hasOrder) items = [...items.filter((i) => i.img), ...items.filter((i) => !i.img)]
    const title = (locale.value === 'en' ? o?.title_en : o?.title_pt) || d.title
    return { ...d, span: o?.span || 6, card_w: o?.card_w || 0, title, rawTitle: !!(locale.value === 'en' ? o?.title_en : o?.title_pt), items, hidden: o?.hidden === true, ord: o?.order || di + 1, withImg: items.filter((i) => i.img).slice(0, SLIDER_MAX), rest: items.filter((i) => !i.img).slice(0, GRID_MAX) }
  }).filter((b) => b.items.length && !b.hidden)
  return out.sort((a, b) => a.ord - b.ord) as any
})

const cardStyle = (b: any, i: any) => { const w = (b.card_w || 0) * (i.size || 1); return w ? { flex: `0 0 min(${w}px, 86vw)` } : (i.size > 1 ? { flex: `0 0 clamp(${200 * i.size}px,${22 * i.size}vw,${260 * i.size}px)` } : undefined) }
const tracks = reactive<Record<string, HTMLElement | null>>({})
const slide = (key: string, dir: number) => {
  const el = tracks[key]
  if (!el) return
  const card = el.querySelector('.cpn-card') as HTMLElement | null
  const step = card ? card.offsetWidth + 12 : el.clientWidth * 0.8
  el.scrollBy({ left: dir * step * 2, behavior: 'smooth' })
}
const linkTag = (i: Item) => (i.href.startsWith('/') || i.href.startsWith('#') ? resolveComponent('NuxtLink') : 'a')
const linkProps = (i: Item) => (i.href.startsWith('/') || i.href.startsWith('#') ? { to: i.href } : { href: i.href, target: '_blank', rel: 'noopener' })
const hideImg = (ev: Event) => { (ev.target as HTMLImageElement).closest('.cpn-card')?.classList.add('noimg') }
</script>

<style scoped>
.cpn { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:clamp(2.5rem,5vw,4rem) 1.5rem }
.cpn-b { grid-column:span var(--span,6); min-width:0 }
.cpn-src { grid-column:1 / -1 }
@media (max-width:760px) { .cpn-b { grid-column:1 / -1 } }
.cpn-h { display:flex; align-items:baseline; gap:1rem; flex-wrap:wrap; margin-bottom:1rem }
.cpn-k { color:var(--mut); margin:0 }
.cpn-t { margin:0; font-size:clamp(1.6rem,3.4vw,2.6rem); line-height:1.05 }
.cpn-nav { display:flex; gap:6px; margin-left:auto }
.cpn-more { color:var(--acc-t); text-decoration:none; border-bottom:1px solid currentColor; padding-bottom:2px }
.cpn-nav + .cpn-more { margin-left:0 }
.cpn-slider { position:relative }
.cpn-track { display:flex; gap:12px; overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none; padding-bottom:4px }
.cpn-track::-webkit-scrollbar { display:none }
.cpn-card { scroll-snap-align:start; flex:0 0 clamp(200px,22vw,260px); display:flex; flex-direction:column; gap:4px; text-decoration:none; color:inherit }
.cpn-ph { display:block; aspect-ratio:4/5; border-radius:14px; overflow:hidden; background:rgba(127,119,114,.14) }
.cpn-ph img { width:100%; height:100%; object-fit:cover; display:block }
.cpn-card.noimg .cpn-ph { display:none }
.cpn-c { color:var(--mut); font-size:.72rem; text-transform:uppercase; letter-spacing:.06em }
.cpn-n { font-size:1.05rem; line-height:1.15 }
.cpn-cr { color:var(--mut); font-size:.62rem; line-height:1.3; opacity:.85 }
.cpn-btn { width:36px; height:36px; display:grid; place-items:center; border-radius:50%; border:1px solid rgba(127,119,114,.35); background:transparent; color:inherit; cursor:pointer }
.cpn-btn:hover { border-color:var(--acc); color:var(--acc) }
.cpn-grid { list-style:none; margin:1rem 0 0; padding:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:6px 18px }
.cpn-gi { display:flex; flex-direction:column; align-items:flex-start; text-align:left; gap:1px; padding:.55rem 0; border-top:1px solid rgba(127,119,114,.22); text-decoration:none; color:inherit }
.cpn-gi b { font-weight:500; font-size:.98rem; line-height:1.2 }
.cpn-gi .mono { color:var(--mut); font-size:.72rem; text-transform:uppercase; letter-spacing:.05em }
.cpn-gi:hover b { color:var(--acc-t) }
.cpn-src { margin:0; font-size:.72rem }
@media (max-width:800px) {
  .cpn-card { flex-basis:64vw }
}
@media (prefers-reduced-motion:reduce) { .cpn-track { scroll-behavior:auto } }
</style>
