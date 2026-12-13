<template>
  <section class="pr" aria-labelledby="posts-reels-title">
    <h2 id="posts-reels-title" class="display">Reels</h2>
    <p v-if="state === 'pending' || state === 'idle'" role="status">{{ text('Carregando reels…', 'Loading reels…') }}</p>
    <p v-else-if="state === 'error'" role="status">{{ text('Não foi possível carregar os reels.', 'Could not load reels.') }}</p>
    <p v-else-if="!rows.length">{{ text('Nenhum reel publicado.', 'No published reels.') }}</p>
    <ul v-else class="pr-grid">
      <li v-for="reel in rows" :key="reel.eventId + ':' + reel.id">
        <button class="pr-card" type="button" aria-haspopup="dialog" @click="open(reel)">
          <span class="pr-kicker mono">{{ reel.eventLabel || 'Vulcan' }}</span>
          <strong class="display">{{ reel.title }}</strong>
          <span>{{ reel.speaker }}</span>
          <span class="pr-watch">{{ text('Assistir reel', 'Watch reel') }}</span>
        </button>
      </li>
    </ul>
    <LazyReelsFeed v-if="opened && feed.length" :reels="feed" :start-id="opened.id" :event-label="opened.eventLabel" :event-date="opened.eventDate" :api="api" @close="opened = null" />
  </section>
</template>
<script setup lang="ts">
import type { PublicReel } from '~/utils/publicReelIndex.mjs'
import type { FeedReel, FeedApi } from '~/components/ReelsFeed.vue'
const { locale } = useLocale()
const text = (pt: string, en: string) => locale.value === 'en' ? en : pt
const { rows, state } = usePublicReelIndex()
const opened = shallowRef<PublicReel | null>(null)
const feed = shallowRef<FeedReel[]>([])
function open(reel: PublicReel) {
  feed.value = rows.value.filter(row => row.eventId === reel.eventId).map(row => ({ ...row, duration:'', instagram:'', versions:[], activeVersion:'primary' }))
  opened.value = reel
}
const api: FeedApi = {
  currentVer: v => v.activeVersion, isAlternate: () => false, activeUrl: v => v.url,
  saveUrl: () => '', downloadUrl: v => v.url, activeFile: v => v.url.split('/').at(-1)?.split('?')[0] || 'reel.mp4',
  showSpeaker: v => v.speaker, showTitle: v => v.title, showCaption: v => v.caption, setVersion: () => {},
}
</script>
<style scoped>
.pr { padding-block:1.5rem }
.pr-grid { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr)); gap:.9rem }
.pr-card { color:var(--ink); background:var(--surface); border:1px solid var(--hair); min-height:11rem; width:100%; height:100%; border-radius:1rem; padding:1rem; display:flex; flex-direction:column; align-items:flex-start; gap:.35rem; text-align:left; cursor:pointer; font:inherit }
.pr-card strong { font-size:1.45rem; line-height:1.1 }
.pr-kicker { font-size:.7rem; color:var(--mut) }
.pr-watch { margin-top:auto; color:var(--acc-t); text-decoration:underline }
</style>
