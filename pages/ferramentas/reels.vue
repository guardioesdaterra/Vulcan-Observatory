<template>
  <div class="vo-redir">
    <p>Esta página virou aba do editor: <NuxtLink to="/editor/video/">/editor/video/</NuxtLink>.</p>
  </div>
</template>

<script setup lang="ts">
// Redirect permanente para /editor/video/.
// A borda da Cloudflare já responde 301 nas URLs sem query; quando a URL chega com
// query string (o Pages normaliza a barra final antes de a rota casar), o redirect
// sai aqui, mantendo a query.
definePageMeta({ dedicatedContribution: true })
const DEST = '/editor/video/'
useHead(() => ({
  title: 'Vulcão Edits · Observatório do Vulcão',
  meta: [
    { 'http-equiv': 'refresh', content: `0;url=${DEST}` },
    { name: 'robots', content: 'noindex' },
  ],
  link: [{ rel: 'canonical', href: `https://vulcao.org${DEST}` }],
}))
if (import.meta.client) {
  navigateTo(DEST + window.location.search, { replace: true })
}
</script>
