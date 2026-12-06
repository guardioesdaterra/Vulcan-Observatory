// Shared state for the background-clip sound. Muted by default; audio only after the user clicks the speaker icon.
// Each BgVideo reports how much of it is on screen; the most visible one is the only one that may play sound.
export const useBgAudio = () => {
  const on = useState<boolean>('bg-sound', () => false)
  const active = useState<string>('bg-active', () => '')
  const ratios = useState<Record<string, number>>('bg-ratios', () => ({}))
  const report = (id: string, r: number) => {
    ratios.value = { ...ratios.value, [id]: r }
    let best = '', max = 0.05
    for (const k in ratios.value) if (ratios.value[k] > max) { max = ratios.value[k]; best = k }
    if (best !== active.value) active.value = best
  }
  const forget = (id: string) => { const n = { ...ratios.value }; delete n[id]; ratios.value = n; if (active.value === id) active.value = '' }
  return { on, active, report, forget }
}
