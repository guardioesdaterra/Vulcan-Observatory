<template>
  <div class="gsi">
    <div ref="host" class="gsi-b" />
    <p v-if="msg" class="mono small gsi-m" role="status">{{ msg }}</p>
  </div>
</template>

<script setup lang="ts">
// Google sign-in for any visitor (same session the admin panel uses). Emits the signed-in user.
import { fetchVulcanConfig, invalidateVulcanMe, setVulcanToken, vulcanApi, type VulcanMe } from '~/composables/useVulcanAuth'
const emit = defineEmits<{ (e: 'signed', me: VulcanMe): void }>()
const { t } = useLocale()
const host = ref<HTMLElement>()
const msg = ref('')
function onCredential(credential: string) {
  vulcanApi<{ email: string; name: string; picture?: string; isAdmin: boolean; token?: string }>('/auth/session', { method: 'POST', body: { credential } })
    .then((m) => { if (m?.token) setVulcanToken(m.token); invalidateVulcanMe(); if (m && typeof m.email === 'string') emit('signed', { email: m.email, name: m.name || '', picture: m.picture || '', isAdmin: !!m.isAdmin }); else msg.value = t('Não foi possível entrar agora.') })
    .catch(() => { msg.value = t('Não foi possível entrar agora.') })
}
onMounted(async () => {
  const id = (await fetchVulcanConfig()) || (useRuntimeConfig().public.googleClientId as string) || ''
  if (!id) { msg.value = t('Entrar ainda não está disponível.'); return }
  const boot = () => {
    const g = (window as any).google?.accounts?.id
    if (!g || !host.value) return
    g.initialize({ client_id: id, callback: (r: any) => onCredential(r.credential) })
    host.value.innerHTML = ''
    g.renderButton(host.value, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'pt-BR' })
  }
  if ((window as any).google?.accounts?.id) boot()
  else { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true; s.onload = boot; document.head.appendChild(s) }
})
</script>

<style scoped>
.gsi-b { min-height: 44px; color-scheme: light } .gsi-b :deep(div), .gsi-b :deep(iframe) { color-scheme: light } .gsi-m { margin: .5rem 0 0; opacity: .8 }
</style>
