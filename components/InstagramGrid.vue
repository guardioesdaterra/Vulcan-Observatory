<template>
  <section class="ig-grid">
    <div class="ig-bar">
      <input v-model="q" class="ig-q" type="search" :placeholder="t(`Buscar por autor ou tag`)" :aria-label="t(`Buscar por autor ou tag`)" />
      <button class="ig-chip" :class="{ on: !city }" @click="city = ''">{{ t(`Todas as cidades`) }}</button>
      <button v-for="c in cities" :key="c" class="ig-chip" :class="{ on: city === c }" @click="city = city === c ? '' : c">{{ cityLabel(c) }}</button>
    </div>
    <div v-if="tags.length" class="ig-bar">
      <button v-for="tg in tags" :key="tg" class="ig-chip sm" :class="{ on: tag === tg }" @click="tag = tag === tg ? '' : tg">#{{ tg }}</button>
    </div>

    <p v-if="scriptError && oembedFailed" class="mono mut ig-note">
      {{ t(`O Instagram bloqueou o player incorporado (bloqueador de privacidade?). Os links abrem no Instagram.`) }}
    </p>

    <div class="ig-cards">
      <article v-for="p in visible" :key="p.id" class="ig-card">
        <header class="ig-top mono">
          <span v-if="p.author" class="ig-who">@{{ p.author.replace(/^@/, '') }}</span>
          <span v-if="p.city" class="mut">{{ cityLabel(p.city) }}</span>
        </header>
        <div v-if="mounted && html[p.url]" class="ig-oembed" v-html="html[p.url]" />
        <blockquote
          v-else-if="mounted && !scriptError"
          class="instagram-media"
          :data-instgrm-permalink="p.url"
          data-instgrm-version="14"
        >
          <a :href="p.url" target="_blank" rel="noopener">{{ t(`Ver post`) }}{{ p.author ? ` ${t(`de`)} @${p.author.replace(/^@/, '')}` : '' }} {{ t(`no Instagram`) }}</a>
        </blockquote>
        <a v-else class="ig-link" :href="p.url" target="_blank" rel="noopener">{{ t(`Ver post`) }}{{ p.author ? ` ${t(`de`)} @${p.author.replace(/^@/, '')}` : '' }} {{ t(`no Instagram`) }}</a>
        <footer v-if="p.source" class="ig-src mono mut">
          {{ t(`Fonte`) }}: <a :href="p.source.url" target="_blank" rel="noopener">{{ p.source.name }}</a><span v-if="p.source.license"> · {{ p.source.license }}</span>
        </footer>
      </article>
    </div>

    <div v-if="hasMore" ref="sentinel" class="ig-more">
      <button class="btn line" @click="loadMore">{{ t(`Mostrar mais`) }}</button>
    </div>
    <p class="mono mut ig-count">{{ filtered.length }} {{ t(`posts`) }}</p>
  </section>
</template>

<script setup lang="ts">
// Dynamic Instagram grid: batches of official embeds, loaded on scroll.
// Data comes from public/data/instagram-posts.json unless `posts` is passed.
const { t } = useLocale()
const props = defineProps<{ posts?: InstagramPost[]; pageSize?: number }>()
const remote = props.posts ? ref({ generated_at: '', posts: props.posts }) : await useInstagramPosts()
const { q, city, tag, cities, tags, filtered, visible, hasMore, loadMore, mounted, scriptError, html, oembedFailed } =
  useInstagramGrid(() => remote.value.posts, { pageSize: props.pageSize })

// Infinite scroll: load the next batch when the sentinel enters the viewport.
const sentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(sentinel, ([entry]) => { if (entry?.isIntersecting) loadMore() })
</script>

<style scoped>
.ig-bar { display:flex; flex-wrap:wrap; gap:.5rem; margin:0 0 .8rem }
.ig-q { flex:1 1 16rem; background:transparent; border:2px solid var(--ink); color:var(--ink); padding:.7rem 1rem; font:inherit; border-radius:999px; outline:none }
.ig-q::placeholder { color:var(--mut) }
.ig-chip { background:transparent; border:2px solid var(--ink); color:var(--ink); padding:.6rem 1rem; border-radius:999px; font:inherit; cursor:pointer; transition:color .2s,border-color .2s }
.ig-chip.sm { padding:.25rem .75rem; border-width:1px; border-color:var(--line); font-size:.85em }
.ig-chip:hover { color:var(--lava); border-color:var(--lava) }
.ig-chip.on { background-color:var(--lava); background-image:var(--geo); background-size:340px 340px; border-color:var(--lava); color:#000 }
.ig-q:focus-visible, .ig-chip:focus-visible { outline:2px solid var(--lava); outline-offset:2px }
.ig-note { margin:1rem 0 }
.ig-cards { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr)); gap:1.25rem; align-items:start; margin-top:1.4rem }
.ig-card { background-color:var(--panel); background-image:var(--geo); background-size:340px 340px; border:1px solid var(--line); display:flex; flex-direction:column; min-width:0; transition:border-color .25s,transform .3s }
.ig-card:hover { border-color:var(--lava); transform:translateY(-3px) }
.ig-top { display:flex; justify-content:space-between; gap:.75rem; padding:.8rem 1rem; border-bottom:1px solid var(--line) }
.ig-who { color:var(--lava) }
.ig-card :deep(blockquote:not(.ig-oembed)) > a { display:block; padding:1.2rem 1rem }
.ig-link { display:block; padding:1.2rem 1rem; text-decoration:none; font-weight:500; transition:color .25s }
.ig-link:hover { color:var(--lava) }
.ig-src { padding:.7rem 1rem; border-top:1px solid var(--line); font-size:.62rem }
.ig-more { display:flex; justify-content:center; padding:1.5rem 0 }
.ig-count { margin:1.5rem 0 }
.ig-card :deep(.instagram-media) { min-width:0 !important; max-width:100% !important; width:100% !important; margin:0 !important; border:0 !important; border-radius:0 !important; box-shadow:none !important }
</style>
