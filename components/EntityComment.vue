<template>
  <div>
    <button type="button" class="ec-fab" :class="{ 'ec-inline': inline }" :aria-label="t('Comentar ou propor parceria')" :title="t('Comentar ou propor parceria')" @click="open">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
      <span v-if="inline">{{ t('Comentar ou propor parceria') }}</span>
    </button>
    <div v-if="show" class="ec-bg" @click.self="close" @keydown.escape="close">
      <div ref="box" class="ec" role="dialog" aria-modal="true" :aria-label="t('Mensagem para') + ' ' + name" tabindex="-1">
        <header class="ec-h">
          <div><p class="mono ec-k">{{ t('Mensagem privada') }}</p><h2 class="display">{{ name }}</h2></div>
          <button type="button" class="ec-x" :aria-label="t('Fechar')" @click="close">×</button>
        </header>
        <template v-if="step === 'done'">
          <p class="ec-ok" role="status">{{ t('Enviado. Só a pessoa ou entidade vê esta mensagem, e nada aparece no site sem a aprovação dela.') }}</p>
          <button type="button" class="btn line" @click="close">{{ t('Fechar') }}</button>
        </template>
        <template v-else-if="!me">
          <p class="ec-p">{{ t('Para comentar ou propor parceria, entre com sua conta Google. Seu e-mail vai junto da mensagem, só para a pessoa ou entidade.') }}</p>
          <GoogleSignIn @signed="(m: VulcanMe) => (me = m)" />
        </template>
        <form v-else class="ec-f" @submit.prevent="send">
          <fieldset class="ec-kind"><legend class="mono">{{ t('Tipo') }}</legend>
            <label><input v-model="kind" type="radio" value="comment" /> {{ t('Comentário') }}</label>
            <label><input v-model="kind" type="radio" value="partnership" /> {{ t('Proposta de parceria') }}</label>
          </fieldset>
          <label class="ec-l"><span class="mono">{{ t('Onde no perfil') }}</span>
            <select v-model="anchor"><option value="">{{ t('Perfil inteiro') }}</option><option v-for="a in anchors" :key="a">{{ a }}</option></select>
          </label>
          <label class="ec-l"><span class="mono">{{ kind === 'partnership' ? t('Texto que você propõe adicionar nesse lugar') : t('Sua mensagem') }}</span>
            <textarea v-model="body" rows="6" maxlength="2000" required :placeholder="kind === 'partnership' ? t('Ex.: texto de apresentação da parceria, com o que cada lado faz.') : ''" />
          </label>
          <p class="mono small ec-n">{{ body.length }}/2000 · {{ t('Texto simples: HTML e links são removidos. A pessoa ou entidade decide o que aceitar.') }}</p>
          <p v-if="err" class="mono small ec-e" role="alert">{{ err }}</p>
          <p class="mono small ec-as">{{ t('Enviando como') }} {{ me.email }}</p>
          <button type="submit" class="btn lava" :disabled="sending || body.trim().length < 2">{{ sending ? t('Enviando…') : t('Enviar mensagem') }}</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { fetchVulcanMe, vulcanApi, type VulcanMe } from '~/composables/useVulcanAuth'
const props = defineProps<{ targetType: 'person' | 'place'; targetId: string; name: string; inline?: boolean }>()
const { t } = useLocale()
const show = ref(false), step = ref<'form' | 'done'>('form'), me = ref<VulcanMe | null>(null)
const kind = ref<'comment' | 'partnership'>('comment'), anchor = ref(''), body = ref(''), sending = ref(false), err = ref('')
const anchors = ref<string[]>([]), box = ref<HTMLElement>()
let opener: HTMLElement | null = null
async function open() {
  opener = document.activeElement as HTMLElement
  anchors.value = [...new Set([...document.querySelectorAll('main h2')].map((h) => (h.textContent || '').trim()).filter((x) => x && x.length < 60))]
  step.value = 'form'; err.value = ''; show.value = true
  const r = await fetchVulcanMe(); me.value = r.kind === 'me' ? r.me : null
  await nextTick(); box.value?.focus()
}
function close() { show.value = false; opener?.focus?.() }
async function send() {
  err.value = ''; sending.value = true
  try {
    await vulcanApi('/entity-messages', { method: 'POST', body: { target_type: props.targetType, target_id: props.targetId, kind: kind.value, body: body.value, anchor: anchor.value, author_name: me.value?.name || '' } })
    body.value = ''; step.value = 'done'
  } catch (e: any) {
    const s = e?.response?.status
    err.value = s === 429 ? t('Muitas mensagens em pouco tempo. Tente de novo mais tarde.') : s === 401 ? t('Sua sessão expirou. Entre de novo.') : s === 404 ? t('Este perfil não está mais disponível.') : t('Não foi possível enviar agora.')
    if (s === 401) me.value = null
  } finally { sending.value = false }
}
watch(show, (v) => { document.documentElement.style.overflow = v ? 'hidden' : '' })
onBeforeUnmount(() => { document.documentElement.style.overflow = '' })
</script>

<style scoped>
.ec-fab { position: fixed; left: 16px; bottom: 20px; z-index: 70; width: 52px; height: 52px; border-radius: 50%; border: 1px solid rgba(255,255,255,.18); background: rgba(8,8,8,.88); color: #efeae2; display: grid; place-items: center; cursor: pointer; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 8px 30px rgba(0,0,0,.35); transition: transform .2s } .ec-fab:hover, .ec-fab:focus-visible { transform: translateY(-2px); outline: 2px solid var(--acc); outline-offset: 2px }
@media (max-width: 800px) { .ec-fab { left: 12px; bottom: calc(var(--dock-h, 80px) + 2px) } }
.ec-fab.ec-inline { position: static; width: auto; max-width: 100%; height: auto; min-height: 44px; padding: .65rem .95rem; display: inline-flex; gap: .55rem; text-align: start; line-height: 1.2; font: 600 .875rem var(--sans); background: var(--surface); color: var(--ink); border-color: var(--hair); box-shadow: none; backdrop-filter: none }
.ec-inline svg { flex: none }
.ec-bg { position: fixed; inset: 0; z-index: 120; background: rgba(0,0,0,.55); display: grid; place-items: end center; padding: 0 }
@media (min-width: 700px) { .ec-bg { place-items: center; padding: 1.5rem } }
.ec { background: var(--bg); color: var(--ink); width: min(560px, 100%); max-height: 92dvh; overflow: auto; border-radius: 26px 26px 0 0; padding: 1.4rem 1.3rem calc(1.4rem + env(safe-area-inset-bottom)); outline: 0; display: grid; gap: 1rem; align-content: start } @media (min-width: 700px) { .ec { border-radius: 26px } }
.ec-h { display: flex; justify-content: space-between; gap: 1rem; align-items: start } .ec-h h2 { margin: .2rem 0 0; font-size: 1.8rem; line-height: 1; font-weight: 400 } .ec-k { margin: 0; font-size: 0.7812rem; letter-spacing: .12em; text-transform: uppercase; color: var(--acc-t) }
.ec-x { width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--hair); background: transparent; color: inherit; font-size: 1.375rem; cursor: pointer; flex: none }
.ec-p, .ec-ok { margin: 0; line-height: 1.55 } .ec-f { display: grid; gap: .9rem }
.ec-kind { border: 0; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: .5rem 1.2rem } .ec-kind legend { font-size: 0.7812rem; letter-spacing: .12em; text-transform: uppercase; opacity: .7; margin-bottom: .4rem } .ec-kind label { display: inline-flex; align-items: center; gap: .5rem; min-height: 44px }
.ec-l { display: grid; gap: .35rem } .ec-l span { font-size: 0.7812rem; letter-spacing: .12em; text-transform: uppercase; opacity: .7 }
.ec-l select, .ec-l textarea { border: 1px solid var(--hair); border-radius: 16px; background: var(--surface); color: var(--ink); padding: .8rem 1rem; font: inherit; font-size: 0.9375rem; width: 100%; min-height: 44px } .ec-l textarea { resize: vertical; line-height: 1.5 }
.ec-n, .ec-as { margin: 0; opacity: .65 } .ec-e { margin: 0; color: var(--acc-t) }
.ec .btn { justify-self: start } .ec .btn[disabled] { opacity: .5 }
</style>
