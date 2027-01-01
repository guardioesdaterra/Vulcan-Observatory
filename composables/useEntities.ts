export type Entity = {
  id: string; type: string; name: string; city: string; lat?: number; lon?: number
  source: { name: string; url: string; license?: string; collected_at: string }
  verified: boolean; tags?: Record<string, string>; title?: string; url?: string; published_at?: string
  cover?: string; featured_rank?: number | null; description?: string
}

export const TYPE_LABEL: Record<string, string> = {
  nascente: 'Nascente', espaco_cultural: 'Espaço cultural', ponto_turistico: 'Ponto turístico', pomar: 'Pomar', noticia: 'Notícia',
}

export const CITIES = ['Caldas', 'Poços de Caldas', 'Águas da Prata', 'Andradas', 'Santa Rita de Caldas', 'São João da Boa Vista', 'Ibitiura de Minas', 'Bandeira do Sul', 'Divinolândia', 'Santo Antônio do Jardim', 'Botelhos', 'São Sebastião da Grama', 'Vargem Grande do Sul'] as const

// Static JSON in public/data (daily Action) is the fallback. When the Vulcan API answers, the places it publishes
// (approved rows in Supabase) replace the non-news entities, so edits in the admin show on the site.
export async function useEntities() {
  const base = useRuntimeConfig().app.baseURL
  const { places, loaded } = usePlaces()
  // Chave fixa: a lista é chamada de mais de um lugar (a home e /explorar) e, sem chave, cada
  // chamada fazia a sua própria busca do arquivo de 305 KB. Com a mesma chave a segunda chamada
  // reaproveita o resultado da primeira.
  const { data } = await useFetch<{ generated_at: string; entities: Entity[] }>(`${base}data/entities.json`, { key: 'entities-json', server: false, deep: false, default: () => ({ generated_at: '', entities: [] }) })
  const collator = new Intl.Collator('pt-BR')
  const mapped = computed(() => {
    const KIND: Record<string, string> = { espaco_cultural: 'espaco_cultural', ponto_turistico: 'ponto_turistico', nascente: 'nascente' }
    const entries: Entity[] = places.value.filter((p) => KIND[p.kind]).map((p) => ({
      id: p.id, type: KIND[p.kind]!, name: p.name, city: p.city || 'Região', lat: p.lat ?? undefined, lon: p.lon ?? undefined, verified: p.verified, tags: p.tags as any, url: p.url ?? undefined,
      cover: p.cover ?? undefined, featured_rank: p.featured_rank ?? null, description: p.description ?? undefined,
      source: { name: p.sources?.[0]?.system || 'Vulcan', url: p.sources?.[0]?.url || p.url || '', license: p.sources?.[0]?.license || undefined, collected_at: p.sources?.[0]?.collected_at || p.updated_at },
    }))
    return entries.sort((a, b) => ((a.featured_rank ?? 1e9) - (b.featured_rank ?? 1e9)) || collator.compare(a.name, b.name))
  })
  return computed(() => loaded.value ? { generated_at: data.value.generated_at, entities: [...data.value.entities.filter((e) => e.type === 'noticia'), ...mapped.value] } : data.value)
}

export type EgSummary = { generated_at: string; agents: number; agents_floresta_ativista: number; agents_mapa_cultura: number; claims: number; claims_ree?: number; anm?: { fetched_at: string; source_url: string; official: { polygons: number; unique_processes: number } }; protected_areas: number; claims_by_category: Record<string, number> }

export async function useEgSummary() {
  const base = useRuntimeConfig().app.baseURL
  const { data } = await useFetch<EgSummary>(`${base}data/eg-summary.json`, { server: false, default: () => ({ generated_at: '', agents: 0, agents_floresta_ativista: 0, agents_mapa_cultura: 0, claims: 0, protected_areas: 0, claims_by_category: {} }) })
  return data
}
