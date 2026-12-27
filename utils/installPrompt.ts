import { ref, shallowRef } from "vue"

export interface InstallPromptEvent extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>
}

declare global {
  interface Window {
    __voInstallPrompt?: InstallPromptEvent | null
    __voInstallAdopted?: boolean
  }
}

export const pendingInstallPrompt = shallowRef<InstallPromptEvent | null>(null)
export const appInstalled = ref(false)

// The browser fires beforeinstallprompt once per document, and on a returning visit it can
// fire before the app hydrates (service worker and manifest already cached). That used to
// lose the event, so the install button had nothing to call and fell back to explaining how
// to install. The inline head script in nuxt.config keeps the event on
// window.__voInstallPrompt from the first moment; this adopts that copy and also catches
// anything that arrives after hydration.
export function captureInstallPrompt() {
  if (typeof window === 'undefined') return
  const adopt = (event?: InstallPromptEvent | null) => {
    const pending = event ?? window.__voInstallPrompt
    if (pending) {
      pendingInstallPrompt.value = pending
      appInstalled.value = false
    }
  }
  adopt()
  if (window.__voInstallAdopted) return
  window.__voInstallAdopted = true
  window.addEventListener('vo:installprompt', () => adopt())
  window.addEventListener('vo:appinstalled', () => {
    appInstalled.value = true
    pendingInstallPrompt.value = null
    window.__voInstallPrompt = null
  })
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    adopt(event as InstallPromptEvent)
  })
}

// The prompt event can only be used once. Take it and clear every copy so the next click
// either uses a fresh event or explains how to install by hand.
export function takeInstallPrompt(): InstallPromptEvent | null {
  if (typeof window === 'undefined') return null
  const prompt = pendingInstallPrompt.value ?? window.__voInstallPrompt ?? null
  pendingInstallPrompt.value = null
  window.__voInstallPrompt = null
  return prompt
}
