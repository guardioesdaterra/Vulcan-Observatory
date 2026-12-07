<template>
  <div class="pf">
    <p v-if="cfgState === 'missing'" class="mono warn">{{ t('O formulário ainda está em configuração. Volte em breve.') }}</p>
    <form v-else-if="!done" class="form" @submit.prevent="submit">
      <label class="fld"><span class="mono">{{ t('Nome da pessoa') }}</span><input v-model.trim="form.name" required minlength="2" maxlength="120" :placeholder="t('Nome público ou artístico')" /></label>
      <label class="fld"><span class="mono">{{ t('Cidade') }}</span>
        <select v-model="form.city" required><option v-for="c in CITIES" :key="c" :value="c">{{ cityLabel(c) }}</option></select>
      </label>
      <label class="fld"><span class="mono">{{ t('Papéis (separados por vírgula)') }}</span><input v-model.trim="rolesTxt" maxlength="200" :placeholder="t('artista, ativista, produtora…')" /></label>
      <label class="fld"><span class="mono">{{ t('Mini bio (opcional)') }}</span><textarea v-model.trim="form.bio" rows="4" maxlength="2000" :placeholder="t('Quem é, o que faz, de onde vem a informação')" /></label>
      <label class="fld"><span class="mono">{{ t('Link público (opcional)') }}</span><input v-model.trim="linkTxt" type="url" placeholder="https://" /></label>
      <label class="fld"><span class="mono">{{ t('Fonte pública da informação (opcional)') }}</span><input v-model.trim="form.source_url" type="url" placeholder="https://" /></label>
      <label class="fld"><span class="mono">{{ t('Seu contato (opcional, não aparece no site)') }}</span><input v-model.trim="form.contact" maxlength="200" :placeholder="t('E-mail ou telefone, só para a equipe tirar dúvidas')" /></label>
      <input v-model="form.website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <label class="chk"><input v-model="form.consent" type="checkbox" required /> <span>{{ t('Concordo que estas informações sejam revisadas e, se aprovadas, publicadas no site.') }}</span></label>
      <div ref="widget" class="ts" />
      <button class="btn lava" :disabled="sending || !token" type="submit">{{ sending ? t('Enviando…') : t('Enviar para revisão') }}</button>
      <p v-if="msg" class="mono warn">{{ msg }}</p>
    </form>
    <div v-else class="okbox">
      <p class="mono ok-t">{{ t('Enviado. Obrigado! Um administrador revisa antes de publicar.') }}</p>
      <button class="btn line" type="button" @click="again">{{ t('Enviar outro') }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CITIES } from '~/composables/useEntities'
const props = defineProps<{ preset?: Record<string, any> }>()
const { t } = useLocale()
const api = useApiBase()
const cfgState = ref<'pending' | 'ready' | 'missing'>('pending')
const widget = ref<HTMLElement>()
const token = ref('')
const sending = ref(false), done = ref(false), msg = ref('')
const rolesTxt = ref(''), linkTxt = ref('')
const form = reactive({ name: '', city: CITIES[0] as string, bio: '', source_url: '', contact: '', website: '', consent: false })
let wid: any = null

function loadScript(): Promise<void> {
  return new Promise((res, rej) => {
    if ((window as any).turnstile) return res()
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true
    s.onload = () => res(); s.onerror = () => rej(new Error('turnstile'))
    document.head.appendChild(s)
  })
}
async function mountWidget(siteKey: string) {
  await loadScript(); await nextTick()
  if (!widget.value) return
  wid = (window as any).turnstile.render(widget.value, { sitekey: siteKey, callback: (tk: string) => { token.value = tk }, 'expired-callback': () => { token.value = '' }, 'error-callback': () => { token.value = '' } })
}
async function submit() {
  sending.value = true; msg.value = ''
  const roles = rolesTxt.value.split(',').map((x) => x.trim()).filter(Boolean)
  const links = linkTxt.value && /^https:\/\//.test(linkTxt.value) ? [{ label: '', url: linkTxt.value }] : []
  try {
    await $fetch(`${api}/api/people/suggest`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: { ...form, roles, links, turnstile: token.value } })
    done.value = true
  } catch (e: any) {
    const code = e?.response?._data?.error
    msg.value = code === 'rate_limited' ? t('Limite de envios atingido. Tente mais tarde.') : code === 'captcha_failed' ? t('A verificação anti-spam falhou. Tente de novo.') : code === 'consent_required' ? t('É preciso concordar com a revisão antes de enviar.') : t('Não foi possível enviar agora.')
    token.value = ''; if (wid != null) (window as any).turnstile?.reset(wid)
  } finally { sending.value = false }
}
async function again() { done.value = false; form.name = ''; form.bio = ''; form.source_url = ''; form.contact = ''; form.consent = false; rolesTxt.value = ''; linkTxt.value = ''; token.value = ''; wid = null; await nextTick(); const c = await cfg(); if (c) await mountWidget(c) }
async function cfg() {
  try { const c = await $fetch<{ siteKey: string; ready: boolean }>(`${api}/api/contribute/config`); if (c.siteKey && c.ready) { cfgState.value = 'ready'; return c.siteKey } } catch { /* below */ }
  cfgState.value = 'missing'; return ''
}
onBeforeUnmount(() => { try { if (wid != null) (window as any).turnstile?.remove(wid) } catch {} })
onMounted(async () => {
  const q = props.preset || {}
  if (typeof q.nome === 'string') form.name = q.nome.slice(0, 120)
  if (typeof q.cidade === 'string' && (CITIES as readonly string[]).includes(q.cidade)) form.city = q.cidade
  const k = await cfg(); if (k) { try { await mountWidget(k) } catch { msg.value = t('Não foi possível carregar a verificação anti-spam.') } }
})
</script>

<style scoped>
.pf { background: var(--surface); border: 2px solid var(--edge); box-shadow: calc(var(--px)*3) calc(var(--px)*3) 0 var(--shadow); padding: calc(var(--px)*6); min-width: 0; box-sizing: border-box }
.form { display: grid; grid-template-columns: minmax(0, 1fr); gap: calc(var(--px)*4) }
.fld { display: grid; gap: calc(var(--px)*2) }
.fld .mono { font-size: 0.8125rem; text-transform: uppercase; letter-spacing: .06em }
.fld input, .fld select, .fld textarea { width: 100%; box-sizing: border-box; min-width: 0; font: inherit; color: var(--ink); background: var(--bg); border: 2px solid var(--edge); padding: calc(var(--px)*3); border-radius: 0; min-height: 44px }
.fld input:focus, .fld select:focus, .fld textarea:focus { outline: 2px solid var(--accent-2); outline-offset: 0 }
.chk { display: flex; gap: .6rem; align-items: flex-start; font-size: 0.875rem } .chk input { margin-top: .25rem; width: 18px; height: 18px }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0 }
.warn { color: var(--acc-t) } .ok-t { color: var(--accent-2) }
.okbox { display: grid; gap: 1rem; justify-items: start }
</style>
