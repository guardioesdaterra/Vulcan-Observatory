// Sample display RAF, not draws: idle drawing intentionally caps itself near 30 fps.
// Two full bad windows avoid reacting to a single slow frame or resize.
export function createDockPerformanceProbe() {
  let started = 0, last = 0, frames = 0, bad = 0
  const reset = () => { started = 0; last = 0; frames = 0; bad = 0 }
  return (now: number, eligible: boolean) => {
    if (!eligible || (last && now - last > 1000)) { reset(); return false }
    if (!started) { started = last = now; return false }
    last = now; frames++
    const elapsed = now - started
    if (elapsed < 2000) return false
    bad = frames * 1000 / elapsed < 24 ? bad + 1 : 0
    started = now; frames = 0
    return bad >= 2
  }
}
