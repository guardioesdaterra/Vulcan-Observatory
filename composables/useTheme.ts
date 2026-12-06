import { useColorMode, useStorage, usePreferredReducedMotion } from '@vueuse/core'

export type ThemeChoice = 'light' | 'dark' | 'auto'

// Light, dark or follow the system. Stored in localStorage; an inline head script applies it before first paint.
export function useTheme() {
  const state = useColorMode({ modes: { light: 'light', dark: 'dark' }, storageKey: 'vo-theme', initialValue: 'light', emitAuto: true })
  const choice = computed<ThemeChoice>({ get: () => (state.store.value as ThemeChoice), set: (v) => { state.value = v as any } })
  const isDark = computed(() => state.value === 'dark')
  return { choice, isDark }
}

// Heavy WebGL layers only when motion is allowed and the device looks capable. User override in localStorage ("off").
export function useFxEnabled() {
  const reduce = usePreferredReducedMotion()
  const pref = useStorage('vo-fx', 'auto')
  const ok = ref(false)
  onMounted(() => {
    const mem = (navigator as any).deviceMemory ?? 8
    const cores = navigator.hardwareConcurrency ?? 8
    ok.value = mem >= 4 && cores >= 4
  })
  return computed(() => ok.value && pref.value !== 'off' && reduce.value !== 'reduce')
}
