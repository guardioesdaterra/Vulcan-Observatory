import { parseReelIndex } from '~/utils/publicReelIndex.mjs'
// Preview-only input. No backend or editable route is invented by this consumer.
export function usePublicReelIndex() {
  const endpoint = useRuntimeConfig().public.reelsIndexUrl
  if (!endpoint) return { rows: computed(() => []), state: computed(() => 'unconfigured') }
  const { data, status, error } = useFetch<unknown>(endpoint, { key: 'public-reels-index-v1', server: false, credentials: 'omit', redirect: 'error' })
  const index = computed(() => { try { return { rows: parseReelIndex(data.value), invalid: false } } catch { return { rows: [], invalid: true } } })
  return { rows: computed(() => index.value.rows), state: computed(() => error.value || index.value.invalid ? 'error' : status.value) }
}
