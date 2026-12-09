<template><span class="pd-flag" hidden /></template>

<script setup lang="ts">
// Detalhes de padrões web espalhados dentro do site (cantos de seções, divisores, cartões), em CSS puro.
// Aqui só liga/desliga e escala via variáveis no <html> (ornaments.frame: on, intensity). Nada captura clique nem cobre conteúdo.
const site = useSiteConfig()
const fr = computed<any>(() => (site.value.ornaments as any)?.frame || {})
const apply = () => {
  const el = document.documentElement
  const on = fr.value.on !== false
  const k = Math.min(4, Math.max(0.25, Number(fr.value.intensity) || 1))
  el.classList.toggle('pd-off', !on)
  el.style.setProperty('--pd-s', String(k))
  el.style.setProperty('--pd-o', String(Math.min(0.9, 0.38 + 0.2 * k)))
}
const route = useRoute()
// Cada seção ganha dois detalhes (canto e divisor) como últimos filhos, com variante por posição; evita ::before/::after, que o site já usa.
const inject = () => {
  document.querySelectorAll<HTMLElement>('.page-wrap main .sec').forEach((sec, n) => {
    if (sec.querySelector(':scope > .pd-c')) return
    for (const [cls, v] of [['pd-c', n % 6], ['pd-d', n % 4], ['pd-m', (n + 1) % 5], ['pd-m pd-m2', (n + 3) % 5], ['pd-m pd-m3', (n + 2) % 5]] as const) {
      const i = document.createElement('i'); i.className = 'pd ' + cls; i.style.setProperty('--sh', String(((n * 37 + v * 11) % 30) / 100)); i.dataset.v = String(v); i.setAttribute('aria-hidden', 'true'); sec.appendChild(i)
    }
  })
}
onMounted(() => { apply(); watch(fr, apply, { deep: true }); inject(); let t: any; const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(inject, 200) }); const m = document.querySelector('.page-wrap'); if (m) mo.observe(m, { childList: true, subtree: true }); watch(() => route.path, () => setTimeout(inject, 300)); onBeforeUnmount(() => mo.disconnect()) })
</script>

<style>
html { --pd-s:1; --pd-o:.58; --c1:#ff4b1f; --c2:#ff4b1f; --c3:#c4300f; --c4:#3f7a45; --c5:#b5653a }
html.dark { --c3:#ff7a45; --c4:#5fa866 }
html.pd-off .pd { display:none !important }
.sec { position:relative; isolation:isolate }
.sec.vbg > .bgv, .sec.vbg > .bgv-rail { z-index:-1 }
.pd { position:absolute; display:block; pointer-events:none; z-index:-1; opacity:var(--pd-o,.58) }
.sec.vbg > .pd { z-index:0 }
.pd-c { width:calc(170px * var(--pd-s,1)); height:calc(170px * var(--pd-s,1)); max-width:46vw; max-height:46vw; top:0; right:0 }
.pd-c[data-v="0"] { background:radial-gradient(circle, var(--c1) 0 28%, transparent 31%) 0 0 / 10px 10px; -webkit-mask-image:linear-gradient(225deg,#000,transparent 72%); mask-image:linear-gradient(225deg,#000,transparent 72%) }
.pd-c[data-v="1"] { top:auto; bottom:0; right:auto; left:0; background:repeating-linear-gradient(45deg, var(--c2) 0 5px, transparent 5px 12px); -webkit-mask-image:linear-gradient(45deg,#000,transparent 70%); mask-image:linear-gradient(45deg,#000,transparent 70%) }
.pd-c[data-v="2"] { right:auto; left:0; background:repeating-conic-gradient(var(--c3) 0 25%, transparent 0 50%) 0 0 / 18px 18px; -webkit-mask-image:linear-gradient(135deg,#000,transparent 68%); mask-image:linear-gradient(135deg,#000,transparent 68%) }
.pd-c[data-v="3"] { top:auto; bottom:0; background:linear-gradient(var(--c4) 1.5px, transparent 1.5px) 0 0 / 14px 14px, linear-gradient(90deg, var(--c4) 1.5px, transparent 1.5px) 0 0 / 14px 14px; -webkit-mask-image:linear-gradient(315deg,#000,transparent 70%); mask-image:linear-gradient(315deg,#000,transparent 70%) }
.pd-c[data-v="4"] { right:auto; left:0; background:radial-gradient(circle, var(--c5) 0 22%, transparent 25%) 0 0 / 16px 16px, radial-gradient(circle, var(--c2) 0 14%, transparent 17%) 8px 8px / 16px 16px; -webkit-mask-image:linear-gradient(135deg,#000,transparent 70%); mask-image:linear-gradient(135deg,#000,transparent 70%) }
.pd-c[data-v="5"] { background:repeating-linear-gradient(135deg, var(--c1) 0 2px, transparent 2px 9px), repeating-linear-gradient(45deg, var(--c3) 0 2px, transparent 2px 9px); -webkit-mask-image:linear-gradient(225deg,#000,transparent 70%); mask-image:linear-gradient(225deg,#000,transparent 70%) }
.pd-d { left:var(--pad,32px); bottom:0; width:calc(120px * var(--pd-s,1)); height:calc(9px * var(--pd-s,1)); max-width:50vw }
.pd-d[data-v="0"] { background:repeating-conic-gradient(var(--c1) 0 25%, var(--c2) 0 50%) 0 0 / 9px 9px }
.pd-d[data-v="1"] { background:repeating-linear-gradient(90deg, var(--c3) 0 6px, transparent 6px 12px) }
.pd-d[data-v="2"] { left:auto; right:var(--pad,32px); background:radial-gradient(circle, var(--c4) 0 32%, transparent 36%) 0 0 / 9px 9px }
.pd-d[data-v="3"] { left:auto; right:var(--pad,32px); background:repeating-linear-gradient(135deg, var(--c5) 0 3px, transparent 3px 7px) }
/* manchas pequenas nas margens laterais (cabem no padding do site, nunca sobre o texto) */
.pd-m { width:calc(40px * var(--pd-s,1)); height:calc(40px * var(--pd-s,1)); max-width:5vw; max-height:5vw; right:0; top:calc(18% + var(--sh,0) * 40%) }
.pd-m2 { right:auto; left:0; top:calc(50% + var(--sh,0) * 30%) }
.pd-m3 { top:calc(72% + var(--sh,0) * 20%) }
.pd-m[data-v="0"] { background:radial-gradient(circle, var(--c2) 0 30%, transparent 34%) 0 0 / 7px 7px }
.pd-m[data-v="1"] { background:repeating-linear-gradient(45deg, var(--c1) 0 3px, transparent 3px 7px) }
.pd-m[data-v="2"] { background:repeating-conic-gradient(var(--c3) 0 25%, transparent 0 50%) 0 0 / 10px 10px }
.pd-m[data-v="3"] { background:linear-gradient(var(--c4) 1.5px, transparent 1.5px) 0 0 / 8px 8px, linear-gradient(90deg, var(--c4) 1.5px, transparent 1.5px) 0 0 / 8px 8px }
.pd-m[data-v="4"] { background:radial-gradient(circle, var(--c5) 0 26%, transparent 30%) 0 0 / 9px 9px, radial-gradient(circle, var(--c1) 0 16%, transparent 20%) 4px 4px / 9px 9px }
</style>
