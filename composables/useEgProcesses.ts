export type EgProcess = [string, string, string, string, number, number, number, string]

// Both Explorar views use the same read-only snapshot. Keep one in-flight
// request across lazy mounts and reuse a successful fetch for five minutes.
export function useEgProcesses() {
  const base = useRuntimeConfig().app.baseURL
  const data = useState<EgProcess[]>('vo-eg-processes', () => shallowRef<EgProcess[]>([]))
  const status = useState<'idle' | 'pending' | 'success' | 'error'>('vo-eg-processes-status', () => 'idle')
  const freshUntil = useState<number>('vo-eg-processes-fresh-until', () => 0)
  onMounted(async () => {
    if (status.value === 'pending' || Date.now() < freshUntil.value) return
    status.value = 'pending'
    try {
      const rows = await $fetch<unknown>(`${base}data/eg-processos.json`, { timeout: 12_000, retry: 0 })
      if (!Array.isArray(rows)) throw new Error('Invalid EG mining snapshot')
      data.value = rows as EgProcess[]
      freshUntil.value = Date.now() + 300_000
      status.value = 'success'
    } catch {
      status.value = 'error'
    }
  })
  return { data, status }
}
