// Session only. Do not restore the removed manual preference or store a hardware profile.
export type DockMode = 'vulcao' | 'dock'
export function useDockMode() {
  const mode = useState<DockMode>('dock-mode', () => 'vulcao')
  const useLightDock = () => { mode.value = 'dock' }
  return { mode: readonly(mode), useLightDock }
}
