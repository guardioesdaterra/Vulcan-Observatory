<template>
  <div ref="rootEl" class="hs" role="region" aria-roledescription="carousel" :aria-label="t('Destaques da Região')" @mouseenter="hold = true" @mouseleave="hold = false" @focusin="hold = true" @focusout="hold = false" @touchstart.passive="onTs" @touchend.passive="onTe" @touchcancel.passive="resumeTouch">
    <div class="hs-media" :class="{ 'hs-media-reel': isReel }">
      <div class="hs-bg" aria-hidden="true">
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
      <template v-for="(s, i) in slides" :key="'R' + s.id"><HeroReel v-if="s.layout === 'reel' && s.reel" :src="reelSrc(s.reel)" :poster="reelPoster(s)" :fallback="bgSrc(s)" :active="i === cur" :label="s.title" /></template>
    </div>
    <div class="hs-card" aria-live="off">
      <p class="mono hs-k">{{ t('Destaques da Região') }} · {{ String(cur + 1).padStart(2, '0') }} / {{ String(slides.length).padStart(2, '0') }}</p>
      <div class="hs-ctl">
        <button type="button" class="hs-b" :aria-label="t('Anterior')" @click="go(cur - 1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
        <select class="hs-select" :value="cur" :aria-label="t('Destaques da Região')" @change="go(Number(($event.target as HTMLSelectElement).value))">
          <option v-for="(s, i) in slides" :key="s.id" :value="i">{{ i + 1 }} / {{ slides.length }} · {{ s.title }}</option>
        </select>
        <button type="button" class="hs-b" :aria-label="t('Próximo')" @click="go(cur + 1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
        <button v-if="auto" type="button" class="hs-b hs-p2" :aria-label="paused ? t('Retomar') : t('Pausar')" :aria-pressed="paused" @click="paused = !paused"><svg v-if="paused" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor" /></svg><svg v-else viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" /></svg></button>
      </div>
      <div v-for="(s, i) in slides" v-show="i === cur && !slideDoc(s.id)?.bg.hideCard" :key="s.id" class="hs-s" :aria-hidden="i !== cur" :role="'group'" :aria-roledescription="'slide'" :aria-label="`${i + 1} / ${slides.length}`">
        <p class="mono hs-t">{{ s.kicker }}</p>
        <h2 class="display hs-h">{{ s.title }}</h2>
        <p class="hs-p">{{ s.text }}</p>
        <p class="hs-act">
          <component :is="s.ext ? 'a' : NuxtLink" v-bind="s.ext ? { href: s.to, target: '_blank', rel: 'noopener' } : { to: s.to }" class="hs-go mono" :tabindex="i === cur ? 0 : -1">{{ s.cta || t('Abrir') }}</component>
          <ContributeBtn :kind="s.kind" :city="s.city" :note="s.title" :tabindex="i === cur ? 0 : -1" solid />
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Regional highlights follow the field archive in document flow.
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
const reelSrc = (u: string) => u.startsWith('/videos/') ? baseURL + u : (u.startsWith('/media/') ? apiBase : '') + u
// A reel at /videos/name.mp4 uses /videos/name.jpg as its poster when present; otherwise the slide image.
const reelPoster = (s: HeroSlide) => (s.reel?.startsWith('/videos/') && /\.mp4$/.test(s.reel) ? baseURL + s.reel.replace(/\.mp4$/, '.jpg') : bgSrc(s))
const rootEl = ref<HTMLElement>(), heroOn = useOnScreen(rootEl, '0px')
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
onMounted(() => { mounted.value = true })
</script>

<style scoped>
.hs{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:0;max-width:1510px;margin-inline:auto;color:#fff3e8;border-radius:20px;border:1px solid #553b2b;background:#100b08;isolation:isolate}
.hs-media{grid-area:1/1;position:relative;display:grid;place-items:center;min-width:0;min-height:0;aspect-ratio:2.6;overflow:hidden;isolation:isolate;border-radius:19px 19px 0 0;background:#160c09}
.hs-media-reel{aspect-ratio:auto;background:radial-gradient(ellipse at center,#572610,#100807 76%)}
.hs-bg,.hs-bg img,.hs-shade,.hs-shade2{position:absolute;inset:0;width:100%;height:100%}
.hs-bg{isolation:isolate;pointer-events:none}
.hs-bg img{object-fit:cover;opacity:0;transition:opacity .55s ease;filter:saturate(.7) sepia(.1)}
.hs-bg img.on{z-index:1;opacity:1}.hs-bg img.hs-out{opacity:1}
.hs-shade{background:linear-gradient(98deg,#1007032e,transparent 40%,#1007034d);pointer-events:none}
.hs-shade2{background:#000;pointer-events:none}
.hs-lay{position:absolute;inset:0;z-index:2;pointer-events:none}
.hs-card{grid-area:2/1;display:flex;flex-flow:column;position:relative;min-width:0;border-radius:0 0 19px 19px;padding:clamp(14px,2.8vw,30px);background:#120c09}
.hs-k,.hs-t{margin:0 0 .55rem;color:#ff9b7a;font-size:.66rem;line-height:1.3;overflow-wrap:anywhere}.hs-t{color:#decec4}
.hs-h{margin:0;font-size:clamp(1.65rem,4.8vw,3.15rem);line-height:.95;overflow-wrap:anywhere}
.hs-p{margin:.6rem 0 .9rem;font-size:.82rem;line-height:1.36;overflow-wrap:anywhere;color:#e3d2c7}
.hs-act{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin:0 0 .82rem}
.hs-act>*{min-width:0;max-width:100%;min-height:44px}.hs-act :deep(.cb-l){white-space:normal;text-overflow:clip;line-height:1.18;overflow-wrap:anywhere}
.hs-go{display:inline-flex;align-items:center;border:1px solid #896951;border-radius:99px;text-decoration:none;padding:.38em .82em;font-size:.66rem;letter-spacing:.08em;overflow-wrap:anywhere;line-height:1.2}
.hs-go:hover{background:#fff3e8;color:#140d08}
.hs-ctl{order:1;display:flex;flex-wrap:wrap;align-items:center;gap:3px;border-top:1px solid #493326;padding-top:6px;margin-top:auto}
.hs-b{display:grid;place-items:center;flex:0 0 44px;width:44px;height:44px;border-radius:50%;border:0;background:transparent;color:#fff;cursor:pointer}.hs-b:hover{background:#302019}
.hs-select{flex:1 1 120px;min-width:0;max-width:100%;min-height:44px;background:#1f140e;color:#fff;border:1px solid #79523b;border-radius:99px;padding:.25em .68em;font:500 .68rem/1.2 var(--sans);text-overflow:ellipsis}
.hs :is(a,button,select):focus-visible{outline:2px solid #ffb493;outline-offset:2px}
@media(min-width:760px){.hs{grid-template-columns:minmax(0,1.13fr) minmax(0,1fr);border-radius:24px;overflow:hidden}.hs-media{aspect-ratio:auto;border-radius:0}.hs-card{grid-area:1/2;border-radius:0}}
@media (prefers-reduced-motion:reduce){.hs-bg img{transition:none}}
</style>
