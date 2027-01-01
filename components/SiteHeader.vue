<template>
  <header class="vh vh-shared" :class="{ open, solid, hero: onHero, hide: hidden, compact, tight, 'vh-fit-pending': !fitReady, 'ls-glass': lightGlass }" ref="hdr" @keydown.tab="cycleSheetFocus">
    <div class="vh-bar">
      <button type="button" ref="burger" class="vh-ic vh-burger vh-burger-l" :aria-expanded="open" aria-controls="vh-sheet" :aria-label="open ? L('Fechar menu', 'Close menu') : t('Menu')" @click="open = !open">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path class="l1" d="M4 8h16" /><path class="l2" d="M4 16h16" /></svg>
      </button>
      <NuxtLink to="/" class="vh-logo" data-cursor="início" :aria-label="t('Observatório do Vulcão')">
        <span class="vh-v" :style="wolfMark" aria-hidden="true" />
        <span class="vh-wm">{{ t('Observatório do Vulcão') }}</span>
      </NuxtLink>
      <nav id="site-nav" class="vh-nav" :aria-label="t('Principal')">
        <template v-for="l in LINKS" :key="l.to">
          <a v-if="l.ext" :href="l.to" :class="{ off: li(l) >= visCount }">{{ t(l.l) }}</a>
          <NuxtLink v-else :to="l.to" :class="{ off: li(l) >= visCount }">{{ t(l.l) }}</NuxtLink>
        </template>
      </nav>
      <div class="vh-tools">
        <NuxtLink to="/conta" class="vh-cta" :class="{ 'vh-cta-public': !me }" :aria-label="me ? undefined : t('Entrar · Boletim')" data-cursor="html">
          <svg v-if="me" class="vh-cta-ic" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3.6" /><path d="M4.8 19.5c1.2-3.3 4-5 7.2-5s6 1.7 7.2 5" /></svg>
          <span v-if="me" class="vh-cta-t">{{ firstName }}</span>
          <span v-else class="vh-cta-t"><span>{{ ctaParts[0] }}</span><span v-if="ctaParts[1]" class="vh-cta-dot" aria-hidden="true"> · </span><span v-if="ctaParts[1]">{{ ctaParts[1] }}</span></span>
        </NuxtLink>
        <!-- Ações do app (quadro, editor): injetadas aqui em vez de duplicar o header. -->
        <slot name="tools-extra" />
        <div class="vh-lang" role="group" aria-label="Idioma / Language">
          <button type="button" :class="{ on: locale === 'pt' }" :aria-pressed="locale === 'pt'" @click="setLocale('pt')">PT</button>
          <button type="button" :class="{ on: locale === 'en' }" :aria-pressed="locale === 'en'" @click="setLocale('en')">EN</button>
        </div>
        <FontScale class="vh-fs" />
        <button type="button" class="vh-ic vh-search" :aria-label="t('Buscar')" :title="t('Buscar') + ' (Ctrl K)'" @click="requestOpen">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" /></svg>
        </button>
        <button type="button" class="vh-ic" :aria-label="isDark ? t('Tema claro') : t('Tema escuro')" :title="isDark ? t('Tema claro') : t('Tema escuro')" @click="choice = isDark ? 'light' : 'dark'">
          <svg v-if="isDark" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" /></svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
        </button>
      </div>
    </div>
    <div v-if="open" class="vh-dr-bd" @click="closeSheet()" />
    <aside id="vh-sheet" ref="sheet" class="vh-drawer" :aria-hidden="!open" :inert="!open" data-lenis-prevent @click="onNav">
      <div class="vh-dr-top">
        <button ref="sheetSearch" type="button" class="vh-dr-search" @click="open = false; requestOpen()">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" /></svg>
          {{ t('Buscar no site') }}
        </button>
        <NuxtLink to="/conta" class="vh-dr-acct">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6" /><path d="M4.8 19.5c1.2-3.3 4-5 7.2-5s6 1.7 7.2 5" /></svg>
          {{ t('Minha conta') }}
        </NuxtLink>
      </div>

      <nav class="vh-dr-group" :aria-label="t('Navegar')">
        <p class="vh-dr-k">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5.2-5.2 2 2-5.2 5.2-2Z" /></svg>
          {{ t('Navegar') }}
        </p>
        <template v-for="l in NAV_GROUP" :key="l.to">
          <a v-if="l.ext" :href="l.to" class="vh-dr-a">{{ t(l.l) }}</a>
          <NuxtLink v-else :to="l.to" class="vh-dr-a">{{ t(l.l) }}</NuxtLink>
        </template>
      </nav>

      <nav class="vh-dr-group" :aria-label="t('Acervo')">
        <p class="vh-dr-k">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          {{ t('Acervo') }}
        </p>
        <NuxtLink v-for="l in COLLECTION" :key="l.to" :to="l.to" class="vh-dr-a">{{ label(l) }}</NuxtLink>
      </nav>

      <nav class="vh-dr-group" :aria-label="t('Ferramentas')">
        <p class="vh-dr-k">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6.5a3.5 3.5 0 0 0 4.6 4.6L21 13l-8 8-1.9-1.9a3.5 3.5 0 0 0-4.6-4.6L4.5 12.6 12 5l2.5 1.5Z" /></svg>
          {{ t('Ferramentas') }}
        </p>
        <NuxtLink v-for="l in TOOLS" :key="l.to" :to="l.to" class="vh-dr-a">{{ label(l) }}</NuxtLink>
        <a v-if="cortaStudio" :href="cortaStudio" class="vh-dr-a">{{ L('Corta! · Editor de reels', 'Corta! Reel editor') }}</a>
      </nav>

      <div class="vh-dr-foot">
        <div class="vh-dr-row">
          <div class="vh-lang" role="group" aria-label="Idioma / Language">
            <button type="button" :class="{ on: locale === 'pt' }" :aria-pressed="locale === 'pt'" @click="setLocale('pt')">PT</button>
            <button type="button" :class="{ on: locale === 'en' }" :aria-pressed="locale === 'en'" @click="setLocale('en')">EN</button>
          </div>
          <FontScale />
          <InstallApp />
        </div>
        <div class="vh-dr-row vh-dr-links">
          <NuxtLink to="/sobre">{{ t('Sobre') }}</NuxtLink>
          <NuxtLink to="/privacidade">{{ t('Privacidade') }}</NuxtLink>
          <NuxtLink to="/termos">{{ t('Termos') }}</NuxtLink>
          <a :href="legacy">{{ L('Versão anterior', 'Previous site') }}</a>
        </div>
      </div>
    </aside>
  </header>
</template>

<script setup lang="ts">
const siteCfg = useSiteConfig()
const lightGlass = computed(() => siteCfg.value.header?.light_style === 'glass')
// Topo do site: tres destinos. A Rede e um app a parte em /rede/, entao vai como link
// normal; o resto das secoes vive no menu hamburguer da esquerda.
type NavLink = { to: string; l: string; ext?: boolean }
const LINKS: NavLink[] = [{ to: '/', l: 'Início' }, { to: '/mapa', l: 'Mapa' }, { to: '/rede/', l: 'Rede', ext: true }]
const SECTIONS: NavLink[] = [{ to: '/barragens', l: 'Barragens' }, { to: '/explorar', l: 'Explorar' }, { to: '/posts', l: 'Posts' }, { to: '/fontes', l: 'Fontes' }, { to: '/soberania', l: 'Soberania' }, { to: '/jornal', l: 'Jornal' }, { to: '/videos', l: 'Vídeos' }, { to: '/radio', l: 'Rádio' }, { to: '/cameras', l: 'Câmeras' }, { to: '/sobre', l: 'Sobre' }]
const NAV_GROUP: NavLink[] = [...LINKS, ...SECTIONS]
const COLLECTION = [{ to: '/conta', l: 'Rede do Vulcão' }, { to: '/boletim', l: 'Boletim', en: 'Bulletin' }, { to: '/pessoas', l: 'Pessoas' }, { to: '/projetos', l: 'Projetos' }]
const TOOLS = [{ to: '/ferramentas', l: 'Ferramentas abertas', en: 'Open tools' }, { to: '/isso-me-afeta', l: 'Isso me afeta?' }, { to: '/agua-em-numeros', l: 'Água em números' }, { to: '/quem-bebe', l: 'Quem bebe?' }, { to: '/boatos', l: 'Boatos e fatos' }, { to: '/leitor', l: 'Leitor de estudos' }, { to: '/perguntas', l: 'Perguntas sem resposta' }, { to: '/editais', l: 'Editais', en: 'Open calls' }, { to: '/oportunidades', l: 'Oportunidades' }]
const open = ref(false), solid = ref(false), hidden = ref(false), compact = ref(false), tight = ref(false)
const visCount = ref(LINKS.length)
const fitReady = ref(false)
const li = (l: { to: string }) => LINKS.findIndex((x) => x.to === l.to)
const hdr = ref<HTMLElement | null>(null)
const burger = ref<HTMLButtonElement | null>(null)
const sheet = ref<HTMLElement | null>(null)
const sheetSearch = ref<HTMLButtonElement | null>(null)
function closeSheet() { open.value = false; burger.value?.focus({ preventScroll: true }) }
function cycleSheetFocus(event: KeyboardEvent) {
  if (!open.value || !hdr.value) return
  const items = [...hdr.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter((el) => el.tabIndex >= 0 && el.getClientRects().length && getComputedStyle(el).visibility === 'visible')
  const first = items[0], last = items[items.length - 1]
  if (!first || !last) return
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}
const { locale: loc0 } = useLocale()
// Progressive collapse: keep the measured fit, but degrade in steps — links move
// into a 'Mais' overflow menu one by one; if still tight, PT/EN and A-/A+ move
// into that menu too; the burger is only for small screens.
let fitting = false
const fit = async () => {
  if (fitting) return
  fitting = true
  const h = hdr.value
  if (!h) { fitting = false; return }
  visCount.value = LINKS.length; tight.value = false; compact.value = false
  await nextTick()
  const bar = h.querySelector('.vh-bar') as HTMLElement | null, logo = h.querySelector('.vh-logo') as HTMLElement | null, tools = h.querySelector('.vh-tools') as HTMLElement | null
  const links = [...h.querySelectorAll('.vh-nav > a')] as HTMLElement[]
  if (!bar || !logo || !tools || !links.length) { fitting = false; return }
  const cs = getComputedStyle(bar), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), gap = parseFloat(cs.columnGap) || 16
  const navEl = h.querySelector('.vh-nav') as HTMLElement
  const ngap = parseFloat(getComputedStyle(navEl).columnGap) || 0
  const avail = bar.clientWidth - logo.offsetWidth - pad - gap * 2 - 8
  const sum = (n: number) => links.slice(0, n).reduce((a, e) => a + e.offsetWidth, 0) + ngap * Math.max(0, n - 1)
  const langFs = (h.querySelector('.vh-tools > .vh-lang') as HTMLElement | null)?.offsetWidth ?? 0
  const fs = (h.querySelector('.vh-tools > .vh-fs') as HTMLElement | null)?.offsetWidth ?? 0
  const maisW = (h.querySelector('.vh-mais-btn') as HTMLElement | null)?.offsetWidth || 74
  for (const tLevel of [false, true]) {
    const toolsW = tools.scrollWidth - (tLevel ? langFs + fs + 14 : 0)
    for (let k = LINKS.length; k >= 0; k--) {
      if (toolsW + sum(k) + maisW + ngap <= avail) { visCount.value = k; tight.value = tLevel; fitReady.value = true; fitting = false; return }
    }
  }
  compact.value = true
  visCount.value = 0
  fitReady.value = true
  fitting = false
}
let fitRaf = 0, mounted = false
const scheduleFit = () => {
  if (mounted && !fitRaf) fitRaf = requestAnimationFrame(() => { fitRaf = 0; void fit() })
}
onMounted(() => {
  mounted = true
  void fit()
  const root = document.documentElement
  const ro = new ResizeObserver(scheduleFit); ro.observe(root)
  const signature = () => `${root.style.getPropertyValue('--fs')}|${root.classList.contains('dark')}`
  let fitStyle = signature()
  const mo = new MutationObserver(() => {
    const now = signature()
    if (now !== fitStyle) { fitStyle = now; scheduleFit() }
  }); mo.observe(root, { attributes: true, attributeFilter: ['style', 'class'] })
  document.fonts?.ready.then(scheduleFit)
  const stop = watch(loc0, scheduleFit)
  onBeforeUnmount(() => { mounted = false; cancelAnimationFrame(fitRaf); ro.disconnect(); mo.disconnect(); stop() })
})
const route = useRoute()
const me = ref<{ email: string; name: string } | null>(null)
const firstName = computed(() => { const n = (me.value?.name || '').trim(); return n ? n.split(/\s+/)[0] : (me.value?.email || '').split('@')[0] })
const onHome = computed(() => route.path.replace(/\/+$/, '') === '')
const onHero = computed(() => onHome.value && !solid.value)
onMounted(() => {
  const root = document.documentElement
  let last = scrollY, tick = 0
  const f = () => {
    tick = 0
    const y = scrollY
    solid.value = y > 40
    if (open.value || y < 120) hidden.value = false
    else if (y > last + 8) hidden.value = true
    else if (y < last - 8) hidden.value = false
    if (Math.abs(y - last) > 8) last = y
  }
  const onScroll = () => { if (!tick) tick = requestAnimationFrame(f) }
  const mv = (e: PointerEvent) => root.classList.toggle('cur-foot', !!(e.target as Element | null)?.closest?.('footer.foot'))
  const onFocus = () => { hidden.value = false }
  const onKey = (e: KeyboardEvent) => { if (e.key !== 'Escape' || e.defaultPrevented) return; if (open.value) closeSheet() }
  f(); addEventListener('scroll', onScroll, { passive: true }); addEventListener('pointermove', mv, { passive: true }); addEventListener('keydown', onKey)
  const header = hdr.value; header?.addEventListener('focusin', onFocus)
  onBeforeUnmount(() => { removeEventListener('scroll', onScroll); removeEventListener('pointermove', mv); removeEventListener('keydown', onKey); header?.removeEventListener('focusin', onFocus); cancelAnimationFrame(tick); root.classList.remove('cur-foot', 'menu-open', 'hdr-hide') })
})
watch(hidden, (v) => { if (import.meta.client) document.documentElement.classList.toggle('hdr-hide', v) })
watch(open, async (v) => {
  if (!import.meta.client) return
  document.documentElement.classList.toggle('menu-open', v)
  if (v) {
    hidden.value = false
    await nextTick()
    if (sheet.value) sheet.value.scrollTop = 0
    sheetSearch.value?.focus({ preventScroll: true })
  }
})
const onNav = (e: Event) => { if ((e.target as HTMLElement).closest('a')) open.value = false }
watch(() => route.fullPath, () => { open.value = false })
const { choice, isDark } = useTheme()
const wolfMark = { maskImage: `url(${useRuntimeConfig().app.baseURL}icons/wolf.svg)`, WebkitMaskImage: `url(${useRuntimeConfig().app.baseURL}icons/wolf.svg)` }
const { t, locale, setLocale } = useLocale()
const L = (pt: string, en: string) => locale.value === 'en' ? en : pt
const label = (item: { l: string; en?: string }) => item.en ? L(item.l, item.en) : t(item.l)
const { requestOpen } = useCommandSearch()
const ctaParts = computed(() => t('Entrar · Boletim').split(' · ', 2))
const cortaStudio = import.meta.dev ? '' : useRuntimeConfig().app.baseURL + 'ferramentas/editor/#video'
const legacy = useRuntimeConfig().app.baseURL + 'legacy/'
onMounted(async () => { const r = await fetchVulcanMe(); if (mounted && r.kind === 'me') { me.value = r.me; scheduleFit() } })
</script>

<style>
/* Header: one floating frosted bar. Clear over the hero photo, theme-tinted glass elsewhere, hides on scroll down. */
.vh { position:fixed; z-index:120; top:0; left:0; right:0; padding:12px var(--pad) 0; pointer-events:none; transition:transform .45s var(--ease), opacity .3s; --vh-ink:var(--g-ink); --vh-bg:var(--g-bg); --vh-br:var(--g-br); --vh-sh:var(--g-sh); color:var(--vh-ink) }
.vh > * { pointer-events:auto }
.vh.hide:not(.open) { transform:translateY(calc(-100% - 16px)); opacity:0 }
.vh.hero { --vh-ink:#fff; --vh-bg:rgba(12,10,8,.34); --vh-br:rgba(255,255,255,.24); --vh-sh:0 8px 30px rgba(0,0,0,.28) }
/* Light mode: frosted paper pill over the hero instead of the dark glass bar */
html.light .vh.hero:not(.ls-glass) { --vh-ink:#0d0d0d; --vh-bg:rgba(255,250,252,.82); --vh-br:rgba(13,13,13,.14); --vh-sh:0 10px 30px rgba(0,0,0,.14) }
html.light .vh.hero:not(.ls-glass) .vh-nav a[aria-current=page] { color:var(--acc-t); background:color-mix(in srgb, var(--acc) 14%, transparent) }
html.light .vh.hero:not(.ls-glass) .vh-lang { background:rgba(13,13,13,.07) }
html.light .vh.hero:not(.ls-glass) .vh-more { border-color:rgba(13,13,13,.28) }
.vh-bar { max-width:1440px; margin-inline:auto; height:56px; display:grid; grid-template-columns:auto auto 1fr auto; align-items:center; gap:1rem; padding:0 8px 0 18px; border-radius:99px; background:var(--vh-bg); border:1px solid var(--vh-br); -webkit-backdrop-filter:blur(22px) saturate(1.7); backdrop-filter:blur(22px) saturate(1.7); box-shadow:var(--vh-sh), inset 0 1px 0 rgba(255,255,255,.22); transition:background .35s, border-color .35s, box-shadow .35s, color .35s }
.vh a, .vh button { font-family:var(--sans); color:inherit; text-decoration:none; -webkit-tap-highlight-color:transparent }
.vh a:focus-visible, .vh button:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.vh-logo { display:inline-flex; align-items:center; gap:.6rem; min-height:44px; white-space:nowrap; font:600 13px/1 var(--sans); letter-spacing:.12em; text-transform:uppercase }
.vh-logo .vh-wm { font-family:'Oswald Variable','Oswald',var(--sans); font-weight:600 }
.vh-v { flex:none; display:block; width:26px; height:26px; background:#ff723b; -webkit-mask-position:center; mask-position:center; -webkit-mask-size:contain; mask-size:contain; -webkit-mask-repeat:no-repeat; mask-repeat:no-repeat; transition:transform .3s } .vh-logo:hover .vh-v { transform:translateY(-2px) }
.vh-nav { display:flex; justify-content:center; gap:.2rem; min-width:0 }
.vh-nav a { position:relative; display:inline-flex; align-items:center; min-height:36px; padding:0 .95rem; border-radius:99px; white-space:nowrap; font:500 13px/1 var(--sans); letter-spacing:.09em; text-transform:uppercase; opacity:.86; transition:background .25s, color .25s, opacity .25s }
.vh-nav a:hover { opacity:1; background:color-mix(in srgb, currentColor 11%, transparent) }
.vh-nav a[aria-current=page] { opacity:1; background:color-mix(in srgb, var(--acc) 20%, transparent); color:var(--acc-t) }
.vh.hero .vh-nav a[aria-current=page] { color:#ffb199; background:rgba(255,75,31,.28) }
.vh-nav a.off { display:none }
/* Before measurement the static nav stays in its own grid cell. Links remain
   reachable by Tab (which scrolls the rail) or horizontal scroll when JS waits. */
@media (min-width:1001px) {
  .vh-fit-pending .vh-nav { justify-content:flex-start; overflow-x:auto; overscroll-behavior-x:contain; scrollbar-width:thin; padding:3px }
  .vh-fit-pending .vh-nav > a { flex:none }
}

.vh-mais { position:relative; display:inline-flex }
.vh-mais-btn { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:5px; min-height:36px; padding:0 .95rem; border-radius:99px; white-space:nowrap; font:500 13px/1 var(--sans); letter-spacing:.09em; text-transform:uppercase; opacity:.86; transition:background .25s, opacity .25s }
.vh-mais-btn:hover, .vh-mais-btn[aria-expanded=true] { opacity:1; background:color-mix(in srgb, currentColor 11%, transparent) }
.vh-mais-btn:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.vh-mais-btn svg { transition:transform .25s } .vh-mais-btn[aria-expanded=true] svg { transform:rotate(180deg) }
.vh-mais-panel { position:absolute; top:calc(100% + 12px); right:0; z-index:130; min-width:235px; max-height:calc(100dvh - 90px); overflow-y:auto; overscroll-behavior:contain; display:flex; flex-direction:column; gap:2px; padding:8px; border-radius:18px; background:var(--vh-bg); border:1px solid var(--vh-br); -webkit-backdrop-filter:blur(22px) saturate(1.7); backdrop-filter:blur(22px) saturate(1.7); box-shadow:var(--vh-sh), 0 18px 44px rgba(0,0,0,.22) }
.vh-mais-panel a { display:flex; align-items:center; min-height:44px; padding:.35rem .9rem; border-radius:12px; font:500 13px/1.25 var(--sans); letter-spacing:.07em; text-transform:uppercase; color:inherit; text-decoration:none; opacity:.9; transition:background .2s, opacity .2s }
.vh-mais-panel a:hover { opacity:1; background:color-mix(in srgb, currentColor 10%, transparent) }
.vh-mais-panel a[aria-current=page] { color:var(--acc-t); background:color-mix(in srgb, var(--acc) 18%, transparent) }
.vh-mais-panel > * { flex:none }
.vh-group-label { margin:.65rem .9rem .2rem; font:600 .68rem/1.25 var(--sans); letter-spacing:.12em; text-transform:uppercase; opacity:.75 }
.vh-mais-tools { display:flex; align-items:center; gap:.6rem; padding:10px 8px 4px; border-top:1px solid color-mix(in srgb, currentColor 16%, transparent); margin-top:4px }
.vh.tight .vh-tools > .vh-lang, .vh.tight .vh-tools > .vh-fs { display:none }
.vh-tools { display:flex; align-items:center; gap:.45rem; white-space:nowrap }
.vh-more { display:inline-flex; align-items:center; min-height:36px; padding:0 .9rem; border-radius:99px; border:1px solid color-mix(in srgb, currentColor 35%, transparent); font:500 13px/1 var(--sans); letter-spacing:.09em; text-transform:uppercase; transition:background .25s, color .25s, border-color .25s }
.vh-cta { display:inline-flex; align-items:center; gap:.45rem; min-height:44px; max-width:240px; padding:0 1rem; border-radius:99px; background:var(--acc); border:1px solid var(--acc); color:var(--tool-action-ink, #1a0a04); font:600 13px/1 var(--mono, monospace); white-space:nowrap; text-decoration:none }
/* P31: paginas que renderizam o header fora do wrapper .app (a /videos/, por exemplo) nao
   recebem --tool-action-ink e ficavam com texto claro sobre o laranja (2,93:1) e 36 px de
   altura. A tinta escura e os 44 px passam a ser o padrao do proprio componente. */
.vh-cta:hover { filter:brightness(1.1) }
/* No tema claro o botão de entrada ficava branco sobre laranja (3,12:1). A tinta escura é
   aplicada em --tool-action-ink, no bloco do header claro mais abaixo: uma regra solta
   `html.light .app header.vh .vh-cta` perdia na cascata para
   `html:root .app header.vh.vh-shared :is(.vh-cta,.vh-lang button.on)`. */
/* Botão de entrada do header: a pílula tinha 36 px de altura, abaixo dos 44 px recomendados
   para toque no celular. A altura do header (58 px) não muda e nada encosta no logo nem no
   tema; o mesmo valor já era usado abaixo de 355 px de largura. */
html:root .app header.vh .vh-cta { min-height:44px }
.vh-cta-ic { flex:none }
.vh-cta-t { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.vh-more:hover { background:var(--acc); border-color:var(--acc); color:#fff }
.vh-sheet-search { gap:.45rem; background:none; cursor:pointer; font-family:var(--sans) } .vh-sheet-search svg { flex:none }
.vh-lang { display:inline-flex; padding:3px; border-radius:99px; background:color-mix(in srgb, currentColor 10%, transparent) }
.vh-lang button { all:unset; box-sizing:border-box; cursor:pointer; min-width:34px; min-height:30px; display:inline-flex; align-items:center; justify-content:center; border-radius:99px; font:600 13px/1 var(--sans); letter-spacing:.08em; opacity:.75; transition:background .25s, color .25s, opacity .25s } .vh-lang button:focus-visible { outline:2px solid var(--acc); outline-offset:1px }
.vh-lang button.on { opacity:1; background:var(--acc); color:#fff }
.vh-ic { all:unset; box-sizing:border-box; cursor:pointer; width:40px; height:40px; display:inline-grid; place-items:center; border-radius:50%; transition:background .25s } .vh-ic:hover { background:color-mix(in srgb, currentColor 12%, transparent) } .vh-ic:focus-visible { outline:2px solid var(--acc); outline-offset:1px }
.vh-burger { display:none } .vh-burger-l { display:inline-grid } .vh-burger path { transition:transform .3s var(--ease); transform-origin:center } .vh.open .vh-burger .l1 { transform:translateY(4px) rotate(45deg) } .vh.open .vh-burger .l2 { transform:translateY(-4px) rotate(-45deg) }
.vh-dr-bd { position:fixed; inset:0; z-index:128; background:rgba(6,5,4,.5); -webkit-backdrop-filter:blur(3px); backdrop-filter:blur(3px) }
.vh-drawer { position:fixed; top:0; bottom:0; left:0; z-index:129; width:min(392px,90vw); display:flex; flex-direction:column; gap:1.05rem; padding:14px 16px calc(16px + env(safe-area-inset-bottom)); overflow-y:auto; overscroll-behavior:contain; background:color-mix(in srgb, var(--vh-bg) 88%, transparent); -webkit-backdrop-filter:blur(26px) saturate(1.6); backdrop-filter:blur(26px) saturate(1.6); border-right:1px solid var(--vh-br); box-shadow:0 24px 70px rgba(0,0,0,.45); color:var(--ink); transform:translateX(-102%); visibility:hidden; transition:transform .3s var(--ease), visibility .3s }
.vh.open .vh-drawer { transform:none; visibility:visible }
.vh-dr-top { display:flex; flex-direction:column; gap:.4rem }
.vh-dr-search, .vh-dr-acct { display:flex; align-items:center; gap:.5rem; min-height:44px; padding:0 .9rem; border-radius:14px; border:1px solid color-mix(in srgb, currentColor 16%, transparent); background:color-mix(in srgb, currentColor 6%, transparent); color:inherit; font:500 .95rem/1 var(--sans); text-decoration:none; cursor:pointer }
.vh-dr-search:hover, .vh-dr-acct:hover { background:color-mix(in srgb, currentColor 12%, transparent) }
.vh-dr-group { display:flex; flex-direction:column; gap:1px }
.vh-dr-k { display:flex; align-items:center; gap:.4rem; margin:0 0 .25rem; font:600 .7rem/1 var(--sans); letter-spacing:.15em; text-transform:uppercase; color:var(--mut) }
.vh-dr-a { display:flex; align-items:center; min-height:38px; padding:0 .55rem; border-radius:10px; font:400 1rem/1.15 var(--sans); color:inherit; text-decoration:none }
.vh-dr-a:hover { background:color-mix(in srgb, currentColor 9%, transparent) }
.vh-dr-a[aria-current=page] { color:var(--acc-t) }
.vh-dr-foot { margin-top:auto; display:flex; flex-direction:column; gap:.55rem; padding-top:.7rem; border-top:1px solid color-mix(in srgb, currentColor 14%, transparent) }
.vh-dr-row { display:flex; flex-wrap:wrap; align-items:center; gap:.45rem }
.vh-dr-links a { font:500 .78rem/1 var(--sans); letter-spacing:.04em; text-transform:uppercase; opacity:.8; text-decoration:none; padding:.35rem .1rem }
.vh-dr-links a:hover { opacity:1 }
@media (max-width:1280px) { .vh-nav a { padding:0 .6rem; letter-spacing:.06em } }
@media (max-width:1559px) and (min-width:1001px) { .vh-wm { display:none } }
@media (max-width:1100px) { .vh-nav a { padding:0 .7rem } }
@media (max-width:1000px) {
  .vh { padding-top:10px }
  .vh-bar { height:auto; display:flex; justify-content:space-between; background:none; border:0; box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; padding:0; gap:.5rem }
  .vh-logo, .vh-tools { background:var(--vh-bg); border:1px solid var(--vh-br); border-radius:99px; -webkit-backdrop-filter:blur(20px) saturate(1.7); backdrop-filter:blur(20px) saturate(1.7); box-shadow:var(--vh-sh), inset 0 1px 0 rgba(255,255,255,.22); transition:background .35s, border-color .35s }
  .vh-logo { padding:0 .95rem 0 .8rem; min-height:48px; min-width:0; font-size:13px; letter-spacing:.07em } .vh-v { width:20px; height:20px }
  .vh-nav, .vh-tools > .vh-lang, .vh-tools > .vh-more, .vh-tools > .vh-fs, .vh-tools > .vh-search { display:none }
  .vh-tools { padding:2px; gap:0 } .vh-ic { width:44px; height:44px } .vh-burger { display:inline-grid }
  .vh-sheet { display:flex; flex-direction:column; justify-content:flex-start; gap:1.25rem; position:fixed; inset:68px 0 0; z-index:-1; padding:12px var(--pad) calc(20px + env(safe-area-inset-bottom)); background:color-mix(in srgb, var(--bg) 90%, transparent); -webkit-backdrop-filter:blur(26px) saturate(1.5); backdrop-filter:blur(26px) saturate(1.5); color:var(--ink); opacity:0; visibility:hidden; transition:opacity .3s, visibility .3s; pointer-events:none }
  .vh.open .vh-sheet { opacity:1; visibility:visible; pointer-events:auto; transition:opacity .3s }
  .vh.open { --vh-ink:var(--ink); --vh-bg:color-mix(in srgb, var(--bg) 80%, transparent); --vh-br:var(--hair) }
  }
.vh-big { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:2px clamp(.5rem,3vw,2rem) }
.vh-big a { display:flex; align-items:center; min-height:44px; font:400 clamp(1.5rem,7.2vw,2rem)/1 var(--serif); letter-spacing:-.015em; padding:.2rem 0; overflow-wrap:anywhere }
.vh-big a[aria-current=page] { color:var(--acc-t) }
.vh-sheet-row { display:flex; flex-wrap:wrap; align-items:center; gap:.6rem; color:var(--ink) }
.vh-tidx { display:flex; flex-wrap:wrap; align-items:center; gap:.4rem }
.vh-tidx-k { flex-basis:100%; font:600 .72rem/1.2 var(--sans); letter-spacing:.14em; text-transform:uppercase; color:var(--mut); margin-bottom:.15rem }
.vh-tidx-a { display:inline-flex; align-items:center; min-height:44px; padding:.4rem .85rem; border-radius:99px; border:1px solid color-mix(in srgb, currentColor 28%, transparent); font:500 .875rem/1.2 var(--sans); letter-spacing:.015em; color:var(--ink); text-decoration:none; transition:background .2s, border-color .2s }
.vh-tidx-a:hover { background:color-mix(in srgb, currentColor 10%, transparent) }
.vh-tidx-a[aria-current=page] { border-color:var(--acc); color:var(--acc-t) }
/* Measured fit: the script adds .compact whenever the full bar does not fit, at any width and text scale. */
.vh.compact { padding-top:10px }
.vh.compact .vh-bar { height:auto; display:flex; justify-content:space-between; background:none; border:0; box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; padding:0; gap:.5rem }
.vh.compact .vh-logo, .vh.compact .vh-tools { background:var(--vh-bg); border:1px solid var(--vh-br); border-radius:99px; -webkit-backdrop-filter:blur(20px) saturate(1.7); backdrop-filter:blur(20px) saturate(1.7); box-shadow:var(--vh-sh), inset 0 1px 0 rgba(255,255,255,.22); transition:background .35s, border-color .35s }
.vh.compact .vh-logo { padding:0 .95rem 0 .8rem; min-height:48px; min-width:0; font-size:13px; letter-spacing:.07em }
.vh.compact .vh-v { width:20px; height:20px }
.vh.compact .vh-nav, .vh.compact .vh-tools > .vh-lang, .vh.compact .vh-tools > .vh-more, .vh.compact .vh-tools > .vh-fs, .vh.compact .vh-tools > .vh-search { display:none }
.vh.compact .vh-tools { padding:2px; gap:0 }
.vh.compact .vh-ic { width:44px; height:44px }
.vh.compact .vh-burger { display:inline-grid }
.vh.compact .vh-sheet { display:flex; flex-direction:column; justify-content:flex-start; gap:1.25rem; position:fixed; inset:68px 0 0; z-index:-1; padding:12px var(--pad) calc(20px + env(safe-area-inset-bottom)); background:color-mix(in srgb, var(--bg) 90%, transparent); -webkit-backdrop-filter:blur(26px) saturate(1.5); backdrop-filter:blur(26px) saturate(1.5); color:var(--ink); opacity:0; visibility:hidden; transition:opacity .3s, visibility .3s; pointer-events:none }
.vh.compact.open .vh-sheet { opacity:1; visibility:visible; pointer-events:auto; transition:opacity .3s }
.vh.compact.open { --vh-ink:var(--ink); --vh-bg:color-mix(in srgb, var(--bg) 80%, transparent); --vh-br:var(--hair) }
.vh.compact .vh-wm { display:inline }
.vh-logo { min-width:0 } .vh-logo .vh-wm { overflow:hidden; text-overflow:ellipsis }

html.menu-open, html.menu-open body { overflow:hidden }
@media (prefers-reduced-motion:reduce) { .vh, .vh-bar, .vh-nav a, .vh-sheet { transition:none } }
</style>
<style>
/* wordmark fits on phones; the open menu scrolls so A-/A+ and language are always reachable */
@media (max-width:520px) { .vh-logo { flex:1 1 auto; max-width:calc(100vw - 150px) } .vh-logo .vh-wm { font-size:11px; letter-spacing:.03em; white-space:nowrap } .vh-cta { max-width:132px; padding:0 .75rem } }
.vh-logo .vh-wm { white-space:nowrap; line-height:1.7; padding-top:.15em }

.vh-sheet-search { min-height:44px; align-self:flex-start }
.vh.open { background:var(--bg); padding-bottom:10px }
.vh-sheet-row :is(.vh-more,.vh-lang button,.fsc button) { min-height:44px }
.vh-sheet-row :is(.vh-lang button,.fsc button) { min-width:44px }
.vh-mais-panel .vh-mais-tools { flex-wrap:wrap }
.vh.compact .vh-tidx, .vh-sheet .vh-tidx { max-width:none }
.vh.compact .vh-sheet, .vh.open .vh-sheet { overflow-y:auto; overscroll-behavior:contain; -webkit-overflow-scrolling:touch }
.vh-sheet > * { flex:none }
@media (min-width:600px) and (max-height:520px) {
  .vh-big { grid-template-columns:repeat(4,minmax(0,1fr)) }
}
@media (max-width:360px) {
  .vh { padding-inline:12px }
  .vh .vh-logo { padding-inline:10px }
  .vh .vh-bar { gap:8px }
  .vh .vh-tools { min-width:0 }
  .vh .vh-cta { min-width:0; padding-inline:10px }
  .vh .vh-ic { flex:none }
}
.vh-home-contour .vh-burger { display:inline-grid; min-width:44px; min-height:44px }
.vh-home-contour .vh-sheet { display:flex; flex-direction:column; gap:1.25rem; position:fixed; inset:68px 0 0; z-index:-1; padding:12px var(--pad) calc(20px + env(safe-area-inset-bottom)); background:var(--bg); color:var(--ink); opacity:0; visibility:hidden; pointer-events:none; overflow-y:auto; overscroll-behavior:contain }
.vh-home-contour.open .vh-sheet { opacity:1; visibility:visible; pointer-events:auto }
@media(max-width:560px) {
  .vh.vh-home-contour{padding-inline:clamp(8px,4vw,18px)}
  .vh-home-contour .vh-bar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;width:100%;min-width:0}
  .vh-home-contour .vh-logo{justify-self:start;display:flex;min-width:0;max-width:100%;padding-inline:10px}
  .vh-home-contour .vh-logo .vh-wm{min-width:0;overflow:hidden;text-overflow:ellipsis}
  .vh.vh-home-contour .vh-nav,.vh.vh-home-contour .vh-tools>:is(.vh-lang,.vh-fs,.vh-search,.vh-more){display:none}
  .vh-home-contour .vh-tools{grid-column:2;min-width:0;justify-self:end;display:flex;gap:0}
  .vh-home-contour .vh-cta{flex:0 1 auto;min-width:0;max-width:clamp(74px,32vw,132px);padding-inline:8px}
  .vh-home-contour .vh-cta-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vh-home-contour .vh-ic{flex:0 0 44px;width:44px;height:44px}
}

/* The shared root navigation skin. No route markup or menu behavior changes. */
html.light .vh.vh-shared { --tool-bar:#fff }
.vh.vh-shared { --tool-bar:#000; padding:0 clamp(22px,6.4vw,96px); --vh-drop-start:30px; --vh-bar-height:58px; }
.vh.vh-shared::before { content:''; position:absolute; inset:0 0 auto; height:var(--vh-drop-start); background:var(--tool-bar); pointer-events:none; }
.vh.vh-shared .vh-bar,.vh.vh-shared .vh-mais-panel,.vh.vh-shared .vh-sheet,.vh.vh-shared .vh-logo,.vh.vh-shared .vh-tools { -webkit-backdrop-filter:none !important; backdrop-filter:none !important; }
.vh.vh-shared .vh-mais-panel,.vh.vh-shared .vh-sheet { background:var(--tool-bar) !important; }
.vh.vh-shared .vh-sheet { inset-block-start:var(--vh-bar-height); transition:none; }
.vh.vh-shared.open .vh-sheet { transition:none; }
.vh.vh-shared .vh-bar { isolation:isolate; position:relative; max-width:1090px; width:100%; height:var(--vh-bar-height); background:var(--tool-bar); border:0; border-radius:0; box-shadow:none; padding:0 17px 0 22px; }
.vh.vh-shared .vh-bar::before,.vh.vh-shared .vh-bar::after { content:''; width:min(5.4vw,68px); height:calc(var(--vh-bar-height) - var(--vh-drop-start)); position:absolute; top:var(--vh-drop-start); z-index:-1; pointer-events:none; background-color: inherit; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 28' preserveAspectRatio='none'%3E%3Cpath d='M0 0H60V28H54L0 0Z' fill='%23000'/%3E%3C/svg%3E") center/100% 100% no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 28' preserveAspectRatio='none'%3E%3Cpath d='M0 0H60V28H54L0 0Z' fill='%23000'/%3E%3C/svg%3E") center/100% 100% no-repeat; }
.vh.vh-shared .vh-bar::before { right:calc(100% - 1px); }
.vh.vh-shared .vh-bar::after { left:calc(100% - 1px); transform:scaleX(-1); }
.vh.vh-shared .vh-ic { background:#30302e; color:#f9f2ec; width:40px; height:40px; }
.vh.vh-shared .vh-ic:hover { background:#49423d; }
.vh.vh-shared .vh-lang { background:#30302e; }
.vh.vh-shared .vh-lang button { min-width:32px; border-radius:50%; }
.vh.vh-shared { --vh-ink:#f5efe8; color:var(--vh-ink); }
.vh.vh-shared.open .vh-sheet { --ink:#f5efe8; --mut:#ccc4bd; --acc-t:#ff986f; color:#f5efe8; }
.vh.vh-shared .vh-logo { border-right:1px solid #3a3936; padding-right:16px; }
.vh.vh-shared .vh-bar { background:var(--tool-bar); border:0; box-shadow:none; }
.vh.vh-shared .vh-mais-panel,.vh.vh-shared .vh-sheet { color:#f5efe8 !important; }
@media (max-width:1000px) {
  .vh.vh-shared { padding-inline:clamp(25px,6.8vw,46px); --vh-drop-start:38px; }
  .vh.vh-shared .vh-bar { height:var(--vh-bar-height); padding:0 6px 0 10px; border-radius:0; }
  .vh.vh-shared .vh-bar::before,.vh.vh-shared .vh-bar::after {
    width:clamp(25px,6.8vw,46px);
    background-color:inherit; background-image:none;
    -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 20' preserveAspectRatio='none'%3E%3Cpath d='M0 0H64V20H61L0 0Z' fill='%23000'/%3E%3C/svg%3E") center/100% 100% no-repeat;
    mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 20' preserveAspectRatio='none'%3E%3Cpath d='M0 0H64V20H61L0 0Z' fill='%23000'/%3E%3C/svg%3E") center/100% 100% no-repeat;
  }
  .vh.vh-shared .vh-logo,.vh.vh-shared .vh-tools { background:none; border:0; box-shadow:none; }
  .vh.vh-shared .vh-bar { background:var(--tool-bar); height:var(--vh-bar-height); padding-inline:0; }
  .vh.vh-shared .vh-logo { padding-inline:.7rem; }
  .vh.vh-shared .vh-tools { gap:.24rem; }
  .vh.vh-shared .vh-ic { width:44px; height:44px; }
  .vh.vh-shared .vh-tools { padding:0; }
}


/* This bar is dark in both site themes. Keep the contrast palette on the
   navigation subtree; the active theme still controls the rest of the page. */
html:root .app header.vh.vh-shared {
  --vh-ink:#f5efe8 !important;
  --vh-bg:#0e0b09f0 !important;
  --vh-br:#70665e !important;
  --vh-sh:0 8px 28px #0006 !important;
  --ink:#f5efe8;
  --mut:#ccc4bd;
  --acc:#ff9b76;
  --acc-t:#ffb398;
  --tool-focus:#ffd0a9;
  --tool-action:#ff7847;
  --tool-action-ink:#20120c;
}
html:root .app header.vh.vh-shared .vh-nav a[aria-current=page] {
  color:#ffcfbc !important;
  background:#623525 !important;
}
html:root .app header.vh.vh-shared .vh-lang { background:#30302e !important; }
html:root .app header.vh.vh-shared .vh-more { background:transparent !important; border-color:#91847b !important; }
html:root .app header.vh.vh-shared .vh-more:hover { background:#49423d !important; color:#f5efe8; }

/* Modo claro: a mesma barra em papel, com tinta escura. Sem isso o fundo branco de --tool-bar
   ficava com tinta quase branca e logo, MAPA/REDE, idiomas e A-/A+ sumiam. */
html.light:root .app header.vh.vh-shared {
  --vh-ink:#0d0d0d !important;
  --vh-bg:rgba(255,250,252,.94) !important;
  --vh-br:rgba(13,13,13,.14) !important;
  --vh-sh:0 10px 30px rgba(0,0,0,.12) !important;
  --tool-bar:#fffaf6;
  --ink:#0d0d0d;
  --mut:#5e4443;
  --acc:#b33000;
  --acc-t:#b33000;
  --tool-focus:#b33000;
  --tool-action:#ff5a1f;
  /* tinta escura sobre o laranja: 6,18:1 (era branco, 3,12:1) */
  --tool-action-ink:#1a0a04;
}
html.light:root .app header.vh.vh-shared .vh-nav a[aria-current=page] { color:#b33000 !important; background:rgba(179,48,0,.12) !important }
html.light:root .app header.vh.vh-shared .vh-lang { background:transparent !important; color:#0d0d0d !important }
html.light:root .app header.vh.vh-shared .vh-lang :is(button,a,span) { color:#0d0d0d !important }
html.light:root .app header.vh.vh-shared .vh-lang :is(button,a,span)[aria-current="page"] { background:#c8390f !important; color:#fff !important }
html.light:root .app header.vh.vh-shared :is(.vh-ic,.vh-burger,.vh-search,.vh-theme) { background:rgba(13,13,13,.06) !important; color:#0d0d0d !important; border-color:rgba(13,13,13,.14) !important }
html.light:root .app header.vh.vh-shared .vh-more { border-color:rgba(13,13,13,.22) !important; color:#0d0d0d !important }
html.light:root .app header.vh.vh-shared :is(.vh-logo,.vh-wm) { color:#0d0d0d !important }
html:root .app header.vh.vh-shared .vh-v { background:#ff8b5e; }
html:root .app header.vh.vh-shared :is(.vh-cta,.vh-lang button.on) {
  background:var(--tool-action);
  border-color:var(--tool-action);
  color:var(--tool-action-ink);
}
html:root .app header.vh.vh-shared :is(a,button):focus-visible {
  outline:2px solid var(--tool-focus);
  outline-offset:2px;
}
@media (max-width:355px) {
  .vh.vh-shared .vh-cta-public {min-height:44px;max-width:none;justify-content:center;padding-inline:10px}
  .vh.vh-shared .vh-cta-public .vh-cta-t {display:grid;min-width:max-content;gap:1px;overflow:visible;text-overflow:clip;text-align:center;font:600 11px/1.08 var(--sans,system-ui)}
  .vh.vh-shared .vh-cta-public .vh-cta-dot {display:none}
}

@media (forced-colors:active) {
  html:root .app header.vh.vh-shared :is(a,button):focus-visible { outline-color:Highlight; }
}
</style>
