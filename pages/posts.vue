<template>
  <main>
    <PageHead :kicker="t('Blog do Observatório')" :title="t('Posts')" :lede="t('Matérias, registros e novidades do planalto, com fontes citadas. Um post pode virar destaque no topo da home pelo painel.')" />
    <p v-if="!posts.length" class="mono mut empty">{{ t('Nenhum post publicado ainda.') }}</p>
    <ol v-else class="plist">
      <li v-for="p in posts" :key="p.slug">
        <NuxtLink :to="{ path: '/post', query: { id: p.slug } }" class="pcard" :class="{ nocover: !cover(p.cover) }">
          <span v-if="cover(p.cover)" class="pthumb"><img :src="cover(p.cover)" :alt="postAlt(p, en)" loading="lazy" /></span>
          <span class="pbody">
            <span class="mono pdate">{{ fmtDate(p.published_at) }}<i v-if="p.highlight" class="hl">{{ t('destaque') }}</i></span>
            <span class="display ptitle">{{ postTitle(p, en) }}</span>
            <span class="pex">{{ postExcerpt(p, en) }}</span>
            <span class="ptags mono"><span v-for="tg in (p.tags || [])" :key="tg">{{ tg }}</span></span>
          </span>
        </NuxtLink>
      </li>
    </ol>
    <p class="cta-row"><ContributeBtn kind="noticia" :text="t('Sugerir pauta')" solid /></p>
  </main>
</template>

<script setup lang="ts">
import { postTitle, postExcerpt, postAlt } from '~/composables/usePosts'
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const posts = await usePosts()
const cover = usePostCover()
const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString(en.value ? 'en-GB' : 'pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : '')
useHead(() => ({ title: `${t('Posts')} · Vulcan Observatory` }))
</script>

<style scoped>
.empty { padding: 2rem 0 }
.plist { list-style:none; margin:0; padding:0; display:grid; gap:clamp(1.2rem,3vw,2rem) }
.pcard { display:grid; grid-template-columns:minmax(0,220px) 1fr; gap:clamp(1rem,3vw,2rem); align-items:start; padding:1.2rem; border:1px solid var(--hair); border-radius:var(--r); color:inherit; text-decoration:none; transition:border-color .25s, transform .25s }
.pcard.nocover { grid-template-columns:1fr }
.pcard:hover { border-color:var(--acc); transform:translateY(-2px) }
.pthumb { display:block; aspect-ratio:4/3; overflow:hidden; border-radius:calc(var(--r)*.6); background:var(--dk-hair) }
.pthumb img { width:100%; height:100%; object-fit:cover; display:block }
.pbody { display:grid; gap:.5rem; min-width:0 }
.pdate { font-size:11px; letter-spacing:.1em; text-transform:uppercase; opacity:.7; display:flex; gap:.8rem; align-items:center }
.pdate .hl { font-style:normal; color:#d03608; border:1px solid currentColor; border-radius:99px; padding:.1rem .5rem; font-size:10px }
.ptitle { font-size:clamp(1.5rem,3.4vw,2.2rem); line-height:1.05 }
.pex { opacity:.85; line-height:1.45 }
.ptags { display:flex; flex-wrap:wrap; gap:.5rem; font-size:10.5px; letter-spacing:.06em; text-transform:uppercase; opacity:.6 }
.cta-row { margin-top:clamp(2rem,5vw,3rem) }
@media (max-width:640px) { .pcard { grid-template-columns:1fr } }
@media (prefers-reduced-motion:reduce) { .pcard { transition:none } .pcard:hover { transform:none } }
</style>
