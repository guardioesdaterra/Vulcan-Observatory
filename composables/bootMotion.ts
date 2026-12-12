// Only scopes created during the first render gate the reveal. Below-fold lazy hydration stays lazy.
const pending = new Set<Promise<void>>()
export function trackBootMotion() {
  if (!document.documentElement.classList.contains('vo-boot-loading')) return
  let done!: () => void
  const settled = new Promise<void>((resolve) => { done = resolve })
  pending.add(settled)
  void settled.then(() => pending.delete(settled))
  return done
}
export function bootMotionReady() { return Promise.all([...pending]) }
