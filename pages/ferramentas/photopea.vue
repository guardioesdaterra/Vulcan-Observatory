<template>
  <div class="vo-redir">
    <p>O Photopea saiu do hub. A pintura agora é <NuxtLink to="/ferramentas/pintura/">/ferramentas/pintura/</NuxtLink>.</p>
  </div>
</template>

<script setup lang="ts">
// Redirect permanente: /ferramentas/photopea/ -> /ferramentas/pintura/.
// No site estático o GitHub Pages não aplica 301 de routeRules, então o redirect
// sai na própria página: meta refresh no HTML prerenderizado, canonical no destino
// e navigateTo com replace para não deixar a URL antiga no histórico.
definePageMeta({ dedicatedContribution: true })
useHead(() => ({
  title: 'Pintura · Observatório do Vulcão',
  meta: [
    { 'http-equiv': 'refresh', content: '0;url=/ferramentas/pintura/' },
    { name: 'robots', content: 'noindex' },
  ],
  link: [{ rel: 'canonical', href: 'https://vulcao.org/ferramentas/pintura/' }],
}))
if (import.meta.client) {
  navigateTo('/ferramentas/pintura/', { replace: true })
}
</script>
