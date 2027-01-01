<template>
  <div v-if="!appInstalled" class="vo-install">
    <button type="button" :tabindex="tab" :aria-haspopup="'dialog'" :aria-expanded="open" @click="open = true">{{ label }}</button>
    <InstallDialog :open="open" @close="open = false" />
  </div>
</template>

<script setup lang="ts">
import { appInstalled } from '~/utils/installPrompt'

defineProps<{ tab?: number }>()
const { locale } = useLocale()
const open = ref(false)
const en = computed(() => locale.value === 'en')
const label = computed(() => en.value ? 'Install app' : 'Instalar app')
</script>

<style scoped>
.vo-install { flex-basis:100%; color:inherit; max-width:36rem }
.vo-install button { min-height:44px; padding:.42em .9em; border:1px solid currentColor; border-radius:99px; background:transparent; color:inherit; font:600 .82rem/1.2 var(--sans); cursor:pointer }
</style>
