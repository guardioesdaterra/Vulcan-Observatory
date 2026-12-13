<script setup lang="ts">
// Volunteer form: send a claim taken from a public document. Nothing is public until an admin approves it.
const props = defineProps<{ docs: { id: string; short: string }[]; doc: string }>()
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const api = useApiBase()
type Cfg = { siteKey?: string; ready?: boolean }
const cfg = ref<Cfg | null>(null)
const cfgErr = ref(false)
const docId = ref(props.doc)
watch(() => props.doc, (d) => { docId.value = d })
const page = ref(''), quote = ref(''), claim = ref(''), who = ref(''), how = ref(''), url = ref(''), author = ref(''), email = ref(''), website = ref('')
const consent = ref(false), token = ref(''), sending = ref(false), done = ref(false), err = ref('')
const widget = ref<HTMLElement | null>(null)
let wid: any = null
const ERR: Record<string, [string, string]> = {
  consent_required: ['Marque a confirmação para enviar.', 'Tick the confirmation box to send.'],
  bad_page: ['Informe a página do documento (um número).', 'Enter the document page (a number).'],
  quote_required: ['Cole o trecho literal do documento.', 'Paste the exact passage from the document.'],
  claim_required: ['Escreva a afirmação em uma frase.', 'Write the claim in one sentence.'],
  who_required: ['Diga quem faz a afirmação.', 'Say who makes the claim.'],
  check_required: ['Diga como conferir.', 'Say how to check it.'],
  bad_link: ['Esse link não é aceito. Use um link https.', 'This link is not accepted. Use an https link.'],
  bad_email: ['E-mail inválido.', 'Invalid email.'],
  phone_not_allowed: ['Não coloque telefone nos textos.', 'Do not put phone numbers in the text.'],
  captcha_failed: ['Não deu para confirmar que você é uma pessoa. Tente de novo.', 'Could not confirm you are a person. Try again.'],
  rate_limited: ['Muitos envios seguidos. Espere um pouco e tente de novo.', 'Too many submissions. Wait a bit and try again.'],
  queue_full: ['A fila de moderação está cheia agora. Tente mais tarde.', 'The moderation queue is full. Try later.'],
  not_configured: ['O envio ainda não está aberto.', 'Submissions are not open yet.'],
}
function loadScript(): Promise<void> {
  return new Promise((res, rej) => {
    if ((window as any).turnstile) return res()
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true
    s.onload = () => res(); s.onerror = () => rej(new Error('turnstile'))
    document.head.appendChild(s)
  })
}
async function mount(siteKey: string) {
  await loadScript(); await nextTick()
  if (!widget.value) return
  wid = (window as any).turnstile.render(widget.value, { sitekey: siteKey, callback: (tk: string) => { token.value = tk }, 'expired-callback': () => { token.value = '' }, 'error-callback': () => { token.value = '' } })
}
onMounted(async () => {
  try { cfg.value = await $fetch<Cfg>(`${api}/api/leitor/config`); if (cfg.value?.siteKey && cfg.value.ready) mount(cfg.value.siteKey); else cfgErr.value = true } catch { cfgErr.value = true }
})
onBeforeUnmount(() => { try { if (wid != null) (window as any).turnstile?.remove(wid) } catch {} })
async function send() {
  err.value = ''
  if (!consent.value) { err.value = 'consent_required'; return }
  if (!token.value) { err.value = 'captcha_failed'; return }
  sending.value = true
  try {
    await $fetch(`${api}/api/leitor`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: { doc: docId.value, page: Number(page.value), quote: quote.value.trim(), claim: claim.value.trim(), who_says: who.value.trim(), check_how: how.value.trim(), check_url: url.value.trim() || undefined, author: author.value.trim() || undefined, contact_email: email.value.trim() || undefined, consent: true, turnstile: token.value, website: website.value } })
    done.value = true
  } catch (e: any) {
    const code = e?.data?.error || e?.message || ''
    err.value = ERR[code] ? code : 'x'
    token.value = ''; if (wid != null) (window as any).turnstile?.reset(wid)
  } finally { sending.value = false }
}
const errText = computed(() => (err.value && ERR[err.value] ? L(...ERR[err.value]) : err.value ? L('Não foi possível enviar agora. Tente de novo.', 'Could not send right now. Try again.') : ''))
</script>
<template>
  <form v-if="!done" class="lf" @submit.prevent="send">
    <h3 class="display">{{ L('Envie uma afirmação', 'Send a claim') }}</h3>
    <p class="mut">{{ L('Cole o trecho literal do documento, com a página, e diga como conferir. Tudo passa por moderação antes de aparecer.', 'Paste the exact passage from the document, with the page, and say how to check it. Everything is moderated before it shows.') }}</p>
    <p v-if="cfgErr" class="mono mut" role="status">{{ L('O envio ainda não está aberto.', 'Submissions are not open yet.') }}</p>
    <fieldset :disabled="cfgErr || sending">
      <label class="lf-r"><span class="mono">{{ L('Documento', 'Document') }}</span>
        <select v-model="docId"><option v-for="d in docs" :key="d.id" :value="d.id">{{ d.short }}</option></select></label>
      <label class="lf-r"><span class="mono">{{ L('Página', 'Page') }}</span><input v-model="page" type="number" inputmode="numeric" min="1" max="2000" required /></label>
      <label class="lf-r"><span class="mono">{{ L('Trecho literal do documento (até 700 caracteres)', 'Exact passage from the document (up to 700 characters)') }}</span><textarea v-model="quote" rows="4" maxlength="700" required /></label>
      <label class="lf-r"><span class="mono">{{ L('A afirmação, em uma frase (até 300)', 'The claim, in one sentence (up to 300)') }}</span><textarea v-model="claim" rows="2" maxlength="300" required /></label>
      <label class="lf-r"><span class="mono">{{ L('Quem faz a afirmação', 'Who makes the claim') }}</span><input v-model="who" type="text" maxlength="120" required /></label>
      <label class="lf-r"><span class="mono">{{ L('Como conferir (até 300)', 'How to check it (up to 300)') }}</span><textarea v-model="how" rows="2" maxlength="300" required /></label>
      <label class="lf-r"><span class="mono">{{ L('Link para conferir (opcional, https)', 'Link to check it (optional, https)') }}</span><input v-model="url" type="url" inputmode="url" placeholder="https://" /></label>
      <label class="lf-r"><span class="mono">{{ L('Crédito: nome ou perfil (opcional)', 'Credit: name or handle (optional)') }}</span><input v-model="author" type="text" maxlength="80" /></label>
      <label class="lf-r"><span class="mono">{{ L('E-mail para a moderação (opcional, não aparece no site)', 'Email for the moderators (optional, not shown on the site)') }}</span><input v-model="email" type="email" autocomplete="email" /></label>
      <input v-model="website" class="lf-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <label class="lf-ck"><input v-model="consent" type="checkbox" /> <span>{{ L('O trecho é copiado do documento público, sem mudanças, e aceito que seja publicado com o crédito acima, se eu indicar um.', 'The passage is copied from the public document, unchanged, and I accept publication with the credit above, if I give one.') }}</span></label>
      <div ref="widget" class="lf-w" />
      <p v-if="errText" class="lf-e" role="alert">{{ errText }}</p>
      <button type="submit" class="lf-s">{{ sending ? L('Enviando…', 'Sending…') : L('Enviar para moderação', 'Send for moderation') }}</button>
    </fieldset>
  </form>
  <p v-else class="lf-ok" role="status"><b>{{ L('Enviado.', 'Sent.') }}</b> {{ L('Aguarda moderação. Quando aprovado, aparece na lista com o seu crédito.', 'Waiting for moderation. Once approved it shows in the list with your credit.') }}</p>
</template>
<style scoped>
.lf { border:2px solid var(--ink); border-radius:18px; padding:1.2rem; max-width:44rem }
.lf fieldset { border:0; margin:0; padding:0; min-width:0; display:grid; gap:.9rem }
.lf h3 { margin:0 0 .4rem; font-size:1.6rem; font-weight:400 }
.lf-r { display:grid; gap:.3rem; font-size:.8rem; min-width:0 }
.lf-r input, .lf-r select, .lf-r textarea { min-height:44px; padding:.5rem .7rem; border:2px solid var(--ink); border-radius:10px; background:var(--bg); color:var(--ink); font:inherit; max-width:100%; width:100%; box-sizing:border-box }
.lf-hp { position:absolute; left:-9999px; width:1px; height:1px; opacity:0 }
.lf-ck { display:flex; gap:.6rem; align-items:flex-start; font-size:.85rem } .lf-ck input { width:22px; height:22px; flex:none; margin-top:.1rem }
.lf-e { color:var(--acc-t); font-weight:700; margin:0 }
.lf-s { min-height:48px; border-radius:99px; border:2px solid var(--acc); background:var(--acc); color:#000; font-weight:700; letter-spacing:.06em; text-transform:uppercase; cursor:pointer; padding:0 1.4rem }
.lf-s:disabled { opacity:.6 }
.lf-ok { border:2px solid var(--acc); border-radius:14px; padding:1rem 1.2rem; max-width:44rem }
</style>
