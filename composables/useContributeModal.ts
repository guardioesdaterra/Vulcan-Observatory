// The contribution form opens as an overlay on the current page. /contribuir stays a normal page with the same form and URL args.
export type ContributePreset = Record<string, string>
export function useContributeModal() {
  const open = useState<boolean>('contrib-open', () => false)
  const preset = useState<ContributePreset>('contrib-preset', () => ({}))
  const show = (p: ContributePreset = {}) => { preset.value = p; open.value = true }
  const hide = () => { open.value = false }
  return { open, preset, show, hide }
}
