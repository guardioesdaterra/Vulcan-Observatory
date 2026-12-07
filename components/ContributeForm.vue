<template>
    <div class="cf">
      <p v-if="cfgState === 'missing'" class="mono warn">{{ t('O formulário ainda está em configuração. Volte em breve.') }}</p>
      <form v-else-if="!done" class="form" @submit.prevent="submit">
        <p v-if="photo" class="mono ph-h">{{ t('Foto da espécie') }}: <i>{{ form.name }}</i></p>
        <label v-if="!photo" class="fld"><span class="mono">{{ t('Tipo') }}</span>
          <select v-model="form.kind" required>
            <option value="agente_cultural">{{ t('Agente cultural') }}</option>
            <option value="espaco_cultural">{{ t('Espaço cultural') }}</option>
            <option value="ponto_turistico">{{ t('Ponto de cultura ou turismo') }}</option>
            <option value="nascente">{{ t('Nascente') }}</option>
            <option value="outro">{{ t('Outro') }}</option>
          </select>
        </label>
        <label class="fld"><span class="mono">{{ photo ? t('Espécie') : t('Nome') }}</span><input v-model.trim="form.name" required minlength="2" maxlength="160" :placeholder="t('Nome do coletivo, espaço ou lugar')" /></label>
        <label v-if="!photo" class="fld"><span class="mono">{{ t('Cidade') }}</span>
          <select v-model="form.city" required><option v-for="c in CITIES" :key="c" :value="c">{{ cityLabel(c) }}</option></select>
        </label>
        <label class="fld"><span class="mono">{{ photo ? t('Link da foto (página do arquivo ou onde está publicada)') : t('Link público (opcional)') }}</span><input v-model.trim="form.url" type="url" placeholder="https://" :required="photo" /></label>
        <template v-if="photo">
          <label class="fld"><span class="mono">{{ t('Autor da foto') }}</span><input v-model.trim="form.author" required maxlength="120" /></label>
          <label class="fld"><span class="mono">{{ t('Licença') }}</span>
            <select v-model="form.license" required>
              <option value="CC0">CC0</option><option value="CC BY">CC BY</option><option value="CC BY-SA">CC BY-SA</option>
              <option value="author_cc_by">{{ t('Sou o autor e autorizo uso com crédito (CC BY)') }}</option>
            </select>
          </label>
        </template>
        <div v-if="!photo" class="fld two">
          <label><span class="mono">{{ t('Latitude (opcional)') }}</span><input v-model="form.lat" inputmode="decimal" placeholder="-21.78" /></label>
          <label><span class="mono">{{ t('Longitude (opcional)') }}</span><input v-model="form.lon" inputmode="decimal" placeholder="-46.56" /></label>
        </div>
        <label class="fld"><span class="mono">{{ photo ? t('Onde e quando foi tirada (opcional)') : t('Descrição e fonte (opcional)') }}</span><textarea v-model.trim="form.description" rows="4" maxlength="1000" :placeholder="photo ? t('Local e data aproximados, se souber') : t('O que é, onde fica, de onde vem a informação')" /></label>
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
const form = reactive({ kind: 'agente_cultural', name: '', city: CITIES[0] as string, url: '', lat: '', lon: '', description: '', contact: '', website: '', consent: false, author: '', license: 'CC BY' })
const photo = computed(() => form.kind === 'foto_especie')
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
    msg.value = code === 'rate_limited' ? t('Limite de envios atingido. Tente mais tarde.') : code === 'captcha_failed' ? t('A verificação anti-spam falhou. Tente de novo.') : code === 'bad_coords' ? t('Coordenadas inválidas.') : code === 'photo_url_required' || code === 'photo_fields_required' ? t('Informe o link da foto, o autor e a licença.') : code === 'bad_url' ? t('O link precisa começar com http:// ou https://.') : t('Não foi possível enviar agora.')
    token.value = ''; if (wid != null) (window as any).turnstile?.reset(wid)
  } finally { sending.value = false }
}
async function again() { done.value = false; if (!photo.value) form.name = ''; form.url = ''; form.lat = ''; form.lon = ''; form.description = ''; form.contact = ''; form.consent = false; token.value = ''; wid = null; await nextTick(); const c = await cfg(); if (c) await mountWidget(c) }
async function cfg() {
  try { const c = await $fetch<{ siteKey: string; ready: boolean }>(`${api}/api/contribute/config`); if (c.siteKey && c.ready) { cfgState.value = 'ready'; return c.siteKey } } catch { /* below */ }
  cfgState.value = 'missing'; return ''
}
onBeforeUnmount(() => { try { if (wid != null) (window as any).turnstile?.remove(wid) } catch {} })
onMounted(async () => {
  const q = props.preset || {}, kinds = ['agente_cultural', 'espaco_cultural', 'ponto_turistico', 'nascente', 'outro']
  if (q.tipo === 'foto' && typeof q.especie === 'string' && q.especie.trim()) { form.kind = 'foto_especie'; form.name = q.especie.trim().slice(0, 160) }
  else if (typeof q.tipo === 'string' && kinds.includes(q.tipo)) form.kind = q.tipo
  if (typeof q.cidade === 'string' && (CITIES as readonly string[]).includes(q.cidade)) form.city = q.cidade
  if (typeof q.nota === 'string' && !photo.value) form.description = q.nota.slice(0, 200)
  const k = await cfg(); if (k) { try { await mountWidget(k) } catch { msg.value = t('Não foi possível carregar a verificação anti-spam.') } }
})
</script>

<style scoped>
.cf { background: var(--surface); border: 2px solid var(--edge); box-shadow: calc(var(--px)*3) calc(var(--px)*3) 0 var(--shadow); padding: calc(var(--px)*6) }
.cf.bare { border: 0; box-shadow: none; padding: 0; background: transparent }
.ph-h { margin: 0; font-size: 0.8125rem } .ph-h i { font-style: italic }
.form { display: grid; grid-template-columns: minmax(0, 1fr); gap: calc(var(--px)*4) }
.cf { min-width: 0; box-sizing: border-box }
.fld { display: grid; gap: calc(var(--px)*2) } .fld.two { grid-template-columns: 1fr 1fr; gap: calc(var(--px)*3) } .fld.two label { display: grid; gap: calc(var(--px)*2) }
.fld .mono { font-size: 0.8125rem; text-transform: uppercase; letter-spacing: .06em }
.fld input, .fld select, .fld textarea { width: 100%; box-sizing: border-box; min-width: 0; font: inherit; color: var(--ink); background: var(--bg); border: 2px solid var(--edge); padding: calc(var(--px)*3); border-radius: 0; min-height: 44px }
.fld input:focus, .fld select:focus, .fld textarea:focus { outline: 2px solid var(--accent-2); outline-offset: 0 }
.chk { display: flex; gap: .6rem; align-items: flex-start; font-size: 0.875rem } .chk input { margin-top: .25rem; width: 18px; height: 18px }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0 }
.warn { color: var(--acc-t) } .ok-t { color: var(--accent-2) }
.okbox { display: grid; gap: 1rem; justify-items: start }
@media (max-width: 560px) { .fld.two { grid-template-columns: 1fr } }
</style>
