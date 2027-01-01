<template>
  <Teleport to="body">
    <div v-if="open" class="vo-inst-scrim" @click.self="close">
      <div ref="panel" class="vo-inst-panel" role="dialog" aria-modal="true" :aria-label="en ? 'Install the Observatory' : 'Instalar o Observatório'">
        <header class="vo-inst-head">
          <p class="vo-inst-kick">{{ en ? 'Apps' : 'Aplicativos' }}</p>
          <h2 class="vo-inst-title">{{ en ? 'Install the Observatory' : 'Instalar o Observatório' }}</h2>
          <button type="button" class="vo-inst-x" :aria-label="en ? 'Close' : 'Fechar'" @click="close">×</button>
        </header>

        <p class="vo-inst-sub">
          {{ en
            ? 'Pick your system. Downloads straight from the release, no store and no account.'
            : 'Escolha o seu sistema. Baixa direto do release, sem loja e sem conta.' }}
        </p>

        <ul class="vo-inst-list">
          <li v-for="build in builds" :key="build.id" class="vo-inst-row">
            <img class="vo-inst-icon" :src="build.icon" :alt="''" width="32" height="32" loading="lazy" decoding="async" />
            <div class="vo-inst-id">
              <strong>{{ build.name }}</strong>
              <span>{{ build.hint }}</span>
            </div>
            <div class="vo-inst-links">
              <a
                v-for="link in build.links"
                :key="link.url"
                class="vo-inst-dl"
                :href="link.url"
                rel="noopener"
                download
              >
                {{ link.label }}
                <em v-if="link.note">{{ link.note }}</em>
              </a>
            </div>
          </li>
        </ul>

        <div class="vo-inst-browser">
          <p class="vo-inst-kick">{{ en ? 'Or in the browser' : 'Ou no navegador' }}</p>
          <button v-if="canPrompt" type="button" class="vo-inst-pwa" @click="runBrowserInstall">
            {{ en ? 'Install as an app' : 'Instalar como app' }}
          </button>
          <p class="vo-inst-hint">{{ browserHint }}</p>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { appBuilds } from '~/utils/appDownloads'
import { takeInstallPrompt } from '~/utils/installPrompt'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const builds = appBuilds
const panel = ref<HTMLElement | null>(null)
const canPrompt = ref(false)
const ios = ref(false)

const browserHint = computed(() => {
  if (ios.value) {
    return en.value
      ? 'On iPhone and iPad: open this page in Safari, tap Share, then Add to Home Screen.'
      : 'No iPhone e iPad: abra esta página no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.'
  }
  return en.value
    ? 'On Android and on the computer the browser can install the site itself: menu, then Install app or Add to Home screen.'
    : 'No Android e no computador o próprio navegador instala o site: menu, depois Instalar app ou Adicionar à tela inicial.'
})

const close = () => emit('close')

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

watch(() => props.open, async (isOpen) => {
  if (typeof document === 'undefined') return
  if (isOpen) {
    canPrompt.value = !!takeInstallPromptPreview()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    await nextTick()
    panel.value?.querySelector<HTMLElement>('a, button')?.focus()
  } else {
    document.removeEventListener('keydown', onKey)
    document.body.style.overflow = ''
  }
})

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})

onMounted(() => {
  ios.value = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
})

// Só olha se existe prompt guardado; quem consome é o clique, porque o evento só pode ser usado uma vez.
function takeInstallPromptPreview() {
  if (typeof window === 'undefined') return null
  return window.__voInstallPrompt ?? null
}

async function runBrowserInstall() {
  const prompt = takeInstallPrompt()
  if (!prompt) { canPrompt.value = false; return }
  try { await prompt.prompt() } catch { canPrompt.value = false }
  close()
}
</script>

<style scoped>
.vo-inst-scrim {
  position: fixed; inset: 0; z-index: 400;
  display: grid; place-items: end center;
  padding: 0;
  background: rgba(4, 3, 3, .72);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}
@media (min-width: 640px) { .vo-inst-scrim { place-items: center; padding: 24px } }

.vo-inst-panel {
  box-sizing: border-box;
  width: min(100%, 34rem);
  max-height: 92dvh;
  overflow-y: auto;
  padding: 18px 18px calc(18px + env(safe-area-inset-bottom, 0px));
  background: #0b0a09;
  border: 1px solid rgba(255, 255, 255, .1);
  border-radius: 18px 18px 0 0;
  box-shadow: 0 -18px 60px rgba(0, 0, 0, .6);
  color: var(--ink, #f6f1e9);
}
@media (min-width: 640px) { .vo-inst-panel { border-radius: 18px; box-shadow: 0 30px 80px rgba(0, 0, 0, .7) } }

.vo-inst-head { position: relative; padding-right: 44px }
.vo-inst-kick { margin: 0 0 4px; font: 11px var(--mono, ui-monospace, monospace); letter-spacing: .14em; text-transform: uppercase; color: #ff6a3d }
.vo-inst-title { margin: 0; font: 600 clamp(20px, 5.4vw, 25px)/1.15 var(--sans, system-ui); letter-spacing: -.01em }
.vo-inst-x {
  box-sizing: border-box;
  position: absolute; top: -4px; right: -4px;
  width: 44px; height: 44px;
  border: 1px solid rgba(255, 255, 255, .12); border-radius: 50%;
  background: transparent; color: inherit; font: 22px/1 var(--sans, system-ui); cursor: pointer;
}
.vo-inst-x:hover { border-color: #ff4b1f }

.vo-inst-sub { margin: 10px 0 14px; font: .88rem/1.5 var(--sans, system-ui); color: rgba(246, 241, 233, .72) }

.vo-inst-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px }
.vo-inst-row {
  box-sizing: border-box;
  display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; align-items: center; gap: 12px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, .035);
  border: 1px solid rgba(255, 255, 255, .07);
  border-radius: 14px;
}
.vo-inst-icon { display: block; width: 32px; height: 32px; object-fit: contain }
.vo-inst-id { display: grid; gap: 2px; min-width: 0 }
.vo-inst-id strong { font: 600 .95rem/1.2 var(--sans, system-ui) }
.vo-inst-id span { font: .76rem/1.35 var(--sans, system-ui); color: rgba(246, 241, 233, .6) }
.vo-inst-links { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end }
.vo-inst-dl {
  box-sizing: border-box;
  display: inline-flex; align-items: baseline; gap: 5px;
  min-height: 44px; padding: 0 14px;
  align-items: center;
  border: 1px solid rgba(255, 75, 31, .5); border-radius: 99px;
  background: rgba(255, 75, 31, .12);
  color: #ffd9c8; text-decoration: none;
  font: 600 .85rem/1 var(--sans, system-ui);
}
.vo-inst-dl:hover { background: rgba(255, 75, 31, .22); border-color: #ff4b1f }
.vo-inst-dl em { font: 400 .72rem/1 var(--mono, ui-monospace, monospace); font-style: normal; color: rgba(255, 217, 200, .66) }

.vo-inst-browser { margin-top: 16px; padding-top: 14px; border-top: 1px solid rgba(255, 255, 255, .09) }
.vo-inst-pwa {
  box-sizing: border-box;
  min-height: 44px; padding: 0 16px;
  border: 1px solid rgba(255, 255, 255, .16); border-radius: 99px;
  background: transparent; color: inherit;
  font: 600 .85rem/1 var(--sans, system-ui); cursor: pointer;
}
.vo-inst-pwa:hover { border-color: #ff4b1f }
.vo-inst-hint { margin: 10px 0 0; font: .8rem/1.5 var(--sans, system-ui); color: rgba(246, 241, 233, .6) }
</style>
