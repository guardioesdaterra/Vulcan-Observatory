<template>
  <div class="vo-loading" role="status" aria-live="polite" aria-atomic="true">
    <div class="vo-loading-inner">
      <span class="vo-loading-mark" :style="{ '--vo-loading-wolf': `url('${wolf}')` }" aria-hidden="true"></span>
      <p class="vo-loading-brand">Observatório do Vulcão</p>
      <div class="vo-loading-copy" lang="pt-BR">
        <strong>Carregando a página</strong>
        <p>Dica: explore o mapa para conhecer as cidades do Planalto. Em Vídeos, escolha um evento para ver as falas.</p>
      </div>
      <div class="vo-loading-copy" lang="en">
        <strong>Loading the page</strong>
        <p>Tip: use the map to explore the plateau’s towns. Under Videos, choose an event to watch its speakers.</p>
      </div>
      <span class="vo-loading-line" aria-hidden="true"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
const wolf = `${useRuntimeConfig().app.baseURL.replace(/\/$/, '')}/fauna/lobo.svg`
if (import.meta.client) {
  const app = useNuxtApp()
  const reveal = () => { window.dispatchEvent(new Event('vo:boot-ready')) }
  const bounded = async (work: Promise<unknown>, ms: number) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    try { await Promise.race([work, new Promise<void>(resolve => { timer = setTimeout(resolve, ms) })]) }
    finally { clearTimeout(timer) }
  }
  let started = false
  const finish = async () => {
    if (started || !document.documentElement.classList.contains('vo-boot-loading')) return
    started = true
    try {
      await nextTick()
      // 1500 ms deixava a tela de carregamento presa nas páginas pesadas: medido no /explorar,
      // o bootMotionReady estourava o teto e a splash só saía 1,2 s depois das fontes prontas.
      // Nas páginas leves as animações ficam prontas em ~400 ms, então 500 ms não muda nada lá.
      await bounded(bootMotionReady(), 500)
      // Let layout pick the first visible assets after hydration and the saved locale have applied.
      await bounded(new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))), 220)
      const images = [...document.querySelectorAll<HTMLImageElement>('.page-wrap img:not([loading="lazy"])')].filter(img => {
        if (img.closest('.hs-bg') && !img.classList.contains('on')) return false
        const r = img.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth
      })
      await bounded(Promise.allSettled([document.fonts?.ready, ...images.map(img => img.decode())]), 2000)
      await bounded(new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))), 220)
    } finally { reveal() }
  }
  if (app.isHydrating) app.hook('app:suspense:resolve', () => { void finish().catch(reveal) })
  else void finish().catch(reveal)
  app.hook('app:error', reveal)
}
</script>

<style>
.vo-loading { display: none }
html.vo-boot-loading .vo-loading { display: grid; place-items: center; box-sizing: border-box; padding: 26px; color: #fff4e9; font-family: system-ui, sans-serif; text-align: center }
.vo-loading-inner { width: min(100%, 430px); max-height: 100%; overflow: auto; display: grid; justify-items: center; gap: clamp(9px, 2vh, 17px) }
.vo-loading-mark { display: block; width: clamp(76px, 19vh, 146px); aspect-ratio: 1; background: #ff602f; -webkit-mask: var(--vo-loading-wolf) center / contain no-repeat; mask: var(--vo-loading-wolf) center / contain no-repeat }
.vo-loading-brand { margin: 0; font-weight: 750; font-size: clamp(1.05rem, 4.8vw, 1.4rem); letter-spacing: .04em }
.vo-loading-copy { max-width: 34ch; color: #e2cabe }
.vo-loading-copy strong { color: #ff8d66; font-size: .95rem }
.vo-loading-copy p { margin: .48rem 0 0; font-size: .86rem; line-height: 1.55 }
.vo-loading-copy[lang="en"], html[lang="en"] .vo-loading-copy[lang="pt-BR"], html[data-vo-loading-lang="en"] .vo-loading-copy[lang="pt-BR"] { display: none }
html[lang="en"] .vo-loading-copy[lang="en"], html[data-vo-loading-lang="en"] .vo-loading-copy[lang="en"] { display: block }
.vo-loading-line { position: relative; width: min(60%, 158px); height: 3px; margin-top: 10px; background: #3d2319; overflow: hidden }
.vo-loading-line::after { content: ''; position: absolute; inset: 0; width: 35%; background: #ff602f }
@media (prefers-reduced-motion: no-preference) {
  .vo-loading-line::after { animation: vo-loading-sweep 1.1s ease-in-out infinite alternate }
  @keyframes vo-loading-sweep { to { transform: translateX(185%) } }
}
@media print { html.vo-boot-loading .vo-loading { display: none } html.vo-boot-loading .app>:not(.vo-loading) { visibility: visible } }
</style>
