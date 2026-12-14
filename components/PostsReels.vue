<template>
  <section class="pr" aria-labelledby="posts-reels-title">
    <h2 id="posts-reels-title" class="display">Reels</h2>
    <PrataCuts listing />

    <p v-if="status === 'pending' || status === 'idle'" role="status">{{ text('Carregando reels…', 'Loading reels…') }}</p>
    <p v-else-if="!rows.length" role="status">{{ text('Os reels estão na página de vídeos.', 'Reels are on the videos page.') }} <NuxtLink to="/videos/">{{ text('Abrir Vídeos', 'Open Videos') }}</NuxtLink></p>
    <p v-if="msg" role="status" class="pr-msg">{{ msg }}</p>
    <ul v-else class="pr-list">
      <li v-for="reel in rows" :key="reel.eventId + ':' + reel.id" class="pr-item">
        <video v-if="reel.eventId !== ALMG_ID" class="pr-video" :ref="trackVideo" :src="reel.url" controls playsinline preload="none" />
        <div class="pr-meta">
          <span class="pr-kicker mono">{{ reel.eventLabel || 'Vulcan' }}</span>
          <strong class="display">{{ reel.title }}</strong>
          <span>{{ reel.speaker }}</span>
          <span class="pr-actions">
            <a class="pr-watch" :href="config.app.baseURL.replace(/\/$/, '') + reel.fallback" @click="switchIfPublished($event, reel)">{{ text('Assistir reel', 'Watch reel') }}</a>
            <button v-if="identity" type="button" class="chip" :disabled="busy" @click="publishReel(reel)">{{ text('Publicar no fediverso', 'Publish to the fediverse') }}</button>
            <NuxtLink v-else to="/conta#fediverso" class="pr-watch">{{ text('Entrar para publicar no fediverso', 'Sign in to publish to the fediverse') }}</NuxtLink>
          </span>
        </div>
      </li>
    </ul>
  </section>
</template>
<script setup lang="ts">
import { ALMG_ID, almgReady, almgCutLabel } from '~/utils/almgPublication.mjs'
import { MANIFEST_URL, currentReels, canonicalFor, hasPublicationProof, type CurrentReel } from '~/utils/postsReelLinks.mjs'
import { signReel, publishToRelays } from '~/utils/focous.mjs'
import type { ComponentPublicInstance } from 'vue'

// Leave distant players idle. Warm the native preview as its card approaches,
// without remounting a player, resetting playback, or gating manual play.
let previewObserver: IntersectionObserver | undefined
const previews = new Set<HTMLVideoElement>()
const trackVideo = (el: Element | ComponentPublicInstance | null) => {
  if (!(el instanceof HTMLVideoElement) || previews.has(el)) return
  previews.add(el)
  previewObserver?.observe(el)
}
onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') return
  previewObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const video = entry.target as HTMLVideoElement
      video.preload = 'metadata'
      previewObserver?.unobserve(video)
    }
  }, { rootMargin: '320px 0px' })
  for (const video of previews) previewObserver.observe(video)
})
onUpdated(() => {
  for (const video of previews) {
    if (video.isConnected) continue
    previewObserver?.unobserve(video)
    previews.delete(video)
  }
})
onUnmounted(() => {
  previewObserver?.disconnect()
  previews.clear()
})
const identity = useFocousIdentity()
const busy = ref(false)
const msg = ref('')
async function publishReel(reel: CurrentReel) {
  if (!identity.value || busy.value) return
  busy.value = true
  msg.value = ''
  try {
    const event = signReel(identity.value.secretKey, {
      title: reel.title,
      caption: `${reel.title} — ${reel.speaker}`,
      url: reel.url,
      speaker: reel.speaker,
    })
    const results = await publishToRelays(event)
    const accepted = results.filter((r) => r.ok).length
    msg.value = accepted
      ? text(`Reel publicado no fediverso: ${accepted} relay(s) aceitaram.`, `Reel published to the fediverse: ${accepted} relay(s) accepted.`)
      : text('Nenhum relay aceitou agora. Tente de novo em instantes.', 'No relay accepted right now. Try again in a moment.')
  } catch {
    msg.value = text('Não deu para publicar agora.', 'Could not publish right now.')
  } finally { busy.value = false }
}
const { locale } = useLocale()
const text = (pt: string, en: string) => locale.value === 'en' ? en : pt
const { data, status } = useFetch<{events?: {id?: string}[]}>(MANIFEST_URL, { key: 'posts-public-video-manifest', server: false, credentials: 'omit', redirect: 'error' })
const revision = useRuntimeConfig().public.almgPublication
const rows = computed(() => {
  const events = Array.isArray(data.value?.events) ? data.value.events.filter(event => event?.id === ALMG_ID) : []
  const ready = events.length === 1 && almgReady(events[0], revision)
  const rows = currentReels(data.value)
  if (!ready) return rows.filter(row => row.eventId !== ALMG_ID)
  return rows.map(row => row.eventId === ALMG_ID ? { ...row, title: almgCutLabel(Number(row.id.slice(-2)) - 1, locale.value), speaker: 'ALMG', eventLabel: 'ALMG' } : row)
})
const config = useRuntimeConfig()
const endpoint = config.public.reelsIndexUrl
const index = shallowRef<unknown>(null)
onMounted(async () => {
  if (!endpoint) return
  try {
    const res = await fetch(endpoint, { credentials:'omit', redirect:'error', signal:AbortSignal.timeout(3500) })
    if (res.ok) index.value = await res.json()
  } catch { /* The existing links remain available. */ }
})
async function switchIfPublished(event: MouseEvent, row: CurrentReel) {
  const target = canonicalFor(row, index.value)
  if (!target || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  event.stopImmediatePropagation()
  let to = row.fallback
  try {
    const base = config.app.baseURL.replace(/\/$/, '')
    const res = await fetch(base + target, { credentials:'omit', redirect:'error', signal:AbortSignal.timeout(1500) })
    if (res.ok && res.headers.get('content-type')?.includes('text/html')) {
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html')
      if (hasPublicationProof(doc, `${row.eventId}:${row.id}:${target}`)) to = target
    }
  } catch { /* Unavailable or not yet activated. */ }
  window.location.assign(config.app.baseURL.replace(/\/$/, '') + to)
}
</script>
<style scoped>
.pr { padding-block:1.5rem }
.pr-list { list-style:none; margin:0; padding:0; display:grid; gap:1.2rem; grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr)) }
.pr-item { display:flex; flex-direction:column; gap:.7rem }
.pr-video { width:100%; aspect-ratio:9/16; max-height:75dvh; object-fit:cover; border-radius:20px; background:#000 }
.pr-meta { display:flex; flex-direction:column; align-items:flex-start; gap:.3rem }
.pr-meta strong { font-size:1.35rem; line-height:1.1 }
.pr-actions { display:flex; flex-wrap:wrap; gap:.7rem; align-items:center; margin-top:.3rem }
.pr-msg { margin:0 0 1rem }
.pr-card { color:var(--ink); background:var(--surface); border:1px solid var(--hair); width:100%; height:100%; border-radius:1rem; padding:.85rem 1rem; display:flex; flex-direction:column; align-items:flex-start; gap:.35rem; text-align:left; font:inherit; text-decoration:none }
.pr-card strong { font-size:1.45rem; line-height:1.1 }
.pr-kicker { font-size:.7rem; color:var(--mut) }
.pr-watch { margin-top:.2rem; color:var(--acc-t); text-decoration:underline }
</style>
