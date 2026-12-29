<template>
  <main class="cn">
    <PageHead
      :kicker="L('Quem pode resolver', 'Who can act')"
      :title="L('Canais de denúncia e acesso', 'Reporting and access channels')"
      :lede="L('Os canais oficiais para denunciar, pedir informação e cobrar resposta no planalto. Só canais institucionais públicos, com link para a página oficial de cada um.', 'The official channels to report, request information and demand answers on the plateau. Public institutional channels only, each one linked to its official page.')"
    />

    <p class="mono cn-note">
      {{ L('Só canais institucionais públicos, sem telefones pessoais. Verificado em', 'Public institutional channels only, no personal phone numbers. Checked on') }}
      {{ data?.checked_at || '—' }}.
      {{ L('Números só quando publicados na página oficial.', 'Numbers only when published on the official page.') }}
    </p>

    <div class="cn-bar">
      <button v-for="k in chips" :key="k.k" type="button" class="chip" :class="{ on: tipo === k.k }" @click="tipo = tipo === k.k ? '' : k.k">
        {{ L(k.pt, k.en) }} <i>{{ k.n }}</i>
      </button>
    </div>

    <p class="mono cn-count">{{ shown.length }} {{ L('de', 'of') }} {{ items.length }} {{ L('canais', 'channels') }}</p>

    <ul class="cn-list">
      <li v-for="c in shown" :key="c.url" :class="c.tipo">
        <a :href="c.url" target="_blank" rel="noopener">
          <span class="mono cn-t">{{ L(TIPO[c.tipo] || c.tipo, TIPO_EN[c.tipo] || c.tipo) }}<template v-if="c.ambito"><br />{{ c.ambito }}</template></span>
          <span class="cn-n">
            {{ c.nome }}
            <b v-if="c.tel" class="mono">{{ c.tel }}</b>
            <b v-if="c.app" class="mono">APP</b>
            <small class="cn-q">{{ c.quem }}</small>
          </span>
          <span class="mono cn-s">{{ L(c.status === 'ok' ? 'Site oficial' : 'Site oficial (confirmar)', c.status === 'ok' ? 'Official site' : 'Official site (to confirm)') }}</span>
        </a>
      </li>
    </ul>

    <p class="mono cn-f">{{ L('Uma denúncia com data, local e documento anda mais. Antes de enviar, veja o que já está publicado no observatório sobre o mesmo assunto.', 'A report with a date, a place and a document goes further. Before sending, see what the observatory already publishes on the same subject.') }}</p>
    <p class="cn-go"><NuxtLink class="btn line" to="/boatos">{{ L('Boatos e fatos', 'Rumours and facts') }}</NuxtLink> <NuxtLink class="btn line" to="/perguntas">{{ L('Perguntas sem resposta', 'Unanswered questions') }}</NuxtLink> <NuxtLink class="btn line" to="/fontes">{{ L('Fontes e dados', 'Sources and data') }}</NuxtLink></p>
  </main>
</template>

<script setup lang="ts">
// The reporting channels that used to live only inside the home, in a page of their own.
// Same file (public/data/canais.json), same fields, same filter, nothing rewritten.
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const base = useRuntimeConfig().app.baseURL
const { data } = await useFetch<{ items: any[]; checked_at?: string }>(`${base}data/canais.json`, { server: false, default: () => ({ items: [] }) })
const items = computed<any[]>(() => data.value?.items ?? [])
const tipo = ref('')
const TIPO: Record<string, string> = { ambiental: 'ambiental', social: 'social', criminal: 'criminal', comunitario: 'comunitário', camara: 'câmara', prefeitura: 'prefeitura' }
const TIPO_EN: Record<string, string> = { ambiental: 'environment', social: 'social', criminal: 'criminal', comunitario: 'community', camara: 'city council', prefeitura: 'city hall' }
const chips = computed(() => {
  const keys = ['ambiental', 'social', 'criminal', 'comunitario', 'camara', 'prefeitura']
  const n = (k: string) => items.value.filter((c) => c.tipo === k).length
  return [{ k: '', pt: 'todos', en: 'all', n: items.value.length }, ...keys.map((k) => ({ k, pt: TIPO[k]!, en: TIPO_EN[k]!, n: n(k) }))]
})
const shown = computed(() => items.value.filter((c) => !tipo.value || c.tipo === tipo.value))
usePageTitle('Canais de denúncia e acesso', 'Reporting and access channels')
</script>

<style scoped>
.cn { max-width: 1100px; margin: 0 auto; padding: clamp(1.2rem, 3vw, 2.4rem) clamp(1rem, 3vw, 2rem) clamp(3rem, 6vw, 5rem) }
.cn-note { color: var(--mut); font-size: .68rem; line-height: 1.6; max-width: 70ch; margin: 1rem 0 0 }
.cn-bar { display: flex; flex-wrap: wrap; gap: .45rem; margin: 1.6rem 0 .8rem }
.cn-count { color: var(--mut); font-size: .62rem; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 1rem }
.cn-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--hair) }
.cn-list li { border-bottom: 1px solid var(--hair) }
.cn-list a { display: grid; grid-template-columns: minmax(0, 9rem) minmax(0, 1fr) minmax(0, 11rem); gap: 1rem; align-items: baseline; padding: 1rem .2rem; text-decoration: none; color: inherit; transition: background .2s }
.cn-list a:hover, .cn-list a:focus-visible { background: color-mix(in srgb, var(--acc) 6%, transparent) }
.cn-t { color: var(--acc-t, var(--acc)); font-size: .56rem; letter-spacing: .14em; text-transform: uppercase; line-height: 1.5 }
.cn-n { font-family: var(--serif); font-size: clamp(1.05rem, 1.5vw, 1.3rem); line-height: 1.25 }
.cn-n b { font-family: var(--mono); font-size: .6rem; letter-spacing: .1em; margin-left: .6rem; color: var(--acc); border: 1px solid var(--hair); border-radius: 99px; padding: .18rem .4rem }
.cn-q { display: block; margin-top: .35rem; font-family: var(--sans); font-size: .82rem; line-height: 1.45; color: var(--mut); max-width: 58ch }
.cn-s { color: var(--mut); font-size: .55rem; letter-spacing: .14em; text-transform: uppercase; text-align: right }
.cn-f { color: var(--mut); font-size: .68rem; line-height: 1.6; max-width: 70ch; margin: 1.6rem 0 0 }
.cn-go { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1.2rem }
@media (max-width: 760px) {
  .cn-list a { grid-template-columns: 1fr; gap: .35rem; padding: 1rem 0 }
  .cn-s { text-align: left }
}
</style>
