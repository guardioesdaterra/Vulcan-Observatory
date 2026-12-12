<template>
  <div ref="rootEl" class="hs" role="region" aria-roledescription="carousel" :aria-label="t('Destaques da Região')" @mouseenter="hold = true" @mouseleave="hold = false" @focusin="hold = true" @focusout="hold = false" @touchstart.passive="onTs" @touchend.passive="onTe" @touchcancel.passive="resumeTouch">
    <div class="hs-bg" :class="{ reelmode: isReel }" aria-hidden="true">
      <template v-if="isReel"><i v-for="(f, k) in sils" :key="k" class="hs-sil" :class="'s' + k" :style="{ '-webkit-mask-image': `url(${baseURL}/fauna/${f}.svg)`, 'mask-image': `url(${baseURL}/fauna/${f}.svg)` }" /></template>
      <img v-for="src in photoSources" :key="src" :src="src" alt=""
        :class="{ on: src === visibleSrc, 'hs-out': src === outgoingSrc }"
        :fetchpriority="src === initialSrc ? 'high' : 'auto'" decoding="async" width="1800" height="1200"
        @load="photoLoaded(src, $event)" />
    </div>
    <div class="hs-shade" aria-hidden="true" />
    <div v-if="shadeA(cur) > 0" class="hs-shade2" aria-hidden="true" :style="{ opacity: shadeA(cur) }" />
    <!-- Visual layouts: one layer for the hero shell and one per highlight, each saved and published on its own. Empty or missing = the hero stays as it was. -->
    <div v-if="shell" class="hs-lay hs-lay-shell" aria-hidden="false"><LayoutStage :doc="shell" :lang="locale" /></div>
    <div v-for="(s, i) in slides" v-show="i === cur" :key="'L' + s.id" class="hs-lay"><LayoutStage v-if="slideDoc(s.id)" :doc="slideDoc(s.id)" :lang="locale" /></div>
    <slot />
    <template v-for="(s, i) in slides" :key="'R' + s.id"><HeroReel v-if="s.layout === 'reel' && s.reel" :src="reelSrc(s.reel)" :poster="reelPoster(s)" :fallback="bgSrc(s)" :active="i === cur" :label="s.title" /></template>
    <div class="hs-card" :class="{ 'has-reel': slides[cur]?.layout === 'reel' && !!slides[cur]?.reel }" aria-live="off">
      <p class="mono hs-k">{{ t('Destaques da Região') }} · {{ String(cur + 1).padStart(2, '0') }} / {{ String(slides.length).padStart(2, '0') }}</p>
      <div v-for="(s, i) in slides" v-show="i === cur && !slideDoc(s.id)?.bg.hideCard" :key="s.id" class="hs-s" :aria-hidden="i !== cur" :role="'group'" :aria-roledescription="'slide'" :aria-label="`${i + 1} / ${slides.length}`">
        <p class="mono hs-t">{{ s.kicker }}</p>
        <h2 class="display hs-h">{{ s.title }}</h2>
        <p class="hs-p">{{ s.text }}</p>
        <p class="hs-act">
          <component :is="s.ext ? 'a' : NuxtLink" v-bind="s.ext ? { href: s.to, target: '_blank', rel: 'noopener' } : { to: s.to }" class="hs-go mono" :tabindex="i === cur ? 0 : -1">{{ s.cta || t('Abrir') }}</component>
          <ContributeBtn :kind="s.kind" :city="s.city" :note="s.title" :tabindex="i === cur ? 0 : -1" solid />
        </p>
      </div>
      <div class="hs-ctl">
        <button type="button" class="hs-b" :aria-label="t('Anterior')" @click="go(cur - 1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
        <button v-for="(s, i) in slides" :key="s.id" type="button" class="hs-d" :class="{ on: i === cur }" :aria-label="`${t('Destaque')} ${i + 1}: ${s.title}`" :aria-current="i === cur" @click="go(i)"><i /></button>
        <button type="button" class="hs-b" :aria-label="t('Próximo')" @click="go(cur + 1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
        <button v-if="auto" type="button" class="hs-b hs-p2" :aria-label="paused ? t('Retomar') : t('Pausar')" :aria-pressed="paused" @click="paused = !paused"><svg v-if="paused" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor" /></svg><svg v-else viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" /></svg></button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Full-bleed highlights carousel behind the home hero. Mobile-first fit: the fixed header and the bottom dock
// overlay the hero, so measureChrome publishes their live sizes as --hh (header bottom) and --dh (dock clearance)
// on the hero section; the mobile CSS parks the title below the header and this card with its controls above the
// dock, with svh/dvh units and safe-area insets as the pre-JS fallback.
import { NuxtLink } from '#components'
import { useDocumentVisibility, useIntervalFn, usePreferredReducedMotion, useTimeoutFn } from '@vueuse/core'
import { resolveSrc } from '~/composables/layoutDoc'
export interface HeroSlide { id: string; img: string; kicker: string; title: string; text: string; to: string; ext?: boolean; cta?: string; kind?: string; city?: string; layout?: string; reel?: string }
const props = defineProps<{ slides: HeroSlide[] }>()
const { t, locale } = useLocale()
const img = useImg()
const cfg = useRuntimeConfig(); const apiBase = useApiBase()
const layouts = useLayouts()
const shell = computed(() => layouts.value['hero:shell']?.doc || null)
const slideDoc = (id: string) => layouts.value['hero:slide:' + id]?.doc || null
const res = (v: string) => resolveSrc(v, { img, api: apiBase, site: cfg.app.baseURL })
const bgSrc = (s: HeroSlide) => { const own = slideDoc(s.id)?.bg, sh = shell.value?.bg; const pick = own?.replace && own.img ? own.img : sh?.replace && sh.img ? sh.img : ''; return pick ? res(pick) : img(s.img) }
const shadeA = (i: number) => { const s = props.slides[i]; return s ? Math.min(0.9, (slideDoc(s.id)?.bg.shade || 0) + (shell.value?.bg.shade || 0)) : 0 }
const baseURL = cfg.app.baseURL.replace(/\/$/, '')
const sils = ['plant-grass', 'puma', 'plant-tree', 'sagui', 'libelula', 'plant-leaf', 'hylidae', 'graxaim']
const reelSrc = (u: string) => u.startsWith('/videos/') ? baseURL + u : (u.startsWith('/media/') ? apiBase : '') + u
// A reel at /videos/name.mp4 uses /videos/name.jpg as its poster when present; otherwise the slide image.
const reelPoster = (s: HeroSlide) => (s.reel?.startsWith('/videos/') && /\.mp4$/.test(s.reel) ? baseURL + s.reel.replace(/\.mp4$/, '.jpg') : bgSrc(s))
const rootEl = ref<HTMLElement>(), heroOn = useOnScreen(rootEl, '0px')
const measureChrome = () => {
  const hero = rootEl.value?.closest('.hero') as HTMLElement | null
  if (!hero) return
  const vh = document.querySelector('.vh') as HTMLElement | null
  const dk = document.querySelector('.dock') as HTMLElement | null
  hero.style.setProperty('--hh', (vh ? Math.ceil(vh.getBoundingClientRect().bottom) : 0) + 'px')
  hero.style.setProperty('--dh', (dk ? Math.ceil(window.innerHeight - dk.getBoundingClientRect().top) : 0) + 'px')
}
let ro: ResizeObserver | undefined, mo: MutationObserver | undefined
const cur = ref(0), hold = ref(false), paused = ref(false), mounted = ref(false)
const reduce = usePreferredReducedMotion(), visibility = useDocumentVisibility()
const auto = computed(() => mounted.value && reduce.value !== 'reduce' && props.slides.length > 1)
const isReel = computed(() => !!(props.slides[cur.value]?.layout === 'reel' && props.slides[cur.value]?.reel))
// Opacity does not take full-screen images out of the lazy-loading viewport.
// Only request the selected background. Keep the prior image under the incoming
// one until it decodes and fades in; rapid selections cannot reveal a stale result.
const targetSrc = computed(() => { const slide = props.slides[cur.value]; return slide && !isReel.value ? bgSrc(slide) : '' })
const initialSrc = targetSrc.value
const visibleSrc = ref(initialSrc), outgoingSrc = ref('')
const photoSources = computed(() => isReel.value ? [] : [...new Set([outgoingSrc.value, visibleSrc.value, targetSrc.value].filter(Boolean))])
const { start: dropOutgoing, stop: cancelOutgoing } = useTimeoutFn(() => { outgoingSrc.value = '' }, 1150, { immediate: false })
function revealPhoto(src: string) {
  if (src !== targetSrc.value || src === visibleSrc.value) return
  outgoingSrc.value = visibleSrc.value
  visibleSrc.value = src
  dropOutgoing()
}
watch(targetSrc, (src) => {
  if (!src) { cancelOutgoing(); visibleSrc.value = ''; outgoingSrc.value = ''; return }
  // In a rapid A → B → A sequence the outgoing A may still be in the DOM.
  if (src === outgoingSrc.value) revealPhoto(src)
})
async function photoLoaded(src: string, e: Event) {
  const photo = e.currentTarget as HTMLImageElement
  try { await photo.decode() } catch { /* A loaded image can still be painted by browsers without decode support. */ }
  if (photo.isConnected && photo.naturalWidth) revealPhoto(src)
}

const go = (i: number) => { const n = props.slides.length; cur.value = n ? ((i % n) + n) % n : 0 }
watch(() => props.slides.length, (n) => { if (cur.value >= n) go(0) })
const { pause: pauseAuto, resume: resumeAuto } = useIntervalFn(() => go(cur.value + 1), 7000, { immediate: false })
watch(() => auto.value && heroOn.value && !hold.value && !paused.value && visibility.value === 'visible', (run) => run ? resumeAuto() : pauseAuto())
let x0 = 0
const { start: resumeTouch, stop: cancelResume } = useTimeoutFn(() => { hold.value = false }, 4000, { immediate: false })
const onTs = (e: TouchEvent) => { cancelResume(); x0 = e.touches[0]?.clientX ?? 0; hold.value = true }
const onTe = (e: TouchEvent) => { const dx = (e.changedTouches[0]?.clientX ?? x0) - x0; if (Math.abs(dx) > 50) go(cur.value + (dx < 0 ? 1 : -1)); resumeTouch() }
onMounted(() => {
  measureChrome()
  nextTick(measureChrome)
  ro = new ResizeObserver(measureChrome); ro.observe(document.documentElement)
  mo = new MutationObserver(measureChrome); mo.observe(document.body, { childList: true })
  addEventListener('resize', measureChrome, { passive: true })
  mounted.value = true
})
onBeforeUnmount(() => { ro?.disconnect(); mo?.disconnect(); removeEventListener('resize', measureChrome) })
</script>

<style scoped>
.hs { position:absolute; inset:0; color:#fff }
.hs-bg { position:absolute; inset:0; isolation:isolate; background:#000 }
.hs-bg.reelmode { background:radial-gradient(120% 90% at 78% 40%, #3a1a10 0%, #14100c 55%, #070605 100%) }
.hs-sil { position:absolute; background:rgba(239,234,226,.085); -webkit-mask-size:contain; mask-size:contain; -webkit-mask-repeat:no-repeat; mask-repeat:no-repeat; -webkit-mask-position:bottom; mask-position:bottom; pointer-events:none }
.hs-sil.s0 { left:-2%; bottom:0; width:46%; height:20% } .hs-sil.s1 { left:34%; bottom:3%; width:20%; height:16% } .hs-sil.s2 { left:56%; bottom:0; width:12%; height:46% }
.hs-sil.s3 { left:6%; top:18%; width:9%; height:15% } .hs-sil.s4 { left:46%; top:22%; width:7%; height:9% } .hs-sil.s5 { left:92%; bottom:0; width:7%; height:30% }
.hs-sil.s6 { left:22%; top:46%; width:6%; height:8% } .hs-sil.s7 { left:70%; bottom:2%; width:14%; height:12% }
@media (max-width:800px) { .hs-sil.s0 { width:90%; height:12% } .hs-sil.s1 { left:56%; width:36%; height:9%; bottom:34% } .hs-sil.s2 { left:2%; width:22%; height:30% } .hs-sil.s3, .hs-sil.s4, .hs-sil.s6, .hs-sil.s7 { display:none } .hs-sil.s5 { left:84%; bottom:36% } }
.hs-bg img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0; transition:opacity 1.1s ease }
.hs-bg img.on { z-index:1; opacity:1; animation:hsk 14s ease-out both }
.hs-bg img.hs-out { opacity:1 }
@keyframes hsk { from { transform:scale(1.07) } to { transform:scale(1) } }
.hs-shade { position:absolute; inset:0; background:linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.08) 32%, rgba(0,0,0,.82)) }
.hs-shade2 { position:absolute; inset:0; background:#000; pointer-events:none }
.hs-lay { position:absolute; inset:0; z-index:2; pointer-events:none }
.hs-card { position:absolute; z-index:3; right:var(--pad); bottom:clamp(1.5rem,4vw,3rem); width:min(430px, calc(100vw - 2 * var(--pad))); padding:1.2rem 1.3rem .6rem; background:rgba(16,13,10,.5); -webkit-backdrop-filter:blur(22px) saturate(1.35); backdrop-filter:blur(22px) saturate(1.35); border:1px solid rgba(255,255,255,.22); border-radius:28px; box-shadow:inset 0 1px 0 rgba(255,255,255,.22), 0 24px 60px rgba(0,0,0,.4); overflow:hidden }
.hs-card::before { content:''; position:absolute; top:0; left:1.3rem; width:46px; height:4px; border-radius:0 0 4px 4px; background:#ff4b1f }
.hs-k { margin:0 0 .9rem; font-size:0.7812rem; letter-spacing:.12em; text-transform:uppercase; color:rgba(255,255,255,.8) }
.hs-t { margin:0 0 .35rem; font-size:0.8125rem; letter-spacing:.1em; text-transform:uppercase; color:#ff8a63 }
.hs-h { margin:0; font-size:clamp(1.7rem,2.6vw,2.4rem); line-height:1; font-weight:400 }
.hs-p { margin:.7rem 0 1rem; font:400 0.9375rem/1.35 var(--sans); color:rgba(255,255,255,.9); min-height:2.7em }
.hs-act { display:flex; flex-wrap:wrap; gap:.6rem; align-items:center; margin:0 0 .9rem }
.hs-go { display:inline-flex; align-items:center; gap:.4rem; min-height:44px; padding:0 1rem; border:1px solid rgba(255,255,255,.7); border-radius:99px; color:#fff; font-size:0.8125rem; letter-spacing:.1em; text-transform:uppercase; text-decoration:none; transition:background .2s, color .2s }
.hs-go:hover { background:#fff; color:#0b0a09 }
.hs-ctl { display:flex; align-items:center; gap:.2rem; border-top:1px solid rgba(255,255,255,.2); padding-top:.5rem }
.hs-b { width:44px; height:44px; border-radius:50%; border:0; background:transparent; color:#fff; cursor:pointer; font:600 0.9375rem var(--sans) } .hs-b:hover { background:rgba(255,255,255,.15) }
.hs-d { width:28px; height:44px; border:0; background:transparent; cursor:pointer; display:grid; place-items:center } .hs-d i { display:block; width:18px; height:3px; background:rgba(255,255,255,.4); transition:background .2s, width .2s } .hs-d.on i { background:#ff4b1f; width:26px }
.hs-p2 { margin-left:auto; font-size:0.8125rem }
@media (min-width:1101px) { .hs-card.has-reel { right:calc(max(0px, (100vw - 1440px) / 2) + var(--pad) + min(76svh, 780px) * .5625 + 24px); width:min(380px, calc(100vw - 2 * var(--pad))) } }
@media (max-width:800px) {
  .hs-card { left:12px; right:12px; width:auto; max-width:520px; margin-inline:auto; bottom:calc(var(--dh, 72px + env(safe-area-inset-bottom)) + 10px); padding:.9rem 1rem .45rem; background:rgba(14,11,8,.58); -webkit-backdrop-filter:blur(16px) saturate(1.25); backdrop-filter:blur(16px) saturate(1.25); border-radius:22px }
  .hs-k { margin-bottom:.5rem }
  .hs-h { font-size:clamp(1.35rem,5.6vw,1.75rem) }
  .hs-p { min-height:0; margin:.5rem 0 .7rem; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden }
  .hs-act { margin-bottom:.55rem }
  .hs-d { width:22px }
  .hs-shade { background:linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.1) 30%, rgba(0,0,0,.5) 62%, rgba(0,0,0,.88)) }
}
@media (max-width:800px) and (max-height:560px) { .hs-p { display:none } .hs-card { padding-block:.7rem .35rem } }
@media (prefers-reduced-motion: reduce) { .hs-bg img.on { animation:none } .hs-bg img { transition:none } }
</style>
