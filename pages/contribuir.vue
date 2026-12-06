<template>
  <main class="ctb">
    <PageHead :kicker="t('Contribuir')" :title="t('Sugerir um lugar, coletivo ou ponto')" :lede="t('Qualquer pessoa pode enviar. Um administrador revisa antes de aparecer no site e no mapa.')" />
    <section class="panel">
      <p v-if="cfgState === 'missing'" class="mono warn">{{ t('O formulário ainda está em configuração. Volte em breve.') }}</p>
      <form v-else-if="!done" class="form" @submit.prevent="submit">
        <label class="fld"><span class="mono">{{ t('Tipo') }}</span>
          <select v-model="form.kind" required>
            <option value="agente_cultural">{{ t('Agente cultural') }}</option>
            <option value="espaco_cultural">{{ t('Espaço cultural') }}</option>
            <option value="ponto_turistico">{{ t('Ponto de cultura ou turismo') }}</option>
            <option value="nascente">{{ t('Nascente') }}</option>
            <option value="outro">{{ t('Outro') }}</option>
          </select>
        </label>
        <label class="fld"><span class="mono">{{ t('Nome') }}</span><input v-model.trim="form.name" required minlength="2" maxlength="160" :placeholder="t('Nome do coletivo, espaço ou lugar')" /></label>
        <label class="fld"><span class="mono">{{ t('Cidade') }}</span>
          <select v-model="form.city" required><option v-for="c in CITIES" :key="c" :value="c">{{ c }}</option></select>
        </label>
        <label class="fld"><span class="mono">{{ t('Link público (opcional)') }}</span><input v-model.trim="form.url" type="url" placeholder="https://" /></label>
        <div class="fld two">
          <label><span class="mono">{{ t('Latitude (opcional)') }}</span><input v-model="form.lat" inputmode="decimal" placeholder="-21.78" /></label>
          <label><span class="mono">{{ t('Longitude (opcional)') }}</span><input v-model="form.lon" inputmode="decimal" placeholder="-46.56" /></label>
        </div>
        <label class="fld"><span class="mono">{{ t('Descrição e fonte (opcional)') }}</span><textarea v-model.trim="form.description" rows="4" maxlength="1000" :placeholder="t('O que é, onde fica, de onde vem a informação')" /></label>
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
    </section>
  </main>
</template>

<script setup lang="ts">
import { CITIES } from '~/composables/useEntities'
const { t } = useLocale()
useHead({ title: 'Contribuir · Observatório do Vulcão' })
const api = useApiBase()
const cfgState = ref<'pending' | 'ready' | 'missing'>('pending')
const widget = ref<HTMLElement>()
const token = ref('')
const sending = ref(false), done = ref(false), msg = ref('')
const form = reactive({ kind: 'agente_cultural', name: '', city: CITIES[0] as string, url: '', lat: '', lon: '', description: '', contact: '', website: '', consent: false })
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
  try {
    await $fetch(`${api}/api/contribute`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: { ...form, lat: form.lat || undefined, lon: form.lon || undefined, turnstile: token.value } })
    done.value = true
  } catch (e: any) {
    const code = e?.response?._data?.error
    msg.value = code === 'rate_limited' ? t('Limite de envios atingido. Tente mais tarde.') : code === 'captcha_failed' ? t('A verificação anti-spam falhou. Tente de novo.') : code === 'bad_coords' ? t('Coordenadas inválidas.') : code === 'bad_url' ? t('O link precisa começar com http:// ou https://.') : t('Não foi possível enviar agora.')
    token.value = ''; if (wid != null) (window as any).turnstile?.reset(wid)
  } finally { sending.value = false }
}
async function again() { done.value = false; form.name = ''; form.url = ''; form.lat = ''; form.lon = ''; form.description = ''; form.contact = ''; form.consent = false; token.value = ''; wid = null; await nextTick(); const c = await cfg(); if (c) await mountWidget(c) }
async function cfg() {
  try { const c = await $fetch<{ siteKey: string; ready: boolean }>(`${api}/api/contribute/config`); if (c.siteKey && c.ready) { cfgState.value = 'ready'; return c.siteKey } } catch { /* below */ }
  cfgState.value = 'missing'; return ''
}
onMounted(async () => {
  const q = useRoute().query, kinds = ['agente_cultural', 'espaco_cultural', 'ponto_turistico', 'nascente', 'outro']
  if (typeof q.tipo === 'string' && kinds.includes(q.tipo)) form.kind = q.tipo
  if (typeof q.cidade === 'string' && (CITIES as readonly string[]).includes(q.cidade)) form.city = q.cidade
  if (typeof q.nota === 'string') form.description = q.nota.slice(0, 200)
  const k = await cfg(); if (k) { try { await mountWidget(k) } catch { msg.value = t('Não foi possível carregar a verificação anti-spam.') } }
})
</script>

<style scoped>
.ctb { max-width: 760px }
.panel { background: var(--surface); border: 2px solid var(--edge); box-shadow: calc(var(--px)*3) calc(var(--px)*3) 0 var(--shadow); padding: calc(var(--px)*6); margin-bottom: calc(var(--px)*8) }
.form { display: grid; gap: calc(var(--px)*4) }
.fld { display: grid; gap: calc(var(--px)*2) } .fld.two { grid-template-columns: 1fr 1fr; gap: calc(var(--px)*3) } .fld.two label { display: grid; gap: calc(var(--px)*2) }
.fld .mono { font-size: 12px; text-transform: uppercase; letter-spacing: .06em }
.fld input, .fld select, .fld textarea { font: inherit; color: var(--ink); background: var(--bg); border: 2px solid var(--edge); padding: calc(var(--px)*3); border-radius: 0; min-height: 44px }
.fld input:focus, .fld select:focus, .fld textarea:focus { outline: 2px solid var(--accent-2); outline-offset: 0 }
.chk { display: flex; gap: .6rem; align-items: flex-start; font-size: 14px } .chk input { margin-top: .25rem; width: 18px; height: 18px }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0 }
.warn { color: var(--lava) } .ok-t { color: var(--accent-2) }
.okbox { display: grid; gap: 1rem; justify-items: start }
@media (max-width: 560px) { .fld.two { grid-template-columns: 1fr } }
</style>
