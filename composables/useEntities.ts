export type Entity = {
  id: string
  type: string
  name: string
  city: string
  lat?: number
  lon?: number
  source: { name: string; url: string; license?: string; collected_at: string }
  verified: boolean
  tags?: Record<string, string>
  title?: string
  url?: string
  published_at?: string
}

export const TYPE_LABEL: Record<string, string> = {
  nascente: 'Nascente',
  espaco_cultural: 'Espaço cultural',
  ponto_turistico: 'Ponto turístico',
  pomar: 'Pomar',
  noticia: 'Notícia',
}

export const CITIES = ['Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas', 'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiura de Minas'] as const

// Static JSON in public/data, rewritten by the daily Action. Fetched in the browser so the build does not depend on it.
export async function useEntities() {
  const base = useRuntimeConfig().app.baseURL
  const { data } = await useFetch<{ generated_at: string; entities: Entity[] }>(`${base}data/entities.json`, { server: false, default: () => ({ generated_at: '', entities: [] }) })
  return data
}
