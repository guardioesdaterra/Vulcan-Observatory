<template>
  <div v-if="!appInstalled" class="vo-install">
    <button type="button" :tabindex="tab" :aria-expanded="showHelp" @click="install">{{ label }}</button>
    <p v-if="showHelp" ref="help" role="status">{{ instructions }}</p>
  </div>
</template>

<script setup lang="ts">
import { appInstalled, pendingInstallPrompt } from '~/utils/installPrompt'

defineProps<{ tab?: number }>()
const { locale } = useLocale()
const showHelp = ref(false)
const help = ref<HTMLElement | null>(null)
const revealHelp = async (open: boolean) => {
  showHelp.value = open
  if (open) { await nextTick(); help.value?.scrollIntoView({ block: 'nearest' }) }
}
const ios = ref(false)
const en = computed(() => locale.value === 'en')
const label = computed(() => en.value ? 'Install app' : 'Instalar app')
const instructions = computed(() => ios.value
  ? (en.value ? 'In Safari, tap Share, then Add to Home Screen. If shown, enable Open as Web App.' : 'No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. Se a opção aparecer, ative Abrir como App da Web.')
  : (en.value ? 'Open your browser menu and choose Install app or Add to Home screen, if available. If you opened this in another app, open the page in your browser first.' : 'Abra o menu do navegador e procure Instalar app ou Adicionar à tela inicial. Se abriu a página dentro de outro app, abra primeiro no navegador.'))
onMounted(() => { ios.value = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) })
async function install() {
  const prompt = pendingInstallPrompt.value
  if (!prompt) { await revealHelp(!showHelp.value); return }
  pendingInstallPrompt.value = null
  showHelp.value = false
  try { await prompt.prompt() } catch { await revealHelp(true) }
}
</script>

<style scoped>
.vo-install { flex-basis:100%; color:inherit; max-width:36rem }
.vo-install button { min-height:44px; padding:.42em .9em; border:1px solid currentColor; border-radius:99px; background:transparent; color:inherit; font:600 .82rem/1.2 var(--sans); cursor:pointer }
.vo-install p { margin:.5em 0 0; font:.84rem/1.45 var(--sans) }
</style>
