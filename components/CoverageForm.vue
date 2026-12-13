<script setup lang="ts">
// Collaborative coverage for an event: send a photo, reel link or post link. Nothing is public until an admin approves it.
const props = defineProps<{ event: string }>()
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const api = useApiBase()
type Cfg = { siteKey?: string; ready?: boolean; max_bytes?: number; kinds?: string[]; caption_max?: number; author_max?: number }
type Item = { id: string; kind: string; link_url?: string; media_url?: string; width?: number; height?: number; caption?: string; author?: string; created_at?: string }
const cfg = ref<Cfg | null>(null)
const cfgErr = ref(false)
const items = ref<Item[]>([])
const kind = ref<'photo' | 'reel' | 'post'>('photo')
const author = ref(''), caption = ref(''), email = ref(''), link = ref(''), website = ref('')
const consent = ref(false)
const file = ref<File | null>(null)
const token = ref('')
const sending = ref(false), done = ref(false), err = ref('')
const widget = ref<HTMLElement | null>(null)
let wid: any = null
const ERR: Record<string, [string, string]> = {
  consent_required: ['Marque a autorização para enviar.', 'Tick the permission box to send.'],
  author_required: ['Informe o nome ou perfil de quem fez o registro (crédito).', 'Enter the name or handle of who made it (credit).'],
  bad_link: ['Esse link não é aceito. Use um link https do Instagram, TikTok, YouTube ou similar.', 'This link is not accepted. Use an https link from Instagram, TikTok, YouTube or similar.'],
  bad_email: ['E-mail inválido.', 'Invalid email.'],
  captcha_failed: ['Não deu para confirmar que você é uma pessoa. Tente de novo.', 'Could not confirm you are a person. Try again.'],
  file_required: ['Escolha uma foto.', 'Choose a photo.'],
  too_large: ['A foto é grande demais.', 'The photo is too large.'],
  bad_type: ['Formato não aceito. Use JPG, PNG ou WebP.', 'Format not accepted. Use JPG, PNG or WebP.'],
  rate_limited: ['Muitos envios seguidos. Espere um pouco e tente de novo.', 'Too many submissions. Wait a bit and try again.'],
  queue_full: ['A fila de moderação está cheia agora. Tente mais tarde.', 'The moderation queue is full. Try later.'],
  not_configured: ['O envio ainda não está aberto.', 'Submissions are not open yet.'],
  coverage_closed: ['A cobertura está encerrada.', 'Coverage is closed.'],
  phone_not_allowed: ['Não coloque telefone nos textos.', 'Do not put phone numbers in the text.'],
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
async function loadItems() {
  try { const r = await $fetch<{ items: Item[] }>(`${api}/api/coverage`, { query: { event: props.event, limit: 60 } }); items.value = r.items || [] } catch { /* grid stays empty */ }
}
onMounted(async () => {
  loadItems()
  try { cfg.value = await $fetch<Cfg>(`${api}/api/coverage/config`, { query: { event: props.event } }); if (cfg.value?.siteKey && cfg.value.ready) mount(cfg.value.siteKey); else cfgErr.value = true } catch { cfgErr.value = true }
})
onBeforeUnmount(() => { try { if (wid != null) (window as any).turnstile?.remove(wid) } catch {} })
// Resize in the browser: ~1600 px on the long side, JPEG under the size limit.
async function shrink(f: File): Promise<{ blob: Blob; w: number; h: number }> {
  const bmp = await createImageBitmap(f)
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  const max = cfg.value?.max_bytes || 3145728
  for (const q of [0.86, 0.75, 0.62, 0.5]) {
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, 'image/jpeg', q))
    if (blob && blob.size <= max) return { blob, w, h }
  }
  throw new Error('too_large')
}
const pick = (e: Event) => { file.value = (e.target as HTMLInputElement).files?.[0] || null }
async function send() {
  err.value = ''
  if (!consent.value) { err.value = 'consent_required'; return }
  if (!author.value.trim()) { err.value = 'author_required'; return }
  if (!token.value) { err.value = 'captcha_failed'; return }
  sending.value = true
  try {
    if (kind.value === 'photo') {
      if (!file.value) { err.value = 'file_required'; sending.value = false; return }
      const { blob, w, h } = await shrink(file.value)
      const fd = new FormData()
      fd.append('kind', 'photo'); fd.append('event', props.event); fd.append('file', blob, 'foto.jpg'); fd.append('author', author.value.trim())
      if (caption.value.trim()) fd.append('caption', caption.value.trim())
      if (email.value.trim()) fd.append('contact_email', email.value.trim())
      fd.append('consent', 'true'); fd.append('turnstile', token.value); fd.append('width', String(w)); fd.append('height', String(h)); fd.append('website', website.value)
      await $fetch(`${api}/api/coverage`, { method: 'POST', body: fd })
    } else {
      await $fetch(`${api}/api/coverage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: { kind: kind.value, event: props.event, link_url: link.value.trim(), author: author.value.trim(), caption: caption.value.trim() || undefined, contact_email: email.value.trim() || undefined, consent: true, turnstile: token.value, website: website.value } })
    }
    done.value = true
  } catch (e: any) {
    const code = e?.data?.error || e?.message || ''
    err.value = ERR[code] ? code : 'x'
    token.value = ''; if (wid != null) (window as any).turnstile?.reset(wid)
  } finally { sending.value = false }
}
const errText = computed(() => (err.value && ERR[err.value] ? L(...ERR[err.value]) : err.value ? L('Não foi possível enviar agora. Tente de novo.', 'Could not send right now. Try again.') : ''))
const kinds = computed(() => (['photo', 'reel', 'post'] as const).filter((k) => !cfg.value?.kinds || cfg.value.kinds.includes(k)))
const KL: Record<string, [string, string]> = { photo: ['Foto', 'Photo'], reel: ['Reel / vídeo (link)', 'Reel / video (link)'], post: ['Post (link)', 'Post (link)'] }
</script>
<template>
  <div class="cv">
    <ul v-if="items.length" class="cv-g" :aria-label="L('Cobertura aprovada', 'Approved coverage')">
      <li v-for="it in items" :key="it.id" class="cv-i">
        <img v-if="it.kind === 'photo' && it.media_url" :src="it.media_url" :alt="it.caption || L('Foto enviada por ' + (it.author || ''), 'Photo sent by ' + (it.author || ''))" :width="it.width || 800" :height="it.height || 600" loading="lazy" decoding="async" />
        <a v-else-if="it.link_url" class="cv-l" :href="it.link_url" target="_blank" rel="noopener noreferrer"><span class="mono">{{ it.kind === 'reel' ? 'Reel' : 'Post' }}</span><b>{{ it.caption || it.link_url }}</b></a>
        <p class="mono cv-c">{{ L('Crédito', 'Credit') }}: {{ it.author }}</p>
      </li>
    </ul>
    <p v-else class="mono mut">{{ L('Nada aprovado ainda. Os envios aparecem aqui depois da moderação.', 'Nothing approved yet. Submissions show here after moderation.') }}</p>

    <form v-if="!done" class="cv-f" @submit.prevent="send">
      <h3 class="display">{{ L('Envie sua cobertura', 'Send your coverage') }}</h3>
      <p class="mut">{{ L('Fotos, reels e posts do ato. Tudo passa por moderação antes de aparecer. Só entra com crédito e autorização.', 'Photos, reels and posts from the march. Everything is moderated before it shows. Only with credit and permission.') }}</p>
      <p v-if="cfgErr" class="mono mut" role="status">{{ L('O envio ainda não está aberto.', 'Submissions are not open yet.') }}</p>
      <fieldset :disabled="cfgErr || sending">
        <div class="cv-k" role="radiogroup">
          <label v-for="k in kinds" :key="k" :class="{ on: kind === k }"><input v-model="kind" type="radio" :value="k" /> {{ L(...KL[k]) }}</label>
        </div>
        <label v-if="kind === 'photo'" class="cv-r"><span class="mono">{{ L('Foto (JPG, PNG ou WebP)', 'Photo (JPG, PNG or WebP)') }}</span><input type="file" accept="image/jpeg,image/png,image/webp" @change="pick" /></label>
        <label v-else class="cv-r"><span class="mono">{{ L('Link (https)', 'Link (https)') }}</span><input v-model="link" type="url" inputmode="url" placeholder="https://" required /></label>
        <label class="cv-r"><span class="mono">{{ L('Crédito: nome ou perfil de quem fez', 'Credit: name or handle of who made it') }}</span><input v-model="author" type="text" :maxlength="cfg?.author_max || 80" required /></label>
        <label class="cv-r"><span class="mono">{{ L('Legenda (opcional, sem telefone)', 'Caption (optional, no phone numbers)') }}</span><input v-model="caption" type="text" :maxlength="cfg?.caption_max || 300" /></label>
        <label class="cv-r"><span class="mono">{{ L('E-mail para contato da moderação (opcional, não aparece no site)', 'Email for the moderators (optional, not shown on the site)') }}</span><input v-model="email" type="email" autocomplete="email" /></label>
        <input v-model="website" class="cv-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <label class="cv-ck"><input v-model="consent" type="checkbox" /> <span>{{ L('Fui eu quem fez este registro, ou tenho autorização de quem fez, e aceito que seja publicado com o crédito acima. Não mostra pessoas identificáveis sem o consentimento delas.', 'I made this, or I have the maker’s permission, and I accept publication with the credit above. It does not show identifiable people without their consent.') }}</span></label>
        <div ref="widget" class="cv-w" />
        <p v-if="errText" class="cv-e" role="alert">{{ errText }}</p>
        <button type="submit" class="cv-s">{{ sending ? L('Enviando…', 'Sending…') : L('Enviar para moderação', 'Send for moderation') }}</button>
      </fieldset>
    </form>
    <p v-else class="cv-ok" role="status"><b>{{ L('Enviado.', 'Sent.') }}</b> {{ L('Aguarda moderação. Quando aprovado, aparece aqui com o seu crédito.', 'Waiting for moderation. Once approved it shows here with your credit.') }}</p>
  </div>
</template>
<style scoped>
.cv-g { list-style:none; margin:0 0 2rem; padding:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,12rem),1fr)); gap:.8rem }
.cv-i { min-width:0; border:2px solid var(--ink); border-radius:12px; overflow:hidden; background:var(--bg) }
.cv-i img { width:100%; height:auto; display:block }
.cv-l { display:flex; flex-direction:column; gap:.3rem; padding:.8rem; color:var(--ink); text-decoration:none; min-height:6rem; overflow-wrap:anywhere }
.cv-c { margin:0; padding:.4rem .6rem; font-size:.68rem; border-top:1px solid var(--ink) }
.cv-f { border:2px solid var(--ink); border-radius:18px; padding:1.2rem; max-width:40rem }
.cv-f fieldset { border:0; margin:0; padding:0; min-width:0; display:grid; gap:.9rem }
.cv-f h3 { margin:0 0 .4rem; font-size:1.6rem; font-weight:400 }
.cv-k { display:flex; flex-wrap:wrap; gap:.5rem }
.cv-k label { display:inline-flex; align-items:center; gap:.4rem; min-height:44px; padding:0 1rem; border:2px solid var(--ink); border-radius:99px; cursor:pointer; font-size:.8rem }
.cv-k label.on { background:var(--acc); color:#000; border-color:var(--acc) }
.cv-r { display:grid; gap:.3rem; font-size:.8rem } .cv-r input { min-height:44px; padding:.5rem .7rem; border:2px solid var(--ink); border-radius:10px; background:var(--bg); color:var(--ink); font:inherit; max-width:100% }
.cv-hp { position:absolute; left:-9999px; width:1px; height:1px; opacity:0 }
.cv-ck { display:flex; gap:.6rem; align-items:flex-start; font-size:.85rem } .cv-ck input { width:22px; height:22px; flex:none; margin-top:.1rem }
.cv-e { color:var(--acc-t); font-weight:700; margin:0 }
.cv-s { min-height:48px; border-radius:99px; border:2px solid var(--acc); background:var(--acc); color:#000; font-weight:700; letter-spacing:.06em; text-transform:uppercase; cursor:pointer; padding:0 1.4rem }
.cv-s:disabled { opacity:.6 }
.cv-ok { border:2px solid var(--acc); border-radius:14px; padding:1rem 1.2rem; max-width:40rem }
</style>
