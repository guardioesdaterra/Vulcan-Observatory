<template>
  <section class="ig-grid">
    <div class="filters">
      <input v-model="q" type="search" :placeholder="t(`Buscar por autor ou tag`)" />
      <select v-model="city"><option value="">{{ t(`Todas as cidades`) }}</option><option v-for="c in cities" :key="c">{{ c }}</option></select>
      <select v-model="tag"><option value="">{{ t(`Todas as tags`) }}</option><option v-for="tg in tags" :key="tg" :value="tg">{{ tg }}</option></select>
      <span class="muted">{{ filtered.length }} {{ t(`posts`) }}</span>
    </div>

    <p v-if="scriptError" class="muted">
      {{ t(`O Instagram bloqueou o player incorporado (bloqueador de privacidade?). Os links abrem no Instagram.`) }}
    </p>

    <div class="grid">
      <article v-for="p in visible" :key="p.id" class="ig-card">
        <span v-if="p.author" class="pill">@{{ p.author.replace(/^@/, '') }}</span>
        <span v-if="p.city" class="pill">{{ p.city }}</span>
        <div v-if="mounted && html[p.url]" class="ig-oembed" v-html="html[p.url]" />
        <blockquote
          v-else-if="mounted && !scriptError"
          class="instagram-media"
          :data-instgrm-permalink="p.url"
          data-instgrm-version="14"
        >
          <a :href="p.url" target="_blank" rel="noopener">{{ t(`Ver post`) }}{{ p.author ? ` ${t(`de`)} @${p.author.replace(/^@/, '')}` : '' }} {{ t(`no Instagram`) }}</a>
        </blockquote>
        <a v-else :href="p.url" target="_blank" rel="noopener">{{ t(`Ver post`) }}{{ p.author ? ` ${t(`de`)} @${p.author.replace(/^@/, '')}` : '' }} {{ t(`no Instagram`) }}</a>
        <p v-if="p.source" class="muted" style="font-size:.85rem">
          {{ t(`Fonte`) }}: <a :href="p.source.url" target="_blank" rel="noopener">{{ p.source.name }}</a><span v-if="p.source.license"> · {{ p.source.license }}</span>
        </p>
      </article>
    </div>

    <div v-if="hasMore" ref="sentinel" class="more">
      <button class="btn" @click="loadMore">{{ t(`Mostrar mais`) }}</button>
    </div>
  </section>
</template>

<script setup lang="ts">
// Dynamic Instagram grid: batches of official embeds, loaded on scroll.
// Data comes from public/data/instagram-posts.json unless `posts` is passed.
const { t } = useLocale()
const props = defineProps<{ posts?: InstagramPost[]; pageSize?: number }>()
const remote = props.posts ? ref({ generated_at: '', posts: props.posts }) : await useInstagramPosts()
const { q, city, tag, cities, tags, filtered, visible, hasMore, loadMore, mounted, scriptError, html } =
  useInstagramGrid(() => remote.value.posts, { pageSize: props.pageSize })

// Infinite scroll: load the next batch when the sentinel enters the viewport.
const sentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(sentinel, ([entry]) => { if (entry?.isIntersecting) loadMore() })
</script>

<style scoped>
.filters { display:flex; flex-wrap:wrap; gap:.6rem; align-items:center; margin-bottom:1.5rem }
.filters input, .filters select { background:transparent; border:2px solid var(--ink); color:var(--ink); padding:.6rem 1rem; border-radius:999px; font:inherit }
.filters option { color:#000 }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr)); gap:1.2rem }
.ig-card { display:flex; flex-direction:column; gap:.5rem; border-top:2px solid var(--ink); padding-top:.8rem }
.pill { display:inline-block; font-size:.8rem; border:1.5px solid var(--lava); color:var(--lava); border-radius:999px; padding:.1rem .6rem; width:fit-content }
.muted { opacity:.7 }
.btn { font:inherit; background:transparent; border:2px solid var(--ink); color:var(--ink); border-radius:999px; padding:.6rem 1.2rem; cursor:pointer }
.ig-card :deep(.instagram-media),
.ig-card :deep(.ig-oembed .instagram-media) {
  min-width: 0 !important;
  max-width: 100% !important;
  width: 100% !important;
  margin: 0 !important;
  border: 0 !important;
  box-shadow: none !important;
  background: transparent !important;
}
.more { display: flex; justify-content: center; padding: 1rem 0; }
</style>
