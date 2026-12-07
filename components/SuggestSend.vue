<template>
  <div class="ss">
    <p v-if="cfgState === 'missing'" class="mono warn">{{ t('O envio de sugestões está em configuração. Volte em breve.') }}</p>
    <form v-else-if="!done" class="ss-f" @submit.prevent="send">
      <label class="fld"><span class="mono">{{ t('Nota para a equipe (opcional)') }}</span><textarea v-model.trim="note" rows="3" maxlength="600" :placeholder="t('De onde vem a informação? Um link ou uma referência ajuda a aprovar mais rápido.')" /></label>
      <label class="fld"><span class="mono">{{ t('Seu contato (opcional, não aparece no site)') }}</span><input v-model.trim="contact" maxlength="200" :placeholder="t('E-mail ou telefone, só para a equipe tirar dúvidas')" /></label>
      <input v-model="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <label class="chk"><input v-model="consent" type="checkbox" required /> <span>{{ t('Concordo que esta sugestão seja revisada e, se aprovada, publicada no site.') }}</span></label>
      <div ref="widget" class="ts" />
      <button class="btn lava" :disabled="sending || !token || disabled" type="submit">{{ sending ? t('Enviando…') : t('Enviar sugestão') }}</button>
      <p class="mono mut small">{{ t('Nada muda na página agora. Só um administrador aprova a mudança, no painel.') }}</p>
      <p v-if="msg" class="mono warn" role="alert">{{ msg }}</p>
    </form>
    <div v-else class="ss-ok">
      <p class="mono ok-t" role="status">{{ t('Sugestão enviada. Obrigado! Um administrador revisa antes de qualquer mudança aparecer.') }}</p>
      <slot name="done" />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ body: () => Record<string, any>; disabled?: boolean }>()
const emit = defineEmits<{ (e: 'sent'): void }>()
const { t } = useLocale()
const api = useApiBase()
const cfgState = ref<'pending' | 'ready' | 'missing'>('pending')
const widget = ref<HTMLElement>()
const token = ref(''), note = ref(''), contact = ref(''), website = ref(''), consent = ref(false)
const sending = ref(false), done = ref(false), msg = ref('')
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
const ERR: Record<string, string> = {
  rate_limited: 'Limite de envios atingido. Tente mais tarde.', too_many_pending: 'Esta página já tem muitas sugestões em análise. Tente mais tarde.', captcha_failed: 'A verificação anti-spam falhou. Tente de novo.',
  no_change: 'Nenhuma diferença em relação à página atual.', bad_url: 'O link precisa começar com https://.', bad_coords: 'Coordenadas inválidas.', bad_name: 'O nome precisa ter ao menos 2 letras.', bad_phone: 'Telefone inválido.', bad_instagram: 'Perfil do Instagram inválido.',
  too_large: 'A página montada ficou grande demais.', html_too_large: 'Um bloco HTML passou do limite de 20 mil caracteres.', too_many_elements: 'Limite de 40 elementos por sugestão.', queue_full: 'A fila de revisão está cheia. Tente mais tarde.',
}
async function send() {
  sending.value = true; msg.value = ''
  try {
    await $fetch(`${api}/api/suggest`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: { ...props.body(), note: note.value, contact: contact.value, website: website.value, consent: consent.value, turnstile: token.value } })
    done.value = true; emit('sent')
  } catch (e: any) {
    const code = e?.response?._data?.error
    msg.value = t(ERR[code] || 'Não foi possível enviar agora.')
    token.value = ''; if (wid != null) (window as any).turnstile?.reset(wid)
  } finally { sending.value = false }
}
onBeforeUnmount(() => { try { if (wid != null) (window as any).turnstile?.remove(wid) } catch { /* gone */ } })
onMounted(async () => {
  try { const c = await $fetch<{ siteKey: string; ready: boolean }>(`${api}/api/contribute/config`); if (c.siteKey && c.ready) { cfgState.value = 'ready'; await mountWidget(c.siteKey); return } } catch { /* below */ }
  cfgState.value = 'missing'
})
</script>

<style scoped>
.ss-f { display:grid; gap:1rem }
.fld { display:grid; gap:.4rem } .fld .mono { font-size:0.8125rem; text-transform:uppercase; letter-spacing:.08em }
.fld input, .fld textarea { width:100%; box-sizing:border-box; font:inherit; color:var(--ink); background:var(--bg); border:1.5px solid color-mix(in srgb,var(--ink) 18%,transparent); border-radius:16px; padding:.75rem 1rem; min-height:44px }
.fld input:focus, .fld textarea:focus { outline:0; border-color:var(--acc); box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 22%,transparent) }
.chk { display:flex; gap:.6rem; align-items:flex-start; font-size:0.875rem } .chk input { margin-top:.25rem; width:18px; height:18px }
.hp { position:absolute; left:-9999px; width:1px; height:1px; opacity:0 }
.warn { color:var(--lava) } .ok-t { color:var(--accent-2) } .mut { color:var(--mut) } .small { font-size:0.8125rem }
.ss-ok { display:grid; gap:1rem; justify-items:start }
</style>
