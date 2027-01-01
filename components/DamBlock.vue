<template>
  <div class="dm">
    <section class="sec dm-sec dm-stats" aria-label="Status">
      <h3 class="mono dm-tl-h dm-ofi">{{ t(`O quadro hoje, nos dados oficiais`) }} · ANM<template v-if="until">, {{ t(`dados até`) }} {{ until }}</template></h3>
      <ul class="dm-board">
        <li v-for="b in items" :key="b.name" :class="'l' + b.lvl">
          <span class="dm-chip mono"><i />{{ en ? b.stEn : b.st }}</span>
          <b class="display">{{ b.name }}</b>
          <span class="mono dm-where">{{ b.city }} ({{ b.uf }})</span>
          <a v-if="data" class="mono" :href="data.source.url" target="_blank" rel="noopener">{{ data.source.name }} · {{ fmt(data.data_until) }}</a>
        </li>
      </ul>
      <div class="dm-split">
        <p class="mono">{{ DAM_SPLIT.total }} {{ t(`barragens com Plano de Ação de Emergência em Poços de Caldas`) }}</p>
        <div class="dm-bar" role="img" :aria-label="`${DAM_SPLIT.total}: ` + DAM_SPLIT.parts.map((x) => x.k + ' ' + x.n).join(', ')">
          <span v-for="(x, i) in DAM_SPLIT.parts" :key="x.k" :class="'p' + i" :style="{ flex: x.n }"><b class="display">{{ x.n }}</b><em class="mono">{{ x.k }}</em></span>
        </div>
        <a class="mono" :href="DAM_SPLIT.url" target="_blank" rel="noopener">{{ DAM_SPLIT.src }}</a>
      </div>
      <nav class="dm-nav mono" :aria-label="t(`Ir para`)">
        <a v-for="g in DAM_GROUPS" :key="g.id" :href="'#barragem-' + g.id">{{ en ? g.kickerEn : g.kicker }}</a>
      </nav>
      <h4 class="mono dm-tl-h">{{ t(`Linha do tempo, só com datas das fontes`) }}</h4>
      <ol class="dm-tl">
        <li v-for="e in DAM_TIMELINE" :key="e.d + e.src"><span class="mono">{{ fmt(e.d) }}</span><p>{{ en ? e.en : e.pt }}</p><a class="mono" :href="e.url" target="_blank" rel="noopener">{{ e.src }}</a></li>
      </ol>
    </section>

    <section v-for="(g, gi) in DAM_GROUPS" :id="'barragem-' + g.id" :key="g.id" class="sec dm-sec" :class="gi % 2 ? 'dm-alt' : ''">
      <div class="chap mono"><b>05.{{ gi + 1 }}</b><i /><span>{{ en ? g.kickerEn : g.kicker }}</span></div>
      <h3 class="display dm-h">{{ en ? g.titleEn : g.title }}</h3>
      <VoGlassList variant="panel" tag="ol" class="dm-list" :n="4" :step="6">
        <li v-for="(it, i) in g.items" :key="i" class="dm-row">
          <span class="mono dm-d">{{ fmt(it.d) }}</span>
          <p class="dm-t">{{ en ? it.en : it.pt }}</p>
          <a class="mono dm-s" :href="it.url" target="_blank" rel="noopener">{{ it.src }}<small v-if="it.note"> ({{ t(it.note) }})</small></a>
        </li>
      </VoGlassList>
    </section>

  </div>
</template>

<script setup lang="ts">
import { DAM_GROUPS, DAM_SPLIT, DAM_TIMELINE } from '~/content/dam'
const { data, items, until } = useDamBoard()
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
.dm { background:transparent; color:#efeae2; --ink:#efeae2; --acc-t:#ff6a3d; --mut:#b9b2a5; --hair:rgba(239,234,226,.28) }
.dm-sec { padding-block:clamp(2.5rem,6vw,5rem); padding-inline:0 } .dm-stats { padding-top:0 } .dm-ofi { margin:0 0 1rem }
.dm-alt { background:transparent; border-top:1px solid var(--hair) }
.dm-lead { color:var(--mut); margin-bottom:2.5rem; max-width:60ch; line-height:1.5 }
.dm-big { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(3,1fr); border-top:1px solid var(--hair) }
.dm-big li { padding:2rem clamp(1rem,2vw,2rem) 2rem 0; display:flex; flex-direction:column; gap:.9rem; border-right:1px solid var(--hair); padding-left:clamp(1rem,2vw,2rem) }
.dm-big li:first-child { padding-left:0 } .dm-big li:last-child { border-right:0 }
.dm-big b { font-size:clamp(2.6rem,6vw,5.5rem); line-height:.95; color:var(--acc) }
.dm-big span { font-size:1rem; line-height:1.45; color:#efeae2; max-width:30ch }
.dm-big a, .dm-s { color:var(--mut); text-decoration:none; border-bottom:1px solid transparent; line-height:1.5; text-transform:none; letter-spacing:.04em; font-size:0.8125rem }
.dm-big a:hover, .dm-s:hover { color:#efeae2; border-bottom-color:currentColor }
.dm-h { font-size:clamp(2.2rem,5vw,4.6rem); margin:0 0 2.5rem; max-width:20ch; line-height:.95 }
.dm-list { list-style:none; margin:0; padding:0; border-top:1px solid var(--hair) }
.dm-row { display:grid; grid-template-columns:9rem 1fr minmax(min(100%,14rem),24rem); gap:1.5rem; padding:1.4rem 0; border-bottom:1px solid var(--hair); align-items:start }
.dm-d { color:var(--acc); padding-top:.3rem }
.dm-t { margin:0; font-size:clamp(1rem,1.25vw,1.15rem); line-height:1.55; max-width:62ch }
.dm-s small { opacity:.75 }
.dm-note { color:var(--mut); max-width:70ch; line-height:1.5; margin:0 0 2rem; text-transform:none; letter-spacing:.03em; font-size:0.8125rem }
.dm-q { display:grid; grid-template-columns:repeat(2,1fr); gap:clamp(1.5rem,4vw,4rem) }
.dm-q blockquote { margin:0; border-left:2px solid var(--acc); padding-left:1.5rem }
.dm-q p { font-size:clamp(1.6rem,3vw,2.6rem); line-height:1.05; margin:0 0 1rem }
.dm-q footer { color:var(--mut) }
.dm-links { display:flex; flex-wrap:wrap; gap:.8rem; margin:1.5rem 0 0 }
.dm .btn { color:#efeae2; border-color:rgba(239,234,226,.5); min-height:44px }
.dm .btn:hover { background:#efeae2; color:#0b0a09 }
@media (max-width:900px) {
  .dm-big { grid-template-columns:1fr } .dm-big li, .dm-big li:first-child { border-right:0; border-bottom:1px solid var(--hair); padding-left:0 }
  .dm-row { grid-template-columns:1fr; gap:.5rem; padding:1.2rem 0 }
  .dm-q { grid-template-columns:1fr }
}

.dm-h-top { margin-bottom:1.6rem }
.dm-board { list-style:none; margin:0 0 2rem; padding:0; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.8rem }
.dm-board li { background:#141110; border:1px solid var(--hair); border-radius:22px; overflow:hidden; padding:1.5rem 1.4rem; display:flex; flex-direction:column; gap:.55rem; position:relative }
.dm-board li::before { content:''; position:absolute; left:0; top:0; right:0; height:4px; background:#e0a526 }
.dm-board li.l2::before { background:#ff4b1f }
.dm-chip { display:inline-flex; align-items:center; gap:.5rem; align-self:flex-start; padding:.3rem .7rem; border:1px solid #e0a526; border-radius:99px; color:#f3c158; font-size:0.8125rem; letter-spacing:.1em; text-transform:uppercase }
.dm-chip i { width:8px; height:8px; border-radius:50%; background:currentColor }
.l2 .dm-chip { border-color:#ff6a3d; color:#ff8a63 }
.dm-board b { font-size:clamp(1.4rem,2.4vw,2rem); line-height:1.05; font-weight:400 }
.dm-where { color:var(--mut); font-size:0.8125rem }
.dm-board a, .dm-split a, .dm-tl a { color:var(--mut); font-size:0.8125rem; text-decoration:underline; text-underline-offset:3px }
.dm-split { margin:0 0 2rem } .dm-split p { margin:0 0 .6rem; color:var(--mut) }
.dm-bar { display:flex; height:64px; margin-bottom:.5rem; gap:2px }
.dm-bar span { display:flex; align-items:center; gap:.7rem; padding:0 1rem; min-width:0 }
/* P33: o número e o rótulo da fatia laranja ficavam em branco sobre #ff4b1f (3,34:1).
   Tinta escura, a mesma do resto do site sobre o laranja: 5,76:1. */
.dm-bar .p0 { background:#ff4b1f; color:#1a0a04 } .dm-bar .p1 { background:#efeae2; color:#0b0a09 }
.dm-bar b { font-size:2rem; font-weight:400 } .dm-bar em { font-style:normal; font-size:0.8125rem; letter-spacing:.1em; text-transform:uppercase }
.dm-nav { display:flex; flex-wrap:wrap; gap:.5rem; margin:2rem 0 }
.dm-nav a { min-height:44px; display:inline-flex; align-items:center; padding:0 1rem; border:1px solid var(--hair); border-radius:99px; font-size:0.8125rem; text-decoration:none; color:var(--ink); transition:background .2s, color .2s }
.dm-nav a:hover { background:#efeae2; color:#0b0a09 }
.dm-tl-h { margin:2.4rem 0 1rem; color:var(--mut); letter-spacing:.1em; text-transform:uppercase; font-weight:500 }
.dm-tl { list-style:none; margin:0; padding:0 0 0 1.2rem; border-left:1px solid var(--hair) }
.dm-tl li { position:relative; padding:0 0 1.3rem 1.2rem; display:grid; gap:.25rem }
.dm-tl li::before { content:''; position:absolute; left:-1.2rem; top:.35rem; width:9px; height:9px; margin-left:-4px; border-radius:50%; background:#ff6a3d }
.dm-tl span { color:#ff8a63; font-size:0.8125rem } .dm-tl p { margin:0; max-width:60ch }
@media (max-width:800px) { .dm-board { grid-template-columns:1fr } .dm-bar { height:56px } }
</style>
