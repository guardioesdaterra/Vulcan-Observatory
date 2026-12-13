// Shared per tab: every inline stat chip uses the same summary and freshness flag.
export function useLiveEg() {
  const base = useRuntimeConfig().app.baseURL
  const live = useState<any>('live-eg', () => null)
  const stale = useState<boolean>('live-eg-stale', () => false)
  const started = useState<boolean>('live-eg-started', () => false)
  if (import.meta.client && !started.value) {
    started.value = true
    const interval = 600_000
    let busy = false, lastAttempt = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    const schedule = () => {
      clearTimeout(timer)
      if (!document.hidden) timer = setTimeout(pull, Math.max(0, interval - (Date.now() - lastAttempt)))
    }
    const pull = async () => {
      if (busy || document.hidden) return
      busy = true; lastAttempt = Date.now()
      try {
        live.value = await $fetch(`${base}data/eg-summary.json?t=${Math.floor(lastAttempt / 60_000)}`, { timeout: 15_000 })
        stale.value = false
      } catch {
        stale.value = true
      } finally {
        busy = false; schedule()
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Date.now() - lastAttempt >= interval) void pull()
      else schedule()
    })
    void pull()
  }
  return { live, stale }
}
