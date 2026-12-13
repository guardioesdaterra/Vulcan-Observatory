<template>
  <section class="pr" aria-labelledby="posts-reels-title">
    <h2 id="posts-reels-title" class="display">Reels</h2>
    <p v-if="status === 'pending' || status === 'idle'" role="status">{{ text('Carregando reels…', 'Loading reels…') }}</p>
    <p v-else-if="!rows.length" role="status">{{ text('Os reels estão na página de vídeos.', 'Reels are on the videos page.') }} <NuxtLink to="/videos/">{{ text('Abrir Vídeos', 'Open Videos') }}</NuxtLink></p>
    <ul v-else class="pr-list">
      <li v-for="reel in rows" :key="reel.eventId + ':' + reel.id">
        <a class="pr-card" :href="config.app.baseURL.replace(/\/$/, '') + reel.fallback" @click="switchIfPublished($event, reel)">
          <span class="pr-kicker mono">{{ reel.eventLabel || 'Vulcan' }}</span>
          <strong class="display">{{ reel.title }}</strong>
          <span>{{ reel.speaker }}</span>
          <span class="pr-watch">{{ text('Assistir reel', 'Watch reel') }}</span>
        </a>
      </li>
    </ul>
    <PrataCuts listing />
  </section>
</template>
<script setup lang="ts">
import { MANIFEST_URL, currentReels, canonicalFor, hasPublicationProof, type CurrentReel } from '~/utils/postsReelLinks.mjs'
const { locale } = useLocale()
const text = (pt: string, en: string) => locale.value === 'en' ? en : pt
const { data, status } = useFetch<unknown>(MANIFEST_URL, { key: 'posts-public-video-manifest', server: false, credentials: 'omit', redirect: 'error' })
const rows = computed(() => currentReels(data.value))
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
.pr-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:.5rem; max-width:52rem }
.pr-card { color:var(--ink); background:var(--surface); border:1px solid var(--hair); width:100%; height:100%; border-radius:1rem; padding:.85rem 1rem; display:flex; flex-direction:column; align-items:flex-start; gap:.35rem; text-align:left; font:inherit; text-decoration:none }
.pr-card strong { font-size:1.45rem; line-height:1.1 }
.pr-kicker { font-size:.7rem; color:var(--mut) }
.pr-watch { margin-top:.2rem; color:var(--acc-t); text-decoration:underline }
</style>
