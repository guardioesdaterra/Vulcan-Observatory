import { ref, shallowRef } from "vue"

export interface InstallPromptEvent extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export const pendingInstallPrompt = shallowRef<InstallPromptEvent | null>(null)
export const appInstalled = ref(false)
