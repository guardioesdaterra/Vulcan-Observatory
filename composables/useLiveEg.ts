// Live summary: the EG-Maps summary JSON is re-read every 10 minutes and when the tab becomes visible again.
// Shared by every inline stat chip so they all follow the same data.
export function useLiveEg() {
  const base = useRuntimeConfig().app.baseURL
  const live = useState<any>('live-eg', () => null)
  const stale = useState<boolean>('live-eg-stale', () => false)
  const started = useState<boolean>('live-eg-started', () => false)
  if (import.meta.client && !started.value) {
    started.value = true
    const pull = async () => { try { live.value = await $fetch(`${base}data/eg-summary.json?t=${Math.floor(Date.now() / 60000)}`); stale.value = false } catch { stale.value = true } }
    pull()
    setInterval(pull, 600000)
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pull() })
  }
  return { live, stale }
}
