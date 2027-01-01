<template>
  <div class="vo-redir">
    <p>Esta página virou aba do editor: <NuxtLink to="/ferramentas/editor/#pintura">/ferramentas/editor/</NuxtLink>.</p>
  </div>
</template>

<script setup lang="ts">
// Redirect permanente para a aba de pintura do editor.
// A borda da Cloudflare já responde 301 nas URLs sem query; quando a URL chega com
// query string (o Pages normaliza a barra final antes de a rota casar), o redirect
// sai aqui, mantendo a query.
definePageMeta({ dedicatedContribution: true })
const DEST = '/ferramentas/editor/#pintura'
useHead(() => ({
  title: 'Vulcão Editor · Observatório do Vulcão',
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
