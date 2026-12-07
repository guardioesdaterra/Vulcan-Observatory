export type DamBoard = { generated_at: string; source: { name: string; url: string }; data_until: string; registered: number | null; national_alert_or_emergency: number | null; region_dams: { name: string; uf: string; city: string; level: string; lvl: number }[] }
// Dams in alert/emergency in the 7 municipalities, read from the ANM monthly bulletin by scripts/collect-dam.mjs (daily Action).
export function useDamBoard() {
  const base = useRuntimeConfig().app.baseURL
  const { data } = useFetch<DamBoard | null>(`${base}data/dam-board.json`, { server: false, default: () => null })
  const items = computed(() => (data.value?.region_dams ?? []).map((b) => ({ ...b, st: b.level, stEn: b.level.replace('Alerta', 'Alert').replace('Emergência', 'Emergency') })))
  const until = computed(() => { const d = data.value?.data_until; return d ? d.split('-').reverse().join('/') : '' })
  return { data, items, until }
}
