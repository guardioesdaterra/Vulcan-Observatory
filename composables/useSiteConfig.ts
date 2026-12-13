// Admin-editable overrides of built-in UI (culture panel, pixel-art ornaments, header). Loaded in the browser from
// GET /api/site-config; every part is optional. When the API is down or a key is empty the built-in defaults apply.
export type CpItem = { size?: number; name: string; hidden?: boolean; order?: number; img?: string; credit?: string; desc?: string; href?: string }
export type CpExtra = { name: string; city?: string; desc?: string; href?: string; img?: string; credit?: string }
export type CpBlock = { span?: number; card_w?: number; key: string; hidden?: boolean; order?: number; title_pt?: string; title_en?: string; items?: CpItem[]; extra?: CpExtra[] }
export type OrnCfg = { enabled?: boolean; wolf?: { on?: boolean; speed_s?: number }; sway?: { on?: boolean }; clouds?: { on?: boolean }; sprites?: Record<string, boolean>; frame?: { on?: boolean; intensity?: number; style?: 'mix' | 'stripes' | 'dots' | 'checker' }; place?: { clouds?: 'top' | 'bottom'; flowers?: 'top' | 'bottom' }; size?: { peg?: number; casc?: number; casc_bleed?: number; wolf?: number } }
export type SiteConfig = { 'culture-panel'?: { blocks?: CpBlock[] }; ornaments?: OrnCfg; header?: { light_style?: 'paper' | 'glass' }; [k: string]: any }
let started = false
export function useSiteConfig() {
  const cfg = useState<SiteConfig>('vo-site-config', () => ({}))
  if (import.meta.client && !started) {
    started = true
    $fetch<{ configs?: SiteConfig }>(`${useApiBase()}/api/site-config`).then((r) => { if (r?.configs && typeof r.configs === 'object') cfg.value = r.configs }).catch(() => { /* keep defaults */ })
  }
  return cfg
}
