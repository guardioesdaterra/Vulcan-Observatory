<template>
  <section id="filme" class="film" aria-labelledby="film-h">
    <h2 id="film-h" class="display film-h">{{ t('O que foi dito no documentário') }}</h2>
    <p class="film-lede">{{ en ? 'Everything substantive said in the documentary, as speaker statements. Each one has the film time and a link to that point in the video. Where a statement differs from a line the site sources elsewhere, a dated note sits beside it. Words the automatic captions made doubtful are flagged, not guessed.' : 'Tudo o que foi dito de substancial no documentário, como falas dos palestrantes. Cada fala traz o minuto do filme e o link para aquele ponto do vídeo. Onde ela destoa de uma linha que o site mostra com fonte, há uma nota datada ao lado. Palavras que a legenda automática deixou duvidosas aparecem marcadas, não adivinhadas.' }}</p>
    <p class="film-src mono">{{ FILM_TITLE }} · <a :href="FILM_URL" target="_blank" rel="noopener">{{ en ? 'Watch on YouTube' : 'Ver no YouTube' }}</a></p>
    <nav class="film-nav" :aria-label="en ? 'Groups' : 'Grupos'">
      <a v-for="g in FILM_GROUPS" :key="g.id" class="chip" :href="'#film-' + g.id">{{ en ? g.titleEn : g.title }}</a>
    </nav>
    <div v-for="g in FILM_GROUPS" :id="'film-' + g.id" :key="g.id" class="film-g">
      <h3 class="film-gt">{{ en ? g.titleEn : g.title }}</h3>
      <MoreList tag="ol" class="film-l" :n="4">
        <li v-for="(i, k) in g.items" :key="k" class="film-i">
          <a class="film-t mono" :href="link(i.t)" target="_blank" rel="noopener" :aria-label="(en ? 'Open the video at ' : 'Abrir o vídeo em ') + i.t">{{ i.t }}</a>
          <div class="film-b">
            <p class="film-tag mono">{{ en ? 'Statement in the documentary Prata Ativa (2024)' : 'Fala no documentário Prata Ativa (2024)' }}<span v-if="i.who"> · {{ en ? i.whoEn : i.who }}</span></p>
            <p class="film-x">{{ en ? i.en : i.pt }}</p>
            <p v-if="i.flag" class="film-f"><b>{{ en ? 'Doubt in the captions:' : 'Dúvida na legenda:' }}</b> {{ en ? i.flagEn : i.flag }}</p>
            <p v-if="i.note" class="film-n">{{ en ? i.noteEn : i.note }}</p>
          </div>
        </li>
      </MoreList>
    </div>
  </section>
</template>

<script setup lang="ts">
import { FILM_GROUPS, FILM_URL, FILM_TITLE } from '~/content/film'
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const link = (s: string) => `${FILM_URL}?t=${s.split(':').map(Number).reduce((a, n) => a * 60 + n, 0)}`
</script>

<style scoped>
.film { margin: clamp(3rem,7vw,6rem) 0 2rem }
.film-h { font-size: clamp(2rem,5vw,4rem); line-height: 1.02; margin: 0 0 1rem; max-width: 20ch }
.film-lede { max-width: 70ch; color: var(--mut) }
.film-src { font-size: 0.8125rem; letter-spacing: .04em; color: var(--mut) }
.film-nav { display: flex; flex-wrap: wrap; gap: .5rem; margin: 1.2rem 0 2rem }
.film-nav .chip { padding: 8px 12px; font-size: 0.8125rem; text-decoration: none }
.film-g { margin-top: 2.4rem; scroll-margin-top: 90px }
.film-gt { font: 400 clamp(1.5rem,2.4vw,2.2rem)/1.1 var(--serif); margin: 0 0 1rem }
.film-l { list-style: none; margin: 0; padding: 0; display: grid; gap: .9rem }
.film-i { display: grid; grid-template-columns: 4.6rem minmax(0, 1fr); gap: 1rem; border: 1px solid var(--hair); background: var(--surface); border-radius: var(--r); padding: 1rem 1.2rem }
.film-t { align-self: start; font-size: 0.8125rem; padding: 6px 8px; border: 1px solid currentColor; border-radius: 99px; text-align: center; text-decoration: none; color: var(--acc-t) }
.film-t:hover { background: var(--ink); color: var(--bg); border-color: var(--ink) }
.film-b { min-width: 0; overflow-wrap: anywhere }
.film-tag { margin: 0 0 .4rem; font-size: 0.7812rem; letter-spacing: .06em; text-transform: uppercase; color: var(--mut) }
.film-x { margin: 0; max-width: 72ch }
.film-f { margin: .5rem 0 0; font-size: .85rem; color: var(--mut) }
.film-n { margin: .6rem 0 0; font-size: .88rem; padding: .5rem .7rem; border-left: 3px solid var(--acc-t); background: color-mix(in srgb, var(--acc) 8%, transparent) }
@media (max-width: 640px) { .film-i { grid-template-columns: minmax(0, 1fr); gap: .6rem } .film-t { justify-self: start; padding: 6px 12px } }
</style>
