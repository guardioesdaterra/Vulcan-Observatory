<template>
  <main class="bt">
    <PageHead :kicker="L('Checagem viva', 'Live fact check')" :title="L('Boatos e fatos', 'Rumors and facts')" :lede="L('As 15 afirmações mais repetidas sobre a mineração de terras raras no Planalto de Poços de Caldas, cada uma com quem diz que sim, quem contesta, o link e a data.', 'The 15 most repeated claims about rare earth mining on the Poços de Caldas plateau, each with who says yes, who disputes it, the link and the date.')" />
    <p class="bt-intro">{{ L('Esta página lista o que se diz sobre a mineração de terras raras no planalto e mostra quem confirma e quem contesta cada afirmação, com o documento e a data.', 'This page lists what is being said about rare earth mining on the plateau and shows who confirms and who disputes each claim, with the document and the date.') }}</p>
    <p class="mono bt-note">{{ L(`Fontes lidas em ${BOATOS_READ}. O status vale para a afirmação como está escrita. Afirmações de empresas e movimentos aparecem como deles, com a fonte que as publicou.`, `Sources read on ${BOATOS_READ}. The status applies to the claim as worded. Statements by companies and movements appear as theirs, with the outlet that published them.`) }}</p>

    <section class="bt-key" :aria-label="L('Legenda dos status', 'Status key')">
      <ul>
        <li v-for="k in STATUS" :key="k"><span class="bt-st" :class="k">{{ L(BOATO_STATUS[k].pt, BOATO_STATUS[k].en) }}</span><span>{{ L(BOATO_STATUS[k].dpt, BOATO_STATUS[k].den) }}</span></li>
      </ul>
    </section>

    <div class="bt-f" role="group" :aria-label="L('Filtrar por tema', 'Filter by topic')">
      <button type="button" class="chip" :class="{ on: cat === '' }" :aria-pressed="cat === ''" @click="cat = ''">{{ L('Todos', 'All') }}<i>{{ BOATOS.length }}</i></button>
      <button v-for="c in BOATO_CATS" :key="c.id" type="button" class="chip" :class="{ on: cat === c.id }" :aria-pressed="cat === c.id" @click="cat = c.id">{{ L(c.pt, c.en) }}<i>{{ BOATOS.filter((b) => b.cat === c.id).length }}</i></button>
    </div>
    <div class="bt-f" role="group" :aria-label="L('Filtrar por status', 'Filter by status')">
      <button type="button" class="chip" :class="{ on: st === '' }" :aria-pressed="st === ''" @click="st = ''">{{ L('Todos os status', 'All statuses') }}</button>
      <button v-for="k in STATUS" :key="k" type="button" class="chip" :class="{ on: st === k }" :aria-pressed="st === k" @click="st = k">{{ L(BOATO_STATUS[k].pt, BOATO_STATUS[k].en) }}<i>{{ BOATOS.filter((b) => b.status === k).length }}</i></button>
    </div>
    <p class="mono bt-count" aria-live="polite">{{ L(`${list.length} de ${BOATOS.length} afirmações`, `${list.length} of ${BOATOS.length} claims`) }}</p>

    <ol class="bt-l">
      <li v-for="b in list" :id="b.id" :key="b.id" class="bt-c">
        <div class="bt-h">
          <span class="bt-st" :class="b.status">{{ L(BOATO_STATUS[b.status].pt, BOATO_STATUS[b.status].en) }}</span>
          <span class="mono bt-cat">{{ L(catOf(b.cat).pt, catOf(b.cat).en) }}</span>
        </div>
        <h2 class="display">{{ L(b.pt, b.en) }}</h2>
        <p class="bt-s">{{ L(b.spt, b.sen) }}</p>
        <details class="bt-d" :open="openAll || openId === b.id">
          <summary>{{ L('Quem diz o quê, com fonte', 'Who says what, with sources') }}</summary>
          <div class="bt-cols">
            <div>
              <h3 class="mono">{{ L('Quem afirma', 'Who says it') }}</h3>
              <p v-if="!b.yes.length" class="bt-none">{{ L(b.yesNote!.pt, b.yesNote!.en) }}</p>
              <ul v-else><li v-for="s in b.yes" :key="s.url + s.pt">
                <b>{{ L(s.who, s.whoEn) }}</b><span>{{ L(s.pt, s.en) }}</span>
                <a :href="s.url" target="_blank" rel="noopener noreferrer">{{ L(s.date, s.dateEn) }} · {{ host(s.url) }}</a>
              </li></ul>
            </div>
            <div>
              <h3 class="mono">{{ L('Quem contesta ou qualifica', 'Who disputes or qualifies it') }}</h3>
              <ul><li v-for="s in b.no" :key="s.url + s.pt">
                <b>{{ L(s.who, s.whoEn) }}</b><span>{{ L(s.pt, s.en) }}</span>
                <a :href="s.url" target="_blank" rel="noopener noreferrer">{{ L(s.date, s.dateEn) }} · {{ host(s.url) }}</a>
              </li></ul>
            </div>
          </div>
        </details>
      </li>
    </ol>
    <p v-if="!list.length" class="bt-none">{{ L('Nenhuma afirmação com esse filtro.', 'No claims with this filter.') }}</p>

    <p class="bt-more"><NuxtLink to="/evento-12-dez" class="btn line">{{ L('Passeata de 12 de dezembro', '12 December march') }}</NuxtLink> <NuxtLink to="/fontes" class="btn line">{{ L('Fontes do observatório', 'Observatory sources') }}</NuxtLink></p>
  </main>
</template>

<script setup lang="ts">
import { BOATOS, BOATO_CATS, BOATO_STATUS, BOATOS_READ, type BoatoStatus } from '~/content/boatos'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('Boatos e fatos · Vulcan Observatory', 'Rumors and facts · Vulcan Observatory') }))
const STATUS: BoatoStatus[] = ['confirmada', 'disputa', 'sem-fonte']
const cat = ref('')
const st = ref('')
const list = computed(() => BOATOS.filter((b) => (!cat.value || b.cat === cat.value) && (!st.value || b.status === st.value)))
const catOf = (id: string) => BOATO_CATS.find((c) => c.id === id)!
// A link to #claim opens that claim's sources; ?abrir=todos opens all of them.
const openAll = ref(false)
const openId = ref('')
onMounted(() => {
  openAll.value = new URLSearchParams(location.search).get('abrir') === 'todos'
  openId.value = decodeURIComponent(location.hash.slice(1))
  if (openId.value) nextTick(() => document.getElementById(openId.value)?.scrollIntoView())
})
const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]
</script>

<style scoped>
main.bt .bt-intro { max-width:62ch; margin:1.2rem 0 .4rem; font-size:1.1rem }
main.bt .bt-note { max-width:70ch; margin:.4rem 0 1.2rem; padding:.6rem .9rem; border:2px solid var(--acc); border-radius:14px; text-transform:none; letter-spacing:.02em }
main.bt .bt-key ul { list-style:none; margin:0 0 1.4rem; padding:0; display:grid; gap:.8rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr)) }
main.bt .bt-key li { min-width:0; display:grid; gap:.4rem; align-content:start; border-top:2px solid var(--ink); padding-top:.6rem; font-size:.9rem }
main.bt .bt-st { justify-self:start; display:inline-block; font:600 .8125rem/1 var(--sans); letter-spacing:.1em; text-transform:uppercase; padding:7px 12px; border-radius:99px; border:2px solid var(--ink); color:var(--ink) }
main.bt .bt-st.confirmada { background:#1f7a4d; border-color:#1f7a4d; color:#fff }
main.bt .bt-st.disputa { background:#d03608; border-color:#d03608; color:#fff }
main.bt .bt-st.sem-fonte { background:transparent; border-color:var(--ink); border-style:dashed }
main.bt .bt-f { display:flex; flex-wrap:wrap; gap:.5rem; margin:.5rem 0 }
main.bt .bt-f .chip { min-height:44px; cursor:pointer }
main.bt .bt-count { margin:1rem 0 .6rem; color:var(--mut) }
main.bt .bt-l { list-style:none; margin:0; padding:0; display:grid; gap:1.2rem }
main.bt .bt-c { min-width:0; border:2px solid var(--ink); border-radius:18px; padding:clamp(1rem,3vw,1.6rem); display:grid; gap:.7rem; scroll-margin-top:120px }
main.bt .bt-h { display:flex; flex-wrap:wrap; align-items:center; gap:.8rem }
main.bt .bt-cat { color:var(--mut) }
main.bt h2 { font-size:clamp(1.6rem,4vw,2.4rem); font-weight:400; line-height:1.05; margin:0; max-width:32ch }
main.bt .bt-s { margin:0; max-width:72ch }
main.bt .bt-d summary { cursor:pointer; min-height:44px; display:flex; align-items:center; font-weight:600; color:var(--acc-t) }
main.bt .bt-cols { display:grid; gap:1.2rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr)); margin-top:.4rem }
main.bt .bt-cols > div { min-width:0 }
main.bt .bt-cols h3 { margin:0 0 .6rem; padding-bottom:.4rem; border-bottom:2px solid var(--ink) }
main.bt .bt-cols ul { list-style:none; margin:0; padding:0; display:grid; gap:1rem }
main.bt .bt-cols li { display:grid; gap:.25rem; font-size:.95rem; min-width:0 }
main.bt .bt-cols li a { font-size:.8125rem; color:var(--acc-t); overflow-wrap:anywhere }
main.bt .bt-none { color:var(--mut); font-size:.95rem; margin:0 }
main.bt .bt-more { display:flex; flex-wrap:wrap; gap:.6rem; margin:2rem 0 4rem }
</style>
