import { useColorMode, useStorage, usePreferredReducedMotion } from '@vueuse/core'

import { normalizeTheme, THEME_DEFAULT, THEME_KEY, type ThemeChoice } from '~/utils/themeDefault'

// Follow the system only when explicitly selected. Keep a fresh browser unmarked.
export function useTheme() {
  const preference = useStorage<string>(THEME_KEY, THEME_DEFAULT, undefined, { writeDefaults: false })
  const choice = computed<ThemeChoice>({ get: () => normalizeTheme(preference.value), set: (value) => { preference.value = value } })
  const state = useColorMode({ storageRef: choice, initialValue: THEME_DEFAULT })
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
