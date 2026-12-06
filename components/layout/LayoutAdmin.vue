<template>
  <section class="la" aria-labelledby="la-t">
    <header class="la-top">
      <div>
        <h2 id="la-t" class="display la-h">{{ t('Editor visual') }}</h2>
        <p class="la-lede">{{ t('Cada destaque tem a sua própria tela, com rascunho, publicação e histórico separados. A estrutura da hero (fundo e camadas comuns) também é independente.') }}</p>
      </div>
    </header>
    <nav class="scopes" :aria-label="t('Escolha o que editar')">
      <button v-for="s in scopes" :key="s.scope" type="button" class="sc" :class="{ on: scope === s.scope }" :aria-pressed="scope === s.scope" @click="scope = s.scope">
        <b class="mono">{{ s.shell ? t('Estrutura') : String(s.n).padStart(2, '0') }}</b>
        <span>{{ s.label }}</span>
        <i v-if="state[s.scope]?.has_draft" class="dot warn" :title="t('Rascunho não publicado')" />
        <i v-else-if="(state[s.scope]?.version || 0) > 0" class="dot ok" :title="t('Publicado')" />
      </button>
    </nav>
    <p class="safe mono">{{ t('Segurança: blocos HTML e JS rodam em um iframe isolado (sandbox, sem acesso ao site, aos cookies nem à sua sessão de admin). SVG vira imagem e é validado no servidor; links só https, /caminho ou #âncora. Só administradores gravam; cada gravação vai para a auditoria com o seu e-mail.') }}</p>
    <LayoutEditor v-if="cur" :key="'ed'" :scope="scope" :ctx="cur.ctx" @state="onState" />
  </section>
</template>

<script setup lang="ts">
import { HERO_DEFAULTS } from '~/content/hero-defaults'
import { vulcanApi } from '~/composables/useVulcanAuth'
const { t } = useLocale()
const scope = ref('hero:shell')
const state = reactive<Record<string, { has_draft: boolean; version: number }>>({})
const rows = ref<any[]>([])
onMounted(async () => {
  try { rows.value = (await vulcanApi<{ slides: any[] }>('/admin/hero')).slides || [] } catch { /* defaults only */ }
  try { for (const r of (await vulcanApi<{ scopes: any[] }>('/admin/layout')).scopes || []) state[r.scope] = { has_draft: !!r.draft_at && r.draft_at > (r.published_at || ''), version: r.version } } catch { /* offline */ }
})
const scopes = computed(() => {
  const by = new Map(rows.value.map((r) => [r.id, r]))
  const defs = HERO_DEFAULTS.filter((d) => !by.get(d.id)?.hidden).map((d) => ({ id: d.id, label: by.get(d.id)?.title_pt || d.label, img: by.get(d.id)?.img || d.img, kicker: by.get(d.id)?.kicker_pt || d.kicker, title: by.get(d.id)?.title_pt || d.title, text: by.get(d.id)?.text_pt || d.text, cta: by.get(d.id)?.cta_pt || d.cta }))
  const custom = rows.value.filter((r) => !HERO_DEFAULTS.some((d) => d.id === r.id) && !r.hidden).map((r) => ({ id: r.id, label: r.title_pt || r.id, img: r.img || 'sc-03', kicker: r.kicker_pt || '', title: r.title_pt || '', text: r.text_pt || '', cta: r.cta_pt || '' }))
  const first = defs[0]
  return [
    { scope: 'hero:shell', shell: true, n: 0, label: t('Hero (fundo e camadas comuns)'), ctx: { isShell: true, label: t('Estrutura da hero'), img: first?.img || 'sc-03', kicker: t('Destaques da Região'), title: t('Observatório do Vulcão'), text: '', cta: '' } },
    ...[...defs, ...custom].map((d, i) => ({ scope: 'hero:slide:' + d.id, shell: false, n: i + 1, label: String(d.label).replace(/^\(automático[^)]*\)\s*/, '') || d.id, ctx: { isShell: false, label: `${t('Destaque')} ${i + 1}`, img: d.img, kicker: d.kicker, title: d.title, text: d.text, cta: d.cta } })),
  ]
})
const cur = computed(() => scopes.value.find((s) => s.scope === scope.value))
const onState = (s: { has_draft: boolean; version: number }) => { state[scope.value] = s }
</script>

<style scoped>
.la-h { font-size:clamp(2rem,4vw,3rem); margin:0 0 .3rem } .la-lede { margin:0 0 1rem; color:var(--mut); max-width:70ch; font-size:14.5px }
.scopes { display:flex; gap:.5rem; overflow-x:auto; padding:.2rem 0 .8rem }
.sc { display:inline-flex; align-items:center; gap:.5rem; flex:none; border:1.5px solid var(--hair); background:var(--surface); color:var(--ink); border-radius:99px; padding:9px 15px; cursor:pointer; font:500 12.5px var(--sans) } .sc b { font-size:10px; color:var(--acc-t) } .sc.on { background:var(--ink); color:var(--bg); border-color:var(--ink) } .sc.on b { color:var(--bg); opacity:.7 }
.dot { width:8px; height:8px; border-radius:50%; background:#999 } .dot.warn { background:#ff4b1f } .dot.ok { background:#2d9a63 }
.safe { font-size:10.5px; color:var(--mut); line-height:1.5; text-transform:none; letter-spacing:.02em; border-left:3px solid var(--accent-2); padding-left:.7rem; margin:0 0 1rem; max-width:90ch }
</style>
