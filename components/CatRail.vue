<template>
  <section class="rail">
    <header class="rail-h">
      <div><span class="mono rail-k">{{ kicker }}</span><h3 class="display">{{ title }}</h3></div>
      <div class="rail-ctl">
        <NuxtLink v-if="to" :to="to" class="mono rail-all">{{ t('Ver todos') }} →</NuxtLink>
        <button type="button" class="rail-b" :aria-label="t('Anterior')" @click="step(-1)">←</button>
        <button type="button" class="rail-b" :aria-label="t('Próximo')" @click="step(1)">→</button>
      </div>
    </header>
    <div ref="row" class="rail-row" tabindex="0" role="region" :aria-label="title"><slot /></div>
  </section>
</template>

<script setup lang="ts">
// Netflix-style row: native scroll-snap, arrows scroll by roughly one screen.
defineProps<{ title: string; kicker: string; to?: any }>()
const { t } = useLocale()
const row = ref<HTMLElement>()
const step = (d: number) => row.value?.scrollBy({ left: d * row.value.clientWidth * 0.85, behavior: 'smooth' })
</script>

<style scoped>
.rail { margin-top:clamp(2.5rem,5vw,4.5rem) }
.rail-h { display:flex; justify-content:space-between; align-items:flex-end; gap:1rem; margin-bottom:1.2rem }
.rail-k { color:var(--acc-t) } .rail-h h3 { font-size:clamp(2.2rem,4.5vw,4rem); margin:.4rem 0 0 }
.rail-ctl { display:flex; gap:.6rem; align-items:center } .rail-all { margin-right:.8rem; text-decoration:none }
.rail-b { width:46px; height:46px; border-radius:50%; border:1px solid currentColor; background:none; color:inherit; font:inherit; font-size:1.1rem; cursor:pointer; transition:background .25s,color .25s } .rail-b:hover { background:var(--ink); color:var(--bg) }
.rail-row { display:flex; gap:clamp(12px,1.6vw,22px); overflow-x:auto; scroll-snap-type:x proximity; scrollbar-width:none; padding:4px var(--pad) 10px; margin:0 calc(var(--pad) * -1); scroll-padding-left:var(--pad) }
.rail-row::-webkit-scrollbar { display:none } .rail-row:focus-visible { outline:2px solid var(--acc); outline-offset:-2px }
.rail-row > :deep(*) { scroll-snap-align:start; flex:none }
@media (max-width:700px) { .rail-b { display:none } }
</style>
