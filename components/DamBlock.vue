<template>
  <div class="dm">
    <section class="sec dm-sec dm-stats" aria-label="Status">
      <p class="mono dm-lead">{{ t(`Só o que tem fonte pública, com link e data. Nada aqui é acusação.`) }}</p>
      <ul class="dm-big">
        <li v-for="s in DAM_STATS" :key="s.l">
          <b class="display">{{ en ? s.kEn : s.k }}</b>
          <span>{{ en ? s.lEn : s.l }}</span>
          <a class="mono" :href="s.url" target="_blank" rel="noopener">{{ s.src }} · {{ fmt(s.d) }} ↗</a>
        </li>
      </ul>
    </section>

    <section v-for="(g, gi) in DAM_GROUPS" :id="'barragem-' + g.id" :key="g.id" class="sec dm-sec" :class="gi % 2 ? 'dm-alt' : ''">
      <div class="chap mono"><b>09.{{ gi + 1 }}</b><i /><span>{{ en ? g.kickerEn : g.kicker }}</span></div>
      <h3 class="display dm-h">{{ en ? g.titleEn : g.title }}</h3>
      <ol class="dm-list">
        <li v-for="(it, i) in g.items" :key="i" class="dm-row">
          <span class="mono dm-d">{{ fmt(it.d) }}</span>
          <p class="dm-t">{{ en ? it.en : it.pt }}</p>
          <a class="mono dm-s" :href="it.url" target="_blank" rel="noopener">{{ it.src }} ↗<small v-if="it.note"> ({{ t(it.note) }})</small></a>
        </li>
      </ol>
    </section>

    <section class="sec dm-sec dm-alt">
      <div class="chap mono"><b>09.{{ DAM_GROUPS.length + 1 }}</b><i /><span>{{ t(`No documentário`) }}</span></div>
      <h3 class="display dm-h">{{ t(`O que as pessoas dizem no filme`) }}</h3>
      <p class="mono dm-note">{{ t(`Falas de participantes do PRATA ATIVA (2024), por transcrição automática. São afirmações deles, não verificadas aqui por fonte oficial.`) }}</p>
      <div class="dm-q">
        <blockquote v-for="q in DAM_QUOTES" :key="q.t"><p class="display">“{{ en ? q.en : q.pt }}”</p><footer class="mono">PRATA ATIVA · {{ q.t }}</footer></blockquote>
      </div>
    </section>

    <section class="sec dm-sec dm-gap">
      <div class="chap mono"><b>09.{{ DAM_GROUPS.length + 2 }}</b><i /><span>{{ t(`Limites desta página`) }}</span></div>
      <h3 class="display dm-h">{{ t(`O que ainda não dá para afirmar`) }}</h3>
      <ul class="dm-gaps"><li v-for="g in DAM_GAPS" :key="g.pt">{{ en ? g.en : g.pt }}</li></ul>
      <p class="mono dm-note">{{ t(`Para o dado ao vivo, use o SIGBM Público da ANM e os avisos da Defesa Civil (199).`) }}</p>
      <p class="dm-links"><a class="btn" href="https://app.anm.gov.br/SIGBM/Publico" target="_blank" rel="noopener">SIGBM Público ↗</a><a class="btn" href="https://www.dme-pc.com.br/noticias/dados-reservatorios/" target="_blank" rel="noopener">{{ t(`Níveis das represas`) }} ↗</a></p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { DAM_STATS, DAM_GROUPS, DAM_QUOTES, DAM_GAPS } from '~/content/dam'
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const M = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const ME = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fmt = (d: string) => {
  const m = d.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/)
  if (!m) return t(d)
  const mm = m[2] ? (en.value ? ME : M)[+m[2] - 1] : ''
  return [m[3] ? +m[3] : '', mm, m[1]].filter(Boolean).join(' ')
}
</script>

<style scoped>
.dm { background:#0b0a08; color:#efeae2; --ink:#efeae2; --acc-t:#ff6a3d; --mut:#b9b2a5; --hair:rgba(239,234,226,.28) }
.dm-sec { padding-block:clamp(3.5rem,8vw,7rem) }
.dm-alt { background:#12100d }
.dm-lead { color:var(--mut); margin-bottom:2.5rem; max-width:60ch; line-height:1.5 }
.dm-big { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(3,1fr); border-top:1px solid var(--hair) }
.dm-big li { padding:2rem clamp(1rem,2vw,2rem) 2rem 0; display:flex; flex-direction:column; gap:.9rem; border-right:1px solid var(--hair); padding-left:clamp(1rem,2vw,2rem) }
.dm-big li:first-child { padding-left:0 } .dm-big li:last-child { border-right:0 }
.dm-big b { font-size:clamp(2.6rem,6vw,5.5rem); line-height:.95; color:var(--acc) }
.dm-big span { font-size:1rem; line-height:1.45; color:#efeae2; max-width:30ch }
.dm-big a, .dm-s { color:var(--mut); text-decoration:none; border-bottom:1px solid transparent; line-height:1.5; text-transform:none; letter-spacing:.04em; font-size:12px }
.dm-big a:hover, .dm-s:hover { color:#efeae2; border-bottom-color:currentColor }
.dm-h { font-size:clamp(2.2rem,5vw,4.6rem); margin:0 0 2.5rem; max-width:20ch; line-height:.95 }
.dm-list { list-style:none; margin:0; padding:0; border-top:1px solid var(--hair) }
.dm-row { display:grid; grid-template-columns:9rem 1fr minmax(14rem,24rem); gap:1.5rem; padding:1.4rem 0; border-bottom:1px solid var(--hair); align-items:start }
.dm-d { color:var(--acc); padding-top:.3rem }
.dm-t { margin:0; font-size:clamp(1rem,1.25vw,1.15rem); line-height:1.55; max-width:62ch }
.dm-s small { opacity:.75 }
.dm-note { color:var(--mut); max-width:70ch; line-height:1.5; margin:0 0 2rem; text-transform:none; letter-spacing:.03em; font-size:13px }
.dm-q { display:grid; grid-template-columns:repeat(2,1fr); gap:clamp(1.5rem,4vw,4rem) }
.dm-q blockquote { margin:0; border-left:2px solid var(--acc); padding-left:1.5rem }
.dm-q p { font-size:clamp(1.6rem,3vw,2.6rem); line-height:1.05; margin:0 0 1rem }
.dm-q footer { color:var(--mut) }
.dm-gaps { list-style:none; margin:0 0 2rem; padding:0; border-top:1px solid var(--hair); max-width:70ch }
.dm-gaps li { padding:1rem 0; border-bottom:1px solid var(--hair); line-height:1.5; font-size:1.05rem }
.dm-links { display:flex; flex-wrap:wrap; gap:.8rem; margin:1.5rem 0 0 }
.dm .btn { color:#efeae2; border-color:rgba(239,234,226,.5); min-height:44px }
.dm .btn:hover { background:#efeae2; color:#0b0a08 }
@media (max-width:900px) {
  .dm-big { grid-template-columns:1fr } .dm-big li, .dm-big li:first-child { border-right:0; border-bottom:1px solid var(--hair); padding-left:0 }
  .dm-row { grid-template-columns:1fr; gap:.5rem; padding:1.2rem 0 }
  .dm-q { grid-template-columns:1fr }
}
</style>
