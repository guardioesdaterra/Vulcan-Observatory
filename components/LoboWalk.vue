<template>
  <div class="lw">
    <div ref="el" class="lobo" role="button" tabindex="0" :aria-label="t('Lobo-guará andando. Toque para pular.')" @click="jump" @keydown.enter.prevent="jump" @keydown.space.prevent="jump">
      <div class="lobo__sprite" :style="{ backgroundImage: `url(${base}fauna/lobo-walk-sprite.webp)` }" />
    </div>
    <p class="mono lw-c">{{ t('Silhueta') }}: <a href="https://www.phylopic.org" target="_blank" rel="noopener">PhyloPic</a>, Public Domain Mark 1.0</p>
  </div>
</template>

<script setup lang="ts">
// Walking maned wolf (sprite sheet of 12 frames). Click, tap, Enter or Space makes it jump and land where it started (transform only).
const { t } = useLocale()
const base = useRuntimeConfig().app.baseURL
const el = ref<HTMLElement | null>(null)
function jump() {
  const e = el.value
  if (!e || e.classList.contains('is-jumping') || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  e.classList.add('is-jumping')
  const done = (ev: AnimationEvent) => { if (ev.animationName.indexOf('lobo-jump') < 0) return; e.classList.remove('is-jumping'); e.removeEventListener('animationend', done) }
  e.addEventListener('animationend', done)
}
</script>

<style scoped>
.lw { margin-top:.6rem; padding-top:1.6rem; display:flex; flex-direction:column; align-items:flex-start; gap:.3rem }
/* fixed aspect box: no layout shift while the sprite loads */
.lobo { position:relative; display:block; width:min(100%, 260px); aspect-ratio:389 / 353; transform-origin:50% 100%; cursor:pointer; -webkit-tap-highlight-color:transparent; touch-action:manipulation; border-radius:10px }
.lobo:focus-visible { outline:2px solid var(--acc); outline-offset:4px }
.lobo__sprite { width:100%; height:100%; background:0 0 / 1200% 100% no-repeat; animation:lobo-walk .85s steps(12) infinite }
@keyframes lobo-walk { from { background-position:0 0 } to { background-position:109.0909% 0 } }
.lobo.is-jumping { animation:lobo-jump .9s cubic-bezier(.3, 0, .4, 1) 1 }
@keyframes lobo-jump {
  0% { transform:translateY(0) scale(1, 1) }
  12% { transform:translateY(0) scale(1.07, .9) }
  32% { transform:translateY(-26%) scale(.94, 1.08) }
  50% { transform:translateY(-34%) scale(1, 1) }
  72% { transform:translateY(-12%) scale(.97, 1.04) }
  88% { transform:translateY(0) scale(1.06, .92) }
  100% { transform:translateY(0) scale(1, 1) }
}
.lw-c { margin:0; font-size:.68rem; color:var(--mut) } .lw-c a { color:inherit; text-decoration:underline }
@media (prefers-reduced-motion: reduce) { .lobo__sprite, .lobo.is-jumping { animation:none } }
</style>
