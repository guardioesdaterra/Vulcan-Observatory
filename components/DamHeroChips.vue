<template>
  <div class="dhc">
    <a v-for="b in items" :key="b.name" class="dhc-i" :class="'l' + b.lvl" href="#barragem-inb">
      <span class="mono dhc-s"><i />{{ en ? b.stEn : b.st }}</span>
      <span class="dhc-n">{{ b.name }}</span>
    </a>
    <p class="mono dhc-src"><template v-if="data">{{ t(`Fonte: boletim mensal da ANM, dados até`) }} {{ until }}.</template> <a href="#barragem-inb">{{ t(`Ver fontes e detalhes`) }} ↓</a></p>
  </div>
</template>

<script setup lang="ts">
const { data, items, until } = useDamBoard()
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
</script>

<style scoped>
.dhc { display:flex; flex-wrap:wrap; gap:.7rem; margin-top:1.6rem; max-width:62rem }
.dhc-i { display:flex; flex-direction:column; gap:.3rem; padding:.9rem 1.2rem; min-width:14rem; border-radius:20px; background:rgba(8,7,5,.72); -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,.28); border-left:4px solid #e0a526; color:#fff; text-decoration:none; transition:transform .2s, background .2s }
.dhc-i.l2 { border-left-color:#ff4b1f }
.dhc-i:hover { transform:translateY(-2px); background:rgba(8,7,5,.88) }
.dhc-s { display:inline-flex; align-items:center; gap:.45rem; font-size:0.8125rem; letter-spacing:.1em; text-transform:uppercase; color:#f3c158 }
.l2 .dhc-s { color:#ff8a63 }
.dhc-s i { width:8px; height:8px; border-radius:50%; background:currentColor }
.dhc-n { font:500 0.9375rem/1.25 var(--sans) }
.dhc-src { flex-basis:100%; margin:.3rem 0 0; font-size:0.8125rem; color:rgba(255,255,255,.85) }
.dhc-src a { color:#fff; text-underline-offset:3px }
@media (max-width:800px) { .dhc-i { flex:1 1 100%; min-height:44px } }
</style>
