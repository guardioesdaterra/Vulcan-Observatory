import { useColorMode, useStorage } from '@vueuse/core'

// Light/dark with VueUse; the choice is stored in localStorage.
export function useTheme() {
  const state = useColorMode({ modes: { light: 'light', dark: 'dark' }, initialValue: 'light', storageKey: 'vo-theme' })
  const mode = computed(() => (state.value === 'dark' ? 'dark' : 'light'))
  const cycle = () => { state.value = mode.value === 'dark' ? 'light' : 'dark' }
  return { mode, cycle }
}

// Heavy WebGL effects only when the user allows motion, is online with a good link, and has a capable device.
export function useFxEnabled() {
  const reduce = usePreferredReducedMotion()
  const saveData = useStorage('vo-fx', 'auto')
  const mem = import.meta.client ? ((navigator as any).deviceMemory ?? 8) : 8
  const cores = import.meta.client ? navigator.hardwareConcurrency ?? 8 : 8
  return computed(() => saveData.value !== 'off' && reduce.value !== 'reduce' && mem >= 4 && cores >= 4)
}
