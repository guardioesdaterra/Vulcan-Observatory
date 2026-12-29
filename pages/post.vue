<template>
  <main class="post">
    <nav class="pnav"><NuxtLink to="/posts" class="mono">{{ t('Posts') }}</NuxtLink></nav>
    <p v-if="!post" class="mono mut" role="status">{{ t('Post não encontrado ou ainda não publicado.') }}</p>
    <article v-else class="particle">
      <header class="phead">
        <span class="mandala" aria-hidden="true"><InkMandala /></span>
        <p class="mono pdate">{{ fmtDate(post.published_at) }}</p>
        <h1 class="display">{{ postTitle(post, en) }}</h1>
        <p v-if="postExcerpt(post, en)" class="lede">{{ postExcerpt(post, en) }}</p>
        <hr class="ink" />
      </header>
      <figure v-if="videoSrc" class="pcover pvideo">
        <video :src="videoSrc" :poster="posterSrc || undefined" controls playsinline preload="metadata"></video>
        <figcaption v-if="post.credit" class="mono">{{ post.credit }}</figcaption>
      </figure>
      <figure v-else-if="coverSrc" class="pcover">
        <img :src="coverSrc" :alt="postAlt(post, en)" />
        <figcaption v-if="post.credit" class="mono">{{ post.credit }}</figcaption>
      </figure>
      <div class="ptext">
        <p v-for="(para, i) in paras" :key="i" :class="{ first: i === 0 }">{{ para }}</p>
      </div>
      <section v-if="(post.gallery || []).length" class="pgal" :aria-label="t('Galeria')">
        <figure v-for="g in post.gallery" :key="g.src">
          <img :src="coverFn(g.src)" :alt="g.alt_pt || ''" loading="lazy" />
          <figcaption class="mono">{{ g.credit }}<a v-if="g.post" :href="g.post" target="_blank" rel="noopener" class="ext-ind"> · {{ t('Ver post original') }}</a></figcaption>
        </figure>
      </section>
      <section v-if="(post.sources || []).length" class="psrc">
        <h2 class="mono">{{ t('Fontes') }}</h2>
        <ul>
          <li v-for="(s, i) in post.sources" :key="i">
            <a v-if="s.url" :href="s.url" target="_blank" rel="noopener">{{ s.name }}</a>
            <span v-else>{{ s.name }}</span>
            <span class="mono mut"> · {{ [s.license, s.collected_at ? t('coletado em') + ' ' + s.collected_at : ''].filter(Boolean).join(' · ') }}</span>
          </li>
        </ul>
      </section>
      <p class="ptags mono"><span v-for="tg in (post.tags || [])" :key="tg">{{ tg }}</span></p>
      <p class="pshare"><ShareButton labeled :title="postTitle(post, en)" :text="postExcerpt(post, en) || postTitle(post, en)" /></p>
    </article>
  </main>
</template>

<script setup lang="ts">
import { postTitle, postExcerpt, postBody, postAlt, usePostVideo } from '~/composables/usePosts'
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const route = useRoute()
const posts = await usePosts()
const post = computed(() => posts.value.find((p) => p.slug === route.query.id) || null)
const coverFn = usePostCover()
const videoFn = usePostVideo()
const coverSrc = computed(() => (post.value ? coverFn(post.value.cover) : ''))
const videoSrc = computed(() => (post.value ? videoFn(post.value.video) : ''))
const posterSrc = computed(() => (post.value ? coverFn(post.value.poster) : ''))
const paras = computed(() => (post.value ? postBody(post.value, en.value).split(/\n{2,}/).map((x) => x.trim()).filter(Boolean) : []))
const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString(en.value ? 'en-GB' : 'pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) : '')
usePageTitle(() => post.value ? postTitle(post.value, en.value) : 'Post', () => post.value ? postTitle(post.value, true) : 'Post')
</script>

<style scoped>
main.post { padding-top: clamp(7rem, 14vw, 10rem) }
.pnav { margin-bottom: 2rem } .pnav a { color: inherit; text-decoration: none; opacity: .75 } .pnav a:hover { opacity: 1 }
.particle { max-width: 760px; margin: 0 auto; display: grid; gap: clamp(1.4rem, 3.5vw, 2.4rem); padding-bottom: 4rem }
.pdate { font-size: 0.8125rem; letter-spacing: .12em; text-transform: uppercase; color: var(--acc-t); margin: 0 0 .8rem }
.phead { position: relative }
.phead .mandala { position: absolute; top: -1rem; right: 0; width: clamp(120px, 18vw, 220px); opacity: .1; color: var(--acc-t, #d03608); pointer-events: none }
.ink { border: 0; height: 1px; margin: 1.4rem 0 0; background: linear-gradient(90deg, currentColor, transparent 70%); opacity: .35 }
.ptext p.first::first-letter { font-family: inherit; font-size: 3.2em; line-height: .9; float: left; padding: .08em .12em 0 0; font-weight: 600 }
.phead h1 { font-size: clamp(2.2rem, 6vw, 3.6rem); line-height: 1.02; margin: 0 }
.lede { opacity: .85; line-height: 1.5; font-size: 1.1rem }
.pcover { margin: 0 } .pcover img { width: 100%; height: auto; border-radius: var(--r); display: block }
.pgal { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin: 2rem 0 }
.pgal figure { margin: 0 } .pgal img { width: 100%; height: auto; border-radius: var(--r); display: block }
.pgal figcaption { margin-top: .4rem; font-size: 0.7812rem; opacity: .65 } .pgal figcaption a { color: inherit; text-decoration: underline }
@media (max-width: 640px) { .pgal { grid-template-columns: repeat(2, 1fr); gap: .6rem } }
.pvideo { display: grid; justify-items: center } .pvideo video { width: auto; max-width: 100%; max-height: 78vh; border-radius: var(--r); display: block; background: #000 }
.pcover figcaption { margin-top: .5rem; font-size: 0.8125rem; opacity: .65 }
.ptext p { line-height: 1.65; font-size: 1.05rem; margin: 0 0 1.1rem }
.psrc h2 { font-size: 0.8125rem; letter-spacing: .12em; text-transform: uppercase; opacity: .7; margin: 0 0 .6rem }
.psrc ul { margin: 0; padding-left: 1.1rem; line-height: 1.7 } .psrc a { color: inherit }
.ptags { display: flex; flex-wrap: wrap; gap: .5rem; font-size: 0.7812rem; letter-spacing: .06em; text-transform: uppercase; opacity: .6; margin: 0 }
</style>
