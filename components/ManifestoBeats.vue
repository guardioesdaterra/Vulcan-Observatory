<template>
  <div class="man-beats">
    <div v-for="(b, i) in MAN" :key="i" class="man-b">
      <span class="mono man-k">{{ locale === 'en' ? b.ken : b.kpt }}</span>
      <p class="man-t display">
        <span v-for="(l, j) in b.lines" :key="j" class="man-l" :class="[`c${(i + j) % 4}`, (i + j) % 2 ? 'r' : 'l', { big: l.big }]" v-html="manLine(l)" />
      </p>
      <NuxtLink v-if="b.src" class="mono man-src" to="/explorar#xp-prata">{{ t(`Fonte das medidas`) }}</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
// The manifesto beats, shared by the home and by /manifesto so the two always show the same text.
const { t, locale } = useLocale()
const MAN: { kpt: string; ken: string; src?: boolean; lines: { pt: string; en: string; k?: string[]; big?: boolean }[] }[] = [
  { kpt: 'A pergunta', ken: 'The question', lines: [
    { pt: 'Hoje a pergunta é séria:', en: 'Today the question is serious:' },
    { pt: 'seremos “Zona de Sacrifício” colonial', en: 'will we be a colonial “Sacrifice Zone”', k: ['“Zona de Sacrifício”', '“Sacrifice Zone”'], big: true },
    { pt: 'ou “Reserva Federal”', en: 'or a “Federal Reserve”', k: ['“Reserva Federal”', '“Federal Reserve”'], big: true },
    { pt: 'com institutos de pesquisa e meio ambiente?', en: 'with research and environment institutes?' } ] },
  { kpt: 'O que é o Observatório', ken: 'What the Observatory is', lines: [
    { pt: 'Este observatório junta o que é público no vulcão,', en: 'This observatory gathers what is public about the volcano,' },
    { pt: 'para a água ser defendida, e o Vulcão inteiro federalizado.', en: 'so the water can be defended, and the whole Volcano made federal.', k: ['Vulcão inteiro federalizado', 'whole Volcano made federal'] } ] },
]
const manLine = (l: { pt: string; en: string; k?: string[]; big?: boolean }) => {
  const en = locale.value === 'en', txt = en ? l.en : l.pt, key = l.k ? l.k[en ? 1 : 0] : ''
  return key ? txt.replace(key, `<em>${key}</em>`) : txt
}
</script>

<style scoped>
.man-beats { display: grid; gap: clamp(3rem, 8vw, 6.5rem) }
.man-b { display: grid; gap: 1rem; grid-template-columns: 1fr; align-items: start }
.man-k { color: var(--acc-t, var(--acc)); padding-top: .9rem; letter-spacing: .14em; text-transform: uppercase; font-size: .8125rem }
.man-t { font-size: clamp(1.6rem, 3.8vw, 3.4rem); line-height: 1.08; margin: 0; display: flex; flex-direction: column; gap: .28em; overflow: hidden; padding-block: .1em }
.man-l { display: block; width: fit-content; max-width: min(100%, 38ch); border-radius: .18em; background: var(--paper); color: var(--ink); padding: .2em .44em .26em; overflow-wrap: anywhere }
.man-l.big { max-width: min(100%, 24ch); font-size: 1.12em; border-inline-start: .08em solid #ff784f }
.man-l.l { align-self: flex-start }
.man-l.r { align-self: flex-end; text-align: right }
.man-l.c0 { background: var(--acc); color: #0e0e0c }
.man-l.c1 { background: var(--ink); color: var(--bg) }
.man-l.c2 { background: #f3b48f; color: #1a1210; box-shadow: inset 0 -3px 0 var(--acc) }
.man-l.c3 { background: var(--accent-2); color: #0e0e0c }
.man-t em { font-style: italic; text-decoration: underline; text-decoration-thickness: .05em; text-underline-offset: .12em }
.man-l.c1 em { color: var(--acc); text-decoration: none }
.man-src { grid-column: 1; font-size: .8125rem; letter-spacing: .1em; text-transform: uppercase; text-decoration: underline; text-underline-offset: 3px; width: fit-content }
:global(html.dark) .man-l { background: #17100df5; color: #fff0e3 }
:global(html.dark) .man-l.c0 { background: #572212; color: #fff0e3 }
:global(html.dark) .man-l.c1 { background: #c4300f; color: #fff1e8 }
:global(html.dark) .man-l.c1 em { color: #ffb48a }
:global(html.dark) .man-l.c2 { background: #35190f; color: #ffe3cd }
:global(html.dark) .man-l em { color: #ff996e }
</style>
