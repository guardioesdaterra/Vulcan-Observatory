<template>
  <main>
    <div class="pwrap">
      <PageHead :kicker="t('Blog do Observatório')" :title="t('Posts')" :lede="t('Matérias, registros e novidades do planalto, com fontes citadas. Um post pode virar destaque no topo da home pelo painel.')" />
      <span class="mandala m1"><InkMandala /></span>
      <nav v-if="showReels" class="posts-switch" :aria-label="en ? 'Post formats' : 'Formatos de publicação'">
        <NuxtLink :to="{path:'/posts',query:{}}" :aria-current="!reelsSelected ? 'page' : undefined">{{ en ? 'Articles' : 'Matérias' }}</NuxtLink>
        <NuxtLink :to="{path:'/posts',query:{view:'reels'}}" :aria-current="reelsSelected ? 'page' : undefined">Reels</NuxtLink>
      </nav>
      <LazyPostsReels v-if="reelsSelected" />
      <template v-else>
      <p v-if="!posts.length" class="mono mut empty">{{ t('Nenhum post publicado ainda.') }}</p>
      <ol v-else class="bento">
        <li v-for="(p, i) in posts" :key="p.slug" :class="{ lead: i === 0 && hasCover(p) }">
          <NuxtLink :to="{ path: '/post', query: { id: p.slug } }" class="pcard">
            <span v-if="hasCover(p)" class="pthumb">
              <img :src="cover(p.video ? p.poster : p.cover)" :alt="postAlt(p, en)" />
            </span>
            <span class="pbody">
              <span class="mono pdate">{{ fmtDate(p.published_at) }}<i v-if="p.highlight" class="hl">{{ t('destaque') }}</i></span>
              <span class="display ptitle">{{ postTitle(p, en) }}</span>
              <span class="pex">{{ postExcerpt(p, en) }}</span>
              <span class="ptags mono"><span v-for="tg in (p.tags || [])" :key="tg">{{ tg }}</span></span>
              <span class="plike"><VoLike kind="story" :id="p.slug" :label="t('Curtir')" /></span>
            </span>
          </NuxtLink>
        </li>
      </ol>
      </template>
      <p class="cta-row"><ContributeBtn kind="noticia" :text="t('Sugerir pauta')" solid /></p>
    </div>
  </main>
</template>

<script setup lang="ts">
import { postTitle, postExcerpt, postAlt, usePostVideo } from '~/composables/usePosts'
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const route = useRoute()
const showReels = Boolean(useRuntimeConfig().public.reelsIndexUrl)
const reelsSelected = computed(() => showReels && route.query.view === 'reels')
const posts = await usePosts()
const cover = usePostCover()
const video = usePostVideo()
const hasCover = (p: { cover?: string | null; video?: string | null }) => Boolean(cover(p.cover) || video(p.video))
const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString(en.value ? 'en-GB' : 'pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : '')
useHead(() => ({ title: `${t('Posts')} · Vulcan Observatory` }))
</script>

<style scoped>
.pwrap { position: relative }
.mandala { position: absolute; pointer-events: none; opacity: .08; color: var(--acc-t, #d03608) }
.m1 { width: clamp(180px, 26vw, 340px); top: -2rem; right: -4vw }
.empty { padding: 2rem 0 }

/* Bento: first covered post leads full-width, the rest flow in two columns. */
.bento { list-style: none; margin: 0; padding: 0; display: grid; gap: clamp(1.2rem, 3vw, 2rem); grid-template-columns: repeat(2, minmax(0, 1fr)) }
.bento .lead { grid-column: 1 / -1 }
.pcard { display: grid; grid-template-rows: auto 1fr; height: 100%; border: 1px solid var(--hair); border-radius: var(--r); overflow: hidden; color: inherit; text-decoration: none; transition: border-color .25s, transform .25s }
.pcard:hover { border-color: var(--acc); transform: translateY(-2px) }
.pthumb { display: block; aspect-ratio: 16 / 9; overflow: hidden; background: var(--dk-hair) }
.lead .pthumb { aspect-ratio: 21 / 9 }
.pthumb img, .pthumb video { width: 100%; height: 100%; object-fit: cover; display: block }
.pbody { display: grid; gap: .55rem; min-width: 0; padding: clamp(1rem, 2.4vw, 1.6rem) }
.pdate { font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase; opacity: .7; display: flex; gap: .8rem; align-items: center }
.pdate .hl { font-style: normal; color: #d03608; border: 1px solid currentColor; border-radius: 99px; padding: .1rem .5rem; font-size: 0.7812rem }
.ptitle { font-size: clamp(1.5rem, 3vw, 2rem); line-height: 1.05 }
.lead .ptitle { font-size: clamp(1.9rem, 4.4vw, 3rem) }
.pex { opacity: .85; line-height: 1.45 }
.ptags { display: flex; flex-wrap: wrap; gap: .45rem; font-size: 0.7812rem; letter-spacing: .06em; text-transform: uppercase; opacity: .6 }
.ptags span { border: 1px solid var(--hair); border-radius: 99px; padding: .15rem .55rem }
.cta-row { margin-top: clamp(2rem, 5vw, 3rem) }
@media (max-width: 700px) { .bento { grid-template-columns: 1fr } .m1 { width: 150px; right: -1rem } }
@media (prefers-reduced-motion: reduce) { .pcard { transition: none } .pcard:hover { transform: none } }
.posts-switch { display:flex; gap:.55rem; margin:1.1rem 0 }
.posts-switch a { min-height:44px; padding:.45rem .95rem; display:inline-flex; align-items:center; border:1px solid var(--hair); border-radius:1em }
.posts-switch a[aria-current="page"] { background:var(--acc); color:#130b08; border-color:var(--acc) }
</style>
