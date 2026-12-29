<template>
  <section class="hc sec" aria-labelledby="hc-h">
    <header class="hc-head">
      <div class="hc-hgroup">
        <p class="mono hc-k"><i class="hc-dot" aria-hidden="true" />{{ en ? 'Cinema' : 'Cinema' }}</p>
        <h2 id="hc-h" class="display hc-h">{{ en ? 'The highlights, in motion' : 'Os destaques, em movimento' }}</h2>
      </div>
      <div class="hc-acts">
        <button type="button" class="btn line hc-btn" @click="openFs">{{ en ? 'Full screen' : 'Tela cheia' }}</button>
        <NuxtLink to="/videos/" class="btn line hc-btn">{{ en ? 'All videos' : 'Todos os vídeos' }}</NuxtLink>
      </div>
    </header>
    <template v-if="mounted">
      <VoScrollExpand
        v-if="hero && fxOn"
        class="hc-open"
        :src="img(hero.img)"
        :alt="t(hero.title)"
        :title="t(hero.title)"
        :scroll-hint="en ? 'Scroll to open the cinema' : 'Role para abrir o cinema'"
        :start-width="42"
        :start-height="58"
        :start-radius="22"
        :end-radius="0"
        :media-zoom="1.35"
        :overlay-scrim="0.45"
        :use-window-scroll="true"
      />
      <figure v-else-if="hero" class="hc-static">
        <img :src="img(hero.img)" :alt="t(hero.title)" loading="lazy" decoding="async" />
        <figcaption class="display">{{ t(hero.title) }}</figcaption>
      </figure>
    </template>
    <div class="hc-stage">
      <template v-if="mounted">
        <FlexCarousel
          :items="items"
          preset="liquid"
          intro="rise"
          captions
          fit="landscape"
          :card-height="cardH"
          :gap="gap"
          :radius="18"
          :lens-width="0.76"
          :lens-height="1.1"
          :tilt="58"
          :bend="0.3"
          :reach="0.34"
          curl="twist"
          :dispersion="0.38"
          :capture-wheel="false"
          :autoplay="false"
        />
      </template>
    </div>
    <Teleport to="body">
      <div v-if="fs" ref="fsEl" class="hc-fs" role="dialog" aria-modal="true" :aria-label="en ? 'Cinema' : 'Cinema'">
        <button type="button" class="hc-close" :aria-label="en ? 'Close' : 'Fechar'" @click="closeFs">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div class="hc-fsstage">
          <ClientOnly>
            <FlexCarousel
              :items="items"
              preset="liquid"
              intro="bloom"
              captions
              fit="landscape"
              :card-height="fsCardH"
              :gap="22"
              :radius="22"
              :lens-width="0.72"
              :lens-height="1.22"
              :tilt="64"
              :bend="0.34"
              :reach="0.4"
              curl="twist"
              :dispersion="0.5"
              :capture-wheel="false"
              :autoplay="false"
            />
          </ClientOnly>
        </div>
        <p class="mono hc-hint">{{ en ? 'Drag or use the arrows' : 'Arraste ou use as setas' }}</p>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import type { HeroSlide } from '~/components/HeroSlider.vue'
import FlexCarousel from '~/components/vo/FlexCarousel.vue'
const props = defineProps<{ slides: HeroSlide[] }>()
const { locale, t } = useLocale()
const en = computed(() => locale.value === 'en')
const img = useImg()
const hero = computed(() => props.slides.find(s => s.img) || null)
const fx = useFxEnabled()
const mounted = ref(false)
// Movimento reduzido ou efeito desligado: cartao estatico no lugar da expansao.
const fxOn = computed(() => fx.value)
onMounted(() => { mounted.value = true })
const items = computed(() => props.slides.map(s => ({ src: img(s.img), alt: t(s.title), title: t(s.title), subtitle: t(s.kicker) })))
// cardHeight e uma FRACAO da altura do container (nao pixels): o componente multiplica por height.
const cardH = ref(0.86), gap = ref(14), fsCardH = ref(0.72)
const fs = ref(false), fsEl = ref<HTMLElement | null>(null)
let mq: MediaQueryList | undefined
function measure() {
  const w = window.innerWidth
  cardH.value = w < 640 ? 0.78 : w < 1000 ? 0.82 : 0.86
  gap.value = w < 640 ? 8 : 14
  fsCardH.value = 0.72
}
function onKey(e: KeyboardEvent) { if (e.key === 'Escape') closeFs() }
async function openFs() {
  fs.value = true
  document.documentElement.classList.add('hc-lock')
  addEventListener('keydown', onKey)
  await nextTick()
  const el = fsEl.value
  if (el?.requestFullscreen) { try { await el.requestFullscreen() } catch { /* overlay já cobre a tela */ } }
}
async function closeFs() {
  fs.value = false
  document.documentElement.classList.remove('hc-lock')
  removeEventListener('keydown', onKey)
  if (document.fullscreenElement) { try { await document.exitFullscreen() } catch { /* ignore */ } }
}
onMounted(() => { measure(); addEventListener('resize', measure) })
onBeforeUnmount(() => { removeEventListener('resize', measure); removeEventListener('keydown', onKey); document.documentElement.classList.remove('hc-lock') })
</script>

<style scoped>
.hc{--ice:168,214,255;margin-top:clamp(1.2rem,3vw,2.2rem)}
.hc-head{display:flex;align-items:end;justify-content:space-between;gap:1rem;flex-wrap:wrap;padding-bottom:.6rem;border-bottom:1px solid rgba(var(--ice),.16);margin-bottom:.7rem}
.hc-k{display:inline-flex;align-items:center;gap:.5rem;margin:0 0 .3rem;color:var(--acc-t);letter-spacing:.16em;text-transform:uppercase;font-size:.68rem}
.hc-dot{width:7px;height:7px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 4px rgba(255,75,31,.22)}
.hc-h{margin:0;font-size:clamp(1.5rem,3vw,2.4rem);line-height:1}
.hc-acts{display:flex;gap:.45rem;flex-wrap:wrap}
.hc-btn{min-height:40px;padding:.35rem 1rem;font-size:.82rem}
.hc-static{position:relative;margin:0 0 clamp(.8rem,2vw,1.4rem);height:clamp(240px,52vh,520px);border-radius:22px;overflow:hidden;border:1px solid rgba(var(--ice),.16);background:#0a0a0b}
.hc-static img{width:100%;height:100%;object-fit:cover;display:block}
.hc-static figcaption{position:absolute;left:0;right:0;bottom:clamp(.8rem,3vw,1.6rem);margin:0;padding:0 6%;text-align:center;color:#fff;font-size:clamp(1rem,2.4vw,1.9rem);line-height:1.15;text-shadow:0 2px 24px rgba(0,0,0,.6)}
.hc-open{position:relative;height:88vh;margin-bottom:clamp(.8rem,2vw,1.4rem);border-radius:22px;overflow:hidden;border:1px solid rgba(var(--ice),.16)}
.hc-stage{position:relative;height:var(--h,340px);border-radius:22px;overflow:hidden;border:1px solid rgba(var(--ice),.16);background:radial-gradient(120% 120% at 50% 0%,rgba(var(--ice),.08),rgba(6,8,11,.9))}
@media(max-width:640px){.hc-stage{height:250px}}
.hc-fs{position:fixed;inset:0;z-index:2147483000;display:grid;grid-template-rows:1fr auto;place-items:center;background:radial-gradient(90% 90% at 50% 0%,#0d1218,#000 70%);padding:clamp(1rem,3vw,2rem)}
.hc-fsstage{width:100%;height:min(72vh,640px);align-self:center}
.hc-close{position:absolute;top:clamp(.7rem,2vw,1.4rem);right:clamp(.7rem,2vw,1.4rem);width:44px;height:44px;border-radius:50%;border:1px solid rgba(var(--ice),.28);background:rgba(8,12,18,.7);color:#fff;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(10px)}
.hc-close:hover{border-color:var(--acc);color:var(--acc)}
.hc-hint{margin:.6rem 0 0;color:rgba(255,255,255,.55);font-size:.7rem;letter-spacing:.12em;text-transform:uppercase}
:global(html.hc-lock){overflow:hidden}
</style>
