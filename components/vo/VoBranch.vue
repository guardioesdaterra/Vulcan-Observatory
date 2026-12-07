<template>
  <nav class="vb" :aria-label="label">
    <div v-for="(g, gi) in items" :key="g.label" class="vb-g" :class="{ open: open.has(gi) }">
      <button type="button" class="vb-h" :aria-expanded="open.has(gi)" @click="toggle(gi)">{{ g.label }}<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>
      <div class="vb-fold"><ul class="vb-l">
        <li v-for="k in g.children" :key="k.value"><a :href="`#${k.value}`" :class="{ on: active === k.value }" :aria-current="active === k.value ? 'true' : undefined" @click="active = k.value">{{ k.label }}</a></li>
      </ul></div>
    </div>
  </nav>
</template>

<script setup lang="ts">
export interface VoBranchItem { label: string; children: { value: string; label: string }[] }
const props = withDefaults(defineProps<{ items: VoBranchItem[]; label?: string }>(), { label: 'Nesta página' })
const open = ref(new Set<number>([0])), active = ref('')
const toggle = (i: number) => { const s = new Set(open.value); s.has(i) ? s.delete(i) : s.add(i); open.value = s }
let io: IntersectionObserver | null = null
onMounted(() => {
  io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) active.value = e.target.id }, { rootMargin: '-30% 0px -60% 0px' })
  props.items.forEach((g) => g.children.forEach((k) => { const el = document.getElementById(k.value); if (el) io!.observe(el) }))
})
onBeforeUnmount(() => io?.disconnect())
</script>

<style scoped>
.vb { display:grid; gap:.25rem; max-width:22rem; font-size:.9rem }
.vb-h { display:flex; align-items:center; justify-content:space-between; width:100%; min-height:44px; padding:0 .25rem; background:none; border:0; border-bottom:1px solid var(--hair); color:inherit; font:inherit; font-weight:500; cursor:pointer; text-align:left }
.vb-h svg { transition:transform .25s } .open .vb-h svg { transform:rotate(180deg) }
.vb-fold { display:grid; grid-template-rows:0fr; transition:grid-template-rows .3s cubic-bezier(.23,1,.32,1) } .open .vb-fold { grid-template-rows:1fr }
.vb-l { min-height:0; overflow:hidden; list-style:none; margin:0; padding:0 0 0 1rem; position:relative }
.vb-l::before { content:''; position:absolute; left:.45rem; top:0; bottom:1.1rem; width:1.5px; background:var(--hair) }
.vb-l li { position:relative } .vb-l li::before { content:''; position:absolute; left:-.55rem; top:50%; width:.7rem; height:1.5px; background:var(--hair) }
.vb-l a { display:flex; align-items:center; min-height:40px; padding-left:.9rem; color:var(--mut); text-decoration:none }
.vb-l a.on { color:var(--acc-t); font-weight:500 } .vb-l a:hover { color:var(--ink) } .vb-l a:focus-visible { outline:2px solid var(--acc); outline-offset:-2px }
.vb-l li:has(a.on)::before { background:var(--acc-t) }
@media (prefers-reduced-motion: reduce) { .vb-fold, .vb-h svg { transition:none } }
</style>
