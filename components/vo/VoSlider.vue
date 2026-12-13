<script setup lang="ts">
// Large snap slider for project cards: name + area on every slide. Plain CSS scroll-snap, arrows and keyboard, no per-frame JS.
type Item = { id: string; title: string; area?: string; city?: string; to: any }
const props = defineProps<{ items: Item[]; label?: string }>()
const { t } = useLocale()
const el = ref<HTMLElement | null>(null)
const step = () => { const c = el.value?.querySelector('li') as HTMLElement | null; return c ? c.offsetWidth + 16 : 320 }
const go = (d: number) => el.value?.scrollBy({ left: d * step(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1) } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) } }
</script>
<template>
  <section v-if="items.length" class="vsl" :aria-label="label">
    <ul ref="el" class="vsl-t" tabindex="0" @keydown="onKey">
      <li v-for="(p, i) in items" :key="p.id">
        <NuxtLink :to="p.to" class="vsl-c">
          <span class="vsl-n mono">{{ String(i + 1).padStart(2, '0') }}</span>
          <span v-if="p.area" class="vsl-a mono">{{ p.area }}</span>
          <b class="vsl-h display">{{ p.title }}</b>
          <span v-if="p.city" class="vsl-p mono">{{ cityLabel(p.city) }}</span>
        </NuxtLink>
      </li>
    </ul>
    <div class="vsl-b">
      <button type="button" class="vsl-x" :aria-label="t('Anterior')" @click="go(-1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
      <button type="button" class="vsl-x" :aria-label="t('Próximo')" @click="go(1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
    </div>
  </section>
</template>
<style scoped>
.vsl { position:relative; margin:1rem 0 1.6rem }
.vsl-t { list-style:none; margin:0; padding:.2rem 1rem .6rem; display:flex; gap:1rem; overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none; -webkit-overflow-scrolling:touch }
.vsl-t::-webkit-scrollbar { display:none }
.vsl-t li { flex:none; width:min(84vw,460px); scroll-snap-align:start; min-width:0 }
.vsl-c { position:relative; display:flex; flex-direction:column; justify-content:flex-end; gap:.5rem; min-height:clamp(240px,34vw,340px); padding:1.2rem; border:2px solid var(--ink); border-radius:18px; background:#000; color:#fff; text-decoration:none; overflow:hidden; background-image:radial-gradient(circle at 1px 1px, rgba(255,70,20,.35) 1.2px, transparent 1.6px); background-size:9px 9px }
.vsl-c:hover, .vsl-c:focus-visible { border-color:var(--acc); outline:none }
.vsl-n { position:absolute; top:.9rem; right:1.1rem; font-size:2.6rem; line-height:1; color:var(--acc); opacity:.9 }
.vsl-a { align-self:flex-start; background:var(--acc); color:#000; padding:.25rem .6rem; border-radius:99px; font-size:.72rem; letter-spacing:.08em; text-transform:uppercase; font-weight:700 }
.vsl-h { font-size:clamp(1.5rem,3.4vw,2.3rem); font-weight:400; line-height:1.05; overflow-wrap:anywhere; background:#000; padding:.15rem 0 }
.vsl-p { font-size:.74rem; letter-spacing:.08em; text-transform:uppercase; color:#ddd }
.vsl-b { display:flex; gap:.5rem; justify-content:flex-end; padding:0 1rem }
.vsl-x { width:48px; height:48px; border-radius:50%; border:2px solid var(--ink); background:var(--bg); color:var(--ink); font-size:1.2rem; cursor:pointer }
.vsl-x:hover { border-color:var(--acc); color:var(--acc) }
@media (prefers-reduced-motion: reduce) { .vsl-t { scroll-behavior:auto } }
</style>
