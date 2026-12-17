<template>
  <div class="fc" id="fediverso">
    <p v-if="error" class="fc-err" role="alert">{{ error }}</p>
    <p v-if="msg" class="mono fc-msg" role="status">{{ msg }}</p>

    <p v-if="!me" class="fc-tip">
      {{ L('Quer aparecer no diretório de pessoas e ter seu perfil em qualquer aparelho?', 'Want to show up in the people directory and keep your profile on any device?') }}
      <NuxtLink to="/conta">{{ L('Entre com o Google', 'Sign in with Google') }}</NuxtLink>.
    </p>

    <!-- Criar perfil -->
    <section v-if="!identity && !vault" class="fc-s" aria-labelledby="fc-create">
      <h2 id="fc-create" class="display">{{ L('Crie seu perfil', 'Create your profile') }}</h2>
      <p class="fc-p">{{ L('Nome, bio e uma senha. Pronto: você já pode publicar, comentar, curtir e seguir pessoas da caldeira.', 'Name, bio and a password. Done: you can post, comment, like and follow people from the caldera.') }}</p>
      <form class="fc-f" @submit.prevent="create">
        <label class="fc-l" for="fc-name">{{ L('Nome', 'Name') }}</label>
        <input id="fc-name" v-model="profile.name" class="fc-in" autocomplete="name" maxlength="80" />
        <label class="fc-l" for="fc-about">Bio</label>
        <textarea id="fc-about" v-model="profile.about" class="fc-in" rows="3" maxlength="500" :placeholder="L('Conte em uma frase quem você é', 'Say who you are in one sentence')" />
        <label class="fc-l" for="fc-pass">{{ L('Crie uma senha', 'Choose a password') }}</label>
        <input id="fc-pass" v-model="password" class="fc-in" type="password" autocomplete="new-password" minlength="8" />
        <p class="fc-hint">{{ L('A senha protege seu perfil neste aparelho. Anote em um lugar seguro: se esquecer, não tem como recuperar.', 'The password protects your profile on this device. Write it down somewhere safe: if you forget it, there is no way to recover it.') }}</p>
        <label class="fc-cons"><input v-model="listed" type="checkbox" /><span>{{ L('Aparecer no diretório Pessoas da caldeira (opcional). É uma escolha sua: sem marcar, seu perfil não entra na lista pública.', 'Show me in the People of the caldera directory (optional). It is your choice: unchecked, your profile stays out of the public list.') }}</span></label>
        <div class="fc-act"><button type="submit" class="btn lava" :disabled="busy">{{ L('Criar perfil', 'Create profile') }}</button></div>
      </form>
      <details class="fc-det">
        <summary>{{ L('Já usei antes em outro aparelho', 'I have used it before on another device') }}</summary>
        <p class="fc-p">{{ L('Se você guardou sua chave de recuperação, cole aqui para trazer seu perfil para este aparelho.', 'If you saved your recovery key, paste it here to bring your profile to this device.') }}</p>
        <form class="fc-f" @submit.prevent="importKey">
          <label class="fc-l" for="fc-nsec">{{ L('Chave de recuperação', 'Recovery key') }}</label>
          <input id="fc-nsec" v-model="nsecInput" class="fc-in" autocomplete="off" spellcheck="false" />
          <label class="fc-l" for="fc-pass2">{{ L('Crie uma senha para este aparelho', 'Choose a password for this device') }}</label>
          <input id="fc-pass2" v-model="password" class="fc-in" type="password" autocomplete="new-password" minlength="8" />
          <div class="fc-act"><button type="submit" class="btn" :disabled="busy">{{ L('Trazer meu perfil', 'Bring my profile') }}</button></div>
        </form>
      </details>
    </section>

    <!-- Entrar -->
    <section v-else-if="!identity && vault" class="fc-s" aria-labelledby="fc-enter">
      <h2 id="fc-enter" class="display">{{ L('Que bom te ver de novo', 'Good to see you again') }}</h2>
      <p class="fc-p">{{ L('Seu perfil está guardado aqui. Digite sua senha para entrar.', 'Your profile is kept here. Type your password to sign in.') }}</p>
      <form class="fc-f" @submit.prevent="unlock">
        <label class="fc-l" for="fc-unlock">{{ L('Senha', 'Password') }}</label>
        <input id="fc-unlock" v-model="password" class="fc-in" type="password" autocomplete="current-password" />
        <div class="fc-act"><button type="submit" class="btn lava" :disabled="busy">{{ L('Entrar', 'Sign in') }}</button></div>
      </form>
      <details class="fc-det">
        <summary>{{ L('Não sou eu', 'This is not me') }}</summary>
        <p class="fc-p">{{ L('Apaga o perfil guardado neste aparelho. Quem tem a chave de recuperação não perde nada.', 'Erases the profile kept on this device. Anyone holding the recovery key loses nothing.') }}</p>
        <div class="fc-act"><button type="button" class="btn line" @click="wipe">{{ L('Apagar deste aparelho', 'Erase from this device') }}</button></div>
      </details>
    </section>

    <template v-else-if="identity">
      <!-- Composer -->
      <section class="fc-s" aria-labelledby="fc-post">
        <form class="fc-composer" @submit.prevent="publishPost">
          <img v-if="profile.picture" :src="profile.picture" alt="" class="fc-avatar" />
          <span v-else class="fc-avatar fc-initial" aria-hidden="true">{{ initial }}</span>
          <textarea id="fc-text" v-model="postText" class="fc-in fc-composer-in" rows="3" maxlength="2000" :placeholder="L('No que você está pensando?', 'What are you thinking about?')" />
          <button type="submit" class="btn lava" :disabled="busy || !postText.trim()">{{ L('Publicar', 'Post') }}</button>
          <div v-if="showNotice" class="fc-notice" role="note">
            <p>{{ L('Seu post é público: ele pode sair do site do Vulcão, e cópias podem continuar existindo mesmo se você apagar depois.', 'Your post is public: it can travel beyond the Vulcão site, and copies may still exist even if you delete it later.') }}</p>
            <button type="button" class="btn lava" @click="ackNotice">{{ L('Entendi, publicar', 'Got it, post') }}</button>
          </div>
        </form>
      </section>

      <!-- Feed -->
      <section class="fc-feed" aria-labelledby="fc-feed-h">
        <div class="fc-feed-head">
          <h2 id="fc-feed-h" class="display">{{ L('A caldeira falando', 'The caldera speaking') }}</h2>
          <button type="button" class="btn line" :disabled="busy" @click="loadFeed">{{ L('Atualizar', 'Refresh') }}</button>
        </div>
        <p v-if="feedLoaded && !feed.length" class="fc-p">{{ L('Nenhum post ainda. O primeiro pode ser o seu.', 'No posts yet. The first one can be yours.') }}</p>
        <ul class="fc-posts">
          <li v-for="post in feed" :key="post.id" class="fc-card">
            <p class="fc-card-meta"><strong>{{ names[post.pubkey] || L('Alguém da caldeira', 'Someone from the caldera') }}</strong> · {{ new Date(post.created_at * 1000).toLocaleDateString(locale === 'en' ? 'en' : 'pt-BR') }}</p>
            <video v-if="reelVideoUrl(post)" class="fc-reel" :src="reelVideoUrl(post)" controls playsinline preload="metadata" />
            <p class="fc-card-text">{{ post.content }}</p>
            <div class="fc-card-act">
              <button type="button" class="chip" :disabled="busy" @click="react(post)">♥ {{ L('Curtir', 'Like') }}<template v-if="reactions[post.id]"> · {{ reactions[post.id] }}</template></button>
              <button type="button" class="chip" @click="replyTo = replyTo === post.id ? '' : post.id">{{ L('Comentar', 'Comment') }}</button>
            </div>
            <form v-if="replyTo === post.id" class="fc-f" @submit.prevent="reply(post)">
              <label class="fc-l" :for="'fc-reply-' + post.id">{{ L('Seu comentário', 'Your comment') }}</label>
              <textarea :id="'fc-reply-' + post.id" v-model="replyText" class="fc-in" rows="2" maxlength="2000" />
              <div class="fc-act"><button type="submit" class="btn lava" :disabled="busy || !replyText.trim()">{{ L('Publicar comentário', 'Post comment') }}</button></div>
            </form>
          </li>
        </ul>
      </section>

      <!-- Pessoas -->
      <section class="fc-feed" aria-labelledby="fc-people-h">
        <h2 id="fc-people-h" class="display">{{ L('Pessoas da caldeira', 'People of the caldera') }}</h2>
        <p class="fc-p">{{ L('Quem cria um perfil entra aqui. Siga para ver os posts dessa pessoa no seu feed.', 'Everyone who creates a profile shows up here. Follow someone to see their posts in your feed.') }}</p>
        <form class="fc-follow" @submit.prevent="loadIndex">
          <div class="fc-follow-row">
            <input v-model="indexQuery" class="fc-in" :placeholder="L('Buscar pessoas', 'Search people')" />
            <button type="submit" class="btn">{{ L('Buscar', 'Search') }}</button>
          </div>
        </form>
        <p v-if="!index.length" class="fc-p">{{ L('Ninguém por aqui ainda. Seja a primeira pessoa do diretório.', 'Nobody here yet. Be the first person in the directory.') }}</p>
        <ul class="fc-posts">
          <li v-for="row in index" :key="row.npub" class="fc-card">
            <img v-if="row.picture" :src="row.picture" alt="" class="fc-avatar" loading="lazy" />
            <p class="fc-card-text"><strong>{{ row.name || L('Perfil sem nome', 'Unnamed profile') }}</strong><br>{{ row.about }}</p>
            <p v-if="row.person_slug" class="fc-card-meta"><NuxtLink :to="'/pessoa/' + row.person_slug">{{ L('Ver perfil no Observatório', 'See Observatory profile') }}</NuxtLink></p>
            <div class="fc-card-act">
              <button type="button" class="chip" :disabled="follows.includes(row.pubkey) || row.pubkey === identity.publicKey" @click="followPubkey(row.pubkey)">{{ row.pubkey === identity.publicKey ? L('Você', 'You') : follows.includes(row.pubkey) ? L('Seguindo', 'Following') : L('Seguir', 'Follow') }}</button>
            </div>
          </li>
        </ul>
      </section>

      <!-- Notificações -->
      <section class="fc-feed" aria-labelledby="fc-notes-h">
        <div class="fc-feed-head">
          <h2 id="fc-notes-h" class="display">{{ L('Notificações', 'Notifications') }}</h2>
          <button type="button" class="btn line" :disabled="busy" @click="loadNotifications">{{ L('Atualizar', 'Refresh') }}</button>
        </div>
        <p v-if="notesLoaded && !notifications.length" class="fc-p">{{ L('Nada ainda. Quando alguém curtir, comentar ou mencionar você, aparece aqui.', 'Nothing yet. When someone likes, comments or mentions you, it shows up here.') }}</p>
        <ul class="fc-posts">
          <li v-for="note in notifications" :key="note.event.id" class="fc-card">
            <p class="fc-card-text"><strong>{{ names[note.event.pubkey] || L('Alguém', 'Someone') }}</strong> {{ note.type === 'reaction' ? L('curtiu seu post', 'liked your post') : note.type === 'reply' ? L('comentou seu post', 'commented on your post') : L('mencionou você', 'mentioned you') }}</p>
            <p v-if="note.type !== 'reaction'" class="fc-card-text">{{ note.event.content }}</p>
            <p class="fc-card-meta">{{ new Date(note.event.created_at * 1000).toLocaleDateString(locale === 'en' ? 'en' : 'pt-BR') }}</p>
          </li>
        </ul>
      </section>

      <!-- Seu perfil -->
      <section class="fc-feed" aria-labelledby="fc-you-h">
        <h2 id="fc-you-h" class="display">{{ L('Seu perfil', 'Your profile') }}</h2>
        <div class="fc-you">
          <img v-if="profile.picture" :src="profile.picture" alt="" class="fc-avatar" />
          <span v-else class="fc-avatar fc-initial" aria-hidden="true">{{ initial }}</span>
          <div><strong>{{ profile.name }}</strong><p class="fc-p">{{ profile.about }}</p></div>
        </div>
        <label class="fc-cons"><input v-model="listed" type="checkbox" @change="toggleListed" /><span>{{ L('Aparecer no diretório Pessoas da caldeira', 'Show me in the People of the caldera directory') }}</span></label>
        <details class="fc-det">
          <summary>{{ L('Editar perfil', 'Edit profile') }}</summary>
          <form class="fc-f" @submit.prevent="publishProfile">
            <label class="fc-l" for="fc-name2">{{ L('Nome', 'Name') }}</label>
            <input id="fc-name2" v-model="profile.name" class="fc-in" maxlength="80" />
            <label class="fc-l" for="fc-about2">Bio</label>
            <textarea id="fc-about2" v-model="profile.about" class="fc-in" rows="3" maxlength="500" />
            <div class="fc-act"><button type="submit" class="btn lava" :disabled="busy">{{ L('Salvar', 'Save') }}</button></div>
          </form>
        </details>
        <details class="fc-det">
          <summary>{{ L('Avançado', 'Advanced') }}</summary>
          <div class="fc-adv">
            <h3>{{ L('Chave de recuperação', 'Recovery key') }}</h3>
            <p class="fc-p">{{ L('Seu perfil é seu de verdade: não depende do Google nem deste site. A chave de recuperação é a prova disso. Guarde uma cópia em lugar seguro para usar seu perfil em outro aparelho, e nunca compartilhe com ninguém.', 'Your profile is truly yours: it does not depend on Google or on this site. The recovery key is the proof. Keep a copy somewhere safe to use your profile on another device, and never share it with anyone.') }}</p>
            <div class="fc-act">
              <button v-if="!showBackup" type="button" class="btn line" @click="showBackup = true">{{ L('Mostrar minha chave de recuperação', 'Show my recovery key') }}</button>
              <template v-else>
                <p class="mono fc-npub">{{ identity.nsec }}</p>
                <button type="button" class="btn" @click="copyKey">{{ copied ? L('Copiada', 'Copied') : L('Copiar', 'Copy') }}</button>
                <button type="button" class="btn line" @click="showBackup = false">{{ L('Esconder', 'Hide') }}</button>
              </template>
            </div>
            <h3>{{ L('Perfil público no Observatório', 'Public profile on the Observatory') }}</h3>
            <p class="fc-p">{{ L('Se você tem uma página em vulcao.org/pessoa, conecte aqui para ganhar o selo de perfil confirmado.', 'If you have a page at vulcao.org/pessoa, connect it here to get the confirmed-profile seal.') }}</p>
            <form class="fc-f" @submit.prevent="publishLink">
              <label class="fc-l" for="fc-slug">{{ L('Endereço da sua página', 'Your page address') }}</label>
              <input id="fc-slug" v-model="personSlug" class="fc-in" autocomplete="off" spellcheck="false" maxlength="80" :placeholder="L('o trecho final de vulcao.org/pessoa/…', 'the last part of vulcao.org/pessoa/…')" />
              <div class="fc-act"><button type="submit" class="btn" :disabled="busy">{{ L('Conectar', 'Connect') }}</button></div>
            </form>
            <h3>{{ L('Neste aparelho', 'On this device') }}</h3>
            <div class="fc-act">
              <button type="button" class="btn line" @click="lock">{{ L('Sair', 'Sign out') }}</button>
              <button type="button" class="btn line" @click="wipe">{{ L('Apagar perfil deste aparelho', 'Erase profile from this device') }}</button>
            </div>
          </div>
        </details>
      </section>
    </template>

    <!-- Feed público para quem ainda não entrou -->
    <section v-if="!identity" class="fc-feed" aria-labelledby="fc-peek-h">
      <div class="fc-feed-head">
        <h2 id="fc-peek-h" class="display">{{ L('A caldeira falando', 'The caldera speaking') }}</h2>
        <button type="button" class="btn line" :disabled="busy" @click="loadFeed">{{ L('Atualizar', 'Refresh') }}</button>
      </div>
      <p v-if="feedLoaded && !feed.length" class="fc-p">{{ L('Nenhum post ainda. Crie seu perfil e comece a conversa.', 'No posts yet. Create your profile and start the conversation.') }}</p>
      <ul class="fc-posts">
        <li v-for="post in feed" :key="post.id" class="fc-card">
          <p class="fc-card-meta"><strong>{{ names[post.pubkey] || L('Alguém da caldeira', 'Someone from the caldera') }}</strong> · {{ new Date(post.created_at * 1000).toLocaleDateString(locale === 'en' ? 'en' : 'pt-BR') }}</p>
          <video v-if="reelVideoUrl(post)" class="fc-reel" :src="reelVideoUrl(post)" controls playsinline preload="metadata" />
          <p class="fc-card-text">{{ post.content }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>
<script setup lang="ts">
import {
  createIdentity, importIdentity, identityFromSecret, signProfile, signPost,
  sealSecret, openSecret, publishToRelays, fetchFromRelays, parseProfile, signFollowList, signReaction, signReply, signProfileLink, classifyNotifications, reelVideoUrl,
  type FocousIdentity, type FocousVault, type FocousEvent,
} from '~/utils/focous.mjs'
import { fetchVulcanMe, vulcanApi, type VulcanMe } from '~/composables/useVulcanAuth'

const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const props = defineProps<{ me?: VulcanMe | null }>()
const sharedIdentity = useFocousIdentity()

const VAULT_KEY = 'focous:vault'
const PROFILE_KEY = 'focous:profile'
const vault = ref<FocousVault | null>(null)
const identity = ref<FocousIdentity | null>(null)
const profile = reactive({ name: '', about: '', picture: '' })
const password = ref('')
const nsecInput = ref('')
const postText = ref('')
const showBackup = ref(false)
const copied = ref(false)
const busy = ref(false)
const error = ref('')
const msg = ref('')
const feed = ref<FocousEvent[]>([])
const feedLoaded = ref(false)
const names = ref<Record<string, string>>({})
const follows = ref<string[]>([])
const reactions = ref<Record<string, number>>({})
const replyTo = ref('')
const replyText = ref('')
const personSlug = ref('')
const notifications = ref<{ type: 'reaction' | 'reply' | 'mention'; event: FocousEvent }[]>([])
const notesLoaded = ref(false)

const serverNpub = ref('')
const index = ref<{ npub: string; pubkey: string; name: string; about: string; picture: string; person_slug: string }[]>([])
const indexQuery = ref('')

// Diretório é opt-in: escolha explícita na criação, reversível em Seu perfil.
const LISTED_KEY = 'focous:listed'
const listed = ref(false)
// Aviso de consequência uma única vez por aparelho antes do primeiro post público.
const NOTICE_KEY = 'focous:post-notice-ok'
const noticeOk = ref(false)
const showNotice = ref(false)
let pendingAction: (() => void) | null = null

const initial = computed(() => (profile.name || '?').trim().charAt(0).toUpperCase())

async function syncToServer() {
  if (!props.me || !identity.value || !vault.value) return
  try {
    await vulcanApi('/me/focous-vault', { method: 'PUT', body: {
      npub: identity.value.npub, pubkey: identity.value.publicKey, vault: vault.value,
      profile: { name: profile.name, about: profile.about, picture: profile.picture, listed: listed.value },
      person_slug: personSlug.value.trim().toLowerCase(),
    } })
    serverNpub.value = identity.value.npub
  } catch { /* servidor fora do ar: o perfil local continua valendo */ }
}

async function loadServerVault() {
  if (!props.me) return
  try {
    const r = await vulcanApi<{ npub: string | null; vault?: FocousVault; profile?: { name: string; about: string; picture: string; listed?: boolean }; person_slug?: string }>('/me/focous-vault')
    if (r?.npub && r.vault) {
      serverNpub.value = r.npub
      if (!vault.value) {
        // Conta conhecida, aparelho novo: baixa o cofre cifrado e pede a senha.
        vault.value = r.vault
        localStorage.setItem(VAULT_KEY, JSON.stringify(r.vault))
        if (r.profile) { Object.assign(profile, r.profile); localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)) }
        if (typeof r.profile?.listed === 'boolean') { listed.value = r.profile.listed; localStorage.setItem(LISTED_KEY, listed.value ? '1' : '0') }
        if (r.person_slug) personSlug.value = r.person_slug
      }
    } else if (identity.value) {
      await syncToServer()
    }
  } catch { /* sem servidor, segue local */ }
}

async function loadIndex() {
  try {
    const q = indexQuery.value.trim()
    const r = await vulcanApi<{ npubs: typeof index.value }>(`/focous/npubs${q ? '?q=' + encodeURIComponent(q) : ''}`)
    index.value = r?.npubs || []
    // O diretório resolve nomes mais rápido que os relays: usa ele no feed.
    const map: Record<string, string> = {}
    for (const row of index.value) if (row.name && !names.value[row.pubkey]) map[row.pubkey] = row.name
    if (Object.keys(map).length) names.value = { ...names.value, ...map }
  } catch { index.value = [] }
}

onMounted(async () => {
  try {
    const rawVault = localStorage.getItem(VAULT_KEY)
    if (rawVault) vault.value = JSON.parse(rawVault) as FocousVault
    const rawProfile = localStorage.getItem(PROFILE_KEY)
    if (rawProfile) Object.assign(profile, JSON.parse(rawProfile))
  } catch { /* perfil local ilegível: começa do zero */ }
  personSlug.value = localStorage.getItem('focous:slug') || ''
  listed.value = localStorage.getItem(LISTED_KEY) === '1'
  noticeOk.value = localStorage.getItem(NOTICE_KEY) === '1'
  try { follows.value = JSON.parse(localStorage.getItem('focous:follows') || '[]') } catch { follows.value = [] }
  loadFeed()
  loadIndex()
  if (props.me?.name && !profile.name) profile.name = props.me.name
  if (props.me?.picture && !profile.picture) profile.picture = (props.me as any).picture
  await loadServerVault()
  if (!profile.name) {
    const r = await fetchVulcanMe(true).catch(() => null)
    if (r?.kind === 'me' && r.me.name) profile.name = r.me.name
  }
})

watch(identity, (value) => { sharedIdentity.value = value })
watch(() => props.me?.email, async (email) => {
  if (!email) return
  if (props.me?.name && !profile.name) profile.name = props.me.name
  if (props.me?.picture && !profile.picture) profile.picture = (props.me as any).picture
  await loadServerVault()
})

async function run(action: () => Promise<void>) {
  error.value = ''
  msg.value = ''
  busy.value = true
  try { await action() } catch (err) {
    error.value = err instanceof Error ? friendlyError(err.message) : L('Algo falhou. Tente de novo.', 'Something failed. Try again.')
  } finally { busy.value = false }
}

// Erros internos falam de chaves e cofres; aqui viram frases que qualquer pessoa entende.
function friendlyError(message: string) {
  if (/Senha errada|cofre corrompido/.test(message)) return L('Senha incorreta. Tente de novo.', 'Wrong password. Try again.')
  if (/pelo menos 8/.test(message)) return L('A senha precisa ter pelo menos 8 caracteres.', 'The password needs at least 8 characters.')
  if (/nsec|chave secreta/i.test(message)) return L('Essa chave de recuperação não parece certa. Confira e tente de novo.', 'That recovery key does not look right. Check it and try again.')
  if (/Nome do perfil/.test(message)) return L('Escolha um nome para o perfil.', 'Choose a name for your profile.')
  if (/Slug inválido/.test(message)) return L('Endereço inválido: use o trecho final do endereço da sua página em /pessoa/.', 'Invalid address: use the last part of your /pessoa/ page address.')
  if (/vazio/.test(message)) return L('Escreva algo antes de publicar.', 'Write something before posting.')
  if (message === 'publish-failed') return L('Não consegui publicar agora. Seu texto continua aqui, tente de novo em instantes.', 'Could not post right now. Your text is still here, try again in a moment.')
  return message
}

async function persist(next: FocousIdentity) {
  const blob = await sealSecret(next.secretKey, password.value)
  localStorage.setItem(VAULT_KEY, JSON.stringify(blob))
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  localStorage.setItem(LISTED_KEY, listed.value ? '1' : '0')
  vault.value = blob
  identity.value = next
  password.value = ''
  loadNotifications()
  await syncToServer()
  loadIndex()
}

const toggleListed = () => run(async () => {
  try { localStorage.setItem(LISTED_KEY, listed.value ? '1' : '0') } catch { /* modo privado */ }
  await syncToServer()
  msg.value = listed.value
    ? L('Você está no diretório Pessoas da caldeira.', 'You are in the People of the caldera directory.')
    : L('Você saiu do diretório. Seu perfil continua seu.', 'You left the directory. Your profile is still yours.')
  loadIndex()
})

// Primeira publicação pública (post ou comentário): mostra a consequência em
// linguagem direta e só publica depois do "entendi". Depois segue direto.
function gated(action: () => void) {
  if (noticeOk.value) { action(); return }
  pendingAction = action
  showNotice.value = true
}
function ackNotice() {
  noticeOk.value = true
  showNotice.value = false
  try { localStorage.setItem(NOTICE_KEY, '1') } catch { /* modo privado */ }
  const action = pendingAction
  pendingAction = null
  action?.()
}

const create = () => run(async () => {
  if (!profile.name.trim()) throw new Error('Nome do perfil é obrigatório.')
  await persist(createIdentity())
  // O perfil (nome, bio, foto) já vai assinado para a rede: é o que aparece
  // como autor dos posts. Falha de relay não trava a criação.
  try { await publishToRelays(signProfile(identity.value!.secretKey, profile)) } catch { /* tenta de novo ao editar o perfil */ }
  msg.value = L('Perfil criado. Publique seu primeiro post.', 'Profile created. Post your first update.')
})

const importKey = () => run(async () => {
  await persist(importIdentity(nsecInput.value))
  nsecInput.value = ''
  msg.value = L('Seu perfil está neste aparelho agora.', 'Your profile is on this device now.')
})

const unlock = () => run(async () => {
  if (!vault.value) return
  identity.value = identityFromSecret(await openSecret(vault.value, password.value))
  password.value = ''
  loadNotifications()
})

function lock() { identity.value = null; showBackup.value = false; notifications.value = []; notesLoaded.value = false }

function wipe() {
  localStorage.removeItem(VAULT_KEY)
  localStorage.removeItem(PROFILE_KEY)
  vault.value = null
  identity.value = null
}

async function publish(event: FocousEvent) {
  const results = await publishToRelays(event)
  const accepted = results.filter((r) => r.ok).length
  if (!accepted) throw new Error('publish-failed')
  msg.value = L('Publicado na rede da caldeira.', 'Posted to the caldera network.')
}

const publishProfile = () => run(async () => {
  if (!identity.value) return
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  await publishToRelays(signProfile(identity.value.secretKey, profile))
  msg.value = L('Perfil salvo.', 'Profile saved.')
  await syncToServer()
  loadIndex()
})

async function loadFeed() {
  try {
    const filters: Record<string, unknown>[] = [{ kinds: [1, 22], '#t': ['vulcao'], limit: 50 }]
    if (follows.value.length) filters.push({ kinds: [1, 22], authors: follows.value, limit: 50 })
    const batches = await Promise.all(filters.map((f) => fetchFromRelays(f)))
    const byId = new Map<string, FocousEvent>()
    for (const batch of batches) for (const event of batch) byId.set(event.id, event)
    feed.value = [...byId.values()].sort((a, b) => b.created_at - a.created_at).slice(0, 50)
    feedLoaded.value = true
    if (feed.value.length) {
      const found = await fetchFromRelays({ kinds: [7], '#e': feed.value.map((e) => e.id), limit: 500 })
      const counts: Record<string, number> = {}
      for (const event of found) {
        const target = event.tags.find((t) => t[0] === 'e')?.[1]
        if (target) counts[target] = (counts[target] || 0) + 1
      }
      reactions.value = counts
    }
    const authors = [...new Set(feed.value.map((e) => e.pubkey))]
    if (authors.length) {
      const profiles = await fetchFromRelays({ kinds: [0], authors, limit: authors.length })
      const map: Record<string, string> = {}
      for (const event of profiles) {
        const parsed = parseProfile(event)
        if (parsed?.name && !map[parsed.pubkey]) map[parsed.pubkey] = parsed.name
      }
      names.value = { ...names.value, ...map }
    }
  } catch { feedLoaded.value = true }
}

const followPubkey = (pubkey: string) => run(async () => {
  if (!follows.value.includes(pubkey)) follows.value = [...follows.value, pubkey]
  localStorage.setItem('focous:follows', JSON.stringify(follows.value))
  if (identity.value) await publishToRelays(signFollowList(identity.value.secretKey, follows.value))
  loadFeed()
})

const react = (post: FocousEvent) => run(async () => {
  if (!identity.value) return
  await publish(signReaction(identity.value.secretKey, post))
  reactions.value = { ...reactions.value, [post.id]: (reactions.value[post.id] || 0) + 1 }
})

const reply = (post: FocousEvent) => gated(() => run(async () => {
  if (!identity.value) return
  const text = replyText.value.trim()
  await publish(signReply(identity.value.secretKey, post, text))
  replyText.value = ''
  replyTo.value = ''
  loadFeed()
}))

const publishLink = () => run(async () => {
  if (!identity.value) return
  const event = signProfileLink(identity.value.secretKey, personSlug.value)
  localStorage.setItem('focous:slug', personSlug.value.trim().toLowerCase())
  await publish(event)
})

async function copyKey() {
  try {
    await navigator.clipboard.writeText(identity.value?.nsec || '')
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch { /* navegador sem clipboard: a chave continua visível para copiar */ }
}

async function loadNotifications() {
  if (!identity.value) return
  try {
    const events = await fetchFromRelays({ kinds: [1, 7], '#p': [identity.value.publicKey], limit: 100 })
    notifications.value = classifyNotifications(events, identity.value.publicKey).slice(0, 50)
    const authors = [...new Set(notifications.value.map((n) => n.event.pubkey))]
    const missing = authors.filter((pk) => !names.value[pk])
    if (missing.length) {
      const profiles = await fetchFromRelays({ kinds: [0], authors: missing, limit: missing.length })
      const map: Record<string, string> = {}
      for (const event of profiles) {
        const parsed = parseProfile(event)
        if (parsed?.name && !map[parsed.pubkey]) map[parsed.pubkey] = parsed.name
      }
      names.value = { ...names.value, ...map }
    }
  } catch { /* relay fora do ar: mantém o que já tinha */ }
  notesLoaded.value = true
}

const publishPost = () => gated(() => run(async () => {
  if (!identity.value) return
  const text = postText.value.trim()
  await publish(signPost(identity.value.secretKey, text))
  postText.value = ''
  loadFeed()
}))
</script>
<style scoped>
.fc { display:grid; gap:3rem; margin:1rem 0 3rem }
.fc-s h2, .fc-feed h2 { font-size:clamp(1.8rem,3.6vw,2.8rem); line-height:1.05; margin:0 0 1rem }
.fc-p { max-width:52ch; line-height:1.5; margin:0 0 1rem }
.fc-hint { max-width:52ch; line-height:1.45; margin:-.2rem 0 0; font-size:.9rem; color:var(--mut) }
.fc-tip { border:1px solid var(--hair); background:var(--surface); border-radius:var(--r); padding:1rem 1.2rem; max-width:60ch; margin:0 }
.fc-f { display:grid; gap:.7rem; margin-top:1rem; max-width:44rem } .fc-l { font:600 .78rem var(--mono, monospace); letter-spacing:.1em; text-transform:uppercase }
.fc-in { padding:.8rem 1rem; border-radius:12px; border:1.5px solid var(--ink); background:var(--bg); color:inherit; font:inherit; max-width:100%; width:100% }
.fc-in:focus { outline:2px solid var(--acc); outline-offset:2px }
.fc-act { display:flex; flex-wrap:wrap; gap:.6rem; margin-top:.4rem; align-items:center }
.fc-det { margin-top:1.4rem } .fc-det summary { cursor:pointer; color:var(--mut) }
.fc-adv h3 { margin:1.6rem 0 .4rem; font-size:1.05rem }
.fc-npub { overflow-wrap:anywhere; text-transform:none; letter-spacing:0; font-size:.85rem; width:100% }
.fc-err { border:1.5px solid var(--acc); border-radius:12px; padding:.8rem 1.1rem; max-width:60ch; margin:0 }
.fc-msg { text-transform:none; letter-spacing:0; margin:0 }
.fc-composer { display:grid; grid-template-columns:auto 1fr auto; gap:.8rem; align-items:end; border:1px solid var(--hair); background:var(--surface); border-radius:var(--r); padding:1rem 1.2rem }
.fc-composer-in { border:0; background:transparent; resize:vertical; min-height:3.4rem }
.fc-composer-in:focus { outline:none }
.fc-feed { min-width:0 }
.fc-feed-head { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:.6rem; margin-bottom:1rem }
.fc-feed-head h2 { margin:0 }
.fc-follow { display:grid; gap:.7rem; margin:1rem 0 1.6rem; max-width:44rem }
.fc-follow-row { display:flex; flex-wrap:wrap; gap:.6rem } .fc-follow-row .fc-in { flex:1 1 16rem; width:auto }
.fc-posts { list-style:none; padding:0; margin:0; display:grid; gap:1rem; grid-template-columns:repeat(auto-fill,minmax(min(100%,20rem),1fr)) }
.fc-card { border:1px solid var(--hair); background:var(--surface); border-radius:var(--r); padding:1.3rem 1.4rem }
.fc-card-text { margin:0 0 .8rem; line-height:1.5; overflow-wrap:anywhere; white-space:pre-wrap }
.fc-card-meta { margin:0 0 .8rem; color:var(--mut); text-transform:none; letter-spacing:0; font-size:.85rem }
.fc-card-act { display:flex; gap:.5rem; margin-top:.4rem }
.fc-reel { width:100%; aspect-ratio:9/16; max-height:70dvh; object-fit:cover; border-radius:16px; background:#000; margin-bottom:.8rem }
.fc-avatar { width:48px; height:48px; border-radius:50%; object-fit:cover; flex:none }
.fc-initial { display:inline-flex; align-items:center; justify-content:center; background:var(--acc); color:#fff; font-weight:700; font-size:1.2rem }
.fc-you { display:flex; gap:1rem; align-items:center; margin-bottom:.4rem }
.fc-you p { margin:0 }
.fc-cons { display:flex; gap:.7rem; align-items:flex-start; max-width:52ch; line-height:1.45; font-size:.92rem; cursor:pointer; margin-top:.8rem } .fc-cons input { width:1.2rem; height:1.2rem; margin-top:.15rem; flex:none; accent-color:var(--acc) }
.fc-notice { grid-column:1 / -1; border:1.5px dashed var(--acc); border-radius:14px; padding:1rem 1.2rem; display:grid; gap:.7rem; justify-items:start }
.fc-notice p { margin:0; line-height:1.5; max-width:56ch }
@media (max-width:480px) {
  .fc-composer { grid-template-columns:auto 1fr; }
  .fc-composer .btn { grid-column:2; justify-self:end }
}
</style>
