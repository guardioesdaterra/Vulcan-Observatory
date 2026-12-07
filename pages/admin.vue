<template>
  <main class="adm">
    <PageHead :kicker="t('Área restrita')" title="Admin" :lede="t('Entrada por Google aberta a qualquer conta; o painel é restrito a administradores e editores de perfis aprovados.')" />

    <!-- checking session / API down -->
    <section v-if="state === 'loading'" class="panel"><p class="mono mut">{{ t('Verificando sessão…') }}</p></section>
    <section v-else-if="state === 'offline'" class="panel">
      <p class="mono mut">{{ t('Painel indisponível no momento (API fora do ar). Tente de novo em instantes.') }}</p>
    </section>

    <!-- signed out -->
    <section v-else-if="state === 'out' || state === 'notcfg' || state === 'denied'" class="panel out">
      <p v-if="state === 'denied'" class="warn mono">{{ t('Este e-mail do Google não está na lista de acesso. Um administrador precisa adicioná-lo pelo painel.') }}</p>
      <p v-if="state === 'notcfg' || (state === 'out' && cfgState === 'missing')" class="warn mono">{{ t('Login do Google ainda em configuração. Volte em breve.') }}</p>
      <div v-show="clientId" ref="gis" class="gis" />
      <button v-if="!clientId" class="btn" disabled type="button">{{ t('Entrar com Google') }}</button>
      <p class="mono mut small">{{ t('Acesso exclusivo para administradores e colaboradores autorizados.') }}</p>
    </section>

    <!-- logged in, not admin: intake -->
    <section v-else-if="state === 'member'" class="panel">
      <div class="who"><span class="badge ok">{{ me?.email }}</span><button class="btn line" type="button" @click="logout">{{ t('Sair') }}</button></div>
      <h2 class="sub">{{ t('Sugerir um item para o mapa') }}</h2>
      <p class="mono mut small">{{ t('Todo envio passa por revisão de um administrador antes de aparecer no site.') }}</p>
      <form class="form" @submit.prevent="submitIntake">
        <label class="fld"><span class="mono">{{ t('Tipo') }}</span>
          <select v-model="form.kind" required>
            <option value="agente_cultural">{{ t('Agente cultural') }}</option>
            <option value="ponto_cultural">{{ t('Ponto cultural') }}</option>
            <option value="espaco_cultural">{{ t('Espaço cultural') }}</option>
            <option value="noticia">{{ t('Notícia') }}</option>
          </select>
        </label>
        <label class="fld"><span class="mono">{{ t('Nome') }}</span><input v-model.trim="form.name" required maxlength="140" :placeholder="t('Nome do coletivo, lugar ou manchete')" /></label>
        <label class="fld"><span class="mono">{{ t('Cidade') }}</span>
          <select v-model="form.city" required><option v-for="c in CITIES" :key="c" :value="c">{{ c }}</option></select>
        </label>
        <label class="fld"><span class="mono">{{ t('Link público (opcional)') }}</span><input v-model.trim="form.url" type="url" placeholder="https://" /></label>
        <label class="fld"><span class="mono">{{ t('Notas (opcional)') }}</span><textarea v-model.trim="form.notes" rows="3" maxlength="600" /></label>
        <button class="btn lava" :disabled="sending" type="submit">{{ sending ? t('Enviando…') : t('Enviar para revisão') }}</button>
        <p v-if="intakeMsg" class="mono" :class="intakeOk ? 'ok-t' : 'warn'">{{ intakeMsg }}</p>
      </form>
    </section>

    <!-- admin -->
    <section v-else class="adm-body">
      <div class="who"><span class="badge ok">{{ me?.name || me?.email }} · admin</span><button class="btn line" type="button" @click="logout">{{ t('Sair') }}</button></div>
      <nav class="tabs mono">
        <button v-for="tb in (['dados', 'destaques', 'editor', 'sugestoes', 'pessoas', 'mensagens', 'projetos', 'oportunidades', 'lista', 'envios', 'auditoria'] as const)" :key="tb" :class="{ on: tab === tb }" type="button" @click="tab = tb">{{ t(tb === 'dados' ? 'Dados' : tb === 'destaques' ? 'Destaques' : tb === 'editor' ? 'Editor visual' : tb === 'sugestoes' ? 'Sugestões' : tb === 'pessoas' ? 'Pessoas' : tb === 'mensagens' ? 'Mensagens' : tb === 'projetos' ? 'Projetos' : tb === 'oportunidades' ? 'Oportunidades' : tb === 'lista' ? 'Lista de acesso' : tb === 'envios' ? 'Envios' : 'Auditoria') }}</button>
      </nav>

      <div v-if="tab === 'dados'" class="panel wide"><PlacesAdmin /></div>

      <div v-else-if="tab === 'destaques'" class="plain wide"><HeroAdmin /></div>

      <div v-else-if="tab === 'editor'" class="plain wide"><LayoutAdmin /></div>

      <div v-else-if="tab === 'sugestoes'" class="plain wide"><SuggestionsAdmin /></div>
      <div v-else-if="tab === 'pessoas'" class="plain wide"><PeopleAdmin /></div>

      <div v-else-if="tab === 'mensagens'" class="plain wide"><EntityInbox admin /></div>

      <div v-else-if="tab === 'projetos'" class="plain wide"><ProjectsAdmin /></div>

      <div v-else-if="tab === 'oportunidades'" class="plain wide"><OpportunitiesAdmin /></div>

      <div v-else-if="tab === 'lista'" class="panel">
        <form class="addrow" @submit.prevent="addEmail">
          <input v-model.trim="newEmail" type="email" required placeholder="email@exemplo.org" />
          <label class="mono admchk"><input v-model="newAdmin" type="checkbox" /> admin</label>
          <button class="btn" type="submit">{{ t('Adicionar') }}</button>
        </form>
        <p v-if="listMsg" class="mono warn">{{ listMsg }}</p>
        <ul class="rows">
          <li v-for="r in allow" :key="r.email">
            <span class="em">{{ r.email }}</span>
            <span v-if="r.admin" class="badge ok">admin</span>
            <span class="mono mut small">{{ r.addedBy }} · {{ (r.addedAt || '').slice(0, 10) }}</span>
            <button class="btn line del" type="button" @click="delEmail(r.email)">{{ t('Remover') }}</button>
          </li>
        </ul>
      </div>

      <div v-else-if="tab === 'envios'" class="panel">
        <p v-if="!subs.length" class="mono mut">{{ t('Nenhum envio pendente.') }}</p>
        <ul class="rows">
          <li v-for="s in subs" :key="s.id">
            <span class="em">{{ s.name }}</span>
            <span class="badge">{{ s.kind }}</span>
            <span class="mono mut small">{{ s.city }} · {{ s.email }}</span>
            <span class="mono mut small">{{ s.notes }}</span>
            <span class="acts"><button class="btn" type="button" @click="decide(s.id, 'approve')">{{ t('Aprovar') }}</button><button class="btn line" type="button" @click="decide(s.id, 'reject')">{{ t('Recusar') }}</button></span>
          </li>
        </ul>
      </div>

      <div v-else class="panel">
        <p v-if="!audit.length" class="mono mut">{{ t('Sem registros.') }}</p>
        <ul class="rows mono small">
          <li v-for="(a, i) in audit" :key="i"><span class="mut">{{ (a.at || a.ts || '').slice(0, 19).replace('T', ' ') }}</span> {{ a.action }} <span class="mut">{{ a.actor || a.by }}</span> {{ a.target || a.email }}</li>
        </ul>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
type Me = { email: string; name: string; isAdmin: boolean }
type AllowRow = { email: string; admin?: boolean; addedBy?: string; addedAt?: string }
type Sub = { id: string; kind: string; name: string; city: string; email?: string; url?: string; notes?: string }
type AuditRow = { action?: string; actor?: string; by?: string; target?: string; email?: string; at?: string; ts?: string }

const { t } = useLocale()
const { CITIES } = await import('~/composables/useEntities')
const envClientId = (useRuntimeConfig().public.googleClientId as string) || ''
const clientId = ref(envClientId)
const cfgState = ref<'pending' | 'ready' | 'missing'>(envClientId ? 'ready' : 'pending')
useHead({ title: 'Admin · Vulcan Observatory' })

const state = ref<'loading' | 'offline' | 'out' | 'notcfg' | 'denied' | 'member' | 'admin'>('loading')
const me = ref<Me | null>(null)
const tab = ref<'dados' | 'destaques' | 'editor' | 'sugestoes' | 'pessoas' | 'mensagens' | 'projetos' | 'oportunidades' | 'lista' | 'envios' | 'auditoria'>('dados')
const allow = ref<AllowRow[]>([])
const subs = ref<Sub[]>([])
const audit = ref<AuditRow[]>([])
const newEmail = ref('')
const newAdmin = ref(false)
const listMsg = ref('')
const sending = ref(false)
const intakeMsg = ref('')
const intakeOk = ref(false)
const form = reactive({ kind: 'agente_cultural', name: '', city: CITIES[0] as string, url: '', notes: '' })
const gis = ref<HTMLElement>()

const api = vulcanApi

async function refresh(force = false) {
  const r = await fetchVulcanMe(force)
  if (r.kind === 'me') {
    me.value = r.me
    state.value = r.me.isAdmin ? 'admin' : 'member'
    if (r.me.isAdmin) void loadAdmin()
  } else state.value = r.kind === 'out' ? 'out' : 'offline'
}

async function loadAdmin() {
  try { allow.value = await api<AllowRow[]>('/admin/allowlist') } catch { /* listed on demand */ }
  try { subs.value = await api<Sub[]>('/admin/submissions') } catch { subs.value = [] }
  try { audit.value = await api<AuditRow[]>('/admin/audit') } catch { audit.value = [] }
}

// The worker's own config is authoritative for the OAuth client ID (aud must match); env var is a fallback.
async function fetchConfig() {
  const id = await fetchVulcanConfig()
  if (id) { clientId.value = id; cfgState.value = 'ready' }
  else cfgState.value = clientId.value ? 'ready' : 'missing'
}

function onCredential(credential: string) {
  api<{ email: string; name: string; picture?: string; isAdmin: boolean; token?: string }>('/auth/session', { method: 'POST', body: { credential } })
    .then((m) => { if (m?.token) setVulcanToken(m.token); invalidateVulcanMe(); if (!m || typeof m.email !== 'string') { state.value = 'offline'; return } me.value = { email: m.email, name: m.name || '', isAdmin: !!m.isAdmin }; state.value = m.isAdmin ? 'admin' : 'member'; if (m.isAdmin) void loadAdmin() })
    .catch((e: any) => { state.value = e?.response?.status === 503 ? 'notcfg' : 'denied' })
}

function mountGis() {
  if (!clientId.value || !(window as any)) return
  const boot = () => {
    const g = (window as any).google?.accounts?.id
    if (!g || !gis.value) return
    g.initialize({ client_id: clientId.value, callback: (r: any) => onCredential(r.credential) })
    gis.value.innerHTML = ''
    g.renderButton(gis.value, { theme: 'filled_black', size: 'large', shape: 'rectangular', text: 'signin_with', locale: 'pt-BR' })
  }
  if ((window as any).google?.accounts?.id) boot()
  else {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true; s.onload = boot
    document.head.appendChild(s)
  }
}

watch([state, clientId], () => { if (state.value === 'out') nextTick(bootSafe) })
function bootSafe() { if (state.value === 'out') mountGis() }

async function logout() {
  try { await api('/auth/logout', { method: 'POST', body: {} }) } catch { /* cookie may already be gone */ }
  setVulcanToken(null)
  invalidateVulcanMe(); me.value = null; state.value = 'out'
}

async function addEmail() {
  listMsg.value = ''
  try {
    await api('/admin/allowlist', { method: 'POST', body: { email: newEmail.value.toLowerCase(), ...(newAdmin.value ? { admin: true } : {}) } })
    newEmail.value = ''; newAdmin.value = false
    allow.value = await api<AllowRow[]>('/admin/allowlist')
  } catch (e: any) { listMsg.value = t('Não foi possível adicionar (verifique o e-mail).') }
}

async function delEmail(email: string) {
  listMsg.value = ''
  try { await api(`/admin/allowlist/${encodeURIComponent(email)}`, { method: 'DELETE' }); allow.value = allow.value.filter((r) => r.email !== email) }
  catch (e: any) { listMsg.value = e?.response?.status === 409 ? t('Este é um administrador inicial e não pode ser removido.') : t('Não foi possível remover.') }
}

async function decide(id: string, d: 'approve' | 'reject') {
  try { await api(`/admin/submissions/${encodeURIComponent(id)}/${d}`, { method: 'POST', body: {} }); subs.value = subs.value.filter((s) => s.id !== id) } catch { /* keep row on failure */ }
}

async function submitIntake() {
  sending.value = true; intakeMsg.value = ''
  try {
    await api('/submissions', { method: 'POST', body: { kind: form.kind, name: form.name, city: form.city, ...(form.url ? { url: form.url } : {}), ...(form.notes ? { notes: form.notes } : {}) } })
    intakeOk.value = true; intakeMsg.value = t('Enviado. Um administrador revisa antes de publicar.')
    form.name = ''; form.url = ''; form.notes = ''
  } catch (e: any) {
    intakeOk.value = false
    intakeMsg.value = e?.response?.status === 429 ? t('Limite de envios por hora atingido. Tente mais tarde.') : t('Não foi possível enviar agora.')
  } finally { sending.value = false }
}

onMounted(() => {
  void refresh(); void fetchConfig()
  // Prefill from a "contribute" button: ?tipo=&cidade=&nota=
  const q = useRoute().query, kinds = ['agente_cultural', 'ponto_cultural', 'espaco_cultural', 'noticia']
  if (typeof q.tipo === 'string' && kinds.includes(q.tipo)) form.kind = q.tipo
  if (typeof q.cidade === 'string' && (CITIES as readonly string[]).includes(q.cidade)) form.city = q.cidade
  if (typeof q.nota === 'string') form.notes = q.nota.slice(0, 200)
})
</script>

<style scoped>
.adm { max-width: 860px } .adm:has(.wide) { max-width: 1240px }
.panel { background: var(--surface); border: 2px solid var(--edge); box-shadow: calc(var(--px)*3) calc(var(--px)*3) 0 var(--shadow); padding: calc(var(--px)*6); margin-bottom: calc(var(--px)*8) }
.sub { margin: calc(var(--px)*6) 0 calc(var(--px)*2); font-size: 1.4rem }
.small { font-size: 12px }
.mut { color: var(--mut, #8b8b8b) }
.warn { color: var(--lava) }
.ok-t { color: var(--accent-2) }
.who { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: calc(var(--px)*6) }
.gis { margin: calc(var(--px)*4) 0 }
.form { display: grid; gap: calc(var(--px)*4); margin-top: calc(var(--px)*4) }
.fld { display: grid; gap: calc(var(--px)*2) }
.fld .mono { font-size: 12px; text-transform: uppercase; letter-spacing: .06em }
.fld input, .fld select, .fld textarea { font: inherit; color: var(--ink); background: var(--bg); border: 1.5px solid color-mix(in srgb, var(--ink) 18%, transparent); padding: .7rem .95rem; border-radius: 14px }
.fld input:focus, .fld select:focus, .fld textarea:focus { outline: 0; border-color: var(--acc); box-shadow: 0 0 0 4px color-mix(in srgb, var(--acc) 22%, transparent) }
.addrow { display: flex; gap: calc(var(--px)*3); align-items: center; flex-wrap: wrap; margin-bottom: calc(var(--px)*5) }
.addrow input[type=email] { flex: 1; min-width: 220px; font: inherit; color: var(--ink); background: var(--bg); border: 1.5px solid color-mix(in srgb, var(--ink) 18%, transparent); padding: .7rem .95rem; border-radius: 14px }
.admchk { display: inline-flex; align-items: center; gap: calc(var(--px)*2); font-size: 12px; text-transform: uppercase }
.tabs { display: flex; gap: calc(var(--px)*2); margin-bottom: calc(var(--px)*5); flex-wrap: wrap }
.tabs button { font: inherit; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; background: var(--surface); color: var(--ink); border: 2px solid var(--edge); padding: calc(var(--px)*2) calc(var(--px)*4); cursor: pointer; border-radius: 0 }
.tabs button.on { background: var(--ink); color: var(--bg) }
.rows { list-style: none; padding: 0; margin: 0; display: grid }
.rows li { display: flex; align-items: baseline; gap: calc(var(--px)*4); flex-wrap: wrap; padding: calc(var(--px)*3) 0; border-top: 1px solid var(--line) }
.rows .em { font-weight: 600 }
.rows .acts { margin-left: auto; display: flex; gap: calc(var(--px)*2) }
.rows .del { margin-left: auto }
@media (max-width: 640px) { .rows .acts, .rows .del { margin-left: 0 } }
</style>
