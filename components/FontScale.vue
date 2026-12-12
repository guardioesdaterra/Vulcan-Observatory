<template>
  <div class="fsc" role="group" :aria-label="t('Tamanho do texto')">
    <button type="button" :aria-label="t('Diminuir texto')" :title="t('Diminuir texto')" :disabled="i <= 0" :tabindex="tab" @click="step(-1)"><span aria-hidden="true">A−</span></button>
    <button type="button" class="rs" :aria-label="t('Tamanho padrão do texto')" :title="t('Tamanho padrão do texto')" :tabindex="tab" @click="reset"><span aria-hidden="true">{{ Math.round(scale / FONT_DEFAULT * 100) }}%</span></button>
    <button type="button" :aria-label="t('Aumentar texto')" :title="t('Aumentar texto')" :disabled="i >= STEPS.length - 1" :tabindex="tab" @click="step(1)"><span aria-hidden="true">A+</span></button>
  </div>
</template>

<script setup lang="ts">
// Root text size: html font-size = 100% x --fs. Every rem on the site follows it. Persisted across reloads; the same value
// is applied before first paint by the boot script in nuxt.config.ts, so a saved size never flashes.
import { FONT_DEFAULT, FONT_STEPS as STEPS, FONT_KEY, FONT_LARGE } from '~/utils/fontScale'
defineProps<{ tab?: number }>()
const { t } = useLocale()
const scale = useState('vo-font-scale', () => FONT_DEFAULT)
const i = computed(() => { let b = 0; STEPS.forEach((s, k) => { if (Math.abs(s - scale.value) < Math.abs(STEPS[b]! - scale.value)) b = k }); return b })
const apply = (v: number) => { const r = document.documentElement; r.style.setProperty('--fs', String(v)); r.classList.toggle('fs-lg', v >= FONT_LARGE) }
const set = (v: number) => {
  scale.value = v
  apply(v)
  try { localStorage.setItem(FONT_KEY, String(v)) } catch { /* available for this tab */ }
}
const step = (d: number) => set(STEPS[Math.min(STEPS.length - 1, Math.max(0, i.value + d))]!)
const reset = () => set(FONT_DEFAULT)
onMounted(() => {
  const initial = Number(document.documentElement.style.getPropertyValue('--fs'))
  if (initial >= .8 && initial <= 1.6) scale.value = initial
})
</script>

<style scoped>
.fsc { display:inline-flex; padding:3px; border-radius:99px; background:color-mix(in srgb, currentColor 10%, transparent) }
.fsc button { all:unset; box-sizing:border-box; cursor:pointer; min-width:36px; min-height:32px; padding:0 7px; display:inline-flex; align-items:center; justify-content:center; border-radius:99px; font:600 13px/1 var(--sans); letter-spacing:.04em; opacity:.85; transition:background .25s, color .25s, opacity .25s }
.fsc button:hover:not(:disabled) { opacity:1; background:color-mix(in srgb, currentColor 14%, transparent) }
.fsc button:disabled { opacity:.35; cursor:default }
.fsc button:focus-visible { outline:2px solid var(--acc); outline-offset:1px }
.fsc .rs { min-width:46px; font-weight:500; font-size:12px }
@media (max-width:800px) { .fsc button { min-height:44px; min-width:44px } .fsc .rs { min-width:52px } }
</style>
