// Subtitles for the documentary, shared by the chapter televisions and the film rail.
// The rows come from public/data/captions.json (built by scripts/build-captions.py), the same file
// BgCaptions reads, so a chapter TV and the background always show the same line.
export type FilmChunk = [number, number, string]
export function useFilmCaptions() {
  const caps = useState<Record<string, FilmChunk[]>>('film-captions', () => ({}))
  const loading = useState<boolean>('film-captions-loading', () => false)
  const load = async () => {
    if (loading.value || Object.keys(caps.value).length) return
    loading.value = true
    try {
      const base = useRuntimeConfig().app.baseURL
      const raw = await fetch(base + 'data/captions.json').then((r) => r.json()).catch(() => ({}))
      const flat: Record<string, FilmChunk[]> = {}
      for (const k in raw) {
        // One box per phrase: a caption row is already a phrase, so it is used whole.
        flat[k] = (raw[k] as FilmChunk[]).map(([a, b, x]) => [a, b, x] as FilmChunk)
      }
      caps.value = flat
    } finally {
      loading.value = false
    }
  }
  const at = (bg: string, seconds: number) => {
    const rows = caps.value[bg]
    if (!rows?.length) return ''
    return rows.find((r) => seconds >= r[0] && seconds < r[1])?.[2] ?? ''
  }
  const first = (bg: string) => caps.value[bg]?.[0]?.[2] ?? ''
  return { caps, load, at, first }
}
