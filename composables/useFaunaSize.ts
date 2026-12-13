// Text size (px) for the animal detail cards. Shared by every card, saved in localStorage.
export const FZ_MIN = 14, FZ_MAX = 26, FZ_STEP = 2, FZ_DEF = 17
export function useFaunaSize() {
  const fz = useState<number>('vo-fauna-fz', () => FZ_DEF)
  onMounted(() => {
    try { const v = Number(localStorage.getItem('vo-fauna-fz')); if (v >= FZ_MIN && v <= FZ_MAX) fz.value = v } catch {}
  })
  function set(v: number) {
    fz.value = Math.min(FZ_MAX, Math.max(FZ_MIN, v))
    try { localStorage.setItem('vo-fauna-fz', String(fz.value)) } catch {}
  }
  return { fz, set, inc: () => set(fz.value + FZ_STEP), dec: () => set(fz.value - FZ_STEP), reset: () => set(FZ_DEF) }
}
