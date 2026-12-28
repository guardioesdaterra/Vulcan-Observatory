<template>
  <main class="ft">
    <PageHead
      :kicker="L('Acervo aberto', 'Open stack')"
      :title="L('Ferramentas', 'Tools')"
      :lede="L('Os programas de código aberto que o Observatório usa e mantém em fork, com o que roda aqui mesmo e o que só aponta para o original.', 'The open-source programs the Observatory uses and keeps as forks, with what runs right here and what only points to the original.')"
    />

    <p class="ft-intro">{{ L('Tudo é software livre, em fork público ligado ao original. O que roda sem servidor está hospedado aqui: abre, usa, fecha, e o arquivo não sai do seu aparelho. O resto continua na origem, pelo motivo escrito em cada cartão.', 'All of it is free software, forked publicly and linked upstream. Whatever runs without a server is hosted here: open it, use it, close it, and your file never leaves your device. The rest stays upstream, for the reason written on each card.') }}</p>

    <section class="ft-here" aria-labelledby="ft-here-t">
      <h2 id="ft-here-t" class="chap"><b>01</b> <i /> {{ L('Roda aqui', 'Runs here') }}</h2>
      <div class="ft-grid ft-grid-here">
        <article v-for="f in aqui" :id="'f-' + f.id" :key="f.id" class="card ft-c ft-c-here">
          <div class="ft-top">
            <h3 class="ft-name">{{ f.nome }}</h3>
            <span class="badge ok">{{ L('aqui', 'here') }}</span>
          </div>
          <p class="ft-d">{{ L(f.pt, f.en) }}</p>
          <p class="mono ft-meta">{{ f.lic }} · {{ f.up }}</p>
          <div class="ft-links">
            <a v-if="estatico(f.aberto)" :href="base + f.aberto!.slice(1)" class="btn lava">{{ L('Abrir', 'Open') }}</a>
            <NuxtLink v-else :to="f.aberto!" class="btn lava">{{ L('Abrir', 'Open') }}</NuxtLink>
            <a :href="'https://github.com/VulcanObservatory/' + f.repo" target="_blank" rel="noopener noreferrer">{{ L('código', 'code') }}</a>
            <a :href="'https://github.com/' + f.up" target="_blank" rel="noopener noreferrer">{{ L('original', 'upstream') }}</a>
          </div>
        </article>
      </div>
    </section>

    <div class="divider-pixel" aria-hidden="true" />

    <section aria-labelledby="ft-all-t">
      <h2 id="ft-all-t" class="chap"><b>02</b> <i /> {{ L('O acervo inteiro', 'The whole stack') }}</h2>
      <div class="filters">
        <label class="ft-search">
          <span class="sr">{{ L('Buscar ferramenta', 'Find a tool') }}</span>
          <input v-model="q" type="search" :placeholder="L('Buscar ferramenta', 'Find a tool')" />
        </label>
        <button type="button" class="chip" :class="{ on: cat === '' }" :aria-pressed="cat === ''" @click="cat = ''">{{ L('Todas', 'All') }}<i>{{ FERRAMENTAS.length }}</i></button>
        <button v-for="c in CATS" :key="c.id" type="button" class="chip" :class="{ on: cat === c.id }" :aria-pressed="cat === c.id" @click="cat = cat === c.id ? '' : c.id">{{ L(c.pt, c.en) }}<i>{{ porCat(c.id) }}</i></button>
      </div>
      <p class="mono ft-count" aria-live="polite">{{ L(`${lista.length} de ${FERRAMENTAS.length} ferramentas`, `${lista.length} of ${FERRAMENTAS.length} tools`) }}</p>

      <div class="ft-grid">
        <article v-for="f in lista" :id="'f-' + f.id" :key="f.id" class="card ft-c">
          <div class="ft-top">
            <h3 class="ft-name">{{ f.nome }}</h3>
            <span class="badge" :class="{ ok: f.tipo === 'aqui' }">{{ L(TIPOS[f.tipo].curtoPt, TIPOS[f.tipo].curtoEn) }}</span>
          </div>
          <p class="ft-d">{{ L(f.pt, f.en) }}</p>
          <p class="mono ft-meta">{{ f.lic }} · {{ f.up }}</p>
          <p v-if="f.tipo !== 'aqui'" class="ft-why">{{ L(TIPOS[f.tipo].pt, TIPOS[f.tipo].en) }}</p>
          <div class="ft-links">
            <a v-if="estatico(f.aberto)" :href="base + f.aberto!.slice(1)" class="ft-open">{{ L('Abrir aqui', 'Open here') }} →</a>
            <NuxtLink v-else-if="f.aberto" :to="f.aberto" class="ft-open">{{ L('Abrir aqui', 'Open here') }} →</NuxtLink>
            <a :href="'https://github.com/VulcanObservatory/' + f.repo" target="_blank" rel="noopener noreferrer">{{ L('código', 'code') }}</a>
            <a :href="'https://github.com/' + f.up" target="_blank" rel="noopener noreferrer">{{ L('original', 'upstream') }}</a>
            <a v-if="f.site" :href="f.site" target="_blank" rel="noopener noreferrer">{{ L('site', 'site') }}</a>
          </div>
        </article>
      </div>
      <p v-if="!lista.length" class="ft-none">{{ L('Nenhuma ferramenta com esse filtro.', 'No tools with this filter.') }}</p>
    </section>

    <p class="ft-more">
      <NuxtLink to="/ferramentas/editor" class="btn line">{{ L('Vulcão Editor · vídeo, conversão e áudio', 'Vulcão Editor · video, conversion and audio') }}</NuxtLink>
      <NuxtLink to="/ferramentas/reels" class="btn line">{{ L('Corta! · editor de reels', 'Corta! · reel editor') }}</NuxtLink>
      <a href="https://github.com/VulcanObservatory" target="_blank" rel="noopener noreferrer" class="btn line">{{ L('Todos os repositórios', 'All repositories') }}</a>
    </p>
  </main>
</template>

<script setup lang="ts">
import { CATS, FERRAMENTAS, TIPOS, type FerramentaCat } from '~/content/ferramentas'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const base = useRuntimeConfig().app.baseURL
useHead(() => ({ title: L('Ferramentas abertas · Observatório do Vulcão', 'Open tools · Vulcao Observatory') }))
const q = ref('')
const cat = ref<'' | FerramentaCat>('')
const aqui = FERRAMENTAS.filter((f) => f.tipo === 'aqui')
const porCat = (id: FerramentaCat) => FERRAMENTAS.filter((f) => f.cat === id).length
const lista = computed(() => {
  const term = q.value.trim().toLowerCase()
  return FERRAMENTAS.filter((f) => (!cat.value || f.cat === cat.value) && (!term || `${f.nome} ${f.pt} ${f.en} ${f.up} ${f.repo}`.toLowerCase().includes(term)))
})
// Apps estáticos hospedados em public/ têm caminho terminando em barra e são abertos como página normal.
const estatico = (p?: string) => !!p && p.endsWith('/')
</script>

<style scoped>
.ft { padding-bottom: calc(var(--dock-h, 0px) + clamp(6rem, 14vw, 11rem)) }
.ft :deep(.page-head) { padding-top: clamp(4.5rem, 9vw, 7rem) }
.ft :deep(.page-head h1) { font-size: clamp(2.8rem, 8vw, 7rem); margin-bottom: .9rem }
.ft :deep(.page-head .lede) { max-width: 58ch }
.ft :deep(.page-head .divider-pixel) { margin-top: 1.2rem; margin-bottom: 1.2rem }
.ft-intro { max-width: 62ch; font-size: 1.0625rem; color: var(--mut); margin: 0 0 clamp(2rem, 5vw, 3.5rem) }
.ft-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr)); gap: clamp(14px, 2vw, 24px) }
.ft-grid-here { grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr)) }
.ft-c { display: flex; flex-direction: column; gap: .55rem }
.ft-c-here { border-color: var(--ink) }
.ft-top { display: flex; align-items: baseline; justify-content: space-between; gap: .8rem }
.ft-name { margin: 0; font: 400 clamp(1.4rem, 2vw, 1.8rem)/1.05 var(--serif); letter-spacing: -.01em }
.ft-d { margin: 0; font-size: .98rem; line-height: 1.45 }
.ft-meta { color: var(--mut); font-size: .72rem; letter-spacing: .06em; text-transform: none; margin: 0 }
.ft-why { margin: 0; font-size: .82rem; color: var(--mut); border-left: 2px solid var(--hair); padding-left: .6rem }
.ft-links { display: flex; flex-wrap: wrap; gap: .4rem 1rem; align-items: center; margin-top: auto; padding-top: .5rem }
.ft-links a { font: 500 .8rem/1 var(--sans); letter-spacing: .06em; text-transform: uppercase; text-decoration: none; border-bottom: 1px solid currentColor; padding-bottom: 3px }
.ft-links .btn { border-bottom: 0; padding: 12px 20px }
.ft-open { color: var(--acc-t) }
.ft-search input { background: transparent; border: 0; border-bottom: 1px solid var(--ink); color: var(--ink); padding: 10px 0; font: 400 1.0625rem var(--sans); outline: 0; min-width: 13rem }
.ft-count { color: var(--mut); margin: 0 0 1.4rem }
.ft-none { color: var(--mut); margin-top: 1rem }
.ft-more { display: flex; flex-wrap: wrap; gap: .8rem; margin-top: clamp(2.5rem, 6vw, 4rem) }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0) }
@media (max-width: 800px) {
  .ft-grid, .ft-grid-here { grid-template-columns: 1fr }
  .ft-search input { min-width: 100%; width: 100% }
}
</style>
