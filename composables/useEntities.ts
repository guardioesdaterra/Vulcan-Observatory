export type Entity = {
  id: string; type: string; name: string; city: string; lat?: number; lon?: number
  source: { name: string; url: string; license?: string; collected_at: string }
  verified: boolean; tags?: Record<string, string>; title?: string; url?: string; published_at?: string
}

export const TYPE_LABEL: Record<string, string> = {
  nascente: 'Nascente', espaco_cultural: 'Espaço cultural', ponto_turistico: 'Ponto turístico', pomar: 'Pomar', noticia: 'Notícia',
}

export const CITIES = ['Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas', 'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiura de Minas'] as const

// Static JSON in public/data, rewritten by the daily Action. Fetched in the browser so the build does not depend on it.
export async function useEntities() {
  const base = useRuntimeConfig().app.baseURL
  const { data } = await useFetch<{ generated_at: string; entities: Entity[] }>(`${base}data/entities.json`, { server: false, default: () => ({ generated_at: '', entities: [] }) })
  return data
}

export type EgSummary = { generated_at: string; agents: number; agents_floresta_ativista: number; agents_mapa_cultura: number; claims: number; claims_ree?: number; anm?: { fetched_at: string; source_url: string; official: { polygons: number; unique_processes: number } }; protected_areas: number; claims_by_category: Record<string, number> }

export async function useEgSummary() {
  const base = useRuntimeConfig().app.baseURL
  const { data } = await useFetch<EgSummary>(`${base}data/eg-summary.json`, { server: false, default: () => ({ generated_at: '', agents: 0, agents_floresta_ativista: 0, agents_mapa_cultura: 0, claims: 0, protected_areas: 0, claims_by_category: {} }) })
  return data
}
