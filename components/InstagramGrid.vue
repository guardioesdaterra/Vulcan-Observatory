<template>
  <section class="ig-grid">
    <div class="filters">
      <input v-model="q" type="search" placeholder="Buscar por autor ou tag" />
      <select v-model="city"><option value="">Todas as cidades</option><option v-for="c in cities" :key="c">{{ c }}</option></select>
      <select v-model="tag"><option value="">Todas as tags</option><option v-for="t in tags" :key="t" :value="t">{{ t }}</option></select>
      <span class="muted">{{ filtered.length }} posts</span>
    </div>

    <p v-if="scriptError" class="muted">
      O Instagram bloqueou o player incorporado (bloqueador de privacidade?). Os links abrem no Instagram.
    </p>

    <div class="grid">
      <article v-for="p in visible" :key="p.id" class="card velvet ig-card">
        <span v-if="p.author" class="pill">@{{ p.author.replace(/^@/, '') }}</span>
        <span v-if="p.city" class="pill">{{ p.city }}</span>
        <div v-if="mounted && html[p.url]" class="ig-oembed" v-html="html[p.url]" />
        <blockquote
          v-else-if="mounted && !scriptError"
          class="instagram-media"
          :data-instgrm-permalink="p.url"
          data-instgrm-version="14"
        >
          <a :href="p.url" target="_blank" rel="noopener">Ver post{{ p.author ? ` de @${p.author.replace(/^@/, '')}` : '' }} no Instagram</a>
        </blockquote>
        <a v-else :href="p.url" target="_blank" rel="noopener">Ver post{{ p.author ? ` de @${p.author.replace(/^@/, '')}` : '' }} no Instagram</a>
        <p v-if="p.source" class="muted" style="font-size:.85rem">
          Fonte: <a :href="p.source.url" target="_blank" rel="noopener">{{ p.source.name }}</a><span v-if="p.source.license"> · {{ p.source.license }}</span>
        </p>
      </article>
    </div>

    <div v-if="hasMore" ref="sentinel" class="more">
      <button class="btn" @click="loadMore">Mostrar mais</button>
    </div>
  </section>
</template>

<script setup lang="ts">
// Dynamic Instagram grid: batches of official embeds, loaded on scroll.
// Data comes from public/data/instagram-posts.json unless `posts` is passed.
const props = defineProps<{ posts?: InstagramPost[]; pageSize?: number }>()
const remote = props.posts ? ref({ generated_at: '', posts: props.posts }) : await useInstagramPosts()
const { q, city, tag, cities, tags, filtered, visible, hasMore, loadMore, mounted, scriptError, html } =
  useInstagramGrid(() => remote.value.posts, { pageSize: props.pageSize })

// Infinite scroll: load the next batch when the sentinel enters the viewport.
const sentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(sentinel, ([entry]) => { if (entry?.isIntersecting) loadMore() })
</script>

<style scoped>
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
