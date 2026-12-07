<template>
  <span class="fz mono" role="group" :aria-label="en ? 'Text size' : 'Tamanho do texto'" @click.stop @pointerdown.stop>
    <button type="button" class="fz-b" :disabled="fz <= FZ_MIN" :aria-label="en ? 'Smaller text' : 'Diminuir texto'" @click="dec">A-</button>
    <button type="button" class="fz-b fz-r" :aria-label="en ? 'Reset text size' : 'Tamanho padrão'" @click="reset"><span aria-live="polite">{{ fz }}px</span></button>
    <button type="button" class="fz-b" :disabled="fz >= FZ_MAX" :aria-label="en ? 'Larger text' : 'Aumentar texto'" @click="inc">A+</button>
  </span>
</template>

<script setup lang="ts">
import { FZ_MIN, FZ_MAX } from '~/composables/useFaunaSize'
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const { fz, inc, dec, reset } = useFaunaSize()
</script>

<style scoped>
.fz { display:inline-flex; align-items:center; border:1px solid var(--hair); border-radius:999px; overflow:hidden; font-size:0.8125rem; line-height:1; letter-spacing:.06em; text-transform:none; align-self:flex-start; background:transparent }
.fz-b { all:unset; box-sizing:border-box; cursor:pointer; min-width:44px; min-height:36px; padding:0 10px; display:inline-flex; align-items:center; justify-content:center; color:var(--ink); font:inherit; font-weight:600 }
.fz-b + .fz-b { border-left:1px solid var(--hair) }
.fz-b:hover:not(:disabled), .fz-b:focus-visible { background:var(--acc); color:#0e0e0c }
.fz-b:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.fz-b:disabled { opacity:.35; cursor:default }
.fz-r { font-weight:400; color:var(--mut); min-width:52px }
</style>
