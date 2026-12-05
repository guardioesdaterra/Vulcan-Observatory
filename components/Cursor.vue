<template>
  <div ref="root" class="cur" aria-hidden="true"><div ref="dot" class="cur-dot" /><div ref="ring" class="cur-ring"><span ref="label" /></div></div>
</template>

<script setup lang="ts">
// Custom cursor: a dot that follows exactly, a ring that lags. Elements with data-cursor="text" grow the ring and show the text.
const root = ref<HTMLElement>(), dot = ref<HTMLElement>(), ring = ref<HTMLElement>(), label = ref<HTMLElement>()
onMounted(() => {
  if (matchMedia('(hover:none)').matches) return
  const { $gsap: gsap } = useNuxtApp() as any
  const dx = gsap.quickTo(dot.value, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot.value, 'y', { duration: 0.08 })
  const rx = gsap.quickTo(ring.value, 'x', { duration: 0.45 }), ry = gsap.quickTo(ring.value, 'y', { duration: 0.45 })
  const move = (e: PointerEvent) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY) }
  const over = (e: Event) => {
    const t = (e.target as HTMLElement)?.closest?.('[data-cursor],a,button') as HTMLElement | null
    const txt = t?.dataset?.cursor ?? (t ? '' : null)
    if (txt === null || txt === undefined) { gsap.to(ring.value, { scale: 1, duration: 0.3 }); gsap.to(dot.value, { scale: 1, duration: 0.3 }); label.value!.textContent = ''; return }
    label.value!.textContent = txt
    gsap.to(ring.value, { scale: txt ? 2.4 : 1.7, duration: 0.35 }); gsap.to(dot.value, { scale: txt ? 0 : 0.5, duration: 0.3 })
  }
  window.addEventListener('pointermove', move); window.addEventListener('pointerover', over)
  onBeforeUnmount(() => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerover', over) })
})
</script>
