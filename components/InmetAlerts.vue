<template>
  <div v-if="list.length" class="ia" :class="`ia-${variant}`">
    <div class="ia-head">
      <h3 class="mono ia-h">{{ t('Avisos meteorológicos do INMET') }}</h3>
      <span v-if="variant === 'home'" class="mono ia-when">{{ t('região') }} · {{ t('atualizado em') }} {{ dt(data?.generated_at ?? null) }}</span>
    </div>
    <ul class="ia-list">
      <li v-for="a in list" :key="`${a.id}-${a.when}`" :class="`ia-l${lvl(a)}`">
        <div class="ia-top">
          <span class="mono ia-chip"><i aria-hidden="true" />{{ t(a.severity) }}</span>
          <b class="display ia-c">{{ a.condition || a.description }}</b>
          <span class="mono ia-w">{{ t(a.when) }} · {{ win(a) }}</span>
        </div>
        <p v-if="a.risks?.length" class="ia-r">{{ a.risks.join(' ') }}</p>
        <p v-if="a.instructions?.length" class="mono ia-i">{{ t('Orientação') }}: {{ a.instructions.join(' ') }}</p>
        <p class="mono ia-src">
          <template v-if="variant === 'home'">{{ a.cities.length }} {{ t('cidades') }} · </template>
          <a :href="SOURCE" target="_blank" rel="noopener">INMET</a><template v-if="a.end"> · {{ t('até') }} {{ dt(a.end) }}</template>
        </p>
      </li>
    </ul>
    <p class="mono ia-note">{{ t('Fonte: INMET, avisos ativos filtrados pelos códigos IBGE dos municípios do observatório. O texto do aviso é publicado como o INMET escreve.') }}</p>
  </div>
  <p v-else-if="variant === 'city' && ready" class="mono ia-none">{{ t('Nenhum aviso do INMET para este município agora.') }}</p>
</template>

<script setup lang="ts">
const props = defineProps<{ variant?: 'home' | 'city'; city?: string }>()
const { active, data } = useInmetAlerts()
const { t } = useLocale()
const SOURCE = 'https://avisos.inmet.gov.br'
const ready = computed(() => !!data.value)
const lvl = (a: { severity: string }) => (a.severity === 'Grande Perigo' ? 3 : a.severity === 'Perigo' ? 2 : 1)
const dt = (s: string | null) => {
  if (!s) return ''
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/)
  return m ? `${m[3]}/${m[2]}${m[4] ? ' ' + m[4] : ''}` : s
}
const win = (a: { start: string | null; end: string | null }) => (a.start && a.end ? `${dt(a.start)} → ${dt(a.end)}` : '')
const list = computed(() => {
  const all = props.variant === 'city' && props.city ? active.value.filter((a) => a.cities.includes(props.city as string)) : active.value
  return [...all].sort((a, b) => lvl(b) - lvl(a))
})
</script>

<style scoped>
.ia { color: #efeae2; --acc: #ff6a3d; --hair: rgba(239, 234, 226, 0.22); --mut: #b9b2a5 }
.ia-home { border: 1px solid var(--hair); border-radius: 14px; padding: clamp(1rem, 2.4vw, 1.6rem); background: rgba(12, 10, 9, 0.42) }
.ia-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.4rem 0.8rem; margin: 0 0 0.9rem }
.ia-when { color: var(--mut); font-size: 0.75rem }
.ia-h { margin: 0; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.8125rem; color: var(--mut) }
.ia-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.9rem }
.ia-list > li { border-left: 3px solid var(--hair); padding: 0.35rem 0 0.35rem 0.9rem }
.ia-l3 { border-left-color: #e23b2e }
.ia-l2 { border-left-color: #ef7d24 }
.ia-l1 { border-left-color: #d8a72a }
.ia-top { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.5rem 0.8rem }
.ia-chip { display: inline-flex; align-items: center; gap: 0.4rem; text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.75rem; color: var(--mut) }
.ia-chip i { width: 0.55rem; height: 0.55rem; border-radius: 50%; background: currentColor }
.ia-l3 .ia-chip { color: #ff6a5d }
.ia-l2 .ia-chip { color: #ffa257 }
.ia-l1 .ia-chip { color: #e8c25e }
.ia-c { font-size: clamp(1.15rem, 1.8vw, 1.5rem); line-height: 1.1 }
.ia-l3 .ia-c { color: #ff8f83 }
.ia-w { color: var(--mut); font-size: 0.75rem }
.ia-r { margin: 0.45rem 0 0; line-height: 1.5; max-width: 68ch }
.ia-i, .ia-src, .ia-note, .ia-none { color: var(--mut); font-size: 0.75rem; line-height: 1.5; margin: 0.45rem 0 0; text-transform: none; letter-spacing: 0.02em }
.ia-src a, .ia-note a { color: inherit; border-bottom: 1px solid currentColor; text-decoration: none }
.ia-note { margin-top: 0.9rem }
@media (max-width: 640px) { .ia-top { gap: 0.35rem 0.6rem } .ia-w { flex-basis: 100% } }
/* No tema claro a página do município mostra este bloco no corpo claro, sobre branco: as cores
   fixas do tema escuro davam 1,20 no texto, 2,11 no texto de apoio, 2,81 no chip e 2,21 no
   título do aviso. A faixa da home (variant home) fica sobre fundo escuro e não muda. */
html:not(.dark) .ia-city { color: #171311; --mut: #50453d; --hair: rgba(23, 19, 17, 0.22) }
html:not(.dark) .ia-city .ia-l3 { border-left-color: #c0341f }
html:not(.dark) .ia-city .ia-l2 { border-left-color: #9a5410 }
html:not(.dark) .ia-city .ia-l1 { border-left-color: #7d6310 }
html:not(.dark) .ia-city .ia-l3 .ia-chip { color: #b3301d }
html:not(.dark) .ia-city .ia-l2 .ia-chip { color: #8f4d0a }
html:not(.dark) .ia-city .ia-l1 .ia-chip { color: #6f5606 }
html:not(.dark) .ia-city .ia-l3 .ia-c { color: #a52b18 }
</style>
