<template>
  <button v-if="show" class="snd" :class="{ on }" type="button" :aria-pressed="on" :aria-label="on ? t(`Desligar o som do fundo`) : t(`Ligar o som do fundo`)" :title="on ? t(`Desligar o som`) : t(`Ligar o som`)" @click="on = !on">
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" stroke="none" />
      <template v-if="on"><path d="M15.5 9a4 4 0 0 1 0 6" /><path d="M18 6.5a8 8 0 0 1 0 11" /></template>
      <template v-else><path d="M16 9.5l5 5M21 9.5l-5 5" /></template>
    </svg>
  </button>
  <button v-if="show && on" class="snd cc" :class="{ on: cc }" type="button" :aria-pressed="cc" :aria-label="cc ? t(`Ocultar legendas`) : t(`Mostrar legendas`)" @click="cc = !cc"><span aria-hidden="true">CC</span></button>
</template>

<script setup lang="ts">
const { t } = useLocale()
const { on, cc, present } = useBgAudio()
const show = computed(() => Object.keys(present.value).length > 0)
</script>

<style scoped>
.snd { position:fixed; left:16px; top:calc(var(--stk-top, 82px) + 8px); z-index:70; width:48px; height:48px; border-radius:50%; display:grid; place-items:center; cursor:pointer;
  color:#fff; background:rgba(12,10,8,.62); border:1px solid rgba(255,255,255,.35); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px);
  transition:background .2s, transform .2s, color .2s, top .45s var(--ease) }
.snd:hover { transform:scale(1.06) }
.snd.on { background:var(--acc); border-color:var(--acc) }
.snd:focus-visible { outline:2px solid #fff; outline-offset:3px }
.snd.cc { top:calc(var(--stk-top, 82px) + 64px); font:700 0.8125rem var(--sans); letter-spacing:.04em } .snd.cc:not(.on) { background:rgba(12,10,8,.62) }
@media (max-width:800px) { .snd { left:12px } }
@media (prefers-reduced-motion:reduce) { .snd { transition:none } }
</style>
