<template>
  <div class="fc" id="fediverso">
    <p v-if="error" class="fc-err" role="alert">{{ error }}</p>
    <p v-if="msg" class="mono fc-msg" role="status">{{ msg }}</p>

    <div class="fc-b">
      <section class="fc-s" aria-labelledby="fc-id">
        <p class="mono fc-n"><b>01</b><i /><span>{{ L('Identidade', 'Identity') }}</span></p>
        <h2 id="fc-id" class="display">{{ identity ? L('Você é a sua chave', 'You are your key') : vault ? L('Identidade neste aparelho', 'Identity on this device') : L('Criar identidade', 'Create identity') }}</h2>

        <template v-if="!identity && !vault">
          <form class="fc-f" @submit.prevent="create">
            <label class="fc-l" for="fc-name">{{ L('Nome do perfil', 'Profile name') }}</label>
            <input id="fc-name" v-model="profile.name" class="fc-in" autocomplete="name" maxlength="80" />
            <label class="fc-l" for="fc-about">Bio</label>
            <textarea id="fc-about" v-model="profile.about" class="fc-in" rows="3" maxlength="500" />
            <label class="fc-l" for="fc-pass">{{ L('Senha do cofre local', 'Local vault password') }}</label>
            <input id="fc-pass" v-model="password" class="fc-in" type="password" autocomplete="new-password" minlength="8" />
            <div class="fc-act"><button type="submit" class="btn lava">{{ L('Gerar minha chave', 'Generate my key') }}</button></div>
          </form>
          <details class="fc-det">
            <summary>{{ L('Já tenho uma nsec', 'I already have an nsec') }}</summary>
            <form class="fc-f" @submit.prevent="importKey">
              <label class="fc-l" for="fc-nsec">nsec</label>
              <input id="fc-nsec" v-model="nsecInput" class="fc-in" autocomplete="off" spellcheck="false" />
              <label class="fc-l" for="fc-pass2">{{ L('Senha do cofre local', 'Local vault password') }}</label>
              <input id="fc-pass2" v-model="password" class="fc-in" type="password" autocomplete="new-password" minlength="8" />
              <div class="fc-act"><button type="submit" class="btn">{{ L('Importar identidade', 'Import identity') }}</button></div>
            </form>
          </details>
        </template>

        <template v-else-if="!identity && vault">
          <form class="fc-f" @submit.prevent="unlock">
            <label class="fc-l" for="fc-unlock">{{ L('Senha do cofre', 'Vault password') }}</label>
            <input id="fc-unlock" v-model="password" class="fc-in" type="password" autocomplete="current-password" />
            <div class="fc-act">
              <button type="submit" class="btn lava">{{ L('Desbloquear', 'Unlock') }}</button>
              <button type="button" class="btn line" @click="wipe">{{ L('Apagar deste aparelho', 'Erase from this device') }}</button>
            </div>
          </form>
        </template>

        <template v-else-if="identity">
          <p class="mono fc-npub">{{ identity.npub }}</p>
          <div v-if="showBackup" class="fc-backup">
            <strong>{{ L('Guarde sua nsec agora.', 'Save your nsec now.') }}</strong>
            <p>{{ L('Ela é a única forma de recuperar a identidade. Não existe “esqueci a senha” e ninguém pode resetar por você. Não compartilhe com ninguém.', 'It is the only way to recover this identity. There is no “forgot my password” and nobody can reset it for you. Never share it.') }}</p>
            <p class="mono fc-npub">{{ identity.nsec }}</p>
            <button type="button" class="btn" @click="showBackup = false">{{ L('Já guardei', 'I saved it') }}</button>
          </div>
          <form class="fc-f" @submit.prevent="publishProfile">
            <label class="fc-l" for="fc-name2">{{ L('Nome do perfil', 'Profile name') }}</label>
            <input id="fc-name2" v-model="profile.name" class="fc-in" maxlength="80" />
            <label class="fc-l" for="fc-about2">Bio</label>
            <textarea id="fc-about2" v-model="profile.about" class="fc-in" rows="3" maxlength="500" />
            <div class="fc-act">
              <button type="submit" class="btn lava" :disabled="busy">{{ L('Assinar e publicar perfil', 'Sign and publish profile') }}</button>
              <button type="button" class="btn line" @click="lock">{{ L('Bloquear', 'Lock') }}</button>
            </div>
          </form>
          <form class="fc-f" @submit.prevent="publishLink">
            <label class="fc-l" for="fc-slug">{{ L('Vínculo com seu perfil de pessoa', 'Link to your person profile') }}</label>
            <input id="fc-slug" v-model="personSlug" class="fc-in" autocomplete="off" spellcheck="false" maxlength="80" :placeholder="L('slug em vulcao.org/pessoa/…', 'slug at vulcao.org/pessoa/…')" />
            <p class="fc-p">{{ L('Sua chave assina uma prova de posse apontando para esse perfil, publicada nos relays. Ela prova que a chave é sua; o selo no diretório só aparece quando o Observatório registrar esta npub no perfil.', 'Your key signs a proof of possession pointing at that profile, published to the relays. It proves the key is yours; the directory seal only appears once the Observatory records this npub on the profile.') }}</p>
            <div class="fc-act"><button type="submit" class="btn" :disabled="busy">{{ L('Assinar e publicar vínculo', 'Sign and publish link') }}</button></div>
          </form>
        </template>
      </section>

      <section class="fc-s" aria-labelledby="fc-post">
        <p class="mono fc-n"><b>02</b><i /><span>{{ L('Publicar', 'Publish') }}</span></p>
        <h2 id="fc-post" class="display">{{ L('Post assinado, sem intermediário', 'Signed post, no middleman') }}</h2>
        <p class="fc-p">{{ L('O post sai daqui direto para relays abertos, assinado pela sua chave. Ele aparece no FOCOUS e em qualquer cliente do protocolo — e continua seu se este site sair do ar.', 'The post goes from here straight to open relays, signed by your key. It shows up on FOCOUS and in any client of the protocol — and it stays yours even if this site goes down.') }}</p>
        <form class="fc-f" @submit.prevent="publishPost">
          <label class="fc-l" for="fc-text">{{ L('O que a caldeira precisa saber?', 'What does the caldera need to know?') }}</label>
          <textarea id="fc-text" v-model="postText" class="fc-in" rows="5" maxlength="2000" :disabled="!identity" />
          <div class="fc-act">
            <button type="submit" class="btn lava" :disabled="!identity || busy">{{ L('Assinar e publicar', 'Sign and publish') }}</button>
            <NuxtLink to="/posts" class="btn line">Posts</NuxtLink>
            <NuxtLink to="/pessoas" class="btn line">{{ L('Pessoas', 'People') }}</NuxtLink>
          </div>
        </form>
        <ul v-if="published.length" class="fc-list">
          <li v-for="item in published" :key="item.id"><span class="mono">{{ item.kind === 0 ? L('perfil', 'profile') : item.kind === 30078 ? L('vínculo', 'link') : 'post' }}</span> {{ item.text }} <span class="mut">· {{ item.relays }} relay(s)</span></li>
        </ul>
      </section>
    </div>

    <section class="fc-feed" aria-labelledby="fc-feed-h">
      <p class="mono fc-n"><b>03</b><i /><span>Feed</span></p>
      <h2 id="fc-feed-h" class="display">{{ L('A caldeira falando', 'The caldera speaking') }}</h2>
      <p class="fc-p">{{ L('Posts assinados com a marca do território e de quem você segue, lidos direto dos relays. Assinatura que não confere não entra.', 'Signed posts carrying the territory tag and from people you follow, read straight from the relays. A signature that does not verify does not get in.') }}</p>
      <form class="fc-follow" @submit.prevent="follow">
        <label class="fc-l" for="fc-follow">{{ L('Seguir por npub', 'Follow by npub') }}</label>
        <div class="fc-follow-row">
          <input id="fc-follow" v-model="followInput" class="fc-in" autocomplete="off" spellcheck="false" placeholder="npub1…" />
          <button type="submit" class="btn">{{ L('Seguir', 'Follow') }}</button>
          <button type="button" class="btn line" :disabled="busy" @click="loadFeed">{{ L('Atualizar feed', 'Refresh feed') }}</button>
        </div>
      </form>
      <p v-if="feedLoaded && !feed.length" class="fc-p">{{ L('Nenhum post ainda nos relays. O primeiro pode ser o seu.', 'No posts on the relays yet. The first one can be yours.') }}</p>
      <ul class="fc-posts">
        <li v-for="post in feed" :key="post.id" class="fc-card">
          <video v-if="reelVideoUrl(post)" class="fc-reel" :src="reelVideoUrl(post)" controls playsinline preload="metadata" />
          <p class="fc-card-text">{{ post.content }}</p>
          <p class="mono fc-card-meta">{{ names[post.pubkey] || shortNpub(post.pubkey) }} · {{ new Date(post.created_at * 1000).toLocaleDateString(locale === 'en' ? 'en' : 'pt-BR') }}</p>
          <div class="fc-card-act">
            <button type="button" class="chip" :disabled="!identity || busy" @click="react(post)">♥ {{ reactions[post.id] || 0 }}</button>
            <button type="button" class="chip" :disabled="!identity" @click="replyTo = replyTo === post.id ? '' : post.id">{{ L('Responder', 'Reply') }}</button>
          </div>
          <form v-if="replyTo === post.id" class="fc-f" @submit.prevent="reply(post)">
            <label class="fc-l" :for="'fc-reply-' + post.id">{{ L('Sua resposta assinada', 'Your signed reply') }}</label>
            <textarea :id="'fc-reply-' + post.id" v-model="replyText" class="fc-in" rows="3" maxlength="2000" />
            <div class="fc-act"><button type="submit" class="btn lava" :disabled="busy">{{ L('Assinar e publicar resposta', 'Sign and publish reply') }}</button></div>
          </form>
        </li>
      </ul>
    </section>

    <section class="fc-feed" aria-labelledby="fc-index-h">
      <p class="mono fc-n"><b>04</b><i /><span>{{ L('Índice do planalto', 'Plateau index') }}</span></p>
      <h2 id="fc-index-h" class="display">{{ L('Todas as npubs da caldeira', 'Every npub in the caldera') }}</h2>
      <p class="fc-p">{{ L('Quem entra com Google e cria a identidade entra neste índice público: nome, foto e npub. A chave secreta nunca aparece aqui — nem no servidor, onde só mora o cofre cifrado.', 'Everyone who signs in with Google and creates an identity joins this public index: name, picture and npub. The secret key never shows up here — nor on the server, where only the encrypted vault lives.') }}</p>
      <form class="fc-follow" @submit.prevent="loadIndex">
        <div class="fc-follow-row">
          <input v-model="indexQuery" class="fc-in" :placeholder="L('Buscar por nome, slug ou npub', 'Search by name, slug or npub')" />
          <button type="submit" class="btn">{{ L('Buscar', 'Search') }}</button>
        </div>
      </form>
      <p v-if="!index.length" class="fc-p">{{ L('Nenhuma npub registrada ainda. A primeira pode ser a sua.', 'No npub registered yet. The first one can be yours.') }}</p>
      <ul class="fc-posts">
        <li v-for="row in index" :key="row.npub" class="fc-card">
          <img v-if="row.picture" :src="row.picture" alt="" class="fc-avatar" loading="lazy" />
          <p class="fc-card-text"><strong>{{ row.name || shortNpub(row.pubkey) }}</strong><br>{{ row.about }}</p>
          <p class="mono fc-card-meta">{{ shortNpub(row.pubkey) }}<template v-if="row.person_slug"> · <NuxtLink :to="'/pessoa/' + row.person_slug">/pessoa/{{ row.person_slug }}</NuxtLink></template></p>
          <div class="fc-card-act">
            <button type="button" class="chip" :disabled="follows.includes(row.pubkey)" @click="followPubkey(row.pubkey)">{{ follows.includes(row.pubkey) ? L('Seguindo', 'Following') : L('Seguir', 'Follow') }}</button>
          </div>
        </li>
      </ul>
    </section>

    <section v-if="identity" class="fc-feed" aria-labelledby="fc-notes-h">
      <p class="mono fc-n"><b>05</b><i /><span>{{ L('Notificações', 'Notifications') }}</span></p>
      <h2 id="fc-notes-h" class="display">{{ L('Quem chamou sua chave', 'Who called your key') }}</h2>
      <p class="fc-p">{{ L('Menções, respostas e reações lidas direto dos relays, só de eventos assinados que apontam para a sua chave. Nada passa por servidor nosso — mencionar alguém é escrever a npub dela no post.', 'Mentions, replies and reactions read straight from the relays, only from signed events pointing at your key. Nothing goes through a server of ours — mentioning someone is writing their npub in your post.') }}</p>
      <div class="fc-act"><button type="button" class="btn line" :disabled="busy" @click="loadNotifications">{{ L('Atualizar notificações', 'Refresh notifications') }}</button></div>
      <p v-if="notesLoaded && !notifications.length" class="fc-p">{{ L('Nada ainda. Quando alguém mencionar sua npub, responder ou reagir, aparece aqui.', 'Nothing yet. When someone mentions your npub, replies or reacts, it shows up here.') }}</p>
      <ul class="fc-posts">
        <li v-for="note in notifications" :key="note.event.id" class="fc-card">
          <p class="fc-card-text">{{ note.type === 'reaction' ? '♥' : note.event.content }}</p>
          <p class="mono fc-card-meta">{{ note.type === 'reaction' ? L('reação', 'reaction') : note.type === 'reply' ? L('resposta', 'reply') : L('menção', 'mention') }} · {{ names[note.event.pubkey] || shortNpub(note.event.pubkey) }} · {{ new Date(note.event.created_at * 1000).toLocaleDateString(locale === 'en' ? 'en' : 'pt-BR') }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>
<script setup lang="ts">
import {
  createIdentity, importIdentity, identityFromSecret, signProfile, signPost,
  sealSecret, openSecret, publishToRelays, fetchFromRelays, parseProfile, npubToPubkey, signFollowList, signReaction, signReply, npubFromPubkey, signProfileLink, classifyNotifications, reelVideoUrl,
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
const busy = ref(false)
const error = ref('')
const msg = ref('')
const published = ref<{ id: string; kind: number; text: string; relays: number }[]>([])
const feed = ref<FocousEvent[]>([])
const feedLoaded = ref(false)
const names = ref<Record<string, string>>({})
const follows = ref<string[]>([])
const followInput = ref('')
const reactions = ref<Record<string, number>>({})
const replyTo = ref('')
const replyText = ref('')
const personSlug = ref('')
const notifications = ref<{ type: 'reaction' | 'reply' | 'mention'; event: FocousEvent }[]>([])
const notesLoaded = ref(false)

const serverNpub = ref('')
const index = ref<{ npub: string; pubkey: string; name: string; about: string; picture: string; person_slug: string }[]>([])
const indexQuery = ref('')

async function syncToServer() {
  if (!props.me || !identity.value || !vault.value) return
  try {
    await vulcanApi('/me/focous-vault', { method: 'PUT', body: {
      npub: identity.value.npub, pubkey: identity.value.publicKey, vault: vault.value,
      profile: { name: profile.name, about: profile.about, picture: profile.picture },
      person_slug: personSlug.value.trim().toLowerCase(),
    } })
    serverNpub.value = identity.value.npub
  } catch { /* servidor fora do ar: o cofre local continua valendo */ }
}

async function loadServerVault() {
  if (!props.me) return
  try {
    const r = await vulcanApi<{ npub: string | null; vault?: FocousVault; profile?: { name: string; about: string; picture: string }; person_slug?: string }>('/me/focous-vault')
    if (r?.npub && r.vault) {
      serverNpub.value = r.npub
      if (!vault.value) {
        // Conta conhecida, aparelho novo: baixa o cofre cifrado e pede a senha.
        vault.value = r.vault
        localStorage.setItem(VAULT_KEY, JSON.stringify(r.vault))
        if (r.profile) { Object.assign(profile, r.profile); localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)) }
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
  } catch { index.value = [] }
}

onMounted(async () => {
  try {
    const rawVault = localStorage.getItem(VAULT_KEY)
    if (rawVault) vault.value = JSON.parse(rawVault) as FocousVault
    const rawProfile = localStorage.getItem(PROFILE_KEY)
    if (rawProfile) Object.assign(profile, JSON.parse(rawProfile))
  } catch { /* cofre ilegível: começa do zero */ }
  personSlug.value = localStorage.getItem('focous:slug') || ''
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
    error.value = err instanceof Error ? err.message : L('Algo falhou. Tente de novo.', 'Something failed. Try again.')
  } finally { busy.value = false }
}

async function persist(next: FocousIdentity) {
  const blob = await sealSecret(next.secretKey, password.value)
  localStorage.setItem(VAULT_KEY, JSON.stringify(blob))
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  vault.value = blob
  identity.value = next
  password.value = ''
  loadNotifications()
  await syncToServer()
  loadIndex()
}

const create = () => run(async () => {
  if (!profile.name.trim()) throw new Error(L('Escolha um nome para o perfil.', 'Choose a profile name.'))
  await persist(createIdentity())
  showBackup.value = true
})

const importKey = () => run(async () => {
  await persist(importIdentity(nsecInput.value))
  nsecInput.value = ''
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
  published.value = []
}

async function publish(event: FocousEvent, text: string) {
  const results = await publishToRelays(event)
  const accepted = results.filter((r) => r.ok).length
  published.value.unshift({ id: event.id, kind: event.kind, text, relays: accepted })
  msg.value = accepted
    ? L(`Publicado: ${accepted} de ${results.length} relays aceitaram.`, `Published: ${accepted} of ${results.length} relays accepted.`)
    : L('Nenhum relay aceitou agora. O evento assinado continua válido — tente de novo em instantes.', 'No relay accepted right now. The signed event stays valid — try again in a moment.')
}

const publishProfile = () => run(async () => {
  if (!identity.value) return
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  await publish(signProfile(identity.value.secretKey, profile), profile.name)
  await syncToServer()
  loadIndex()
})

function shortNpub(pubkey: string) {
  const npub = npubFromPubkey(pubkey)
  return npub.slice(0, 12) + '…' + npub.slice(-4)
}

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
      names.value = map
    }
  } catch { feedLoaded.value = true }
}

const follow = () => run(async () => {
  const pubkey = npubToPubkey(followInput.value)
  if (!follows.value.includes(pubkey)) follows.value = [...follows.value, pubkey]
  localStorage.setItem('focous:follows', JSON.stringify(follows.value))
  followInput.value = ''
  if (identity.value) await publishToRelays(signFollowList(identity.value.secretKey, follows.value))
  msg.value = L('Seguindo. O feed já inclui essa chave.', 'Following. The feed now includes that key.')
  loadFeed()
})

const followPubkey = (pubkey: string) => run(async () => {
  if (!follows.value.includes(pubkey)) follows.value = [...follows.value, pubkey]
  localStorage.setItem('focous:follows', JSON.stringify(follows.value))
  if (identity.value) await publishToRelays(signFollowList(identity.value.secretKey, follows.value))
  loadFeed()
})

const react = (post: FocousEvent) => run(async () => {
  if (!identity.value) return
  await publish(signReaction(identity.value.secretKey, post), '♥')
  reactions.value = { ...reactions.value, [post.id]: (reactions.value[post.id] || 0) + 1 }
})

const reply = (post: FocousEvent) => run(async () => {
  if (!identity.value) return
  const text = replyText.value.trim()
  await publish(signReply(identity.value.secretKey, post, text), text.slice(0, 80))
  replyText.value = ''
  replyTo.value = ''
  loadFeed()
})

const publishLink = () => run(async () => {
  if (!identity.value) return
  const event = signProfileLink(identity.value.secretKey, personSlug.value)
  localStorage.setItem('focous:slug', personSlug.value.trim().toLowerCase())
  await publish(event, L('vínculo de perfil', 'profile link'))
})


async function loadNotifications() {
  if (!identity.value) return
  try {
    const events = await fetchFromRelays({ kinds: [1, 7], '#p': [identity.value.publicKey], limit: 100 })
    notifications.value = classifyNotifications(events, identity.value.publicKey).slice(0, 50)
  } catch { /* relay fora do ar: mantém o que já tinha */ }
  notesLoaded.value = true
}

const publishPost = () => run(async () => {
  if (!identity.value) return
  const text = postText.value.trim()
  await publish(signPost(identity.value.secretKey, text), text.slice(0, 80))
  postText.value = ''
  loadFeed()
})
</script>
<style scoped>
.fc-b { display:grid; gap:2.5rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr)); margin:1rem 0 3rem; align-items:start }
.fc-s { min-width:0 } .fc-s h2 { font-size:clamp(1.8rem,3.6vw,2.8rem); line-height:1.05; margin:.4rem 0 1rem }
.fc-n { display:flex; align-items:center; gap:.8rem; font-size:.8rem; letter-spacing:.14em; text-transform:uppercase; margin:0 } .fc-n b { color:var(--acc-t); font-weight:500 } .fc-n i { width:2.5rem; height:1px; background:currentColor; opacity:.5 }
.fc-p { max-width:46ch; line-height:1.5; margin:0 0 1rem }
.fc-f { display:grid; gap:.7rem; margin-top:1rem } .fc-l { font:600 .78rem var(--mono, monospace); letter-spacing:.1em; text-transform:uppercase }
.fc-in { padding:.8rem 1rem; border-radius:12px; border:1.5px solid var(--ink); background:var(--bg); color:inherit; font:inherit; max-width:100%; width:100% }
.fc-in:focus { outline:2px solid var(--acc); outline-offset:2px }
.fc-act { display:flex; flex-wrap:wrap; gap:.6rem; margin-top:.4rem }
.fc-det { margin-top:1.4rem } .fc-det summary { cursor:pointer; color:var(--mut) }
.fc-npub { overflow-wrap:anywhere; text-transform:none; letter-spacing:0; font-size:.85rem }
.fc-backup { border:1.5px dashed var(--acc); border-radius:16px; padding:1.1rem 1.2rem; display:grid; gap:.6rem; margin:1rem 0 }
.fc-backup p { margin:0; line-height:1.45 }
.fc-err { border:1.5px solid var(--acc); border-radius:12px; padding:.8rem 1.1rem; max-width:60ch }
.fc-msg { text-transform:none; letter-spacing:0 }
.fc-list { list-style:none; padding:0; margin:1.2rem 0 0; display:grid; gap:.5rem }
.fc-list .mono { color:var(--acc-t) }
.fc-feed { margin:0 0 3rem } .fc-feed h2 { font-size:clamp(1.8rem,3.6vw,2.8rem); line-height:1.05; margin:.4rem 0 1rem }
.fc-follow { display:grid; gap:.7rem; margin:1rem 0 1.6rem; max-width:44rem }
.fc-follow-row { display:flex; flex-wrap:wrap; gap:.6rem } .fc-follow-row .fc-in { flex:1 1 16rem; width:auto }
.fc-posts { list-style:none; padding:0; margin:0; display:grid; gap:1rem; grid-template-columns:repeat(auto-fill,minmax(min(100%,20rem),1fr)) }
.fc-card { border:1px solid var(--hair); background:var(--surface); border-radius:var(--r); padding:1.3rem 1.4rem }
.fc-card-text { margin:0 0 .8rem; line-height:1.5; overflow-wrap:anywhere; white-space:pre-wrap }
.fc-card-meta { margin:0; color:var(--mut); text-transform:none; letter-spacing:0 }
.fc-card-act { display:flex; gap:.5rem; margin-top:1rem }
.fc-reel { width:100%; aspect-ratio:9/16; max-height:70dvh; object-fit:cover; border-radius:16px; background:#000; margin-bottom:.8rem }
.fc-avatar { width:56px; height:56px; border-radius:50%; object-fit:cover; margin-bottom:.6rem }
</style>
