<template>
  <section class="rail">
    <header class="rail-h">
      <div><span class="mono rail-k">{{ kicker }}</span><h3 class="display">{{ title }}</h3></div>
      <div class="rail-ctl">
        <NuxtLink v-if="to" :to="to" class="mono rail-all">{{ t('Ver todos') }}</NuxtLink>
        <button type="button" class="rail-b" :aria-label="t('Anterior')" @click="step(-1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
        <button type="button" class="rail-b" :aria-label="t('Próximo')" @click="step(1)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
      </div>
    </header>
    <div
      ref="row" class="rail-row" :class="{ drag: dragging }" tabindex="0" role="region" :aria-label="title"
      @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @click.capture="swallow" @dragstart.prevent
    ><slot /></div>
  </section>
</template>

<script setup lang="ts">
// Netflix-style row: native scroll-snap, arrows scroll by roughly one screen.
defineProps<{ title: string; kicker: string; to?: any }>()
const { t } = useLocale()
const row = ref<HTMLElement>()
// Mouse drag-to-scroll (desktop). Touch and pen keep native scrolling. A drag never selects text and never fires the click on a card.
const dragging = ref(false)
let sx = 0, sl = 0, pid = -1, moved = false, active = false
function down(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || e.button !== 0 || !row.value) return
  active = true; moved = false; sx = e.clientX; sl = row.value.scrollLeft; pid = e.pointerId
}
function move(e: PointerEvent) {
  if (!active || !row.value) return
  const dx = e.clientX - sx
  if (!moved && Math.abs(dx) > 5) { moved = true; dragging.value = true; row.value.setPointerCapture(pid); getSelection()?.removeAllRanges() }
  if (moved) row.value.scrollLeft = sl - dx
}
function up() {
  if (!active) return
  active = false
  if (moved) { try { row.value?.releasePointerCapture(pid) } catch { /* already released */ } dragging.value = false }
}
function swallow(e: MouseEvent) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false } }
const step = (d: number) => row.value?.scrollBy({ left: d * row.value.clientWidth * 0.85, behavior: 'smooth' })
</script>

<style scoped>
.rail { margin-top:clamp(2.5rem,5vw,4.5rem) }
.rail-h { display:flex; justify-content:space-between; align-items:flex-end; gap:1rem; margin-bottom:1.2rem }
.rail-k { color:var(--acc-t) } .rail-h h3 { font-size:clamp(2.2rem,4.5vw,4rem); margin:.4rem 0 0 }
.rail-ctl { display:flex; gap:.6rem; align-items:center } .rail-all { margin-right:.8rem; text-decoration:none }
.rail-b { width:46px; height:46px; border-radius:50%; border:1px solid currentColor; background:none; color:inherit; font:inherit; font-size:1.1rem; cursor:pointer; transition:background .25s,color .25s } .rail-b:hover { background:var(--ink); color:var(--bg) }
.rail-row { display:flex; gap:clamp(12px,1.6vw,22px); overflow-x:auto; scroll-snap-type:x proximity; scrollbar-width:none; padding:4px var(--pad) 10px; margin:0 calc(var(--pad) * -1); scroll-padding-left:var(--pad) }
.rail-row { cursor:grab; -webkit-user-select:none; user-select:none } .rail-row :deep(a), .rail-row :deep(img) { -webkit-user-drag:none }
.rail-row.drag { cursor:grabbing; scroll-snap-type:none; scroll-behavior:auto } .rail-row.drag :deep(*) { pointer-events:none }
.rail-row::-webkit-scrollbar { display:none } .rail-row:focus-visible { outline:2px solid var(--acc); outline-offset:-2px }
.rail-row > :deep(*) { scroll-snap-align:start; flex:none }
@media (max-width:700px) { .rail-b { display:none } }
</style>
