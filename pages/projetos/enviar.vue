<template>
  <main class="p-intake">
    <PageHead :kicker="txt('Projetos', 'Projects')" :title="txt('Enviar um projeto', 'Submit a project')" :lede="txt('Conte o que sua iniciativa faz pelo planalto. A equipe do Observatório revisa a proposta antes de publicar.', 'Tell us what your initiative does for the plateau. The Observatory team reviews submissions before publishing.')" />
    <div v-if="receipt" ref="feedback" class="p-card" tabindex="-1" role="status">
      <h2>{{ txt('Projeto recebido!', 'Project received!') }}</h2>
      <p>{{ txt('Seu projeto está aguardando revisão e ainda não aparece no site.', 'Your project is awaiting review and is not visible on the site yet.') }}</p>
      <p>{{ txt('Protocolo:', 'Reference:') }} <code>{{ receipt }}</code></p>
      <NuxtLink class="p-back" to="/projetos">{{ txt('Voltar aos projetos', 'Back to projects') }}</NuxtLink>
    </div>
    <form v-else class="p-card p-form" :aria-busy="busy" @submit.prevent="submit">
      <p class="p-intro">{{ txt('Não precisa entrar nem ter um perfil no site. Os campos marcados com * são obrigatórios.', 'No sign-in or profile is needed. Fields marked * are required.') }}</p>
      <fieldset :disabled="busy" class="p-fields">
        <label>{{ txt('Nome do projeto *', 'Project name *') }}<input v-model.trim="form.title" required minlength="3" maxlength="160" /></label>
        <label>{{ txt('O que o projeto faz? *', 'What does the project do? *') }}<textarea v-model.trim="form.summary" required minlength="10" maxlength="500" rows="3" :placeholder="txt('Em poucas frases, conte o objetivo e o que já aconteceu.', 'In a few sentences, tell us the goal and what has happened so far.')" /></label>
        <div class="p-row">
          <label>{{ txt('Quem é responsável? *', 'Who leads the project? *') }}<input v-model.trim="form.responsible" required minlength="2" maxlength="160" :placeholder="txt('Nome da pessoa, coletivo ou instituição', 'Person, collective, or institution name')" /></label>
          <label>{{ txt('Tipo de responsável *', 'Type of organizer *') }}
            <select v-model="form.owner_type" required><option value="" disabled>{{ txt('Selecione', 'Select') }}</option><option value="person">{{ txt('Pessoa', 'Person') }}</option><option value="place">{{ txt('Coletivo, espaço ou instituição', 'Collective, space, or institution') }}</option></select>
          </label>
        </div>
        <label>{{ txt('Cidade ou região *', 'City or area *') }}<input v-model.trim="form.city" list="project-cities" required minlength="2" maxlength="120" /><datalist id="project-cities"><option v-for="city in CITIES" :key="city" :value="city" /></datalist></label>
        <label>{{ txt('Link de uma fonte pública *', 'Link to a public source *') }}<input v-model.trim="form.source_url" required type="url" maxlength="500" placeholder="https://" aria-describedby="project-source" /><small id="project-source">{{ txt('Pode ser o site do projeto, uma publicação em rede social ou uma notícia. Use um link que qualquer pessoa possa abrir.', 'Use the project website, a social post, or an article. Choose a link anyone can open.') }}</small></label>
        <details>
          <summary>{{ txt('Adicionar mais detalhes (opcional)', 'Add more details (optional)') }}</summary>
          <div class="p-extra">
            <label>{{ txt('Áreas (separe por vírgulas)', 'Topics (comma-separated)') }}<input v-model.trim="form.areas" maxlength="250" :placeholder="txt('Ex.: cultura, água, educação', 'E.g. culture, water, education')" /></label>
            <label>{{ txt('Mais sobre o projeto', 'More about the project') }}<textarea v-model.trim="form.detail" maxlength="2500" rows="4" :placeholder="txt('Conte as etapas ou como participar. Não inclua contatos privados.', 'Tell us what comes next or how to join. Do not include private contact details.')" /></label>
          </div>
        </details>
        <input v-model="form.website" class="p-hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <label class="p-consent"><input v-model="form.consent" type="checkbox" required /><span>{{ txt('Autorizo a revisão e a publicação dessas informações caso o projeto seja aprovado. Não incluí dados privados. *', 'I agree to a review and to publication if approved. I have not included private information. *') }}</span></label>
      </fieldset>
      <div ref="widget" />
      <p v-if="checking" role="status">{{ txt('Carregando verificação anti-spam…', 'Loading the anti-spam check…') }}</p>
      <p v-if="notice" role="alert" class="p-error">{{ notice }}</p>
      <div class="p-actions">
        <button class="btn lava" type="submit" :disabled="busy || !token">{{ busy ? txt('Enviando…', 'Submitting…') : txt('Enviar para revisão', 'Submit for review') }}</button>
        <button v-if="setupFailed" class="btn line" type="button" :disabled="checking" @click="setupVerification">{{ txt('Tentar verificação novamente', 'Retry verification') }}</button>
        <NuxtLink class="p-back" to="/projetos">{{ txt('Voltar aos projetos', 'Back to projects') }}</NuxtLink>
      </div>
    </form>
  </main>
</template>

<script setup lang="ts">
import { CITIES } from '~/composables/useEntities'
import { loadProjectTurnstile } from '~/composables/projectTurnstile'
definePageMeta({ dedicatedContribution: true })
const { locale } = useLocale()
const txt = (pt: string, en: string) => locale.value === 'en' ? en : pt
const api = useApiBase()
const form = reactive({ title: '', summary: '', responsible: '', owner_type: '', city: '', source_url: '', areas: '', detail: '', website: '', consent: false })
const widget = ref<HTMLElement>(), feedback = ref<HTMLElement>(), token = ref(''), receipt = ref('')
const busy = ref(false), checking = ref(false), setupFailed = ref(false)
const issue = ref('')
const notice = computed(() => ({
  unavailable: txt('Não foi possível carregar a verificação. Seus dados foram mantidos.', 'Verification could not load. Your entries are still here.'),
  captcha_failed: txt('A verificação expirou ou falhou. Faça a verificação novamente.', 'Verification expired or failed. Please verify again.'),
  bad_source: txt('Informe um link público que comece com https://.', 'Enter a public link starting with https://.'),
  missing_fields: txt('Confira os campos obrigatórios e tente novamente.', 'Check the required fields and try again.'),
  consent_required: txt('Confirme a autorização para continuar.', 'Confirm your consent to continue.'),
  rate_limited: txt('Limite de envios atingido. Tente mais tarde.', 'Submission limit reached. Try again later.'),
  queue_full: txt('A fila está cheia. Tente enviar mais tarde.', 'The review queue is full. Try again later.'),
  send: txt('Não foi possível confirmar o envio. Seus dados foram mantidos.', 'We could not confirm submission. Your entries are still here.'),
}[issue.value] || ''))
let alive = true
let widgetId: string | null = null
let verification: Awaited<ReturnType<typeof loadProjectTurnstile>> | undefined
const request = new AbortController()
function removeWidget() {
  const id = widgetId
  widgetId = null
  if (id !== null) verification?.remove(id)
}
async function setupVerification() {
  if (checking.value || !alive) return
  checking.value = true; setupFailed.value = false; issue.value = ''; token.value = ''
  try {
    removeWidget()
    const cfg = await $fetch<{ siteKey?: string; ready?: boolean }>(`${api}/api/projects/suggest/config`, { signal: request.signal, timeout: 12000 })
    if (!cfg.ready || !cfg.siteKey) throw new Error('unavailable')
    verification = await loadProjectTurnstile()
    if (!alive || !widget.value) return
    widgetId = verification.render(widget.value, {
      sitekey: cfg.siteKey, size: 'flexible', appearance: 'interaction-only',
      callback: (value: string) => { token.value = value; if (issue.value === 'captcha_failed' || issue.value === 'unavailable') issue.value = ''; setupFailed.value = false },
      'expired-callback': () => { token.value = ''; issue.value = 'captcha_failed'; setupFailed.value = true },
      'error-callback': () => { token.value = ''; issue.value = 'unavailable'; setupFailed.value = true },
    })
  } catch { if (alive) { issue.value = 'unavailable'; setupFailed.value = true } }
  finally { if (alive) checking.value = false }
}
async function submit() {
  if (!token.value || busy.value) return
  issue.value = ''
  try {
    const url = new URL(form.source_url)
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('https')
  } catch { issue.value = 'bad_source'; return }
  busy.value = true
  try {
    const result = await $fetch<{ id?: string; status?: string }>(`${api}/api/projects/suggest`, { method: 'POST', body: { ...form, turnstile: token.value }, signal: request.signal, retry: 0, timeout: 15000 })
    if (!alive) return
    if (!result.id || result.status !== 'pending') throw new Error('unexpected response')
    removeWidget(); receipt.value = result.id
    await nextTick(); feedback.value?.focus()
  } catch (err: any) {
    if (!alive) return
    const code = err?.data?.error
    issue.value = ['captcha_failed', 'bad_source', 'missing_fields', 'consent_required', 'rate_limited', 'queue_full'].includes(code) ? code : 'send'
    token.value = ''
    if (widgetId !== null) verification?.reset(widgetId)
  } finally { if (alive) busy.value = false }
}
onMounted(setupVerification)
onBeforeUnmount(() => { alive = false; request.abort(); removeWidget() })
useHead(() => ({ title: `${txt('Enviar um projeto', 'Submit a project')} · Vulcan Observatory` }))
</script>

<style scoped>
.p-intake { max-width: 860px; padding-bottom: calc(7rem + var(--dock-h, 0px)) }
.p-intro { margin: 0 }
.p-card { min-width: 0; display: grid; gap: 1rem; background: var(--surface); color: var(--ink); border: 1px solid var(--hair); border-radius: 22px; padding: clamp(1rem, 4vw, 2rem); overflow-wrap: anywhere; scroll-margin-top: 7rem }
.p-card > .btn { justify-self: start }
.p-card :is(h2, p) { margin: 0 }
.p-fields, .p-extra { display: grid; gap: .9rem; border: 0; padding: 0; margin: 0; min-inline-size: 0 }
.p-fields label { display: grid; gap: .35rem; min-width: 0; font-weight: 600 }
.p-fields :is(input:not([type="checkbox"]), select, textarea) { box-sizing: border-box; min-height: 44px; width: 100%; min-width: 0; border: 1px solid var(--hair); border-radius: 12px; padding: .65rem .75rem; color: var(--ink); background: var(--bg); font: inherit; font-weight: 400 }
.p-fields :is(textarea) { resize: vertical }
.p-fields :is(small, .p-consent) { font-weight: 400 }
.p-row { display: grid; gap: .9rem; grid-template-columns: repeat(2, minmax(0, 1fr)) }
.p-fields summary { cursor: pointer; padding: .65rem 0; min-height: 44px; font-weight: 600 }
.p-fields .p-consent { display: flex; align-items: center; gap: .65rem; min-height: 44px }
.p-consent input { width: 20px; height: 20px; flex: none; accent-color: var(--acc) }
.p-hp { position: absolute; width: 1px !important; height: 1px; pointer-events: none; clip-path: inset(100%) }
.p-actions { display: flex; flex-wrap: wrap; gap: .8rem 1rem; align-items: center }
.p-actions .btn { min-height: 44px }
.p-back { text-decoration: underline; text-underline-offset: .2em }
.p-error { color: var(--acc-t); font-weight: 600 }
@media (max-width: 540px) { .p-row { grid-template-columns: minmax(0, 1fr) } }
</style>
