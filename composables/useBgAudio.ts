// Shared state for the background-clip sound. Muted by default; audio only after the user clicks the speaker icon.
// Each BgVideo reports how much of it is on screen. Volumes crossfade with that share, so the audio follows the scroll.
// `present` tracks which playable clips are on screen right now, so the one global mute/unmute button (SoundToggle)
// is visible exactly while a section with a clip is in view, even before the sound is on.
const videos = new Map<string, HTMLVideoElement>()
let canVol: boolean | undefined
export const useBgAudio = () => {
  const on = useState<boolean>('bg-sound', () => false)
  const cc = useState<boolean>('bg-cc', () => true)
  const active = useState<string>('bg-active', () => '')
  const ratios = useState<Record<string, number>>('bg-ratios', () => ({}))
  const present = useState<Record<string, true>>('bg-present', () => ({}))
  const setPresent = (id: string, v: boolean) => {
    if (!!present.value[id] === v) return
    const p = { ...present.value }
    if (v) p[id] = true; else delete p[id]
    present.value = p
  }
  // iOS Safari ignores element.volume (always 1): there we fall back to one clip at a time.
  const volumeWorks = () => {
    if (canVol === undefined) { try { const a = new Audio(); a.volume = 0.5; canVol = a.volume === 0.5 } catch { canVol = false } }
    return canVol
  }
  const report = (id: string, r: number) => {
    ratios.value = { ...ratios.value, [id]: r }
    let best = '', max = 0.05
    for (const k in ratios.value) if (ratios.value[k] > max) { max = ratios.value[k]; best = k }
    if (best !== active.value) active.value = best
  }
  const forget = (id: string) => { const n = { ...ratios.value }; delete n[id]; ratios.value = n; if (active.value === id) active.value = ''; videos.delete(id); setPresent(id, false) }
  // Target volume 0..1 for a clip: its share of what is visible, so the sum never exceeds 1 and a section leaving the screen fades out.
  const target = (id: string) => {
    if (!volumeWorks()) return active.value === id ? 1 : 0
    const r = ratios.value; let sum = 0
    for (const k in r) sum += Math.max(0, r[k] - 0.04)
    const mine = Math.max(0, (r[id] ?? 0) - 0.04)
    if (!mine) return 0
    return Math.sqrt(mine / sum) * Math.min(1, sum * 1.6) // equal-power split between visible clips, fading out as they leave
  }
  const register = (id: string, v: HTMLVideoElement) => videos.set(id, v)
  return { on, cc, active, ratios, present, setPresent, report, forget, target, register, videos, volumeWorks }
}
